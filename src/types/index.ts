/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole =
  | 'super_admin'
  | 'director'
  | 'deputy_director'
  | 'daf'
  | 'accountant'
  | 'sales_manager'
  | 'sales'
  | 'tech_manager'
  | 'site_supervisor'
  | 'driller'
  | 'logistics_stock'
  | 'hr_manager'
  | 'auditor'
  | 'partner';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone: string;
  title: string;
  department?: string;
  partnerId?: string;
  isActive: boolean;
  createdAt?: string;
}

export interface CompanySettings {
  id?: string;
  companyName: string;
  tagline: string;
  directorName: string;
  phone: string;
  whatsapp: string;
  email: string;
  addressDakar: string;
  addressThies: string;
  rccm: string;
  ninea: string;
  currency: string;
  timezone?: string;
  vatRatePercent: number;
  bannerNotice: string;
}

export type LeadStatus = 'new' | 'contacted' | 'quoted' | 'converted' | 'lost';
export type WaterUse = 'domestic' | 'agriculture' | 'livestock' | 'industrial' | 'community';
export type EnergyType = 'solar' | 'grid' | 'generator' | 'hybrid';

export interface Lead {
  id: string;
  fullName: string;
  phone: string;
  email?: string;
  region: string;
  locality: string;
  waterUse: WaterUse;
  estimatedDepthM: number;
  energySource: EnergyType;
  requiresStorage: boolean;
  notes?: string;
  estimatedAmount: number;
  status: LeadStatus;
  source: 'website' | 'whatsapp' | 'referral' | 'partner' | 'direct';
  assignedTo?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Client {
  id: string;
  leadId?: string;
  fullName: string;
  company?: string;
  phone: string;
  email?: string;
  address: string;
  region: string;
  clientType: 'individual' | 'farmer' | 'enterprise' | 'community';
  ninea?: string;
  createdAt: string;
}

export type QuoteStatus = 'draft' | 'sent' | 'negotiation' | 'accepted' | 'rejected';

export interface QuoteItem {
  id: string;
  quoteId: string;
  description: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  totalPrice: number;
  sortOrder?: number;
}

export interface Quote {
  id: string;
  quoteNumber: string;
  clientId: string;
  clientName: string;
  clientPhone: string;
  projectTitle: string;
  region: string;
  status: QuoteStatus;
  subtotal: number;
  taxRatePercent: number;
  taxAmount: number;
  total: number;
  validityDays: number;
  notes: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  items: QuoteItem[];
}

export type SiteStatus = 'scheduled' | 'drilling' | 'casing' | 'pumping_test' | 'completed' | 'paused';

export interface SiteLog {
  id: string;
  siteId: string;
  authorName: string;
  logDate: string;
  workDone: string;
  challenges?: string;
  nextSteps?: string;
  flowMeasuredM3h?: number;
  drilledDepthTodayM?: number;
  createdAt: string;
}

export interface Site {
  id: string;
  quoteId?: string;
  clientId?: string;
  code: string;
  name: string;
  clientName: string;
  clientPhone: string;
  region: string;
  locality: string;
  status: SiteStatus;
  targetDepthM: number;
  drilledDepthM: number;
  flowRateM3h: number;
  waterLevelM?: number;
  startDate: string;
  completionDate?: string;
  supervisorName: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export type PartnerCategory =
  | 'equipment_supplier'
  | 'agri_coop'
  | 'study_office'
  | 'ngo_institution'
  | 'drilling_artisan';

export type PartnerStatus = 'prospect' | 'under_review' | 'verified' | 'contracted';

export interface PartnerInteraction {
  id: string;
  partnerId: string;
  authorName: string;
  interactionType: 'call' | 'meeting' | 'quote_request' | 'site_visit' | 'contract';
  summary: string;
  nextAction?: string;
  date: string;
  createdAt?: string;
}

export interface Partner {
  id: string;
  companyName: string;
  category: PartnerCategory;
  contactPerson: string;
  phone: string;
  email: string;
  status: PartnerStatus;
  region: string;
  verifiedQualifications: boolean;
  notes: string;
  contractRef?: string;
  ninea?: string;
  createdAt: string;
  updatedAt: string;
}

export type SupplierOrderStatus = 'draft' | 'ordered' | 'received' | 'paid' | 'cancelled';

export interface SupplierOrder {
  id: string;
  orderNumber: string;
  partnerId: string;
  supplierName: string;
  siteId?: string;
  siteCode?: string;
  category: string;
  itemsSummary: string;
  amount: number;
  status: SupplierOrderStatus;
  orderDate: string;
  expectedDeliveryDate?: string;
  createdAt?: string;
}

export interface InventoryItem {
  id: string;
  sku: string;
  name: string;
  category: string;
  unit: string;
  quantityOnHand: number;
  minThreshold: number;
  unitCost: number;
  warehouseLocation: string;
  createdAt: string;
  updatedAt: string;
}

export type StockMovementType = 'in' | 'out' | 'adjustment';

export interface StockMovement {
  id: string;
  itemId: string;
  itemName?: string;
  itemSku?: string;
  siteId?: string;
  siteCode?: string;
  movementType: StockMovementType;
  quantity: number;
  reason: string;
  createdAt: string;
}

export interface Expense {
  id: string;
  category: 'fuel' | 'equipment_parts' | 'casing_pipes' | 'labor' | 'transport' | 'analysis_lab' | 'general';
  description: string;
  amount: number;
  siteId?: string;
  siteName?: string;
  paidTo: string;
  paymentMethod: 'cash' | 'wave' | 'orange_money' | 'bank_transfer' | 'check';
  date: string;
  createdAt: string;
}

export interface Payment {
  id: string;
  quoteId?: string;
  clientId?: string;
  quoteNumber?: string;
  clientName: string;
  amount: number;
  paymentMethod: 'wave' | 'orange_money' | 'bank_transfer' | 'check' | 'cash';
  referenceNumber: string;
  date: string;
  notes?: string;
}

export interface AccountingAccount {
  code: string;
  label: string;
  accountClass: number;
  normalBalance: 'debit' | 'credit';
}

export type JournalCode = 'VE' | 'AC' | 'BQ' | 'CA' | 'OD';

export interface AccountingEntry {
  id: string;
  entryDate: string;
  journalCode: JournalCode;
  accountCode: string;
  accountLabel?: string;
  label: string;
  debit: number;
  credit: number;
  quoteId?: string;
  expenseId?: string;
  paymentId?: string;
  createdAt: string;
}

export interface DocumentRecord {
  id: string;
  title: string;
  category: 'contract' | 'hydrogeology_study' | 'water_analysis' | 'drilling_log' | 'invoice' | 'other';
  relatedEntity: string;
  siteId?: string;
  clientId?: string;
  quoteId?: string;
  partnerId?: string;
  storageBucket?: string;
  storagePath?: string;
  fileName: string;
  mimeType?: string;
  fileSizeKb: number;
  isSharedWithPartner?: boolean;
  uploadedBy: string;
  createdAt: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  userEmail: string;
  userRole: UserRole | string;
  action: string;
  entityType: string;
  entityId: string;
  details: string;
}

export interface QuotePrefillDraft {
  clientId: string;
  region: string;
  projectTitle: string;
  items: Array<{ description: string; quantity: number; unit: string; unitPrice: number }>;
}

export interface SitePrefillDraft {
  quoteId?: string;
  clientId: string;
  name: string;
  region: string;
  locality: string;
  targetDepthM: number;
  notes: string;
}
