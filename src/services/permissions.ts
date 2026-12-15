/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { UserRole } from '../types';

export type AdminTabId =
  | 'dashboard'
  | 'crm'
  | 'quotes'
  | 'sites'
  | 'logistics'
  | 'finances'
  | 'partners'
  | 'documents'
  | 'team'
  | 'audit'
  | 'settings';

export const ROLE_LABELS: Record<UserRole, string> = {
  super_admin: 'Super Administrateur',
  director: 'Directeur Général',
  deputy_director: 'Directeur Adjoint',
  daf: 'Directeur Administratif & Financier',
  accountant: 'Comptable & Trésorier',
  sales_manager: 'Responsable Commercial',
  sales: 'Commercial & Devis',
  tech_manager: 'Responsable Technique & Chantiers',
  site_supervisor: 'Conducteur de Travaux',
  driller: 'Foreur / Technicien Terrain',
  logistics_stock: 'Responsable Logistique & Stocks',
  hr_manager: 'Responsable RH',
  auditor: 'Auditeur (Lecture Seule)',
  partner: 'Partenaire Externe',
};

const TAB_ALLOWED_ROLES: Record<AdminTabId, UserRole[]> = {
  dashboard: [
    'super_admin',
    'director',
    'deputy_director',
    'daf',
    'accountant',
    'sales_manager',
    'sales',
    'tech_manager',
    'site_supervisor',
    'driller',
    'logistics_stock',
    'hr_manager',
    'auditor',
    'partner',
  ],
  crm: ['super_admin', 'director', 'deputy_director', 'sales_manager', 'sales', 'auditor'],
  quotes: ['super_admin', 'director', 'deputy_director', 'daf', 'accountant', 'sales_manager', 'sales', 'tech_manager', 'auditor'],
  sites: ['super_admin', 'director', 'deputy_director', 'tech_manager', 'site_supervisor', 'driller', 'auditor'],
  logistics: ['super_admin', 'director', 'deputy_director', 'daf', 'accountant', 'tech_manager', 'site_supervisor', 'logistics_stock', 'auditor', 'partner'],
  finances: ['super_admin', 'director', 'deputy_director', 'daf', 'accountant', 'tech_manager', 'auditor'],
  partners: ['super_admin', 'director', 'deputy_director', 'daf', 'sales_manager', 'sales', 'tech_manager', 'logistics_stock', 'auditor', 'partner'],
  documents: [
    'super_admin',
    'director',
    'deputy_director',
    'daf',
    'accountant',
    'sales_manager',
    'sales',
    'tech_manager',
    'site_supervisor',
    'logistics_stock',
    'auditor',
    'partner',
  ],
  team: ['super_admin', 'director', 'deputy_director', 'hr_manager', 'auditor'],
  audit: ['super_admin', 'director', 'daf', 'auditor'],
  settings: ['super_admin', 'director'],
};

export function canAccessTab(role: UserRole, tab: AdminTabId): boolean {
  return TAB_ALLOWED_ROLES[tab]?.includes(role) ?? false;
}

export function getDefaultTabForRole(role: UserRole): AdminTabId {
  if (canAccessTab(role, 'dashboard')) return 'dashboard';
  const fallback = (Object.keys(TAB_ALLOWED_ROLES) as AdminTabId[]).find((tab) =>
    canAccessTab(role, tab)
  );
  return fallback || 'dashboard';
}

export type PermissionAction =
  | 'leads:write'
  | 'clients:write'
  | 'quotes:write'
  | 'sites:write'
  | 'site_logs:write'
  | 'inventory:write'
  | 'stock_movements:write'
  | 'supplier_orders:write'
  | 'expenses:write'
  | 'payments:write'
  | 'accounting:write'
  | 'partners:write'
  | 'documents:upload'
  | 'team:manage'
  | 'settings:write';

const ACTION_ALLOWED_ROLES: Record<PermissionAction, UserRole[]> = {
  'leads:write': ['super_admin', 'director', 'deputy_director', 'sales_manager', 'sales'],
  'clients:write': ['super_admin', 'director', 'deputy_director', 'sales_manager', 'sales'],
  'quotes:write': ['super_admin', 'director', 'deputy_director', 'daf', 'sales_manager', 'sales'],
  'sites:write': ['super_admin', 'director', 'deputy_director', 'tech_manager', 'site_supervisor'],
  'site_logs:write': ['super_admin', 'director', 'deputy_director', 'tech_manager', 'site_supervisor', 'driller'],
  'inventory:write': ['super_admin', 'director', 'tech_manager', 'logistics_stock'],
  'stock_movements:write': ['super_admin', 'director', 'tech_manager', 'site_supervisor', 'logistics_stock'],
  'supplier_orders:write': ['super_admin', 'director', 'deputy_director', 'daf', 'logistics_stock'],
  'expenses:write': ['super_admin', 'director', 'deputy_director', 'daf', 'accountant', 'tech_manager'],
  'payments:write': ['super_admin', 'director', 'daf', 'accountant'],
  'accounting:write': ['super_admin', 'director', 'daf', 'accountant'],
  'partners:write': ['super_admin', 'director', 'deputy_director', 'sales_manager', 'sales', 'logistics_stock'],
  'documents:upload': [
    'super_admin',
    'director',
    'deputy_director',
    'daf',
    'accountant',
    'sales_manager',
    'sales',
    'tech_manager',
    'site_supervisor',
    'driller',
    'logistics_stock',
    'hr_manager',
  ],
  'team:manage': ['super_admin', 'director'],
  'settings:write': ['super_admin', 'director'],
};

export function hasPermission(role: UserRole, action: PermissionAction): boolean {
  return ACTION_ALLOWED_ROLES[action]?.includes(role) ?? false;
}
