/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  AuditLogEntry,
  Client,
  CompanySettings,
  DocumentRecord,
  Expense,
  InventoryItem,
  Lead,
  Partner,
  Payment,
  Quote,
  Site,
  SupplierOrder,
  UserProfile,
} from '../../types';
import { AdminTabId } from '../../services/permissions';
import { CommandCenterHeader } from './dashboard/CommandCenterHeader';
import { DashboardKpiGrid } from './dashboard/DashboardKpiGrid';
import { DashboardAnalytics } from './dashboard/DashboardAnalytics';
import { HydraulicCore3D } from './dashboard/HydraulicCore3D';
import { OperationsOverview } from './dashboard/OperationsOverview';
import { FinancialOverview } from './dashboard/FinancialOverview';
import { DashboardAlerts } from './dashboard/DashboardAlerts';
import { RecentActivityTimeline } from './dashboard/RecentActivityTimeline';
import {
  DashboardPeriod,
  buildDashboardAlerts,
  buildMonthlyCommercialSeries,
  buildMonthlyFinancialSeries,
  buildPartnerPerformanceSeries,
  buildRealActivityEntries,
  buildRegionalActivitySeries,
  buildSiteStatusChart,
  computeCommercialMetrics,
  computeFinancialMetrics,
  computeOperationalMetrics,
  computePartnerDocsMetrics,
  getDashboardScope,
} from './dashboard/dashboardMetrics';

export interface DashboardViewProps {
  leads: Lead[];
  quotes: Quote[];
  sites: Site[];
  expenses: Expense[];
  payments: Payment[];
  partners: Partner[];
  auditLogs: AuditLogEntry[];
  currentProfile: UserProfile;
  onNavigateTab: (tab: string) => void;
  clients?: Client[];
  inventoryItems?: InventoryItem[];
  supplierOrders?: SupplierOrder[];
  documents?: DocumentRecord[];
  settings?: CompanySettings;
  lastSyncedAt?: string;
  onRefreshData?: () => Promise<void> | void;
  refreshingData?: boolean;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  leads,
  quotes,
  sites,
  expenses,
  payments,
  partners,
  auditLogs,
  currentProfile,
  onNavigateTab,
  clients,
  inventoryItems,
  supplierOrders,
  documents,
  settings,
  lastSyncedAt,
  onRefreshData,
  refreshingData = false,
}) => {
  const [period, setPeriod] = useState<DashboardPeriod>('all');

  const handleNavigate = (tab: AdminTabId) => {
    onNavigateTab(tab);
  };

  const scope = useMemo(() => getDashboardScope(currentProfile.role), [currentProfile.role]);

  const commercialMetrics = useMemo(
    () => computeCommercialMetrics(scope, period, leads, quotes, clients),
    [scope, period, leads, quotes, clients]
  );

  const financialMetrics = useMemo(
    () => computeFinancialMetrics(scope, period, quotes, payments, expenses),
    [scope, period, quotes, payments, expenses]
  );

  const operationalMetrics = useMemo(
    () => computeOperationalMetrics(scope, period, sites, inventoryItems, supplierOrders),
    [scope, period, sites, inventoryItems, supplierOrders]
  );

  const partnerDocsMetrics = useMemo(
    () => computePartnerDocsMetrics(scope, partners, documents),
    [scope, partners, documents]
  );

  const commercialSeries = useMemo(
    () => buildMonthlyCommercialSeries(scope, period, leads, quotes),
    [scope, period, leads, quotes]
  );

  const financialSeries = useMemo(
    () => buildMonthlyFinancialSeries(scope, period, quotes, payments, expenses),
    [scope, period, quotes, payments, expenses]
  );

  const siteStatusDistribution = useMemo(
    () => buildSiteStatusChart(scope, period, sites),
    [scope, period, sites]
  );

  const regionalActivity = useMemo(
    () => buildRegionalActivitySeries(scope, period, sites, leads),
    [scope, period, sites, leads]
  );

  const partnerPerformance = useMemo(
    () => buildPartnerPerformanceSeries(scope, period, partners, supplierOrders),
    [scope, period, partners, supplierOrders]
  );

  const alerts = useMemo(
    () =>
      buildDashboardAlerts(
        scope,
        sites,
        leads,
        quotes,
        partners,
        inventoryItems,
        supplierOrders
      ),
    [scope, sites, leads, quotes, partners, inventoryItems, supplierOrders]
  );

  const activityEntries = useMemo(
    () =>
      buildRealActivityEntries(
        scope,
        auditLogs,
        sites,
        leads,
        quotes,
        supplierOrders,
        documents
      ),
    [scope, auditLogs, sites, leads, quotes, supplierOrders, documents]
  );

  return (
    <div className="space-y-8">
      {/* Section 1 : En-tête Command Center */}
      <CommandCenterHeader
        currentProfile={currentProfile}
        settings={settings}
        period={period}
        onPeriodChange={setPeriod}
        lastSyncedAt={lastSyncedAt}
        refreshing={refreshingData}
        onRefresh={onRefreshData}
        onNavigateTab={handleNavigate}
      />

      {/* Section 2 : KPIs intelligents filtrés par rôle et période */}
      <DashboardKpiGrid
        scope={scope}
        commercial={commercialMetrics}
        financial={financialMetrics}
        operational={operationalMetrics}
        partnerDocs={partnerDocsMetrics}
        onNavigateTab={handleNavigate}
      />

      {/* Section 3 : Visualisation 3D HYDRAULIC CORE + Coupe 2D */}
      <HydraulicCore3D canViewSites={scope.canSites} sites={sites} />

      {/* Section 4 : Analytique visuelle */}
      <DashboardAnalytics
        scope={scope}
        commercialSeries={commercialSeries}
        financialSeries={financialSeries}
        siteStatusDistribution={siteStatusDistribution}
        regionalActivity={regionalActivity}
        partnerPerformance={partnerPerformance}
      />

      {/* Section 5 : Synthèse opérationnelle chantiers (rôles autorisés) */}
      {scope.canSites && (
        <OperationsOverview sites={sites} onNavigateTab={handleNavigate} />
      )}

      {/* Section 6 : Synthèse financière & trésorerie (strictement rôles finances) */}
      {scope.canFinances && financialMetrics && (
        <FinancialOverview financial={financialMetrics} onNavigateTab={handleNavigate} />
      )}

      {/* Sections 7 & 8 : Alertes faibles + Activité récente */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5">
          <DashboardAlerts alerts={alerts} onNavigateTab={handleNavigate} />
        </div>
        <div className="lg:col-span-7">
          <RecentActivityTimeline
            entries={activityEntries}
            canAudit={scope.canAudit}
            onNavigateTab={handleNavigate}
          />
        </div>
      </div>
    </div>
  );
};
