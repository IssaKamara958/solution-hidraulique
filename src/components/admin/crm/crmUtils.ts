/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  AuditLogEntry,
  Client,
  DocumentRecord,
  EnergyType,
  Lead,
  LeadStatus,
  Payment,
  Quote,
  QuoteStatus,
  Site,
  SiteStatus,
  UserProfile,
  UserRole,
  WaterUse,
} from '../../../types';
import { canAccessTab } from '../../../services/permissions';
import { StatusTone } from '../../ui';

export const SENEGAL_REGIONS: string[] = [
  'Thiès',
  'Dakar',
  'Fatick',
  'Diourbel',
  'Saint-Louis',
  'Louga',
  'Kaolack',
  'Kaffrine',
  'Tambacounda',
  'Kolda',
  'Ziguinchor',
  'Sédhiou',
  'Matam',
  'Kédougou',
];

export const LEAD_STATUS_META: Record<
  LeadStatus,
  { label: string; conceptualStage: string; tone: StatusTone; stepIndex: number }
> = {
  new: {
    label: 'Nouveau prospect',
    conceptualStage: 'Qualification initiale',
    tone: 'info',
    stepIndex: 0,
  },
  contacted: {
    label: 'Contacté',
    conceptualStage: 'Étude & échange technique',
    tone: 'warning',
    stepIndex: 1,
  },
  quoted: {
    label: 'Devis transmis',
    conceptualStage: 'Proposition chiffrée envoyée',
    tone: 'warning',
    stepIndex: 2,
  },
  converted: {
    label: 'Converti client',
    conceptualStage: 'Client actif CRM',
    tone: 'nominal',
    stepIndex: 3,
  },
  lost: {
    label: 'Sans suite',
    conceptualStage: 'Opportunité clôturée sans suite',
    tone: 'critical',
    stepIndex: -1,
  },
};

export const LEAD_STAGE_STEPS: Array<{ status: LeadStatus; label: string; caption: string }> = [
  { status: 'new', label: 'Entrant', caption: 'Demande reçue' },
  { status: 'contacted', label: 'Qualification', caption: 'Échange terrain' },
  { status: 'quoted', label: 'Devis', caption: 'Offre transmise' },
  { status: 'converted', label: 'Client', caption: 'Dossier converti' },
];

export const QUOTE_STATUS_META: Record<QuoteStatus, { label: string; tone: StatusTone }> = {
  draft: { label: 'Brouillon', tone: 'neutral' },
  sent: { label: 'Envoyé au client', tone: 'info' },
  negotiation: { label: 'En négociation', tone: 'warning' },
  accepted: { label: 'Accepté / Validé', tone: 'nominal' },
  rejected: { label: 'Refusé', tone: 'critical' },
};

export const SITE_STATUS_LABELS: Record<SiteStatus, string> = {
  scheduled: 'Planifié',
  drilling: 'Foration en cours',
  casing: 'Tubage & Crépine',
  pumping_test: 'Essai de pompage',
  completed: 'Livré / Clôturé',
  paused: 'En pause',
};

export const WATER_USE_LABELS: Record<WaterUse, string> = {
  domestic: 'Domestique / Habitation',
  agriculture: 'Agriculture / Maraîchage',
  livestock: 'Élevage / Ferme',
  industrial: 'Industriel / Agro-industrie',
  community: 'Communautaire / Collectivité',
};

export const ENERGY_LABELS: Record<EnergyType, string> = {
  solar: 'Solaire autonome',
  grid: 'Réseau Senelec',
  generator: 'Groupe électrogène',
  hybrid: 'Hybride Solaire + Réseau',
};

export const SOURCE_LABELS: Record<Lead['source'], string> = {
  website: 'Site Web',
  whatsapp: 'WhatsApp',
  referral: 'Recommandation',
  partner: 'Partenaire',
  direct: 'Contact direct',
};

export const CLIENT_TYPE_LABELS: Record<Client['clientType'], string> = {
  individual: 'Particulier',
  farmer: 'Exploitant agricole',
  enterprise: 'Entreprise / Société',
  community: 'Collectivité / GIE / ONG',
};

export type QuoteValidityState = 'valid' | 'expiring_soon' | 'expired' | 'closed';

export interface QuoteValidityInfo {
  issueDateLabel: string;
  expiresAtIso: string;
  expiresAtLabel: string;
  daysRemaining: number;
  validityState: QuoteValidityState;
  badgeLabel: string;
  badgeTone: StatusTone;
}

export function getQuoteValidityInfo(
  quote: Pick<Quote, 'createdAt' | 'validityDays' | 'status'>,
  referenceDate: Date = new Date()
): QuoteValidityInfo {
  const created = new Date(quote.createdAt);
  const validCreated = Number.isNaN(created.getTime()) ? new Date() : created;
  const days = Math.max(1, Number(quote.validityDays || 30));
  const expires = new Date(validCreated.getTime() + days * 24 * 60 * 60 * 1000);
  const msRemaining = expires.getTime() - referenceDate.getTime();
  const daysRemaining = Math.ceil(msRemaining / (24 * 60 * 60 * 1000));

  const issueDateLabel = validCreated.toLocaleDateString('fr-FR');
  const expiresAtLabel = expires.toLocaleDateString('fr-FR');
  const expiresAtIso = expires.toISOString();

  if (quote.status === 'accepted' || quote.status === 'rejected') {
    return {
      issueDateLabel,
      expiresAtIso,
      expiresAtLabel,
      daysRemaining,
      validityState: 'closed',
      badgeLabel: quote.status === 'accepted' ? 'Devis validé' : 'Clôturé (refusé)',
      badgeTone: quote.status === 'accepted' ? 'nominal' : 'neutral',
    };
  }

  if (daysRemaining < 0) {
    return {
      issueDateLabel,
      expiresAtIso,
      expiresAtLabel,
      daysRemaining,
      validityState: 'expired',
      badgeLabel: `Expiré depuis ${Math.abs(daysRemaining)} j`,
      badgeTone: 'critical',
    };
  }

  if (daysRemaining <= 7) {
    return {
      issueDateLabel,
      expiresAtIso,
      expiresAtLabel,
      daysRemaining,
      validityState: 'expiring_soon',
      badgeLabel: daysRemaining === 0 ? 'Expire aujourd’hui' : `Expire dans ${daysRemaining} j`,
      badgeTone: 'warning',
    };
  }

  return {
    issueDateLabel,
    expiresAtIso,
    expiresAtLabel,
    daysRemaining,
    validityState: 'valid',
    badgeLabel: `Valide (${daysRemaining} j restants)`,
    badgeTone: 'nominal',
  };
}

/**
 * Génère une référence de devis séquentielle sans collision avec les devis déjà chargés.
 * Note : PostgreSQL applique également une contrainte UNIQUE(quote_number) côté serveur.
 */
export function generateNextQuoteNumber(quotes: Quote[], year: number = new Date().getFullYear()): string {
  const prefix = `DEV-${year}-`;
  const existingNumbers = new Set(quotes.map((q) => q.quoteNumber.trim().toUpperCase()));
  let maxSeq = 0;

  for (const q of quotes) {
    const match = q.quoteNumber.trim().toUpperCase().match(new RegExp(`^DEV-${year}-(\\d+)$`));
    if (match) {
      const seq = Number.parseInt(match[1], 10);
      if (!Number.isNaN(seq) && seq > maxSeq) {
        maxSeq = seq;
      }
    }
  }

  let candidateSeq = Math.max(maxSeq + 1, quotes.length + 1);
  let candidate = `${prefix}${String(candidateSeq).padStart(4, '0')}`;
  while (existingNumbers.has(candidate)) {
    candidateSeq += 1;
    candidate = `${prefix}${String(candidateSeq).padStart(4, '0')}`;
  }
  return candidate;
}

export function resolveAssignedStaffLabel(
  assignedTo: string | undefined,
  profiles: UserProfile[],
  currentProfile?: UserProfile | null
): string {
  if (!assignedTo) return 'Non assigné';
  const match =
    profiles.find((p) => p.id === assignedTo) ||
    (currentProfile && currentProfile.id === assignedTo ? currentProfile : undefined);
  if (match) {
    return match.title ? `${match.name} (${match.title})` : match.name;
  }
  return 'Collaborateur assigné';
}

export function getCommercialStaffOptions(
  profiles: UserProfile[],
  currentProfile?: UserProfile | null
): Array<{ value: string; label: string }> {
  const merged = [...profiles];
  if (currentProfile && !merged.some((p) => p.id === currentProfile.id)) {
    merged.push(currentProfile);
  }
  const eligible = merged.filter((p) => p.isActive && p.role !== 'partner');
  return [
    { value: '', label: 'Non assigné' },
    ...eligible.map((p) => ({
      value: p.id,
      label: `${p.name}${p.title ? ` — ${p.title}` : ''}`,
    })),
  ];
}

export function findRelatedDocumentsForClient(
  client: Client,
  documents: DocumentRecord[],
  clientQuotes: Quote[],
  clientSites: Site[]
): DocumentRecord[] {
  const quoteIds = new Set(clientQuotes.map((q) => q.id));
  const siteIds = new Set(clientSites.map((s) => s.id));
  const quoteNumbers = clientQuotes.map((q) => q.quoteNumber.toLowerCase());
  const siteCodes = clientSites.map((s) => s.code.toLowerCase());
  const clientNameLower = client.fullName.toLowerCase();
  const companyLower = client.company?.toLowerCase() || '';

  return documents.filter((doc) => {
    if (doc.clientId === client.id) return true;
    if (doc.quoteId && quoteIds.has(doc.quoteId)) return true;
    if (doc.siteId && siteIds.has(doc.siteId)) return true;
    const relatedLower = (doc.relatedEntity || '').toLowerCase();
    if (!relatedLower) return false;
    if (relatedLower.includes(clientNameLower)) return true;
    if (companyLower && relatedLower.includes(companyLower)) return true;
    if (quoteNumbers.some((qn) => qn && relatedLower.includes(qn))) return true;
    if (siteCodes.some((sc) => sc && relatedLower.includes(sc))) return true;
    return false;
  });
}

export function findRelatedDocumentsForQuote(
  quote: Quote,
  documents: DocumentRecord[],
  linkedSiteIds: string[]
): DocumentRecord[] {
  const siteSet = new Set(linkedSiteIds);
  const qNum = quote.quoteNumber.toLowerCase();
  const cName = quote.clientName.toLowerCase();

  return documents.filter((doc) => {
    if (doc.quoteId === quote.id) return true;
    if (doc.siteId && siteSet.has(doc.siteId)) return true;
    const rel = (doc.relatedEntity || '').toLowerCase();
    if (rel && (rel.includes(qNum) || (doc.category === 'invoice' && rel.includes(cName)))) {
      return true;
    }
    return false;
  });
}

export function findRelatedAuditLogs(
  auditLogs: AuditLogEntry[],
  entityIds: string[]
): AuditLogEntry[] {
  const ids = new Set(entityIds.filter(Boolean));
  if (ids.size === 0) return [];
  return auditLogs.filter((entry) => ids.has(entry.entityId));
}

export interface Client360Summary {
  clientQuotes: Quote[];
  acceptedQuotes: Quote[];
  acceptedCommitmentsTotal: number;
  activePipelineQuotesTotal: number;
  /** Null si le rôle courant n'a pas accès au module Chantiers */
  clientSites: Site[] | null;
  /** Null si le rôle courant n'a pas accès au module Finances */
  clientPayments: Payment[] | null;
  /** Null si le rôle courant n'a pas accès au module Finances */
  collectedAmount: number | null;
  /** Null si le rôle courant n'a pas accès au module Finances */
  remainingOnQuotes: number | null;
  /** Null si le rôle courant n'a pas accès au module Documents */
  clientDocuments: DocumentRecord[] | null;
  /** Pièces de facturation réelles archivées en GED (category === 'invoice') */
  archivedInvoiceDocsCount: number | null;
  /** Null si le rôle courant n'a pas accès au module Audit */
  clientAuditLogs: AuditLogEntry[] | null;
}

export function computeClient360Summary(params: {
  client: Client;
  quotes: Quote[];
  sites: Site[];
  payments: Payment[];
  documents: DocumentRecord[];
  auditLogs: AuditLogEntry[];
  currentRole: UserRole;
}): Client360Summary {
  const { client, quotes, sites, payments, documents, auditLogs, currentRole } = params;

  const canSites = canAccessTab(currentRole, 'sites');
  const canFinances = canAccessTab(currentRole, 'finances');
  const canDocuments = canAccessTab(currentRole, 'documents');
  const canAudit = canAccessTab(currentRole, 'audit');

  const clientQuotes = quotes.filter((q) => q.clientId === client.id);
  const acceptedQuotes = clientQuotes.filter((q) => q.status === 'accepted');
  const acceptedCommitmentsTotal = acceptedQuotes.reduce((sum, q) => sum + q.total, 0);
  const activePipelineQuotesTotal = clientQuotes
    .filter((q) => q.status === 'draft' || q.status === 'sent' || q.status === 'negotiation')
    .reduce((sum, q) => sum + q.total, 0);

  const clientSites = canSites
    ? sites.filter(
        (s) => s.clientId === client.id || clientQuotes.some((q) => q.id === s.quoteId)
      )
    : null;

  const quoteIdSet = new Set(clientQuotes.map((q) => q.id));
  const clientPayments = canFinances
    ? payments.filter(
        (p) => p.clientId === client.id || (p.quoteId ? quoteIdSet.has(p.quoteId) : false)
      )
    : null;

  const collectedAmount = clientPayments
    ? clientPayments.reduce((sum, p) => sum + p.amount, 0)
    : null;

  const remainingOnQuotes =
    collectedAmount !== null ? Math.max(0, acceptedCommitmentsTotal - collectedAmount) : null;

  const clientDocuments = canDocuments
    ? findRelatedDocumentsForClient(client, documents, clientQuotes, clientSites || [])
    : null;

  const archivedInvoiceDocsCount = clientDocuments
    ? clientDocuments.filter((d) => d.category === 'invoice').length
    : null;

  const trackedIds = [
    client.id,
    ...(client.leadId ? [client.leadId] : []),
    ...clientQuotes.map((q) => q.id),
    ...(clientSites ? clientSites.map((s) => s.id) : []),
    ...(clientPayments ? clientPayments.map((p) => p.id) : []),
  ];

  const clientAuditLogs = canAudit ? findRelatedAuditLogs(auditLogs, trackedIds) : null;

  return {
    clientQuotes,
    acceptedQuotes,
    acceptedCommitmentsTotal,
    activePipelineQuotesTotal,
    clientSites,
    clientPayments,
    collectedAmount,
    remainingOnQuotes,
    clientDocuments,
    archivedInvoiceDocsCount,
    clientAuditLogs,
  };
}
