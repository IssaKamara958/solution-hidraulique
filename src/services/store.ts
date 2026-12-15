/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CompanySettings, AuditLogEntry, UserRole } from '../types';

export const DEFAULT_COMPANY_SETTINGS: CompanySettings = {
  companyName: 'Adama Touré Mini Forage & Solutions Hydrauliques',
  tagline: "Ingénierie de l'eau, forages productifs et pompage solaire au Sénégal",
  directorName: 'Adama Touré',
  phone: '+221 77 345 67 89',
  whatsapp: '+221774709718',
  email: 'contact@adamatoure-forage.sn',
  addressDakar: 'Route des Almadies / Yoff, Dakar, Sénégal',
  addressThies: 'Quartier Som, Route de Dakar, Thiès, Sénégal',
  rccm: 'SN.THS.2023.A.7050',
  ninea: '010841022',
  currency: 'FCFA',
  timezone: 'Africa/Dakar',
  vatRatePercent: 18,
  bannerNotice: 'Interventions rapides sur les axes Dakar, Thiès, Mbour, Fatick, Louga et Saint-Louis.',
};

export const LOCAL_STORAGE_KEYS = {
  SETTINGS: 'at_settings_v2',
  PROFILES: 'at_profiles_v1',
  LEADS: 'at_leads_v1',
  CLIENTS: 'at_clients_v1',
  QUOTES: 'at_quotes_v1',
  SITES: 'at_sites_v1',
  SITE_LOGS: 'at_site_logs_v1',
  PARTNERS: 'at_partners_v1',
  PARTNER_INTERACTIONS: 'at_partner_interactions_v1',
  SUPPLIER_ORDERS: 'at_supplier_orders_v1',
  INVENTORY_ITEMS: 'at_inventory_items_v1',
  STOCK_MOVEMENTS: 'at_stock_movements_v1',
  EXPENSES: 'at_expenses_v1',
  PAYMENTS: 'at_payments_v1',
  ACCOUNTING_ACCOUNTS: 'at_accounting_accounts_v1',
  ACCOUNTING_ENTRIES: 'at_accounting_entries_v1',
  DOCUMENTS: 'at_documents_v1',
  AUDIT_LOGS: 'at_audit_logs_v1',
};

export function getStoredData<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch (err) {
    console.warn(`Error reading key ${key} from storage:`, err);
    return fallback;
  }
}

export function saveStoredData<T>(key: string, data: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (err) {
    console.warn(`Error saving key ${key} to storage:`, err);
  }
}

export function addLocalAuditLog(
  userRole: UserRole | string,
  userEmail: string,
  action: string,
  entityType: string,
  entityId: string,
  details: string
): AuditLogEntry {
  const currentLogs = getStoredData<AuditLogEntry[]>(LOCAL_STORAGE_KEYS.AUDIT_LOGS, []);
  const newEntry: AuditLogEntry = {
    id: `aud-${Date.now()}`,
    timestamp: new Date().toISOString(),
    userEmail,
    userRole,
    action,
    entityType,
    entityId,
    details,
  };
  const updated = [newEntry, ...currentLogs.slice(0, 99)];
  saveStoredData(LOCAL_STORAGE_KEYS.AUDIT_LOGS, updated);
  return newEntry;
}
