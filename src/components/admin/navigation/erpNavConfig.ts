/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  LayoutDashboard,
  Users,
  FileSpreadsheet,
  HardHat,
  Package,
  Banknote,
  Handshake,
  FolderArchive,
  UserCog,
  History,
  Settings,
} from 'lucide-react';
import {
  AuditLogEntry,
  Client,
  DocumentRecord,
  InventoryItem,
  Lead,
  Partner,
  Quote,
  Site,
  SupplierOrder,
  UserProfile,
  UserRole,
} from '../../../types';
import { AdminTabId, canAccessTab } from '../../../services/permissions';
import { StatusTone } from '../../ui/StatusBadge';

export type ErpNavGroupId = 'pilotage' | 'commercial' | 'operations' | 'gouvernance';

export interface ErpNavItemConfig {
  id: AdminTabId;
  label: string;
  shortLabel: string;
  description: string;
  group: ErpNavGroupId;
  icon: React.ComponentType<{ className?: string }>;
  keywords: string[];
}

export interface ErpNavGroupConfig {
  id: ErpNavGroupId;
  label: string;
  items: ErpNavItemConfig[];
}

export const ERP_NAV_GROUPS: Array<{ id: ErpNavGroupId; label: string }> = [
  { id: 'pilotage', label: 'Pilotage' },
  { id: 'commercial', label: 'Commercial & Clients' },
  { id: 'operations', label: 'Opérations & Logistique' },
  { id: 'gouvernance', label: 'Finance & Gouvernance' },
];

export const ERP_NAV_ITEMS: ErpNavItemConfig[] = [
  {
    id: 'dashboard',
    label: 'Tableau de bord',
    shortLabel: 'Accueil',
    description: 'Vue synthétique des indicateurs et activités',
    group: 'pilotage',
    icon: LayoutDashboard,
    keywords: ['kpi', 'synthese', 'pilotage', 'accueil'],
  },
  {
    id: 'crm',
    label: 'CRM & Prospects',
    shortLabel: 'CRM',
    description: 'Demandes clients, qualification et fiches',
    group: 'commercial',
    icon: Users,
    keywords: ['leads', 'prospects', 'clients', 'whatsapp'],
  },
  {
    id: 'quotes',
    label: 'Devis & Facturation',
    shortLabel: 'Devis',
    description: 'Chiffrages techniques, statuts et impression',
    group: 'commercial',
    icon: FileSpreadsheet,
    keywords: ['devis', 'proforma', 'facture', 'impression'],
  },
  {
    id: 'partners',
    label: 'Réseau Partenaires',
    shortLabel: 'Partenaires',
    description: 'Fournisseurs, coopératives et bureaux d’études',
    group: 'commercial',
    icon: Handshake,
    keywords: ['fournisseurs', 'cooperatives', 'partenariats'],
  },
  {
    id: 'sites',
    label: 'Chantiers & Forages',
    shortLabel: 'Chantiers',
    description: 'Suivi terrain, profondeurs, débits et journaux',
    group: 'operations',
    icon: HardHat,
    keywords: ['forage', 'chantier', 'terrain', 'pompage', 'debit'],
  },
  {
    id: 'logistics',
    label: 'Stocks & Commandes',
    shortLabel: 'Stocks',
    description: 'Inventaire matériel, seuils critiques et achats',
    group: 'operations',
    icon: Package,
    keywords: ['inventaire', 'tubage', 'pvc', 'pompe', 'commandes'],
  },
  {
    id: 'documents',
    label: 'Documents & Contrats',
    shortLabel: 'Docs',
    description: 'Coffre-fort documentaire et archives techniques',
    group: 'operations',
    icon: FolderArchive,
    keywords: ['pdf', 'contrat', 'etude', 'archive'],
  },
  {
    id: 'finances',
    label: 'Finances & OHADA',
    shortLabel: 'Finances',
    description: 'Dépenses, encaissements et écritures comptables',
    group: 'gouvernance',
    icon: Banknote,
    keywords: ['comptabilite', 'ohada', 'depenses', 'paiements', 'tresorerie'],
  },
  {
    id: 'team',
    label: 'Équipe & Accès',
    shortLabel: 'Équipe',
    description: 'Collaborateurs, rôles RBAC et activations',
    group: 'gouvernance',
    icon: UserCog,
    keywords: ['utilisateurs', 'roles', 'rbac', 'collaborateurs'],
  },
  {
    id: 'audit',
    label: "Journal d'Audit",
    shortLabel: 'Audit',
    description: 'Traçabilité horodatée des actions système',
    group: 'gouvernance',
    icon: History,
    keywords: ['logs', 'securite', 'historique', 'tracabilite'],
  },
  {
    id: 'settings',
    label: 'Paramètres Entreprise',
    shortLabel: 'Paramètres',
    description: 'Coordonnées officielles, fiscalité et thème',
    group: 'gouvernance',
    icon: Settings,
    keywords: ['configuration', 'telephone', 'whatsapp', 'email', 'theme'],
  },
];

export function getAllowedNavItems(role: UserRole): ErpNavItemConfig[] {
  return ERP_NAV_ITEMS.filter((item) => canAccessTab(role, item.id));
}

export function getGroupedNavItems(role: UserRole): ErpNavGroupConfig[] {
  const allowed = getAllowedNavItems(role);
  return ERP_NAV_GROUPS.map((group) => ({
    ...group,
    items: allowed.filter((item) => item.group === group.id),
  })).filter((group) => group.items.length > 0);
}

export interface ErpNavigationData {
  leads?: Lead[];
  clients?: Client[];
  quotes?: Quote[];
  sites?: Site[];
  inventoryItems?: InventoryItem[];
  supplierOrders?: SupplierOrder[];
  partners?: Partner[];
  documents?: DocumentRecord[];
  profiles?: UserProfile[];
  auditLogs?: AuditLogEntry[];
}

export interface GlobalSearchResultItem {
  id: string;
  title: string;
  subtitle: string;
  categoryLabel: string;
  targetTab: AdminTabId;
  badgeText?: string;
}

export function buildGlobalSearchResults(
  rawQuery: string,
  role: UserRole,
  data?: ErpNavigationData
): GlobalSearchResultItem[] {
  const q = rawQuery.trim().toLowerCase();
  const results: GlobalSearchResultItem[] = [];
  const allowedModules = getAllowedNavItems(role);

  // 1. Modules autorisés
  for (const mod of allowedModules) {
    const haystack = `${mod.label} ${mod.description} ${mod.keywords.join(' ')}`.toLowerCase();
    if (!q || haystack.includes(q)) {
      results.push({
        id: `mod-${mod.id}`,
        title: mod.label,
        subtitle: mod.description,
        categoryLabel: 'Module ERP',
        targetTab: mod.id,
        badgeText: 'Aller au module',
      });
    }
  }

  if (!data || !q) {
    return results.slice(0, 12);
  }

  const pushRecord = (item: GlobalSearchResultItem) => {
    if (results.length < 24) results.push(item);
  };

  // 2. Données déjà chargées, strictement filtrées par canAccessTab
  if (canAccessTab(role, 'crm')) {
    for (const lead of data.leads ?? []) {
      const hay = `${lead.fullName} ${lead.phone} ${lead.region} ${lead.locality} ${lead.notes || ''}`.toLowerCase();
      if (hay.includes(q)) {
        pushRecord({
          id: `lead-${lead.id}`,
          title: lead.fullName,
          subtitle: `${lead.region} · ${lead.locality} · ${lead.phone}`,
          categoryLabel: 'Prospect CRM',
          targetTab: 'crm',
          badgeText: lead.status,
        });
      }
    }
    for (const client of data.clients ?? []) {
      const hay = `${client.fullName} ${client.company || ''} ${client.phone} ${client.region} ${client.address}`.toLowerCase();
      if (hay.includes(q)) {
        pushRecord({
          id: `client-${client.id}`,
          title: client.company ? `${client.company} (${client.fullName})` : client.fullName,
          subtitle: `${client.region} · ${client.phone}`,
          categoryLabel: 'Client',
          targetTab: 'crm',
        });
      }
    }
  }

  if (canAccessTab(role, 'quotes')) {
    for (const quote of data.quotes ?? []) {
      const hay = `${quote.quoteNumber} ${quote.clientName} ${quote.projectTitle} ${quote.region}`.toLowerCase();
      if (hay.includes(q)) {
        pushRecord({
          id: `quote-${quote.id}`,
          title: `${quote.quoteNumber} — ${quote.clientName}`,
          subtitle: `${quote.projectTitle} · ${quote.total.toLocaleString('fr-FR')} FCFA`,
          categoryLabel: 'Devis',
          targetTab: 'quotes',
          badgeText: quote.status,
        });
      }
    }
  }

  if (canAccessTab(role, 'sites')) {
    for (const site of data.sites ?? []) {
      const hay = `${site.code} ${site.name} ${site.clientName} ${site.region} ${site.locality} ${site.supervisorName}`.toLowerCase();
      if (hay.includes(q)) {
        pushRecord({
          id: `site-${site.id}`,
          title: `${site.code} · ${site.name}`,
          subtitle: `${site.region} (${site.locality}) · ${site.drilledDepthM}/${site.targetDepthM} m`,
          categoryLabel: 'Chantier',
          targetTab: 'sites',
          badgeText: site.status,
        });
      }
    }
  }

  if (canAccessTab(role, 'logistics')) {
    for (const item of data.inventoryItems ?? []) {
      const hay = `${item.sku} ${item.name} ${item.category} ${item.warehouseLocation}`.toLowerCase();
      if (hay.includes(q)) {
        pushRecord({
          id: `inv-${item.id}`,
          title: `${item.sku} — ${item.name}`,
          subtitle: `${item.quantityOnHand} ${item.unit} · ${item.warehouseLocation}`,
          categoryLabel: 'Stock',
          targetTab: 'logistics',
        });
      }
    }
    for (const order of data.supplierOrders ?? []) {
      const hay = `${order.orderNumber} ${order.supplierName} ${order.itemsSummary} ${order.siteCode || ''}`.toLowerCase();
      if (hay.includes(q)) {
        pushRecord({
          id: `order-${order.id}`,
          title: `${order.orderNumber} — ${order.supplierName}`,
          subtitle: order.itemsSummary,
          categoryLabel: 'Commande fournisseur',
          targetTab: 'logistics',
          badgeText: order.status,
        });
      }
    }
  }

  if (canAccessTab(role, 'partners')) {
    for (const partner of data.partners ?? []) {
      const hay = `${partner.companyName} ${partner.contactPerson} ${partner.region} ${partner.phone}`.toLowerCase();
      if (hay.includes(q)) {
        pushRecord({
          id: `partner-${partner.id}`,
          title: partner.companyName,
          subtitle: `${partner.contactPerson} · ${partner.region} · ${partner.phone}`,
          categoryLabel: 'Partenaire',
          targetTab: 'partners',
          badgeText: partner.status,
        });
      }
    }
  }

  if (canAccessTab(role, 'documents')) {
    for (const doc of data.documents ?? []) {
      const hay = `${doc.title} ${doc.fileName} ${doc.relatedEntity} ${doc.category}`.toLowerCase();
      if (hay.includes(q)) {
        pushRecord({
          id: `doc-${doc.id}`,
          title: doc.title,
          subtitle: `${doc.relatedEntity} · ${doc.fileName}`,
          categoryLabel: 'Document',
          targetTab: 'documents',
        });
      }
    }
  }

  if (canAccessTab(role, 'team')) {
    for (const prof of data.profiles ?? []) {
      const hay = `${prof.name} ${prof.email} ${prof.title} ${prof.role}`.toLowerCase();
      if (hay.includes(q)) {
        pushRecord({
          id: `prof-${prof.id}`,
          title: prof.name,
          subtitle: `${prof.title} · ${prof.email}`,
          categoryLabel: 'Équipe',
          targetTab: 'team',
        });
      }
    }
  }

  return results;
}

export interface ErpNotificationRecord {
  id: string;
  title: string;
  detail: string;
  timestamp: string;
  tone: StatusTone;
  targetTab: AdminTabId;
  severityOrder: number;
}

function formatShortDate(isoDate?: string): string {
  if (!isoDate) return 'En cours';
  const dt = new Date(isoDate);
  if (Number.isNaN(dt.getTime())) return 'En cours';
  return dt.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' });
}

export function buildErpNotifications(
  role: UserRole,
  data?: ErpNavigationData
): ErpNotificationRecord[] {
  if (!data) return [];
  const list: ErpNotificationRecord[] = [];

  if (canAccessTab(role, 'sites')) {
    for (const site of data.sites ?? []) {
      if (site.status === 'paused') {
        list.push({
          id: `notif-site-paused-${site.id}`,
          title: `Chantier en pause : ${site.code}`,
          detail: `${site.name} (${site.region}) — Suivi terrain requis.`,
          timestamp: formatShortDate(site.updatedAt),
          tone: 'critical',
          targetTab: 'sites',
          severityOrder: 0,
        });
      }
    }
  }

  if (canAccessTab(role, 'logistics')) {
    for (const item of data.inventoryItems ?? []) {
      if (item.quantityOnHand <= item.minThreshold) {
        list.push({
          id: `notif-stock-low-${item.id}`,
          title: `Stock critique : ${item.name}`,
          detail: `Disponible : ${item.quantityOnHand} ${item.unit} (seuil min. ${item.minThreshold}).`,
          timestamp: item.sku,
          tone: item.quantityOnHand === 0 ? 'critical' : 'warning',
          targetTab: 'logistics',
          severityOrder: item.quantityOnHand === 0 ? 0 : 1,
        });
      }
    }
    for (const order of data.supplierOrders ?? []) {
      if (order.status === 'ordered') {
        list.push({
          id: `notif-order-${order.id}`,
          title: `Commande en attente : ${order.orderNumber}`,
          detail: `${order.supplierName} — ${order.itemsSummary}`,
          timestamp: formatShortDate(order.expectedDeliveryDate || order.orderDate),
          tone: 'info',
          targetTab: 'logistics',
          severityOrder: 2,
        });
      }
    }
  }

  if (canAccessTab(role, 'crm')) {
    for (const lead of data.leads ?? []) {
      if (lead.status === 'new') {
        list.push({
          id: `notif-lead-new-${lead.id}`,
          title: `Nouveau prospect : ${lead.fullName}`,
          detail: `${lead.region} (${lead.locality}) — À qualifier et contacter.`,
          timestamp: formatShortDate(lead.createdAt),
          tone: 'info',
          targetTab: 'crm',
          severityOrder: 1,
        });
      }
    }
  }

  if (canAccessTab(role, 'quotes')) {
    for (const quote of data.quotes ?? []) {
      if (quote.status === 'draft' || quote.status === 'negotiation') {
        list.push({
          id: `notif-quote-${quote.id}`,
          title: `Devis à suivre : ${quote.quoteNumber}`,
          detail: `${quote.clientName} — ${quote.total.toLocaleString('fr-FR')} FCFA (${quote.status}).`,
          timestamp: formatShortDate(quote.updatedAt || quote.createdAt),
          tone: 'warning',
          targetTab: 'quotes',
          severityOrder: 2,
        });
      }
    }
  }

  if (canAccessTab(role, 'partners')) {
    for (const partner of data.partners ?? []) {
      if (partner.status === 'prospect' || partner.status === 'under_review') {
        list.push({
          id: `notif-partner-${partner.id}`,
          title: `Partenaire à valider : ${partner.companyName}`,
          detail: `${partner.contactPerson} · ${partner.region}`,
          timestamp: formatShortDate(partner.updatedAt || partner.createdAt),
          tone: 'info',
          targetTab: 'partners',
          severityOrder: 3,
        });
      }
    }
  }

  return list.sort((a, b) => a.severityOrder - b.severityOrder).slice(0, 20);
}
