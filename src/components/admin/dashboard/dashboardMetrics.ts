/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  AuditLogEntry,
  Client,
  DocumentRecord,
  Expense,
  InventoryItem,
  Lead,
  Partner,
  Payment,
  Quote,
  Site,
  SupplierOrder,
  UserRole,
} from '../../../types';
import { AdminTabId, canAccessTab } from '../../../services/permissions';
import { StatusTone, TimelineEntry } from '../../ui';

export type DashboardPeriod = '7d' | '30d' | '90d' | 'year' | 'all';

export const DASHBOARD_PERIOD_OPTIONS: Array<{
  id: DashboardPeriod;
  label: string;
  shortLabel: string;
}> = [
  { id: '7d', label: '7 derniers jours', shortLabel: '7 j' },
  { id: '30d', label: '30 derniers jours', shortLabel: '30 j' },
  { id: '90d', label: '90 derniers jours', shortLabel: '90 j' },
  { id: 'year', label: 'Année en cours', shortLabel: 'Année' },
  { id: 'all', label: 'Tout l’historique', shortLabel: 'Tout' },
];

export interface DashboardRoleScope {
  canCrm: boolean;
  canQuotes: boolean;
  canSites: boolean;
  canLogistics: boolean;
  canFinances: boolean;
  canPartners: boolean;
  canDocuments: boolean;
  canAudit: boolean;
  canTeam: boolean;
}

export function getDashboardScope(role: UserRole): DashboardRoleScope {
  return {
    canCrm: canAccessTab(role, 'crm'),
    canQuotes: canAccessTab(role, 'quotes'),
    canSites: canAccessTab(role, 'sites'),
    canLogistics: canAccessTab(role, 'logistics'),
    canFinances: canAccessTab(role, 'finances'),
    canPartners: canAccessTab(role, 'partners'),
    canDocuments: canAccessTab(role, 'documents'),
    canAudit: canAccessTab(role, 'audit'),
    canTeam: canAccessTab(role, 'team'),
  };
}

export function parseValidDate(dateStr?: string): Date | null {
  if (!dateStr) return null;
  const parsed = new Date(dateStr);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function isWithinPeriod(
  dateStr: string | undefined,
  period: DashboardPeriod,
  referenceNow: Date = new Date()
): boolean {
  if (period === 'all') return true;
  const dt = parseValidDate(dateStr);
  if (!dt) return false;

  const endMs = referenceNow.getTime();
  if (period === 'year') {
    const startOfYear = new Date(referenceNow.getFullYear(), 0, 1).getTime();
    return dt.getTime() >= startOfYear && dt.getTime() <= endMs + 86400000;
  }

  const daysMap: Record<'7d' | '30d' | '90d', number> = {
    '7d': 7,
    '30d': 30,
    '90d': 90,
  };
  const startMs = endMs - daysMap[period] * 86400000;
  return dt.getTime() >= startMs && dt.getTime() <= endMs + 86400000;
}

export function formatFcfa(amount: number): string {
  return `${Math.round(amount).toLocaleString('fr-FR')} FCFA`;
}

export interface CommercialMetrics {
  leadsTotal: number;
  newLeadsCount: number;
  convertedLeadsCount: number;
  conversionRatePercent: number | null;
  clientsCount: number | null;
  quotesTotal: number;
  acceptedQuotesCount: number;
  pendingQuotesCount: number;
  acceptedQuotesValue: number;
  pipelineQuotesValue: number;
  averageQuoteValue: number | null;
}

export interface FinancialMetrics {
  collectedTotal: number;
  paymentsCount: number;
  billedAcceptedTotal: number;
  receivablesTotal: number;
  expensesTotal: number;
  expensesCount: number;
  netCashBalance: number;
  collectionRatePercent: number | null;
  expensesByCategory: Array<{
    category: Expense['category'];
    label: string;
    amount: number;
    count: number;
    sharePercent: number;
  }>;
  paymentsByMethod: Array<{
    method: Payment['paymentMethod'];
    label: string;
    amount: number;
    count: number;
  }>;
}

export interface OperationalMetrics {
  sitesTotal: number;
  activeSitesCount: number;
  scheduledSitesCount: number;
  completedSitesCount: number;
  pausedSitesCount: number;
  totalDrilledMeters: number;
  totalTargetMeters: number;
  averageFlowRateM3h: number | null;
  lowStockCount: number | null;
  outOfStockCount: number | null;
  pendingOrdersCount: number | null;
}

export interface PartnerDocsMetrics {
  partnersTotal: number;
  verifiedPartnersCount: number;
  contractedPartnersCount: number;
  pendingPartnersCount: number;
  documentsTotal: number | null;
}

export const EXPENSE_CATEGORY_LABELS: Record<Expense['category'], string> = {
  fuel: 'Carburant & Groupe',
  equipment_parts: 'Pièces & Pompes',
  casing_pipes: 'Tubage & Crépines',
  labor: 'Main-d’œuvre terrain',
  transport: 'Transport & Logistique',
  analysis_lab: 'Analyses hydrogéologiques',
  general: 'Frais généraux',
};

export const PAYMENT_METHOD_LABELS: Record<Payment['paymentMethod'], string> = {
  wave: 'Wave',
  orange_money: 'Orange Money',
  bank_transfer: 'Virement bancaire',
  check: 'Chèque',
  cash: 'Espèces',
};

export const SITE_STATUS_LABELS: Record<Site['status'], string> = {
  scheduled: 'Planifié',
  drilling: 'Forage actif',
  casing: 'Tubage / Équipement',
  pumping_test: 'Essai de pompage',
  completed: 'Terminé',
  paused: 'En pause',
};

export function computeCommercialMetrics(
  scope: DashboardRoleScope,
  period: DashboardPeriod,
  leads: Lead[],
  quotes: Quote[],
  clients?: Client[]
): CommercialMetrics | null {
  if (!scope.canCrm && !scope.canQuotes) return null;

  const scopedLeads = scope.canCrm
    ? leads.filter((l) => isWithinPeriod(l.createdAt || l.updatedAt, period))
    : [];
  const scopedQuotes = scope.canQuotes
    ? quotes.filter((q) => isWithinPeriod(q.createdAt || q.updatedAt, period))
    : [];

  const convertedLeadsCount = scopedLeads.filter((l) => l.status === 'converted').length;
  const newLeadsCount = scopedLeads.filter((l) => l.status === 'new').length;
  const conversionRatePercent =
    scope.canCrm && scopedLeads.length > 0
      ? Math.round((convertedLeadsCount / scopedLeads.length) * 100)
      : null;

  const acceptedQuotes = scopedQuotes.filter((q) => q.status === 'accepted');
  const pendingQuotes = scopedQuotes.filter(
    (q) => q.status === 'draft' || q.status === 'sent' || q.status === 'negotiation'
  );
  const pipelineQuotes = scopedQuotes.filter(
    (q) => q.status === 'sent' || q.status === 'negotiation'
  );

  const acceptedQuotesValue = acceptedQuotes.reduce((sum, q) => sum + (q.total || 0), 0);
  const pipelineQuotesValue = pipelineQuotes.reduce((sum, q) => sum + (q.total || 0), 0);
  const totalQuotesSum = scopedQuotes.reduce((sum, q) => sum + (q.total || 0), 0);
  const averageQuoteValue =
    scope.canQuotes && scopedQuotes.length > 0
      ? Math.round(totalQuotesSum / scopedQuotes.length)
      : null;

  return {
    leadsTotal: scopedLeads.length,
    newLeadsCount,
    convertedLeadsCount,
    conversionRatePercent,
    clientsCount: scope.canCrm && clients ? clients.length : null,
    quotesTotal: scopedQuotes.length,
    acceptedQuotesCount: acceptedQuotes.length,
    pendingQuotesCount: pendingQuotes.length,
    acceptedQuotesValue,
    pipelineQuotesValue,
    averageQuoteValue,
  };
}

export function computeFinancialMetrics(
  scope: DashboardRoleScope,
  period: DashboardPeriod,
  quotes: Quote[],
  payments: Payment[],
  expenses: Expense[]
): FinancialMetrics | null {
  if (!scope.canFinances) return null;

  const scopedQuotes = quotes.filter((q) => isWithinPeriod(q.createdAt || q.updatedAt, period));
  const scopedPayments = payments.filter((p) => isWithinPeriod(p.date, period));
  const scopedExpenses = expenses.filter((e) => isWithinPeriod(e.date || e.createdAt, period));

  const collectedTotal = scopedPayments.reduce((sum, p) => sum + (p.amount || 0), 0);
  const billedAcceptedTotal = scopedQuotes
    .filter((q) => q.status === 'accepted')
    .reduce((sum, q) => sum + (q.total || 0), 0);
  const receivablesTotal = Math.max(0, billedAcceptedTotal - collectedTotal);
  const expensesTotal = scopedExpenses.reduce((sum, e) => sum + (e.amount || 0), 0);
  const netCashBalance = collectedTotal - expensesTotal;
  const collectionRatePercent =
    billedAcceptedTotal > 0
      ? Math.min(100, Math.round((collectedTotal / billedAcceptedTotal) * 100))
      : null;

  const catMap = new Map<Expense['category'], { amount: number; count: number }>();
  for (const exp of scopedExpenses) {
    const cur = catMap.get(exp.category) ?? { amount: 0, count: 0 };
    cur.amount += exp.amount || 0;
    cur.count += 1;
    catMap.set(exp.category, cur);
  }
  const expensesByCategory = Array.from(catMap.entries())
    .map(([category, stats]) => ({
      category,
      label: EXPENSE_CATEGORY_LABELS[category] ?? category,
      amount: stats.amount,
      count: stats.count,
      sharePercent: expensesTotal > 0 ? Math.round((stats.amount / expensesTotal) * 100) : 0,
    }))
    .sort((a, b) => b.amount - a.amount);

  const methodMap = new Map<Payment['paymentMethod'], { amount: number; count: number }>();
  for (const pay of scopedPayments) {
    const cur = methodMap.get(pay.paymentMethod) ?? { amount: 0, count: 0 };
    cur.amount += pay.amount || 0;
    cur.count += 1;
    methodMap.set(pay.paymentMethod, cur);
  }
  const paymentsByMethod = Array.from(methodMap.entries())
    .map(([method, stats]) => ({
      method,
      label: PAYMENT_METHOD_LABELS[method] ?? method,
      amount: stats.amount,
      count: stats.count,
    }))
    .sort((a, b) => b.amount - a.amount);

  return {
    collectedTotal,
    paymentsCount: scopedPayments.length,
    billedAcceptedTotal,
    receivablesTotal,
    expensesTotal,
    expensesCount: scopedExpenses.length,
    netCashBalance,
    collectionRatePercent,
    expensesByCategory,
    paymentsByMethod,
  };
}

export function computeOperationalMetrics(
  scope: DashboardRoleScope,
  period: DashboardPeriod,
  sites: Site[],
  inventoryItems?: InventoryItem[],
  supplierOrders?: SupplierOrder[]
): OperationalMetrics | null {
  if (!scope.canSites && !scope.canLogistics) return null;

  const scopedSites = scope.canSites
    ? sites.filter((s) => isWithinPeriod(s.startDate || s.createdAt || s.updatedAt, period))
    : [];

  const activeSitesCount = scopedSites.filter(
    (s) => s.status === 'drilling' || s.status === 'casing' || s.status === 'pumping_test'
  ).length;
  const scheduledSitesCount = scopedSites.filter((s) => s.status === 'scheduled').length;
  const completedSitesCount = scopedSites.filter((s) => s.status === 'completed').length;
  const pausedSitesCount = scopedSites.filter((s) => s.status === 'paused').length;
  const totalDrilledMeters = scopedSites.reduce((sum, s) => sum + (s.drilledDepthM || 0), 0);
  const totalTargetMeters = scopedSites.reduce((sum, s) => sum + (s.targetDepthM || 0), 0);

  const sitesWithFlow = scopedSites.filter((s) => (s.flowRateM3h || 0) > 0);
  const averageFlowRateM3h =
    sitesWithFlow.length > 0
      ? Number(
          (
            sitesWithFlow.reduce((sum, s) => sum + s.flowRateM3h, 0) / sitesWithFlow.length
          ).toFixed(1)
        )
      : null;

  const lowStockCount =
    scope.canLogistics && inventoryItems
      ? inventoryItems.filter((item) => item.quantityOnHand <= item.minThreshold).length
      : null;
  const outOfStockCount =
    scope.canLogistics && inventoryItems
      ? inventoryItems.filter((item) => item.quantityOnHand <= 0).length
      : null;
  const pendingOrdersCount =
    scope.canLogistics && supplierOrders
      ? supplierOrders.filter((o) => o.status === 'ordered' || o.status === 'draft').length
      : null;

  return {
    sitesTotal: scopedSites.length,
    activeSitesCount,
    scheduledSitesCount,
    completedSitesCount,
    pausedSitesCount,
    totalDrilledMeters,
    totalTargetMeters,
    averageFlowRateM3h,
    lowStockCount,
    outOfStockCount,
    pendingOrdersCount,
  };
}

export function computePartnerDocsMetrics(
  scope: DashboardRoleScope,
  partners: Partner[],
  documents?: DocumentRecord[]
): PartnerDocsMetrics | null {
  if (!scope.canPartners && !scope.canDocuments) return null;
  const scopedPartners = scope.canPartners ? partners : [];
  return {
    partnersTotal: scopedPartners.length,
    verifiedPartnersCount: scopedPartners.filter((p) => p.status === 'verified').length,
    contractedPartnersCount: scopedPartners.filter((p) => p.status === 'contracted').length,
    pendingPartnersCount: scopedPartners.filter(
      (p) => p.status === 'prospect' || p.status === 'under_review'
    ).length,
    documentsTotal: scope.canDocuments && documents ? documents.length : null,
  };
}

export interface MonthlyCommercialPoint {
  monthKey: string;
  label: string;
  leadsCount: number;
  quotesCount: number;
  acceptedQuotesCount: number;
}

export interface MonthlyFinancialPoint {
  monthKey: string;
  label: string;
  billedTotal: number;
  collectedTotal: number;
  expensesTotal: number;
}

function toMonthKey(dt: Date): string {
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

function formatMonthLabel(monthKey: string): string {
  const [y, m] = monthKey.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, 1);
  return dt.toLocaleDateString('fr-FR', { month: 'short', year: '2-digit' });
}

export function buildMonthlyCommercialSeries(
  scope: DashboardRoleScope,
  period: DashboardPeriod,
  leads: Lead[],
  quotes: Quote[]
): MonthlyCommercialPoint[] {
  if (!scope.canCrm && !scope.canQuotes) return [];

  const buckets = new Map<
    string,
    { leadsCount: number; quotesCount: number; acceptedQuotesCount: number }
  >();

  const ensureBucket = (key: string) => {
    if (!buckets.has(key)) {
      buckets.set(key, { leadsCount: 0, quotesCount: 0, acceptedQuotesCount: 0 });
    }
    return buckets.get(key)!;
  };

  if (scope.canCrm) {
    for (const lead of leads) {
      const rawDate = lead.createdAt || lead.updatedAt;
      if (!isWithinPeriod(rawDate, period)) continue;
      const dt = parseValidDate(rawDate);
      if (!dt) continue;
      ensureBucket(toMonthKey(dt)).leadsCount += 1;
    }
  }

  if (scope.canQuotes) {
    for (const quote of quotes) {
      const rawDate = quote.createdAt || quote.updatedAt;
      if (!isWithinPeriod(rawDate, period)) continue;
      const dt = parseValidDate(rawDate);
      if (!dt) continue;
      const bucket = ensureBucket(toMonthKey(dt));
      bucket.quotesCount += 1;
      if (quote.status === 'accepted') {
        bucket.acceptedQuotesCount += 1;
      }
    }
  }

  return Array.from(buckets.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-8)
    .map(([monthKey, val]) => ({
      monthKey,
      label: formatMonthLabel(monthKey),
      ...val,
    }));
}

export function buildMonthlyFinancialSeries(
  scope: DashboardRoleScope,
  period: DashboardPeriod,
  quotes: Quote[],
  payments: Payment[],
  expenses: Expense[]
): MonthlyFinancialPoint[] {
  if (!scope.canFinances) return [];

  const buckets = new Map<
    string,
    { billedTotal: number; collectedTotal: number; expensesTotal: number }
  >();

  const ensureBucket = (key: string) => {
    if (!buckets.has(key)) {
      buckets.set(key, { billedTotal: 0, collectedTotal: 0, expensesTotal: 0 });
    }
    return buckets.get(key)!;
  };

  for (const quote of quotes) {
    if (quote.status !== 'accepted') continue;
    const rawDate = quote.createdAt || quote.updatedAt;
    if (!isWithinPeriod(rawDate, period)) continue;
    const dt = parseValidDate(rawDate);
    if (!dt) continue;
    ensureBucket(toMonthKey(dt)).billedTotal += quote.total || 0;
  }

  for (const payment of payments) {
    if (!isWithinPeriod(payment.date, period)) continue;
    const dt = parseValidDate(payment.date);
    if (!dt) continue;
    ensureBucket(toMonthKey(dt)).collectedTotal += payment.amount || 0;
  }

  for (const expense of expenses) {
    const rawDate = expense.date || expense.createdAt;
    if (!isWithinPeriod(rawDate, period)) continue;
    const dt = parseValidDate(rawDate);
    if (!dt) continue;
    ensureBucket(toMonthKey(dt)).expensesTotal += expense.amount || 0;
  }

  return Array.from(buckets.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-8)
    .map(([monthKey, val]) => ({
      monthKey,
      label: formatMonthLabel(monthKey),
      ...val,
    }));
}

export interface SiteStatusChartItem {
  status: Site['status'];
  label: string;
  count: number;
  metersDrilled: number;
}

export function buildSiteStatusChart(
  scope: DashboardRoleScope,
  period: DashboardPeriod,
  sites: Site[]
): SiteStatusChartItem[] {
  if (!scope.canSites) return [];
  const scoped = sites.filter((s) => isWithinPeriod(s.startDate || s.createdAt || s.updatedAt, period));
  const order: Site['status'][] = [
    'drilling',
    'casing',
    'pumping_test',
    'scheduled',
    'completed',
    'paused',
  ];
  return order
    .map((status) => {
      const matching = scoped.filter((s) => s.status === status);
      return {
        status,
        label: SITE_STATUS_LABELS[status],
        count: matching.length,
        metersDrilled: matching.reduce((sum, s) => sum + (s.drilledDepthM || 0), 0),
      };
    })
    .filter((item) => item.count > 0);
}

export interface RegionalActivityPoint {
  region: string;
  sitesCount: number;
  metersDrilled: number;
  leadsCount: number;
  totalFolders: number;
}

export function buildRegionalActivitySeries(
  scope: DashboardRoleScope,
  period: DashboardPeriod,
  sites: Site[],
  leads: Lead[]
): RegionalActivityPoint[] {
  if (!scope.canSites && !scope.canCrm) return [];
  const map = new Map<string, { sitesCount: number; metersDrilled: number; leadsCount: number }>();

  const ensure = (region: string) => {
    const key = region.trim();
    if (!map.has(key)) {
      map.set(key, { sitesCount: 0, metersDrilled: 0, leadsCount: 0 });
    }
    return map.get(key)!;
  };

  if (scope.canSites) {
    for (const site of sites) {
      if (!site.region || !isWithinPeriod(site.startDate || site.createdAt || site.updatedAt, period)) {
        continue;
      }
      const entry = ensure(site.region);
      entry.sitesCount += 1;
      entry.metersDrilled += site.drilledDepthM || 0;
    }
  }

  if (scope.canCrm) {
    for (const lead of leads) {
      if (!lead.region || !isWithinPeriod(lead.createdAt || lead.updatedAt, period)) {
        continue;
      }
      ensure(lead.region).leadsCount += 1;
    }
  }

  return Array.from(map.entries())
    .map(([region, stats]) => ({
      region,
      ...stats,
      totalFolders: stats.sitesCount + stats.leadsCount,
    }))
    .sort((a, b) => b.totalFolders - a.totalFolders || b.metersDrilled - a.metersDrilled)
    .slice(0, 6);
}

export interface PartnerPerformancePoint {
  partnerId: string;
  companyName: string;
  ordersCount: number;
  ordersTotalAmount: number;
}

export function buildPartnerPerformanceSeries(
  scope: DashboardRoleScope,
  period: DashboardPeriod,
  partners: Partner[],
  supplierOrders?: SupplierOrder[]
): PartnerPerformancePoint[] {
  if (!scope.canPartners || !supplierOrders || supplierOrders.length === 0 || partners.length === 0) {
    return [];
  }
  const map = new Map<string, { companyName: string; ordersCount: number; ordersTotalAmount: number }>();
  for (const partner of partners) {
    map.set(partner.id, {
      companyName: partner.companyName,
      ordersCount: 0,
      ordersTotalAmount: 0,
    });
  }
  for (const order of supplierOrders) {
    if (!isWithinPeriod(order.orderDate || order.createdAt, period)) continue;
    const entry = map.get(order.partnerId);
    if (entry) {
      entry.ordersCount += 1;
      entry.ordersTotalAmount += order.amount || 0;
    }
  }
  return Array.from(map.entries())
    .map(([partnerId, stats]) => ({ partnerId, ...stats }))
    .filter((item) => item.ordersCount > 0)
    .sort((a, b) => b.ordersTotalAmount - a.ordersTotalAmount)
    .slice(0, 6);
}

export interface DashboardAlertItem {
  id: string;
  title: string;
  detail: string;
  tone: StatusTone;
  targetTab: AdminTabId;
  severityOrder: number;
}

export function buildDashboardAlerts(
  scope: DashboardRoleScope,
  sites: Site[],
  leads: Lead[],
  quotes: Quote[],
  partners: Partner[],
  inventoryItems?: InventoryItem[],
  supplierOrders?: SupplierOrder[]
): DashboardAlertItem[] {
  const alerts: DashboardAlertItem[] = [];

  if (scope.canSites) {
    for (const site of sites) {
      if (site.status === 'paused') {
        alerts.push({
          id: `alert-paused-${site.id}`,
          title: `Chantier en pause · ${site.code}`,
          detail: `${site.name} (${site.region}) — intervention ou reprise terrain requise.`,
          tone: 'critical',
          targetTab: 'sites',
          severityOrder: 0,
        });
      } else if (site.status === 'completed' && (!site.flowRateM3h || site.flowRateM3h <= 0)) {
        alerts.push({
          id: `alert-flow-${site.id}`,
          title: `Débit non renseigné · ${site.code}`,
          detail: `${site.name} marqué terminé sans débit mesuré (m³/h).`,
          tone: 'warning',
          targetTab: 'sites',
          severityOrder: 1,
        });
      }
    }
  }

  if (scope.canLogistics) {
    for (const item of inventoryItems ?? []) {
      if (item.quantityOnHand <= item.minThreshold) {
        alerts.push({
          id: `alert-stock-${item.id}`,
          title:
            item.quantityOnHand <= 0
              ? `Rupture de stock · ${item.name}`
              : `Seuil stock bas · ${item.name}`,
          detail: `${item.quantityOnHand} ${item.unit} disponible(s) pour un seuil minimal de ${item.minThreshold}.`,
          tone: item.quantityOnHand <= 0 ? 'critical' : 'warning',
          targetTab: 'logistics',
          severityOrder: item.quantityOnHand <= 0 ? 0 : 1,
        });
      }
    }

    for (const order of supplierOrders ?? []) {
      if (order.status === 'ordered') {
        alerts.push({
          id: `alert-order-${order.id}`,
          title: `Livraison attendue · ${order.orderNumber}`,
          detail: `${order.supplierName} — ${order.itemsSummary}`,
          tone: 'info',
          targetTab: 'logistics',
          severityOrder: 2,
        });
      }
    }
  }

  if (scope.canCrm) {
    const newLeads = leads.filter((l) => l.status === 'new');
    if (newLeads.length > 0) {
      alerts.push({
        id: 'alert-new-leads-batch',
        title: `${newLeads.length} prospect(s) en attente de qualification`,
        detail: `Dernier contact : ${newLeads[0].fullName} (${newLeads[0].region}).`,
        tone: 'info',
        targetTab: 'crm',
        severityOrder: 1,
      });
    }
  }

  if (scope.canQuotes) {
    const waitingQuotes = quotes.filter((q) => q.status === 'draft' || q.status === 'negotiation');
    if (waitingQuotes.length > 0) {
      alerts.push({
        id: 'alert-quotes-pending',
        title: `${waitingQuotes.length} devis à finaliser ou relancer`,
        detail: `Référence récente : ${waitingQuotes[0].quoteNumber} — ${waitingQuotes[0].clientName}.`,
        tone: 'warning',
        targetTab: 'quotes',
        severityOrder: 2,
      });
    }
  }

  if (scope.canPartners) {
    const reviewPartners = partners.filter(
      (p) => p.status === 'prospect' || p.status === 'under_review'
    );
    if (reviewPartners.length > 0) {
      alerts.push({
        id: 'alert-partners-review',
        title: `${reviewPartners.length} partenaire(s) en cours de validation`,
        detail: `${reviewPartners[0].companyName} (${reviewPartners[0].region}).`,
        tone: 'info',
        targetTab: 'partners',
        severityOrder: 3,
      });
    }
  }

  return alerts.sort((a, b) => a.severityOrder - b.severityOrder).slice(0, 8);
}

export function buildRealActivityEntries(
  scope: DashboardRoleScope,
  auditLogs: AuditLogEntry[],
  sites: Site[],
  leads: Lead[],
  quotes: Quote[],
  supplierOrders?: SupplierOrder[],
  documents?: DocumentRecord[]
): TimelineEntry[] {
  const formatTimestamp = (iso: string) => {
    const dt = parseValidDate(iso);
    if (!dt) return 'Date non précisée';
    return dt.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (scope.canAudit && auditLogs.length > 0) {
    return [...auditLogs]
      .sort((a, b) => {
        const ta = parseValidDate(a.timestamp)?.getTime() ?? 0;
        const tb = parseValidDate(b.timestamp)?.getTime() ?? 0;
        return tb - ta;
      })
      .slice(0, 8)
      .map((log) => ({
        id: log.id,
        title: log.details,
        description: `Entité : ${log.entityType} (${log.entityId})`,
        timestamp: formatTimestamp(log.timestamp),
        actor: `${log.userEmail} (${log.userRole})`,
        status: { tone: 'info', label: log.action },
      }));
  }

  // Pour les rôles sans accès au journal d'audit, on ne fabrique aucun log :
  // on agrège uniquement les événements horodatés réels de leurs modules autorisés.
  const events: Array<{ sortMs: number; entry: TimelineEntry }> = [];

  if (scope.canSites) {
    for (const site of sites) {
      const iso = site.updatedAt || site.createdAt || site.startDate;
      const ms = parseValidDate(iso)?.getTime() ?? 0;
      events.push({
        sortMs: ms,
        entry: {
          id: `evt-site-${site.id}`,
          title: `Chantier ${site.code} — ${site.name}`,
          description: `${site.region} (${site.locality}) · Profondeur ${site.drilledDepthM}/${site.targetDepthM} m`,
          timestamp: formatTimestamp(iso),
          actor: site.supervisorName,
          status: {
            tone:
              site.status === 'paused'
                ? 'critical'
                : site.status === 'completed'
                  ? 'nominal'
                  : 'info',
            label: SITE_STATUS_LABELS[site.status],
          },
        },
      });
    }
  }

  if (scope.canCrm) {
    for (const lead of leads) {
      const iso = lead.updatedAt || lead.createdAt;
      const ms = parseValidDate(iso)?.getTime() ?? 0;
      events.push({
        sortMs: ms,
        entry: {
          id: `evt-lead-${lead.id}`,
          title: `Prospect : ${lead.fullName}`,
          description: `${lead.region} · ${lead.locality} · Est. ${lead.estimatedDepthM} m`,
          timestamp: formatTimestamp(iso),
          actor: `Source : ${lead.source}`,
          status: {
            tone: lead.status === 'converted' ? 'nominal' : lead.status === 'lost' ? 'warning' : 'info',
            label: lead.status,
          },
        },
      });
    }
  }

  if (scope.canQuotes) {
    for (const quote of quotes) {
      const iso = quote.updatedAt || quote.createdAt;
      const ms = parseValidDate(iso)?.getTime() ?? 0;
      events.push({
        sortMs: ms,
        entry: {
          id: `evt-quote-${quote.id}`,
          title: `Devis ${quote.quoteNumber} — ${quote.clientName}`,
          description: `${quote.projectTitle} · ${formatFcfa(quote.total)}`,
          timestamp: formatTimestamp(iso),
          actor: quote.createdBy,
          status: {
            tone: quote.status === 'accepted' ? 'nominal' : quote.status === 'rejected' ? 'critical' : 'warning',
            label: quote.status,
          },
        },
      });
    }
  }

  if (scope.canLogistics && supplierOrders) {
    for (const order of supplierOrders) {
      const iso = order.createdAt || order.orderDate;
      const ms = parseValidDate(iso)?.getTime() ?? 0;
      events.push({
        sortMs: ms,
        entry: {
          id: `evt-order-${order.id}`,
          title: `Commande ${order.orderNumber} — ${order.supplierName}`,
          description: order.itemsSummary,
          timestamp: formatTimestamp(iso),
          status: { tone: 'info', label: order.status },
        },
      });
    }
  }

  if (scope.canDocuments && documents) {
    for (const doc of documents) {
      const iso = doc.createdAt;
      const ms = parseValidDate(iso)?.getTime() ?? 0;
      events.push({
        sortMs: ms,
        entry: {
          id: `evt-doc-${doc.id}`,
          title: `Document : ${doc.title}`,
          description: `${doc.relatedEntity} · ${doc.fileName}`,
          timestamp: formatTimestamp(iso),
          actor: doc.uploadedBy,
          status: { tone: 'neutral', label: doc.category },
        },
      });
    }
  }

  return events
    .sort((a, b) => b.sortMs - a.sortMs)
    .slice(0, 8)
    .map((item) => item.entry);
}
