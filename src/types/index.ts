/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 
  | 'director'      // Adama Touré (Accès total)
  | 'tech_manager'  // Responsable Technique & Chantiers
  | 'sales'         // Commercial & CRM
  | 'accountant'    // Comptable & Trésorier
  | 'partner';      // Partenaire Invité (Vue restreinte)

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone: string;
  title: string;
}

export interface CompanySettings {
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

export type PartnerStatus = 
  | 'prospect'          // Prise de contact initiale
  | 'under_review'      // En cours de vérification technique / juridique
  | 'verified'          // Critères validés
  | 'contracted';       // Accord ou contrat de partenariat actif

export interface PartnerInteraction {
  id: string;
  partnerId: string;
  authorName: string;
  interactionType: 'call' | 'meeting' | 'quote_request' | 'site_visit' | 'contract';
  summary: string;
  nextAction?: string;
  date: string;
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
  createdAt: string;
  updatedAt: string;
}

export interface SupplierOrder {
  id: string;
  orderNumber: string;
  supplierName: string;
  category: string;
  siteCode?: string;
  itemsSummary: string;
  amount: number;
  status: 'draft' | 'ordered' | 'received' | 'paid';
  orderDate: string;
}

export interface Expense {
  id: string;
  category: 'fuel' | 'equipment_parts' | 'casing_pipes' | 'labor' | 'transport' | 'analysis_lab' | 'general';
  description: string;
  amount: number;
  siteId?: string;
  siteName?: string;
  paidTo: string;
  paymentMethod: 'cash' | 'wave' | 'orange_money' | 'bank_transfer';
  date: string;
  createdAt: string;
}

export interface Payment {
  id: string;
  quoteId?: string;
  quoteNumber?: string;
  clientName: string;
  amount: number;
  paymentMethod: 'wave' | 'orange_money' | 'bank_transfer' | 'check' | 'cash';
  referenceNumber: string;
  date: string;
  notes?: string;
}

export interface DocumentRecord {
  id: string;
  title: string;
  category: 'contract' | 'hydrogeology_study' | 'water_analysis' | 'drilling_log' | 'invoice';
  relatedEntity: string;
  fileName: string;
  fileSizeKb: number;
  uploadedBy: string;
  createdAt: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  userEmail: string;
  userRole: UserRole;
  action: string;
  entityType: string;
  entityId: string;
  details: string;
}
