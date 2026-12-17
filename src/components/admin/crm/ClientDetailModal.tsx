/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import {
  AuditLogEntry,
  Client,
  DocumentRecord,
  Lead,
  Payment,
  Quote,
  Site,
  UserRole,
} from '../../../types';
import { canAccessTab, hasPermission } from '../../../services/permissions';
import { clientUpdateSchema } from '../../../services/validation';
import {
  ActionButton,
  CommandModal,
  H2AlertBanner,
  H2Input,
  H2Select,
  StatusBadge,
} from '../../ui';
import {
  Building2,
  FilePlus,
  FileText,
  FolderArchive,
  HardHat,
  History,
  Lock,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Save,
  Wallet,
} from 'lucide-react';
import {
  CLIENT_TYPE_LABELS,
  computeClient360Summary,
  getQuoteValidityInfo,
  LEAD_STATUS_META,
  QUOTE_STATUS_META,
  SENEGAL_REGIONS,
  SITE_STATUS_LABELS,
  SOURCE_LABELS,
} from './crmUtils';

interface ClientDetailModalProps {
  client: Client | null;
  leads: Lead[];
  quotes: Quote[];
  sites: Site[];
  payments: Payment[];
  documents: DocumentRecord[];
  auditLogs: AuditLogEntry[];
  currentRole: UserRole;
  onClose: () => void;
  onSaveClient: (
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
    }
  ) => Promise<void> | void;
  onCreateQuoteForClient?: (client: Client) => void;
  onNavigateTab?: (tab: string) => void;
}

type Client360Tab = 'quotes' | 'sites' | 'payments' | 'documents' | 'audit';

export const ClientDetailModal: React.FC<ClientDetailModalProps> = ({
  client,
  leads,
  quotes,
  sites,
  payments,
  documents,
  auditLogs,
  currentRole,
  onClose,
  onSaveClient,
  onCreateQuoteForClient,
  onNavigateTab,
}) => {
  const canWriteClients = hasPermission(currentRole, 'clients:write');
  const canCreateQuote = hasPermission(currentRole, 'quotes:write');
  const canQuotes = canAccessTab(currentRole, 'quotes');

  const [activeTab, setActiveTab] = useState<Client360Tab>('quotes');
  const [editing, setEditing] = useState(false);
  const [fullName, setFullName] = useState('');
  const [company, setCompany] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [region, setRegion] = useState('Thiès');
  const [clientType, setClientType] = useState<Client['clientType']>('individual');
  const [ninea, setNinea] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!client) return;
    setFullName(client.fullName);
    setCompany(client.company || '');
    setPhone(client.phone);
    setEmail(client.email || '');
    setAddress(client.address);
    setRegion(client.region);
    setClientType(client.clientType);
    setNinea(client.ninea || '');
    setEditing(false);
    setFormError(null);
    setActiveTab('quotes');
  }, [client]);

  if (!client) return null;

  const originLead = client.leadId ? leads.find((l) => l.id === client.leadId) : undefined;
  const summary = computeClient360Summary({
    client,
    quotes,
    sites,
    payments,
    documents,
    auditLogs,
    currentRole,
  });

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canWriteClients) return;
    setFormError(null);

    const parsed = clientUpdateSchema.safeParse({
      fullName,
      company,
      phone,
      email,
      address,
      region,
      clientType,
      ninea,
    });
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message || 'Coordonnées client invalides.');
      return;
    }

    setSaving(true);
    try {
      await onSaveClient(client.id, {
        ...parsed.data,
        company: parsed.data.company || undefined,
        email: parsed.data.email || undefined,
        ninea: parsed.data.ninea || undefined,
      });
      setEditing(false);
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : 'Erreur lors de la mise à jour du client.');
    } finally {
      setSaving(false);
    }
  };

  const tabs: Array<{ id: Client360Tab; label: string; count?: number | null; restricted?: boolean }> = [
    { id: 'quotes', label: 'Devis', count: canQuotes ? summary.clientQuotes.length : null, restricted: !canQuotes },
    {
      id: 'sites',
      label: 'Chantiers',
      count: summary.clientSites ? summary.clientSites.length : null,
      restricted: summary.clientSites === null,
    },
    {
      id: 'payments',
      label: 'Paiements',
      count: summary.clientPayments ? summary.clientPayments.length : null,
      restricted: summary.clientPayments === null,
    },
    {
      id: 'documents',
      label: 'Documents',
      count: summary.clientDocuments ? summary.clientDocuments.length : null,
      restricted: summary.clientDocuments === null,
    },
    {
      id: 'audit',
      label: 'Historique Audit',
      count: summary.clientAuditLogs ? summary.clientAuditLogs.length : null,
      restricted: summary.clientAuditLogs === null,
    },
  ];

  return (
    <CommandModal
      isOpen={Boolean(client)}
      onClose={onClose}
      size="xl"
      title={`Fiche Client 360° — ${client.fullName}`}
      description={`${CLIENT_TYPE_LABELS[client.clientType]} · ${client.region}${client.company ? ` · ${client.company}` : ''}${client.ninea ? ` · NINEA : ${client.ninea}` : ''}`}
    >
      <div className="space-y-6 text-xs">
        {/* Identité & actions rapides */}
        <div className="p-4 rounded-[var(--h2-radius-lg)] bg-[var(--h2-surface-2)] border border-[var(--h2-border-subtle)] space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-bold text-[var(--h2-text-primary)]">{client.fullName}</span>
                <StatusBadge tone="info" label={CLIENT_TYPE_LABELS[client.clientType]} />
                {client.ninea && (
                  <span className="font-mono text-[11px] text-[var(--h2-text-secondary)]">
                    · NINEA {client.ninea}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-3 flex-wrap text-[var(--h2-text-secondary)]">
                <span className="inline-flex items-center gap-1 font-mono">
                  <Phone className="w-3.5 h-3.5 text-[var(--h2-accent-primary)]" aria-hidden="true" />
                  {client.phone}
                </span>
                {client.email && (
                  <span className="inline-flex items-center gap-1">
                    <Mail className="w-3.5 h-3.5 text-[var(--h2-accent-primary)]" aria-hidden="true" />
                    {client.email}
                  </span>
                )}
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[var(--h2-accent-primary)]" aria-hidden="true" />
                  {client.address}, {client.region}
                </span>
                {client.company && (
                  <span className="inline-flex items-center gap-1">
                    <Building2 className="w-3.5 h-3.5 text-[var(--h2-accent-primary)]" aria-hidden="true" />
                    {client.company}
                  </span>
                )}
              </div>
              {originLead && (
                <div className="text-[11px] text-[var(--h2-text-muted)]">
                  Prospect d&apos;origine : <strong className="text-[var(--h2-text-secondary)]">{originLead.fullName}</strong> · Source{' '}
                  {SOURCE_LABELS[originLead.source]} · Statut {LEAD_STATUS_META[originLead.status].label}
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 flex-wrap shrink-0">
              <a
                href={`tel:${client.phone.replace(/\s+/g, '')}`}
                className="h2-focus-ring inline-flex items-center gap-1.5 px-3 min-h-[36px] rounded-[var(--h2-radius-md)] border border-[var(--h2-border-subtle)] bg-[var(--h2-surface-1)] text-[var(--h2-text-primary)] hover:border-[var(--h2-border-strong)] font-semibold"
              >
                <Phone className="w-3.5 h-3.5 text-[var(--h2-accent-primary)]" aria-hidden="true" />
                <span>Appeler</span>
              </a>
              {canCreateQuote && onCreateQuoteForClient && (
                <ActionButton
                  type="button"
                  variant="secondary"
                  size="sm"
                  icon={<FilePlus className="w-3.5 h-3.5" />}
                  onClick={() => {
                    onClose();
                    onCreateQuoteForClient(client);
                  }}
                >
                  Nouveau Devis
                </ActionButton>
              )}
              {canWriteClients && (
                <ActionButton
                  type="button"
                  variant={editing ? 'secondary' : 'primary'}
                  size="sm"
                  icon={<Pencil className="w-3.5 h-3.5" />}
                  onClick={() => setEditing((v) => !v)}
                >
                  {editing ? 'Fermer édition' : 'Modifier Fiche'}
                </ActionButton>
              )}
            </div>
          </div>

          {/* Formulaire d'édition fiche client */}
          {editing && canWriteClients && (
            <form onSubmit={handleSave} className="pt-4 border-t border-[var(--h2-border-subtle)] space-y-3">
              {formError && (
                <H2AlertBanner
                  tone="critical"
                  title="Validation requise"
                  message={formError}
                  onDismiss={() => setFormError(null)}
                />
              )}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <H2Input
                  label="Nom complet / Interlocuteur"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
                <H2Input
                  label="Raison sociale / Exploitation"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="Optionnel"
                />
                <H2Select
                  label="Type de client"
                  value={clientType}
                  onChange={(e) => setClientType(e.target.value as Client['clientType'])}
                  options={Object.entries(CLIENT_TYPE_LABELS).map(([value, label]) => ({ value, label }))}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <H2Input
                  label="Téléphone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="font-mono"
                />
                <H2Input
                  label="Email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <H2Select
                  label="Région"
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                  options={SENEGAL_REGIONS.map((r) => ({ value: r, label: r }))}
                />
                <H2Input
                  label="NINEA"
                  value={ninea}
                  onChange={(e) => setNinea(e.target.value)}
                  placeholder="Optionnel"
                  className="font-mono"
                />
              </div>

              <H2Input
                label="Adresse / Localité d'intervention"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />

              <div className="flex justify-end gap-2">
                <ActionButton type="button" variant="secondary" size="sm" onClick={() => setEditing(false)}>
                  Annuler
                </ActionButton>
                <ActionButton
                  type="submit"
                  variant="primary"
                  size="sm"
                  loading={saving}
                  icon={<Save className="w-3.5 h-3.5" />}
                >
                  Enregistrer Fiche Client
                </ActionButton>
              </div>
            </form>
          )}
        </div>

        {/* Synthèse Option A & RBAC (strictement sans confusion devis accepté / facture) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="p-3.5 rounded-[var(--h2-radius-lg)] bg-[var(--h2-surface-2)] border border-[var(--h2-border-subtle)]">
            <div className="text-[11px] font-semibold text-[var(--h2-text-muted)]">
              Engagements sur devis validés
            </div>
            <div className="mt-1.5 font-mono font-bold text-lg text-[var(--h2-text-primary)] tabular-nums">
              {canQuotes ? `${summary.acceptedCommitmentsTotal.toLocaleString('fr-FR')} FCFA` : 'Accès restreint'}
            </div>
            <div className="mt-1 text-[11px] text-[var(--h2-text-secondary)]">
              {canQuotes
                ? `${summary.acceptedQuotes.length} devis accepté(s) · ${summary.activePipelineQuotesTotal.toLocaleString('fr-FR')} F en cours`
                : 'Module Devis non autorisé'}
            </div>
          </div>

          <div className="p-3.5 rounded-[var(--h2-radius-lg)] bg-[var(--h2-surface-2)] border border-[var(--h2-border-subtle)]">
            <div className="text-[11px] font-semibold text-[var(--h2-text-muted)]">Encaissements réels</div>
            {summary.collectedAmount !== null ? (
              <>
                <div className="mt-1.5 font-mono font-bold text-lg text-[var(--h2-status-nominal)] tabular-nums">
                  {summary.collectedAmount.toLocaleString('fr-FR')} FCFA
                </div>
                <div className="mt-1 text-[11px] text-[var(--h2-text-secondary)]">
                  {summary.clientPayments?.length || 0} règlement(s) enregistré(s)
                </div>
              </>
            ) : (
              <div className="mt-1.5 text-[11px] text-[var(--h2-text-muted)] flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Données encaissements réservées aux rôles Finances / Direction / Audit</span>
              </div>
            )}
          </div>

          <div className="p-3.5 rounded-[var(--h2-radius-lg)] bg-[var(--h2-surface-2)] border border-[var(--h2-border-subtle)]">
            <div className="text-[11px] font-semibold text-[var(--h2-text-muted)]">
              Reste à encaisser sur devis
            </div>
            {summary.remainingOnQuotes !== null ? (
              <>
                <div className="mt-1.5 font-mono font-bold text-lg text-[var(--h2-accent-primary)] tabular-nums">
                  {summary.remainingOnQuotes.toLocaleString('fr-FR')} FCFA
                </div>
                <div className="mt-1 text-[11px] text-[var(--h2-text-secondary)]">
                  Différence indicative devis acceptés − encaissements
                </div>
              </>
            ) : (
              <div className="mt-1.5 text-[11px] text-[var(--h2-text-muted)] flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Calcul financier restreint selon votre profil RBAC</span>
              </div>
            )}
          </div>

          <div className="p-3.5 rounded-[var(--h2-radius-lg)] bg-[var(--h2-surface-2)] border border-[var(--h2-border-subtle)]">
            <div className="text-[11px] font-semibold text-[var(--h2-text-muted)]">
              Factures archivées (GED)
            </div>
            {summary.archivedInvoiceDocsCount !== null ? (
              <>
                <div className="mt-1.5 font-mono font-bold text-lg text-[var(--h2-text-primary)] tabular-nums">
                  {summary.archivedInvoiceDocsCount}
                </div>
                <div className="mt-1 text-[11px] text-[var(--h2-text-secondary)]">
                  {summary.clientDocuments?.length || 0} pièce(s) documentaire(s) liée(s) au total
                </div>
              </>
            ) : (
              <div className="mt-1.5 text-[11px] text-[var(--h2-text-muted)] flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Documents restreints</span>
              </div>
            )}
          </div>
        </div>

        {/* Navigation par onglets 360° */}
        <div className="flex items-center gap-1.5 border-b border-[var(--h2-border-subtle)] pb-2 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`h2-focus-ring px-3 min-h-[36px] py-1.5 rounded-[var(--h2-radius-md)] font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 border ${
                activeTab === tab.id
                  ? 'bg-[var(--h2-accent-primary)] text-[var(--h2-accent-ink)] border-[var(--h2-accent-primary)]'
                  : 'bg-[var(--h2-surface-2)] text-[var(--h2-text-secondary)] border-[var(--h2-border-subtle)] hover:text-[var(--h2-text-primary)]'
              }`}
            >
              {tab.label}
              {tab.count !== null && tab.count !== undefined ? ` (${tab.count})` : tab.restricted ? ' (Restreint)' : ''}
            </button>
          ))}
        </div>

        {/* Contenu des onglets 360° */}
        {activeTab === 'quotes' && (
          <div className="space-y-2.5">
            {!canQuotes ? (
              <H2AlertBanner
                tone="info"
                title="Accès Devis restreint"
                message="Votre profil ne dispose pas de l'accès au module Devis."
              />
            ) : summary.clientQuotes.length === 0 ? (
              <p className="text-[var(--h2-text-muted)] py-4 text-center">
                Aucun devis associé à ce client pour le moment.
              </p>
            ) : (
              summary.clientQuotes.map((q) => {
                const statusInfo = QUOTE_STATUS_META[q.status];
                const validity = getQuoteValidityInfo(q);
                return (
                  <div
                    key={q.id}
                    className="p-3.5 rounded-[var(--h2-radius-md)] bg-[var(--h2-surface-2)] border border-[var(--h2-border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <FileText className="w-3.5 h-3.5 text-[var(--h2-accent-primary)]" aria-hidden="true" />
                        <span className="font-mono font-bold text-[var(--h2-text-primary)]">{q.quoteNumber}</span>
                        <StatusBadge tone={statusInfo.tone} label={statusInfo.label} />
                        <StatusBadge tone={validity.badgeTone} label={validity.badgeLabel} />
                      </div>
                      <div className="text-[var(--h2-text-primary)] font-medium truncate">{q.projectTitle}</div>
                      <div className="text-[11px] text-[var(--h2-text-muted)]">
                        Émis le {validity.issueDateLabel} · Échéance offre : {validity.expiresAtLabel} · {q.items.length} poste(s)
                      </div>
                    </div>
                    <div className="sm:text-right shrink-0">
                      <div className="font-mono font-bold text-sm text-[var(--h2-accent-primary)] tabular-nums">
                        {q.total.toLocaleString('fr-FR')} FCFA TTC
                      </div>
                      {onNavigateTab && (
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onNavigateTab('quotes');
                          }}
                          className="text-[11px] font-semibold text-[var(--h2-accent-primary)] hover:underline mt-1 cursor-pointer"
                        >
                          Ouvrir dans Devis →
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {activeTab === 'sites' && (
          <div className="space-y-2.5">
            {summary.clientSites === null ? (
              <H2AlertBanner
                tone="info"
                title="Données chantiers restreintes (RBAC)"
                message="La consultation des chantiers et forages est réservée aux rôles Direction, Technique, Chantiers et Audit."
              />
            ) : summary.clientSites.length === 0 ? (
              <p className="text-[var(--h2-text-muted)] py-4 text-center">
                Aucun chantier ouvert pour ce client.
              </p>
            ) : (
              summary.clientSites.map((site) => (
                <div
                  key={site.id}
                  className="p-3.5 rounded-[var(--h2-radius-md)] bg-[var(--h2-surface-2)] border border-[var(--h2-border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <HardHat className="w-3.5 h-3.5 text-[var(--h2-accent-primary)]" aria-hidden="true" />
                      <span className="font-mono font-bold text-[var(--h2-text-primary)]">{site.code}</span>
                      <StatusBadge
                        tone={site.status === 'completed' ? 'nominal' : site.status === 'paused' ? 'warning' : 'info'}
                        label={SITE_STATUS_LABELS[site.status]}
                      />
                    </div>
                    <div className="font-medium text-[var(--h2-text-primary)]">{site.name}</div>
                    <div className="text-[11px] text-[var(--h2-text-muted)]">
                      {site.locality}, {site.region} · Chef chantier : {site.supervisorName}
                    </div>
                  </div>
                  <div className="sm:text-right font-mono tabular-nums text-[11px] text-[var(--h2-text-secondary)]">
                    <div>
                      Foré : <strong className="text-[var(--h2-text-primary)]">{site.drilledDepthM}m</strong> /{' '}
                      {site.targetDepthM}m
                    </div>
                    <div>Débit : {site.flowRateM3h} m³/h</div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'payments' && (
          <div className="space-y-2.5">
            {summary.clientPayments === null ? (
              <H2AlertBanner
                tone="info"
                title="Données financières et paiements restreints (RBAC)"
                message="Conformément à la matrice de sécurité Supabase/ERP, les encaissements réels ne sont accessibles qu'aux rôles Direction, Finances (DAF / Comptable), Technique et Auditeur."
              />
            ) : summary.clientPayments.length === 0 ? (
              <p className="text-[var(--h2-text-muted)] py-4 text-center">
                Aucun règlement client enregistré pour le moment.
              </p>
            ) : (
              summary.clientPayments.map((pay) => (
                <div
                  key={pay.id}
                  className="p-3.5 rounded-[var(--h2-radius-md)] bg-[var(--h2-surface-2)] border border-[var(--h2-border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2 font-semibold text-[var(--h2-text-primary)]">
                      <Wallet className="w-3.5 h-3.5 text-[var(--h2-status-nominal)]" aria-hidden="true" />
                      <span className="font-mono">{pay.referenceNumber}</span>
                      {pay.quoteNumber && <span className="text-[11px] text-[var(--h2-text-muted)]">· Devis {pay.quoteNumber}</span>}
                    </div>
                    <div className="text-[11px] text-[var(--h2-text-muted)]">
                      Date : {new Date(pay.date).toLocaleDateString('fr-FR')} · Mode : {pay.paymentMethod}
                      {pay.notes ? ` · ${pay.notes}` : ''}
                    </div>
                  </div>
                  <div className="font-mono font-bold text-sm text-[var(--h2-status-nominal)] tabular-nums">
                    +{pay.amount.toLocaleString('fr-FR')} FCFA
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'documents' && (
          <div className="space-y-2.5">
            {summary.clientDocuments === null ? (
              <H2AlertBanner
                tone="info"
                title="Accès Coffre Documentaire restreint"
                message="Votre rôle ne permet pas la consultation des documents archivés."
              />
            ) : summary.clientDocuments.length === 0 ? (
              <p className="text-[var(--h2-text-muted)] py-4 text-center">
                Aucune pièce documentaire ou facture archivée associée à ce client.
              </p>
            ) : (
              summary.clientDocuments.map((doc) => (
                <div
                  key={doc.id}
                  className="p-3.5 rounded-[var(--h2-radius-md)] bg-[var(--h2-surface-2)] border border-[var(--h2-border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <FolderArchive className="w-3.5 h-3.5 text-[var(--h2-accent-primary)]" aria-hidden="true" />
                      <span className="font-semibold text-[var(--h2-text-primary)]">{doc.title}</span>
                      {doc.category === 'invoice' && <StatusBadge tone="nominal" label="Facture archivée (GED)" />}
                    </div>
                    <div className="text-[11px] text-[var(--h2-text-muted)] truncate">
                      {doc.fileName} · {doc.fileSizeKb} Ko · Déposé par {doc.uploadedBy} le{' '}
                      {new Date(doc.createdAt).toLocaleDateString('fr-FR')}
                    </div>
                  </div>
                  {onNavigateTab && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onNavigateTab('documents');
                      }}
                      className="text-[11px] font-semibold text-[var(--h2-accent-primary)] hover:underline shrink-0 cursor-pointer"
                    >
                      Ouvrir GED →
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'audit' && (
          <div className="space-y-2">
            {summary.clientAuditLogs === null ? (
              <H2AlertBanner
                tone="info"
                title="Journal d'audit restreint (RBAC)"
                message="L'historique d'audit est réservé aux rôles Super Admin, Direction Générale, DAF et Auditeur."
              />
            ) : summary.clientAuditLogs.length === 0 ? (
              <p className="text-[var(--h2-text-muted)] py-4 text-center">
                Aucune trace d&apos;audit reliée à ce client dans la session courante.
              </p>
            ) : (
              summary.clientAuditLogs.map((log) => (
                <div
                  key={log.id}
                  className="p-2.5 rounded-[var(--h2-radius-md)] bg-[var(--h2-surface-2)] border border-[var(--h2-border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[11px]"
                >
                  <div className="flex items-center gap-1.5 min-w-0">
                    <History className="w-3.5 h-3.5 text-[var(--h2-accent-primary)] shrink-0" aria-hidden="true" />
                    <span className="font-mono font-bold text-[var(--h2-text-primary)]">{log.action}</span>
                    <span className="text-[var(--h2-text-secondary)] truncate">· {log.details}</span>
                  </div>
                  <div className="text-[var(--h2-text-muted)] font-mono shrink-0">
                    {new Date(log.timestamp).toLocaleString('fr-FR')} · {log.userEmail}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </CommandModal>
  );
};
