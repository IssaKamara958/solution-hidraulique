/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Données de démonstration strictement isolées.
 * Utilisées uniquement en mode hors-ligne local si Supabase n'est pas configuré.
 */

import {
  UserProfile,
  Lead,
  Client,
  Quote,
  Site,
  SiteLog,
  Partner,
  PartnerInteraction,
  SupplierOrder,
  InventoryItem,
  StockMovement,
  Expense,
  Payment,
  AccountingAccount,
  AccountingEntry,
  DocumentRecord,
  AuditLogEntry,
} from '../types';

export const DEMO_PROFILES: UserProfile[] = [
  {
    id: 'demo-usr-1',
    name: 'Adama Touré (Démo)',
    email: 'adama.toure@adamatoure-forage.sn',
    role: 'director',
    phone: '+221 77 470 97 18',
    title: 'Directeur Général & Fondateur',
    department: 'Direction Générale',
    isActive: true,
  },
];

export const DEMO_LEADS: Lead[] = [
  {
    id: 'lead-demo-101',
    fullName: 'Exemple Prospect Maraîcher',
    phone: '+221 77 000 00 01',
    region: 'Thiès',
    locality: 'Zone des Niayes',
    waterUse: 'agriculture',
    estimatedDepthM: 35,
    energySource: 'solar',
    requiresStorage: true,
    notes: 'Donnée de démonstration locale uniquement.',
    estimatedAmount: 3850000,
    status: 'new',
    source: 'website',
    createdAt: '2026-04-02T10:15:00Z',
    updatedAt: '2026-04-02T10:15:00Z',
  },
];

export const DEMO_CLIENTS: Client[] = [];
export const DEMO_QUOTES: Quote[] = [];
export const DEMO_SITES: Site[] = [];
export const DEMO_SITE_LOGS: SiteLog[] = [];
export const DEMO_PARTNERS: Partner[] = [];
export const DEMO_PARTNER_INTERACTIONS: PartnerInteraction[] = [];
export const DEMO_SUPPLIER_ORDERS: SupplierOrder[] = [];
export const DEMO_INVENTORY_ITEMS: InventoryItem[] = [];
export const DEMO_STOCK_MOVEMENTS: StockMovement[] = [];
export const DEMO_EXPENSES: Expense[] = [];
export const DEMO_PAYMENTS: Payment[] = [];
export const DEMO_ACCOUNTING_ACCOUNTS: AccountingAccount[] = [
  { code: '401', label: "Fournisseurs d'exploitation", accountClass: 4, normalBalance: 'credit' },
  { code: '411', label: 'Clients forages & prestations', accountClass: 4, normalBalance: 'debit' },
  { code: '443', label: 'TVA facturée (18%)', accountClass: 4, normalBalance: 'credit' },
  { code: '445', label: 'TVA récupérable', accountClass: 4, normalBalance: 'debit' },
  { code: '521', label: 'Banques locales (FCFA)', accountClass: 5, normalBalance: 'debit' },
  { code: '571', label: 'Caisse & Mobile Money (Wave / Orange Money)', accountClass: 5, normalBalance: 'debit' },
  { code: '601', label: 'Achats de matières et fournitures (tubages, pompes)', accountClass: 6, normalBalance: 'debit' },
  { code: '604', label: 'Carburants et lubrifiants chantiers', accountClass: 6, normalBalance: 'debit' },
  { code: '624', label: 'Transports et déplacements équipes', accountClass: 6, normalBalance: 'debit' },
  { code: '661', label: 'Rémunérations personnel et équipes forage', accountClass: 6, normalBalance: 'debit' },
  { code: '701', label: 'Ventes de travaux de forage et équipements hydrauliques', accountClass: 7, normalBalance: 'credit' },
  { code: '706', label: 'Prestations de services et maintenance hydraulique', accountClass: 7, normalBalance: 'credit' },
];
export const DEMO_ACCOUNTING_ENTRIES: AccountingEntry[] = [];
export const DEMO_DOCUMENTS: DocumentRecord[] = [];
export const DEMO_AUDIT_LOGS: AuditLogEntry[] = [];
