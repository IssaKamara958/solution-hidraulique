/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { supabase, isSupabaseConfigured } from './supabase';
import {
  CompanySettings,
  UserProfile,
  UserRole,
  Lead,
  LeadStatus,
  Client,
  Quote,
  QuoteItem,
  QuoteStatus,
  Site,
  SiteLog,
  SiteStatus,
  Partner,
  PartnerStatus,
  PartnerInteraction,
  SupplierOrder,
  SupplierOrderStatus,
  InventoryItem,
  StockMovement,
  StockMovementType,
  Expense,
  Payment,
  AccountingAccount,
  AccountingEntry,
  JournalCode,
  DocumentRecord,
  AuditLogEntry,
} from '../types';
import { DEFAULT_COMPANY_SETTINGS } from './store';

function requireClient() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Connexion Supabase non configurée.');
  }
  return supabase;
}

// ---------------------------------------------------------------------------
// Mappers PostgreSQL snake_case <-> TypeScript camelCase
// ---------------------------------------------------------------------------

function mapSettings(row: Record<string, any>): CompanySettings {
  return {
    id: row.id,
    companyName: row.company_name ?? DEFAULT_COMPANY_SETTINGS.companyName,
    tagline: row.tagline ?? DEFAULT_COMPANY_SETTINGS.tagline,
    directorName: row.director_name ?? DEFAULT_COMPANY_SETTINGS.directorName,
    phone: row.phone ?? DEFAULT_COMPANY_SETTINGS.phone,
    whatsapp: row.whatsapp ?? DEFAULT_COMPANY_SETTINGS.whatsapp,
    email: row.email ?? DEFAULT_COMPANY_SETTINGS.email,
    addressDakar: row.address_dakar ?? DEFAULT_COMPANY_SETTINGS.addressDakar,
    addressThies: row.address_thies ?? DEFAULT_COMPANY_SETTINGS.addressThies,
    rccm: row.rccm ?? DEFAULT_COMPANY_SETTINGS.rccm,
    ninea: row.ninea ?? DEFAULT_COMPANY_SETTINGS.ninea,
    currency: row.currency ?? 'FCFA',
    timezone: row.timezone ?? 'Africa/Dakar',
    vatRatePercent: Number(row.vat_rate_percent ?? 18),
    bannerNotice: row.banner_notice ?? '',
  };
}

function mapProfile(row: Record<string, any>): UserProfile {
  return {
    id: row.id,
    name: row.full_name,
    email: row.email,
    role: row.role as UserRole,
    phone: row.phone || '',
    title: row.title || '',
    department: row.department || undefined,
    partnerId: row.partner_id || undefined,
    isActive: Boolean(row.is_active),
    createdAt: row.created_at || undefined,
  };
}

function mapLead(row: Record<string, any>): Lead {
  return {
    id: row.id,
    fullName: row.full_name,
    phone: row.phone,
    email: row.email || undefined,
    region: row.region,
    locality: row.locality,
    waterUse: row.water_use,
    estimatedDepthM: Number(row.estimated_depth_m ?? 30),
    energySource: row.energy_source,
    requiresStorage: Boolean(row.requires_storage),
    notes: row.notes || undefined,
    estimatedAmount: Number(row.estimated_amount ?? 0),
    status: row.status,
    source: row.source,
    assignedTo: row.assigned_to || undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapClient(row: Record<string, any>): Client {
  return {
    id: row.id,
    leadId: row.lead_id || undefined,
    fullName: row.full_name,
    company: row.company || undefined,
    phone: row.phone,
    email: row.email || undefined,
    address: row.address,
    region: row.region,
    clientType: row.client_type,
    ninea: row.ninea || undefined,
    createdAt: row.created_at,
  };
}

function mapQuoteItem(row: Record<string, any>): QuoteItem {
  return {
    id: row.id,
    quoteId: row.quote_id,
    description: row.description,
    quantity: Number(row.quantity),
    unit: row.unit,
    unitPrice: Number(row.unit_price),
    totalPrice: Number(row.total_price),
    sortOrder: Number(row.sort_order ?? 0),
  };
}

function mapQuote(row: Record<string, any>, clientsMap: Map<string, Client>): Quote {
  const linkedClient = clientsMap.get(row.client_id);
  const rawItems: Record<string, any>[] = Array.isArray(row.quote_items) ? row.quote_items : [];
  const items = rawItems
    .map(mapQuoteItem)
    .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));

  return {
    id: row.id,
    quoteNumber: row.quote_number,
    clientId: row.client_id,
    clientName: linkedClient
      ? linkedClient.company
        ? `${linkedClient.fullName} (${linkedClient.company})`
        : linkedClient.fullName
      : 'Client',
    clientPhone: linkedClient?.phone || '',
    projectTitle: row.project_title,
    region: row.region,
    status: row.status,
    subtotal: Number(row.subtotal ?? 0),
    taxRatePercent: Number(row.tax_rate_percent ?? 18),
    taxAmount: Number(row.tax_amount ?? 0),
    total: Number(row.total ?? 0),
    validityDays: Number(row.validity_days ?? 30),
    notes: row.notes || '',
    createdBy: row.created_by || '',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    items,
  };
}

function mapSite(row: Record<string, any>, clientsMap: Map<string, Client>): Site {
  const linkedClient = clientsMap.get(row.client_id);
  return {
    id: row.id,
    quoteId: row.quote_id || undefined,
    clientId: row.client_id,
    code: row.code,
    name: row.name,
    clientName: linkedClient?.fullName || 'Client',
    clientPhone: linkedClient?.phone || '',
    region: row.region,
    locality: row.locality,
    status: row.status,
    targetDepthM: Number(row.target_depth_m ?? 40),
    drilledDepthM: Number(row.drilled_depth_m ?? 0),
    flowRateM3h: Number(row.flow_rate_m3h ?? 0),
    waterLevelM: row.water_level_m != null ? Number(row.water_level_m) : undefined,
    startDate: row.start_date,
    completionDate: row.completion_date || undefined,
    supervisorName: row.supervisor_name,
    notes: row.notes || '',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapSiteLog(row: Record<string, any>): SiteLog {
  return {
    id: row.id,
    siteId: row.site_id,
    authorName: row.author_name,
    logDate: row.log_date,
    workDone: row.work_done,
    challenges: row.challenges || undefined,
    nextSteps: row.next_steps || undefined,
    flowMeasuredM3h: row.flow_measured_m3h != null ? Number(row.flow_measured_m3h) : undefined,
    drilledDepthTodayM: row.drilled_depth_today_m != null ? Number(row.drilled_depth_today_m) : undefined,
    createdAt: row.created_at,
  };
}

function mapPartner(row: Record<string, any>): Partner {
  return {
    id: row.id,
    companyName: row.company_name,
    category: row.category,
    contactPerson: row.contact_person,
    phone: row.phone,
    email: row.email,
    status: row.status,
    region: row.region,
    verifiedQualifications: Boolean(row.verified_qualifications),
    notes: row.notes || '',
    contractRef: row.contract_ref || undefined,
    ninea: row.ninea || undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapPartnerInteraction(row: Record<string, any>): PartnerInteraction {
  return {
    id: row.id,
    partnerId: row.partner_id,
    authorName: row.author_name,
    interactionType: row.interaction_type,
    summary: row.summary,
    nextAction: row.next_action || undefined,
    date: row.interaction_date,
    createdAt: row.created_at,
  };
}

function mapSupplierOrder(
  row: Record<string, any>,
  partnersMap: Map<string, Partner>,
  sitesMap: Map<string, Site>
): SupplierOrder {
  const partner = partnersMap.get(row.partner_id);
  const site = row.site_id ? sitesMap.get(row.site_id) : undefined;
  return {
    id: row.id,
    orderNumber: row.order_number,
    partnerId: row.partner_id,
    supplierName: partner?.companyName || 'Fournisseur',
    siteId: row.site_id || undefined,
    siteCode: site?.code,
    category: row.category,
    itemsSummary: row.items_summary,
    amount: Number(row.amount ?? 0),
    status: row.status as SupplierOrderStatus,
    orderDate: row.order_date,
    expectedDeliveryDate: row.expected_delivery_date || undefined,
    createdAt: row.created_at,
  };
}

function mapInventoryItem(row: Record<string, any>): InventoryItem {
  return {
    id: row.id,
    sku: row.sku,
    name: row.name,
    category: row.category,
    unit: row.unit,
    quantityOnHand: Number(row.quantity_on_hand ?? 0),
    minThreshold: Number(row.min_threshold ?? 0),
    unitCost: Number(row.unit_cost ?? 0),
    warehouseLocation: row.warehouse_location || 'Dépôt Thiès',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapStockMovement(
  row: Record<string, any>,
  itemsMap: Map<string, InventoryItem>,
  sitesMap: Map<string, Site>
): StockMovement {
  const item = itemsMap.get(row.item_id);
  const site = row.site_id ? sitesMap.get(row.site_id) : undefined;
  return {
    id: row.id,
    itemId: row.item_id,
    itemName: item?.name,
    itemSku: item?.sku,
    siteId: row.site_id || undefined,
    siteCode: site?.code,
    movementType: row.movement_type as StockMovementType,
    quantity: Number(row.quantity ?? 0),
    reason: row.reason,
    createdAt: row.created_at,
  };
}

function mapExpense(row: Record<string, any>, sitesMap: Map<string, Site>): Expense {
  const site = row.site_id ? sitesMap.get(row.site_id) : undefined;
  return {
    id: row.id,
    category: row.category,
    description: row.description,
    amount: Number(row.amount),
    siteId: row.site_id || undefined,
    siteName: site?.name,
    paidTo: row.paid_to,
    paymentMethod: row.payment_method,
    date: row.expense_date,
    createdAt: row.created_at,
  };
}

function mapPayment(
  row: Record<string, any>,
  quotesMap: Map<string, Quote>,
  clientsMap: Map<string, Client>
): Payment {
  const quote = row.quote_id ? quotesMap.get(row.quote_id) : undefined;
  const client = row.client_id ? clientsMap.get(row.client_id) : undefined;
  return {
    id: row.id,
    quoteId: row.quote_id || undefined,
    clientId: row.client_id || undefined,
    quoteNumber: quote?.quoteNumber,
    clientName: client?.fullName || quote?.clientName || 'Client',
    amount: Number(row.amount),
    paymentMethod: row.payment_method,
    referenceNumber: row.reference_number,
    date: row.payment_date,
    notes: row.notes || undefined,
  };
}

function mapAccountingAccount(row: Record<string, any>): AccountingAccount {
  return {
    code: row.code,
    label: row.label,
    accountClass: Number(row.account_class),
    normalBalance: row.normal_balance,
  };
}

function mapAccountingEntry(
  row: Record<string, any>,
  accountsMap: Map<string, AccountingAccount>
): AccountingEntry {
  const account = accountsMap.get(row.account_code);
  return {
    id: row.id,
    entryDate: row.entry_date,
    journalCode: row.journal_code as JournalCode,
    accountCode: row.account_code,
    accountLabel: account?.label,
    label: row.label,
    debit: Number(row.debit ?? 0),
    credit: Number(row.credit ?? 0),
    quoteId: row.quote_id || undefined,
    expenseId: row.expense_id || undefined,
    paymentId: row.payment_id || undefined,
    createdAt: row.created_at,
  };
}

function mapDocument(row: Record<string, any>): DocumentRecord {
  return {
    id: row.id,
    title: row.title,
    category: row.category,
    relatedEntity: row.related_entity || '',
    siteId: row.site_id || undefined,
    clientId: row.client_id || undefined,
    quoteId: row.quote_id || undefined,
    partnerId: row.partner_id || undefined,
    storageBucket: row.storage_bucket || 'erp-documents',
    storagePath: row.storage_path,
    fileName: row.file_name,
    mimeType: row.mime_type || undefined,
    fileSizeKb: Number(row.file_size_kb ?? 0),
    isSharedWithPartner: Boolean(row.is_shared_with_partner),
    uploadedBy: row.uploaded_by,
    createdAt: row.created_at,
  };
}

function mapAuditLog(row: Record<string, any>): AuditLogEntry {
  return {
    id: row.id,
    timestamp: row.timestamp,
    userEmail: row.user_email,
    userRole: row.user_role,
    action: row.action,
    entityType: row.entity_type,
    entityId: row.entity_id,
    details: row.details,
  };
}

// ---------------------------------------------------------------------------
// Authentification & Profil
// ---------------------------------------------------------------------------

export async function fetchCurrentUserProfile(userId: string): Promise<UserProfile | null> {
  const client = requireClient();
  const { data, error } = await client
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data ? mapProfile(data) : null;
}

export async function updateProfileAccessDb(
  profileId: string,
  updates: {
    role: UserRole;
    isActive: boolean;
    title?: string;
    department?: string;
    partnerId?: string | null;
  },
  actor: UserProfile
): Promise<UserProfile> {
  const db = requireClient();
  const { data, error } = await db
    .from('profiles')
    .update({
      role: updates.role,
      is_active: updates.isActive,
      title: updates.title?.trim() || null,
      department: updates.department?.trim() || null,
      partner_id: updates.role === 'partner' ? updates.partnerId || null : null,
    })
    .eq('id', profileId)
    .select('*')
    .single();

  if (error) throw new Error(error.message);

  await recordAuditLog(
    actor,
    'PROFILE_ACCESS_UPDATED',
    'Profile',
    profileId,
    `Accès utilisateur ${data.email} mis à jour : rôle=${updates.role}, actif=${updates.isActive ? 'OUI' : 'NON'}.`
  );

  return mapProfile(data);
}

export async function fetchPublicCompanySettings(): Promise<CompanySettings> {
  const client = requireClient();
  const { data, error } = await client
    .from('company_settings')
    .select('*')
    .limit(1)
    .maybeSingle();

  if (error || !data) {
    return DEFAULT_COMPANY_SETTINGS;
  }
  return mapSettings(data);
}

export async function updateCompanySettings(
  next: CompanySettings,
  actor: UserProfile
): Promise<CompanySettings> {
  const client = requireClient();
  const { data, error } = await client
    .from('company_settings')
    .update({
      company_name: next.companyName,
      tagline: next.tagline,
      director_name: next.directorName,
      phone: next.phone,
      whatsapp: next.whatsapp,
      email: next.email,
      address_dakar: next.addressDakar,
      address_thies: next.addressThies,
      rccm: next.rccm,
      ninea: next.ninea,
      vat_rate_percent: next.vatRatePercent,
      banner_notice: next.bannerNotice,
      updated_by: actor.id,
    })
    .eq('singleton_key', true)
    .select('*')
    .single();

  if (error) throw new Error(error.message);

  await recordAuditLog(
    actor,
    'COMPANY_SETTINGS_UPDATED',
    'CompanySettings',
    data.id,
    `Mise à jour des paramètres de l'entreprise (${next.companyName}).`
  );

  return mapSettings(data);
}

// ---------------------------------------------------------------------------
// Soumission publique (Anonyme : INSERT uniquement sans SELECT)
// ---------------------------------------------------------------------------

export async function submitPublicLead(input: {
  fullName: string;
  phone: string;
  email?: string;
  region: string;
  locality: string;
  waterUse: Lead['waterUse'];
  estimatedDepthM: number;
  energySource: Lead['energySource'];
  requiresStorage: boolean;
  estimatedAmount: number;
  notes?: string;
}): Promise<void> {
  const client = requireClient();
  const { error } = await client.from('leads').insert({
    full_name: input.fullName,
    phone: input.phone,
    email: input.email || null,
    region: input.region,
    locality: input.locality,
    water_use: input.waterUse,
    estimated_depth_m: input.estimatedDepthM,
    energy_source: input.energySource,
    requires_storage: input.requiresStorage,
    estimated_amount: input.estimatedAmount,
    status: 'new',
    source: 'website',
    assigned_to: null,
    notes: input.notes || null,
  });

  if (error) throw new Error(error.message);
}

// ---------------------------------------------------------------------------
// Chargement complet de l'espace ERP authentifié
// ---------------------------------------------------------------------------

export interface ErpWorkspacePayload {
  settings: CompanySettings;
  profiles: UserProfile[];
  leads: Lead[];
  clients: Client[];
  quotes: Quote[];
  sites: Site[];
  siteLogs: SiteLog[];
  partners: Partner[];
  partnerInteractions: PartnerInteraction[];
  supplierOrders: SupplierOrder[];
  inventoryItems: InventoryItem[];
  stockMovements: StockMovement[];
  expenses: Expense[];
  payments: Payment[];
  accountingAccounts: AccountingAccount[];
  accountingEntries: AccountingEntry[];
  documents: DocumentRecord[];
  auditLogs: AuditLogEntry[];
}

export async function loadErpWorkspaceData(): Promise<ErpWorkspacePayload> {
  const client = requireClient();

  const [
    settingsRes,
    profilesRes,
    leadsRes,
    clientsRes,
    quotesRes,
    sitesRes,
    siteLogsRes,
    partnersRes,
    interactionsRes,
    ordersRes,
    inventoryRes,
    movementsRes,
    expensesRes,
    paymentsRes,
    accountsRes,
    entriesRes,
    documentsRes,
    auditLogsRes,
  ] = await Promise.all([
    client.from('company_settings').select('*').limit(1).maybeSingle(),
    client.from('profiles').select('*').order('created_at', { ascending: false }),
    client.from('leads').select('*').order('created_at', { ascending: false }),
    client.from('clients').select('*').order('created_at', { ascending: false }),
    client.from('quotes').select('*, quote_items(*)').order('created_at', { ascending: false }),
    client.from('sites').select('*').order('created_at', { ascending: false }),
    client.from('site_logs').select('*').order('log_date', { ascending: false }),
    client.from('partners').select('*').order('created_at', { ascending: false }),
    client.from('partner_interactions').select('*').order('interaction_date', { ascending: false }),
    client.from('supplier_orders').select('*').order('order_date', { ascending: false }),
    client.from('inventory_items').select('*').order('name', { ascending: true }),
    client.from('stock_movements').select('*').order('created_at', { ascending: false }).limit(200),
    client.from('expenses').select('*').order('expense_date', { ascending: false }),
    client.from('payments').select('*').order('payment_date', { ascending: false }),
    client.from('accounting_accounts').select('*').order('code', { ascending: true }),
    client.from('accounting_entries').select('*').order('entry_date', { ascending: false }).limit(300),
    client.from('documents').select('*').order('created_at', { ascending: false }),
    client.from('audit_logs').select('*').order('timestamp', { ascending: false }).limit(200),
  ]);

  const clientsList = (clientsRes.data || []).map(mapClient);
  const clientsMap = new Map(clientsList.map((c) => [c.id, c]));

  const quotesList = (quotesRes.data || []).map((q) => mapQuote(q, clientsMap));
  const quotesMap = new Map(quotesList.map((q) => [q.id, q]));

  const sitesList = (sitesRes.data || []).map((s) => mapSite(s, clientsMap));
  const sitesMap = new Map(sitesList.map((s) => [s.id, s]));

  const partnersList = (partnersRes.data || []).map(mapPartner);
  const partnersMap = new Map(partnersList.map((p) => [p.id, p]));

  const inventoryItemsList = (inventoryRes.data || []).map(mapInventoryItem);
  const itemsMap = new Map(inventoryItemsList.map((i) => [i.id, i]));

  const accountsList = (accountsRes.data || []).map(mapAccountingAccount);
  const accountsMap = new Map(accountsList.map((a) => [a.code, a]));

  return {
    settings: settingsRes.data ? mapSettings(settingsRes.data) : DEFAULT_COMPANY_SETTINGS,
    profiles: (profilesRes.data || []).map(mapProfile),
    leads: (leadsRes.data || []).map(mapLead),
    clients: clientsList,
    quotes: quotesList,
    sites: sitesList,
    siteLogs: (siteLogsRes.data || []).map(mapSiteLog),
    partners: partnersList,
    partnerInteractions: (interactionsRes.data || []).map(mapPartnerInteraction),
    supplierOrders: (ordersRes.data || []).map((o) => mapSupplierOrder(o, partnersMap, sitesMap)),
    inventoryItems: inventoryItemsList,
    stockMovements: (movementsRes.data || []).map((m) => mapStockMovement(m, itemsMap, sitesMap)),
    expenses: (expensesRes.data || []).map((e) => mapExpense(e, sitesMap)),
    payments: (paymentsRes.data || []).map((p) => mapPayment(p, quotesMap, clientsMap)),
    accountingAccounts: accountsList,
    accountingEntries: (entriesRes.data || []).map((e) => mapAccountingEntry(e, accountsMap)),
    documents: (documentsRes.data || []).map(mapDocument),
    auditLogs: (auditLogsRes.data || []).map(mapAuditLog),
  };
}

// ---------------------------------------------------------------------------
// Audit log & Opérations CRUD
// ---------------------------------------------------------------------------

export async function recordAuditLog(
  actor: UserProfile,
  action: string,
  entityType: string,
  entityId: string,
  details: string
): Promise<AuditLogEntry | null> {
  const client = requireClient();
  const { data, error } = await client
    .from('audit_logs')
    .insert({
      user_id: actor.id,
      user_email: actor.email,
      user_role: actor.role,
      action,
      entity_type: entityType,
      entity_id: entityId,
      details,
    })
    .select('*')
    .maybeSingle();

  if (error) {
    console.warn('Audit log non lu en retour:', error.message);
    return null;
  }
  return data ? mapAuditLog(data) : null;
}

export async function createLeadStaff(
  input: Omit<Lead, 'id' | 'createdAt' | 'updatedAt' | 'status'>,
  actor: UserProfile
): Promise<Lead> {
  const client = requireClient();
  const { data, error } = await client
    .from('leads')
    .insert({
      full_name: input.fullName,
      phone: input.phone,
      email: input.email || null,
      region: input.region,
      locality: input.locality,
      water_use: input.waterUse,
      estimated_depth_m: input.estimatedDepthM,
      energy_source: input.energySource,
      requires_storage: input.requiresStorage,
      estimated_amount: input.estimatedAmount,
      status: 'new',
      source: input.source,
      assigned_to: input.assignedTo || null,
      notes: input.notes || null,
    })
    .select('*')
    .single();

  if (error) throw new Error(error.message);
  await recordAuditLog(actor, 'LEAD_MANUAL_CREATED', 'Lead', data.id, `Création prospect : ${input.fullName} (${input.region}).`);
  return mapLead(data);
}

export async function updateLeadStatusDb(
  leadId: string,
  status: LeadStatus,
  actor: UserProfile
): Promise<Lead> {
  const client = requireClient();
  const { data, error } = await client
    .from('leads')
    .update({ status })
    .eq('id', leadId)
    .select('*')
    .single();

  if (error) throw new Error(error.message);
  await recordAuditLog(actor, 'LEAD_STATUS_UPDATED', 'Lead', leadId, `Statut prospect modifié à : ${status}.`);
  return mapLead(data);
}

export async function updateLeadDb(
  leadId: string,
  updates: {
    fullName: string;
    phone: string;
    email?: string;
    region: string;
    locality: string;
    waterUse: Lead['waterUse'];
    estimatedDepthM: number;
    energySource: Lead['energySource'];
    requiresStorage: boolean;
    estimatedAmount: number;
    status: LeadStatus;
    source: Lead['source'];
    assignedTo?: string;
    notes?: string;
  },
  actor: UserProfile
): Promise<Lead> {
  const client = requireClient();
  const { data, error } = await client
    .from('leads')
    .update({
      full_name: updates.fullName,
      phone: updates.phone,
      email: updates.email || null,
      region: updates.region,
      locality: updates.locality,
      water_use: updates.waterUse,
      estimated_depth_m: updates.estimatedDepthM,
      energy_source: updates.energySource,
      requires_storage: updates.requiresStorage,
      estimated_amount: updates.estimatedAmount,
      status: updates.status,
      source: updates.source,
      assigned_to: updates.assignedTo || null,
      notes: updates.notes || null,
    })
    .eq('id', leadId)
    .select('*')
    .single();

  if (error) throw new Error(error.message);
  await recordAuditLog(
    actor,
    'LEAD_UPDATED',
    'Lead',
    leadId,
    `Fiche prospect mise à jour : ${updates.fullName} (${updates.region}, statut=${updates.status}).`
  );
  return mapLead(data);
}

export async function convertLeadToClientDb(
  lead: Lead,
  actor: UserProfile
): Promise<{ client: Client; updatedLead: Lead }> {
  const db = requireClient();
  const { data: cliRow, error: cliErr } = await db
    .from('clients')
    .insert({
      lead_id: lead.id,
      full_name: lead.fullName,
      phone: lead.phone,
      email: lead.email || null,
      address: lead.locality,
      region: lead.region,
      client_type: lead.waterUse === 'agriculture' ? 'farmer' : 'individual',
      created_by: actor.id,
    })
    .select('*')
    .single();

  if (cliErr) throw new Error(cliErr.message);

  const updatedLead = await updateLeadStatusDb(lead.id, 'converted', actor);
  await recordAuditLog(actor, 'LEAD_CONVERTED_CLIENT', 'Client', cliRow.id, `Prospect ${lead.fullName} converti en client.`);
  return { client: mapClient(cliRow), updatedLead };
}

export async function updateClientDb(
  clientId: string,
  updates: {
    fullName: string;
    company?: string;
    phone: string;
    email?: string;
    address: string;
    region: string;
    clientType: Client['clientType'];
    ninea?: string;
  },
  actor: UserProfile
): Promise<Client> {
  const db = requireClient();
  const { data, error } = await db
    .from('clients')
    .update({
      full_name: updates.fullName,
      company: updates.company || null,
      phone: updates.phone,
      email: updates.email || null,
      address: updates.address,
      region: updates.region,
      client_type: updates.clientType,
      ninea: updates.ninea || null,
    })
    .eq('id', clientId)
    .select('*')
    .single();

  if (error) throw new Error(error.message);
  await recordAuditLog(
    actor,
    'CLIENT_UPDATED',
    'Client',
    clientId,
    `Fiche client mise à jour : ${updates.fullName}${updates.company ? ` (${updates.company})` : ''}.`
  );
  return mapClient(data);
}

export async function createQuoteDb(
  input: {
    quoteNumber: string;
    clientId: string;
    projectTitle: string;
    region: string;
    taxRatePercent: number;
    validityDays: number;
    notes: string;
    items: Array<{ description: string; quantity: number; unit: string; unitPrice: number }>;
  },
  clientsList: Client[],
  actor: UserProfile
): Promise<Quote> {
  const db = requireClient();
  const { data: quoteRow, error: quoteErr } = await db
    .from('quotes')
    .insert({
      quote_number: input.quoteNumber,
      client_id: input.clientId,
      project_title: input.projectTitle,
      region: input.region,
      status: 'draft',
      tax_rate_percent: input.taxRatePercent,
      validity_days: input.validityDays,
      notes: input.notes,
      created_by_id: actor.id,
      created_by: actor.name,
    })
    .select('*')
    .single();

  if (quoteErr) {
    if (quoteErr.code === '23505') {
      throw new Error(
        `Le numéro de devis ${input.quoteNumber} existe déjà en base. Veuillez rafraîchir et réessayer.`
      );
    }
    throw new Error(quoteErr.message);
  }

  const itemPayloads = input.items.map((it, idx) => ({
    quote_id: quoteRow.id,
    description: it.description,
    quantity: it.quantity,
    unit: it.unit,
    unit_price: it.unitPrice,
    sort_order: idx,
  }));

  const { error: itemsErr } = await db.from('quote_items').insert(itemPayloads);
  if (itemsErr) throw new Error(itemsErr.message);

  const { data: fullQuote, error: fetchErr } = await db
    .from('quotes')
    .select('*, quote_items(*)')
    .eq('id', quoteRow.id)
    .single();

  if (fetchErr) throw new Error(fetchErr.message);

  const clientsMap = new Map(clientsList.map((c) => [c.id, c]));
  const mapped = mapQuote(fullQuote, clientsMap);

  await recordAuditLog(
    actor,
    'QUOTE_CREATED',
    'Quote',
    mapped.id,
    `Création du devis ${mapped.quoteNumber} (${mapped.total.toLocaleString('fr-FR')} FCFA TTC).`
  );
  return mapped;
}

export async function updateQuoteDb(
  quoteId: string,
  updates: {
    clientId: string;
    projectTitle: string;
    region: string;
    taxRatePercent: number;
    validityDays: number;
    notes: string;
    items: Array<{ description: string; quantity: number; unit: string; unitPrice: number }>;
  },
  clientsList: Client[],
  actor: UserProfile
): Promise<Quote> {
  const db = requireClient();

  const { data: currentRow, error: checkErr } = await db
    .from('quotes')
    .select('id, quote_number, status')
    .eq('id', quoteId)
    .single();

  if (checkErr) throw new Error(checkErr.message);
  if (currentRow.status === 'accepted' || currentRow.status === 'rejected') {
    throw new Error(
      `Le devis ${currentRow.quote_number} est au statut "${currentRow.status}" et ne peut plus être modifié.`
    );
  }

  const { error: updateErr } = await db
    .from('quotes')
    .update({
      client_id: updates.clientId,
      project_title: updates.projectTitle,
      region: updates.region,
      tax_rate_percent: updates.taxRatePercent,
      validity_days: updates.validityDays,
      notes: updates.notes,
    })
    .eq('id', quoteId);

  if (updateErr) throw new Error(updateErr.message);

  const { error: delErr } = await db.from('quote_items').delete().eq('quote_id', quoteId);
  if (delErr) throw new Error(delErr.message);

  const itemPayloads = updates.items.map((it, idx) => ({
    quote_id: quoteId,
    description: it.description,
    quantity: it.quantity,
    unit: it.unit,
    unit_price: it.unitPrice,
    sort_order: idx,
  }));

  const { error: insErr } = await db.from('quote_items').insert(itemPayloads);
  if (insErr) throw new Error(insErr.message);

  const { data: fullQuote, error: fetchErr } = await db
    .from('quotes')
    .select('*, quote_items(*)')
    .eq('id', quoteId)
    .single();

  if (fetchErr) throw new Error(fetchErr.message);

  const clientsMap = new Map(clientsList.map((c) => [c.id, c]));
  const mapped = mapQuote(fullQuote, clientsMap);

  await recordAuditLog(
    actor,
    'QUOTE_UPDATED',
    'Quote',
    mapped.id,
    `Modification du devis ${mapped.quoteNumber} (${mapped.items.length} lignes, ${mapped.total.toLocaleString('fr-FR')} FCFA TTC).`
  );
  return mapped;
}

export async function updateQuoteStatusDb(
  quoteId: string,
  status: QuoteStatus,
  clientsList: Client[],
  actor: UserProfile
): Promise<Quote> {
  const db = requireClient();
  const { data, error } = await db
    .from('quotes')
    .update({ status })
    .eq('id', quoteId)
    .select('*, quote_items(*)')
    .single();

  if (error) throw new Error(error.message);
  await recordAuditLog(actor, 'QUOTE_STATUS_CHANGED', 'Quote', quoteId, `Statut du devis modifié à : ${status}.`);
  const clientsMap = new Map(clientsList.map((c) => [c.id, c]));
  return mapQuote(data, clientsMap);
}

export async function createSiteDb(
  input: {
    quoteId?: string;
    code: string;
    name: string;
    clientId: string;
    region: string;
    locality: string;
    targetDepthM: number;
    startDate: string;
    supervisorName: string;
    notes: string;
  },
  clientsList: Client[],
  actor: UserProfile
): Promise<Site> {
  const db = requireClient();
  const { data, error } = await db
    .from('sites')
    .insert({
      quote_id: input.quoteId || null,
      code: input.code,
      name: input.name,
      client_id: input.clientId,
      region: input.region,
      locality: input.locality,
      status: 'scheduled',
      target_depth_m: input.targetDepthM,
      drilled_depth_m: 0,
      flow_rate_m3h: 0,
      start_date: input.startDate,
      supervisor_id: actor.id,
      supervisor_name: input.supervisorName,
      notes: input.notes,
    })
    .select('*')
    .single();

  if (error) throw new Error(error.message);
  await recordAuditLog(actor, 'SITE_OPENED', 'Site', data.id, `Ouverture du chantier ${input.code} (${input.name}).`);
  const clientsMap = new Map(clientsList.map((c) => [c.id, c]));
  return mapSite(data, clientsMap);
}

export async function updateSiteStatusDb(
  siteId: string,
  status: SiteStatus,
  clientsList: Client[],
  actor: UserProfile
): Promise<Site> {
  const db = requireClient();
  const { data, error } = await db
    .from('sites')
    .update({ status })
    .eq('id', siteId)
    .select('*')
    .single();

  if (error) throw new Error(error.message);
  await recordAuditLog(actor, 'SITE_STATUS_CHANGED', 'Site', siteId, `Statut du chantier modifié à : ${status}.`);
  const clientsMap = new Map(clientsList.map((c) => [c.id, c]));
  return mapSite(data, clientsMap);
}

export async function addSiteLogDb(
  input: {
    site: Site;
    workDone: string;
    drilledDepthTodayM: number;
    flowMeasuredM3h?: number;
    challenges?: string;
    nextSteps?: string;
  },
  clientsList: Client[],
  actor: UserProfile
): Promise<{ log: SiteLog; updatedSite: Site }> {
  const db = requireClient();
  const { data: logRow, error: logErr } = await db
    .from('site_logs')
    .insert({
      site_id: input.site.id,
      author_id: actor.id,
      author_name: actor.name,
      log_date: new Date().toISOString().split('T')[0],
      work_done: input.workDone,
      drilled_depth_today_m: input.drilledDepthTodayM,
      flow_measured_m3h: input.flowMeasuredM3h && input.flowMeasuredM3h > 0 ? input.flowMeasuredM3h : null,
      challenges: input.challenges || null,
      next_steps: input.nextSteps || null,
    })
    .select('*')
    .single();

  if (logErr) throw new Error(logErr.message);

  const nextDepth = Math.min(
    input.site.targetDepthM,
    input.site.drilledDepthM + Number(input.drilledDepthTodayM || 0)
  );
  const nextFlow =
    input.flowMeasuredM3h && input.flowMeasuredM3h > 0
      ? input.flowMeasuredM3h
      : input.site.flowRateM3h;

  const { data: siteRow, error: siteErr } = await db
    .from('sites')
    .update({
      drilled_depth_m: nextDepth,
      flow_rate_m3h: nextFlow,
    })
    .eq('id', input.site.id)
    .select('*')
    .single();

  if (siteErr) throw new Error(siteErr.message);

  await recordAuditLog(
    actor,
    'SITE_LOG_ENTRY',
    'SiteLog',
    logRow.id,
    `Journal de chantier ${input.site.code} : +${input.drilledDepthTodayM}m forés.`
  );

  const clientsMap = new Map(clientsList.map((c) => [c.id, c]));
  return { log: mapSiteLog(logRow), updatedSite: mapSite(siteRow, clientsMap) };
}

export async function createPartnerDb(
  input: Omit<Partner, 'id' | 'createdAt' | 'updatedAt'>,
  actor: UserProfile
): Promise<Partner> {
  const db = requireClient();
  const { data, error } = await db
    .from('partners')
    .insert({
      company_name: input.companyName,
      category: input.category,
      contact_person: input.contactPerson,
      phone: input.phone,
      email: input.email,
      region: input.region,
      status: input.status,
      verified_qualifications: input.verifiedQualifications,
      notes: input.notes,
      contract_ref: input.contractRef || null,
      created_by: actor.id,
    })
    .select('*')
    .single();

  if (error) throw new Error(error.message);
  await recordAuditLog(actor, 'PARTNER_ADDED', 'Partner', data.id, `Nouveau partenaire inscrit : ${input.companyName}.`);
  return mapPartner(data);
}

export async function updatePartnerStatusDb(
  partnerId: string,
  status: PartnerStatus,
  actor: UserProfile
): Promise<Partner> {
  const db = requireClient();
  const { data, error } = await db
    .from('partners')
    .update({ status })
    .eq('id', partnerId)
    .select('*')
    .single();

  if (error) throw new Error(error.message);
  await recordAuditLog(actor, 'PARTNER_STATUS_CHANGED', 'Partner', partnerId, `Statut partenaire mis à jour : ${status}.`);
  return mapPartner(data);
}

export async function createPartnerInteractionDb(
  input: {
    partnerId: string;
    interactionType: PartnerInteraction['interactionType'];
    summary: string;
    nextAction?: string;
    date: string;
  },
  actor: UserProfile
): Promise<PartnerInteraction> {
  const db = requireClient();
  const { data, error } = await db
    .from('partner_interactions')
    .insert({
      partner_id: input.partnerId,
      author_id: actor.id,
      author_name: actor.name,
      interaction_type: input.interactionType,
      summary: input.summary,
      next_action: input.nextAction || null,
      interaction_date: input.date,
    })
    .select('*')
    .single();

  if (error) throw new Error(error.message);
  await recordAuditLog(
    actor,
    'PARTNER_INTERACTION_LOGGED',
    'PartnerInteraction',
    data.id,
    `Échange partenaire (${input.interactionType}) : ${input.summary.slice(0, 80)}.`
  );
  return mapPartnerInteraction(data);
}

export async function createInventoryItemDb(
  input: {
    sku: string;
    name: string;
    category: string;
    unit: string;
    quantityOnHand: number;
    minThreshold: number;
    unitCost: number;
    warehouseLocation: string;
  },
  actor: UserProfile
): Promise<InventoryItem> {
  const db = requireClient();
  const { data, error } = await db
    .from('inventory_items')
    .insert({
      sku: input.sku,
      name: input.name,
      category: input.category,
      unit: input.unit,
      quantity_on_hand: input.quantityOnHand,
      min_threshold: input.minThreshold,
      unit_cost: input.unitCost,
      warehouse_location: input.warehouseLocation,
    })
    .select('*')
    .single();

  if (error) throw new Error(error.message);
  await recordAuditLog(
    actor,
    'INVENTORY_ITEM_CREATED',
    'InventoryItem',
    data.id,
    `Article créé en stock : ${input.sku} - ${input.name} (${input.quantityOnHand} ${input.unit}).`
  );
  return mapInventoryItem(data);
}

export async function recordStockMovementDb(
  input: {
    itemId: string;
    siteId?: string;
    movementType: StockMovementType;
    quantity: number;
    reason: string;
  },
  itemsList: InventoryItem[],
  sitesList: Site[],
  actor: UserProfile
): Promise<{ movement: StockMovement; updatedItem: InventoryItem }> {
  const db = requireClient();
  const { data: movRow, error: movErr } = await db
    .from('stock_movements')
    .insert({
      item_id: input.itemId,
      site_id: input.siteId || null,
      movement_type: input.movementType,
      quantity: input.quantity,
      reason: input.reason,
      recorded_by: actor.id,
    })
    .select('*')
    .single();

  if (movErr) throw new Error(movErr.message);

  // Re-fetch updated item after PostgreSQL trigger trg_apply_stock_movement
  const { data: itemRow, error: itemErr } = await db
    .from('inventory_items')
    .select('*')
    .eq('id', input.itemId)
    .single();

  if (itemErr) throw new Error(itemErr.message);

  const updatedItem = mapInventoryItem(itemRow);
  const nextItems = itemsList.map((i) => (i.id === updatedItem.id ? updatedItem : i));
  const itemsMap = new Map(nextItems.map((i) => [i.id, i]));
  const sitesMap = new Map(sitesList.map((s) => [s.id, s]));

  await recordAuditLog(
    actor,
    'STOCK_MOVEMENT_RECORDED',
    'StockMovement',
    movRow.id,
    `Mouvement stock (${input.movementType}) sur ${updatedItem.sku} : ${input.quantity} ${updatedItem.unit} (${input.reason}).`
  );

  return {
    movement: mapStockMovement(movRow, itemsMap, sitesMap),
    updatedItem,
  };
}

export async function createSupplierOrderDb(
  input: {
    orderNumber: string;
    partnerId: string;
    siteId?: string;
    category: string;
    itemsSummary: string;
    amount: number;
    expectedDeliveryDate?: string;
  },
  partnersList: Partner[],
  sitesList: Site[],
  actor: UserProfile
): Promise<SupplierOrder> {
  const db = requireClient();
  const { data, error } = await db
    .from('supplier_orders')
    .insert({
      order_number: input.orderNumber,
      partner_id: input.partnerId,
      site_id: input.siteId || null,
      category: input.category,
      items_summary: input.itemsSummary,
      amount: input.amount,
      status: 'draft',
      order_date: new Date().toISOString().split('T')[0],
      expected_delivery_date: input.expectedDeliveryDate || null,
      created_by: actor.id,
    })
    .select('*')
    .single();

  if (error) throw new Error(error.message);

  await recordAuditLog(
    actor,
    'SUPPLIER_ORDER_CREATED',
    'SupplierOrder',
    data.id,
    `Bon de commande fournisseur ${input.orderNumber} créé (${input.amount.toLocaleString('fr-FR')} FCFA).`
  );

  const partnersMap = new Map(partnersList.map((p) => [p.id, p]));
  const sitesMap = new Map(sitesList.map((s) => [s.id, s]));
  return mapSupplierOrder(data, partnersMap, sitesMap);
}

export async function updateSupplierOrderStatusDb(
  orderId: string,
  status: SupplierOrderStatus,
  partnersList: Partner[],
  sitesList: Site[],
  actor: UserProfile
): Promise<SupplierOrder> {
  const db = requireClient();
  const { data, error } = await db
    .from('supplier_orders')
    .update({ status })
    .eq('id', orderId)
    .select('*')
    .single();

  if (error) throw new Error(error.message);

  await recordAuditLog(
    actor,
    'SUPPLIER_ORDER_STATUS_CHANGED',
    'SupplierOrder',
    orderId,
    `Statut commande fournisseur ${data.order_number} modifié à : ${status}.`
  );

  const partnersMap = new Map(partnersList.map((p) => [p.id, p]));
  const sitesMap = new Map(sitesList.map((s) => [s.id, s]));
  return mapSupplierOrder(data, partnersMap, sitesMap);
}

export async function createExpenseDb(
  input: {
    category: Expense['category'];
    description: string;
    amount: number;
    siteId?: string;
    paidTo: string;
    paymentMethod: Expense['paymentMethod'];
  },
  sitesList: Site[],
  actor: UserProfile
): Promise<Expense> {
  const db = requireClient();
  const { data, error } = await db
    .from('expenses')
    .insert({
      site_id: input.siteId || null,
      category: input.category,
      description: input.description,
      amount: input.amount,
      paid_to: input.paidTo,
      payment_method: input.paymentMethod,
      expense_date: new Date().toISOString().split('T')[0],
      created_by_id: actor.id,
    })
    .select('*')
    .single();

  if (error) throw new Error(error.message);
  await recordAuditLog(
    actor,
    'EXPENSE_REGISTERED',
    'Expense',
    data.id,
    `Dépense enregistrée : ${input.amount.toLocaleString('fr-FR')} FCFA (${input.description}).`
  );
  const sitesMap = new Map(sitesList.map((s) => [s.id, s]));
  return mapExpense(data, sitesMap);
}

export async function createPaymentDb(
  input: {
    quoteId?: string;
    clientId: string;
    amount: number;
    paymentMethod: Payment['paymentMethod'];
    referenceNumber: string;
    notes?: string;
  },
  quotesList: Quote[],
  clientsList: Client[],
  actor: UserProfile
): Promise<Payment> {
  const db = requireClient();
  const { data, error } = await db
    .from('payments')
    .insert({
      quote_id: input.quoteId || null,
      client_id: input.clientId,
      amount: input.amount,
      payment_method: input.paymentMethod,
      reference_number: input.referenceNumber,
      payment_date: new Date().toISOString().split('T')[0],
      notes: input.notes || null,
      recorded_by_id: actor.id,
    })
    .select('*')
    .single();

  if (error) throw new Error(error.message);
  await recordAuditLog(
    actor,
    'PAYMENT_RECEIVED',
    'Payment',
    data.id,
    `Encaissement reçu (${input.amount.toLocaleString('fr-FR')} FCFA, réf. ${input.referenceNumber}).`
  );
  const quotesMap = new Map(quotesList.map((q) => [q.id, q]));
  const clientsMap = new Map(clientsList.map((c) => [c.id, c]));
  return mapPayment(data, quotesMap, clientsMap);
}

export async function createOhadaDoubleEntryDb(
  input: {
    entryDate: string;
    journalCode: JournalCode;
    lines: Array<{ accountCode: string; label: string; debit: number; credit: number }>;
  },
  accountsList: AccountingAccount[],
  actor: UserProfile
): Promise<AccountingEntry[]> {
  const db = requireClient();
  const payloads = input.lines.map((line) => ({
    entry_date: input.entryDate,
    journal_code: input.journalCode,
    account_code: line.accountCode,
    label: line.label,
    debit: line.debit,
    credit: line.credit,
    created_by: actor.id,
  }));

  const { data, error } = await db.from('accounting_entries').insert(payloads).select('*');
  if (error) throw new Error(error.message);

  const totalAmount = input.lines.reduce((acc, l) => acc + l.debit, 0);
  await recordAuditLog(
    actor,
    'OHADA_ENTRY_POSTED',
    'AccountingEntry',
    data[0]?.id || 'batch',
    `Écriture comptable OHADA (${input.journalCode}) : ${input.lines.length} lignes équilibrées (${totalAmount.toLocaleString('fr-FR')} FCFA).`
  );

  const accountsMap = new Map(accountsList.map((a) => [a.code, a]));
  return (data || []).map((row) => mapAccountingEntry(row, accountsMap));
}

export async function uploadDocumentDb(
  file: File,
  meta: {
    title: string;
    category: DocumentRecord['category'];
    relatedEntity: string;
  },
  actor: UserProfile
): Promise<DocumentRecord> {
  const db = requireClient();
  const safeBaseName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const storagePath = `${meta.category}/${Date.now()}_${safeBaseName}`;

  const { error: uploadErr } = await db.storage
    .from('erp-documents')
    .upload(storagePath, file, {
      contentType: file.type || 'application/octet-stream',
      upsert: false,
    });

  if (uploadErr) throw new Error(uploadErr.message);

  const sizeKb = Math.max(1, Math.round(file.size / 1024));
  const { data: docRow, error: docErr } = await db
    .from('documents')
    .insert({
      title: meta.title,
      category: meta.category,
      related_entity: meta.relatedEntity,
      storage_bucket: 'erp-documents',
      storage_path: storagePath,
      file_name: file.name,
      mime_type: file.type || null,
      file_size_kb: sizeKb,
      uploaded_by_id: actor.id,
      uploaded_by: actor.name,
    })
    .select('*')
    .single();

  if (docErr) {
    await db.storage.from('erp-documents').remove([storagePath]);
    throw new Error(docErr.message);
  }

  await recordAuditLog(
    actor,
    'DOCUMENT_UPLOADED',
    'Document',
    docRow.id,
    `Document archivé : "${meta.title}" (${file.name}, ${sizeKb} Ko).`
  );
  return mapDocument(docRow);
}

export async function getSignedDocumentUrl(doc: DocumentRecord): Promise<string> {
  const db = requireClient();
  if (!doc.storagePath) {
    throw new Error('Aucun fichier associé dans le coffre-fort.');
  }
  const { data, error } = await db.storage
    .from(doc.storageBucket || 'erp-documents')
    .createSignedUrl(doc.storagePath, 120);

  if (error || !data?.signedUrl) {
    throw new Error(error?.message || 'Impossible de générer le lien sécurisé.');
  }
  return data.signedUrl;
}
