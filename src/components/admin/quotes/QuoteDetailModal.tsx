/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import {
  AuditLogEntry,
  Client,
  CompanySettings,
  DocumentRecord,
  Payment,
  Quote,
  Site,
  UserRole,
} from '../../../types';
import { canAccessTab, hasPermission } from '../../../services/permissions';
import { quoteFormSchema } from '../../../services/validation';
import {
  ActionButton,
  CommandModal,
  H2AlertBanner,
  H2Input,
  H2Select,
  H2Textarea,
  StatusBadge,
} from '../../ui';
import {
  CalendarClock,
  FolderArchive,
  HardHat,
  History,
  Lock,
  Plus,
  Printer,
  Save,
  Trash2,
  Wallet,
} from 'lucide-react';
import {
  findRelatedAuditLogs,
  findRelatedDocumentsForQuote,
  getQuoteValidityInfo,
  QUOTE_STATUS_META,
  SENEGAL_REGIONS,
  SITE_STATUS_LABELS,
} from '../crm/crmUtils';

interface QuoteDetailModalProps {
  quote: Quote | null;
  clients: Client[];
  sites: Site[];
  payments: Payment[];
  documents: DocumentRecord[];
  auditLogs: AuditLogEntry[];
  settings: CompanySettings;
  currentRole: UserRole;
  onClose: () => void;
  onOpenPrint: (quote: Quote) => void;
  onSaveQuote: (
    quoteId: string,
    updates: {
      clientId: string;
      projectTitle: string;
      region: string;
      taxRatePercent: number;
      validityDays: number;
      notes: string;
      items: Array<{ description: string; quantity: number; unit: string; unitPrice: number }>;
    }
  ) => Promise<void> | void;
}

type QuoteModalTab = 'summary' | 'edit' | 'audit';

export const QuoteDetailModal: React.FC<QuoteDetailModalProps> = ({
  quote,
  clients,
  sites,
  payments,
  documents,
  auditLogs,
  settings,
  currentRole,
  onClose,
  onOpenPrint,
  onSaveQuote,
}) => {
  const canWriteQuotes = hasPermission(currentRole, 'quotes:write');
  const canFinances = canAccessTab(currentRole, 'finances');
  const canSites = canAccessTab(currentRole, 'sites');
  const canDocuments = canAccessTab(currentRole, 'documents');
  const canAudit = canAccessTab(currentRole, 'audit');

  const [tab, setTab] = useState<QuoteModalTab>('summary');
  const [clientId, setClientId] = useState('');
  const [projectTitle, setProjectTitle] = useState('');
  const [region, setRegion] = useState('Thiès');
  const [taxRatePercent, setTaxRatePercent] = useState(settings.vatRatePercent);
  const [validityDays, setValidityDays] = useState(30);
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState<Array<{ description: string; quantity: number; unit: string; unitPrice: number }>>([]);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!quote) return;
    setTab('summary');
    setClientId(quote.clientId);
    setProjectTitle(quote.projectTitle);
    setRegion(quote.region);
    setTaxRatePercent(quote.taxRatePercent);
    setValidityDays(quote.validityDays);
    setNotes(quote.notes || '');
    setItems(
      quote.items.length > 0
        ? quote.items.map((it) => ({
            description: it.description,
            quantity: it.quantity,
            unit: it.unit,
            unitPrice: it.unitPrice,
          }))
        : [{ description: '', quantity: 1, unit: 'forfait', unitPrice: 0 }]
    );
    setFormError(null);
  }, [quote]);

  if (!quote) return null;

  const isLockedStatus = quote.status === 'accepted' || quote.status === 'rejected';
  const canEditThisQuote = canWriteQuotes && !isLockedStatus;
  const statusInfo = QUOTE_STATUS_META[quote.status];
  const validity = getQuoteValidityInfo(quote);

  const linkedSites = canSites ? sites.filter((s) => s.quoteId === quote.id) : [];
  const linkedPayments = canFinances ? payments.filter((p) => p.quoteId === quote.id) : [];
  const collectedForQuote = linkedPayments.reduce((sum, p) => sum + p.amount, 0);
  const remainingForQuote =
    quote.status === 'accepted' ? Math.max(0, quote.total - collectedForQuote) : null;
  const linkedDocs = canDocuments
    ? findRelatedDocumentsForQuote(
        quote,
        documents,
        linkedSites.map((s) => s.id)
      )
    : [];
  const relatedLogs = canAudit
    ? findRelatedAuditLogs(auditLogs, [quote.id, ...linkedSites.map((s) => s.id)])
    : [];

  const editSubtotal = items.reduce((sum, it) => sum + Number(it.quantity) * Number(it.unitPrice), 0);
  const editTaxAmount = Math.round((editSubtotal * Number(taxRatePercent)) / 100);
  const editTotal = editSubtotal + editTaxAmount;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEditThisQuote) return;
    setFormError(null);

    const parsed = quoteFormSchema.safeParse({
      clientId,
      projectTitle,
      region,
      taxRatePercent: Number(taxRatePercent),
      validityDays: Number(validityDays),
      notes,
      items: items.map((it) => ({
        description: it.description,
        quantity: Number(it.quantity),
        unit: it.unit,
        unitPrice: Number(it.unitPrice),
      })),
    });

    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message || 'Veuillez vérifier les lignes du devis.');
      return;
    }

    setSaving(true);
    try {
      await onSaveQuote(quote.id, parsed.data);
      setTab('summary');
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : 'Erreur lors de la sauvegarde du devis.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <CommandModal
      isOpen={Boolean(quote)}
      onClose={onClose}
      size="xl"
      title={`Détail Devis — ${quote.quoteNumber}`}
      description={`${quote.clientName} · ${quote.region} · Émis le ${validity.issueDateLabel} par ${quote.createdBy}`}
    >
      <div className="space-y-5 text-xs">
        {/* Bandeau statut & navigation */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-[var(--h2-radius-lg)] bg-[var(--h2-surface-2)] border border-[var(--h2-border-subtle)]">
          <div className="flex items-center gap-2 flex-wrap">
            <StatusBadge tone={statusInfo.tone} label={statusInfo.label} />
            <StatusBadge tone={validity.badgeTone} label={validity.badgeLabel} />
            <span className="text-[11px] text-[var(--h2-text-muted)] inline-flex items-center gap-1">
              <CalendarClock className="w-3.5 h-3.5" aria-hidden="true" />
              Validité : {quote.validityDays} j (jusqu&apos;au {validity.expiresAtLabel})
            </span>
          </div>

          <ActionButton
            type="button"
            variant="secondary"
            size="sm"
            icon={<Printer className="w-3.5 h-3.5" />}
            onClick={() => {
              onClose();
              onOpenPrint(quote);
            }}
          >
            Aperçu Imprimable / PDF
          </ActionButton>
        </div>

        {/* Onglets */}
        <div className="flex items-center gap-1.5 border-b border-[var(--h2-border-subtle)] pb-2 overflow-x-auto">
          <button
            type="button"
            onClick={() => setTab('summary')}
            className={`h2-focus-ring px-3 min-h-[36px] py-1.5 rounded-[var(--h2-radius-md)] font-semibold transition-colors cursor-pointer whitespace-nowrap border ${
              tab === 'summary'
                ? 'bg-[var(--h2-accent-primary)] text-[var(--h2-accent-ink)] border-[var(--h2-accent-primary)]'
                : 'bg-[var(--h2-surface-2)] text-[var(--h2-text-secondary)] border-[var(--h2-border-subtle)] hover:text-[var(--h2-text-primary)]'
            }`}
          >
            Synthèse &amp; Bordereau
          </button>
          <button
            type="button"
            onClick={() => setTab('edit')}
            className={`h2-focus-ring px-3 min-h-[36px] py-1.5 rounded-[var(--h2-radius-md)] font-semibold transition-colors cursor-pointer whitespace-nowrap border ${
              tab === 'edit'
                ? 'bg-[var(--h2-accent-primary)] text-[var(--h2-accent-ink)] border-[var(--h2-accent-primary)]'
                : 'bg-[var(--h2-surface-2)] text-[var(--h2-text-secondary)] border-[var(--h2-border-subtle)] hover:text-[var(--h2-text-primary)]'
            }`}
          >
            Modifier le Devis {isLockedStatus ? '(Verrouillé)' : ''}
          </button>
          <button
            type="button"
            onClick={() => setTab('audit')}
            className={`h2-focus-ring px-3 min-h-[36px] py-1.5 rounded-[var(--h2-radius-md)] font-semibold transition-colors cursor-pointer whitespace-nowrap border ${
              tab === 'audit'
                ? 'bg-[var(--h2-accent-primary)] text-[var(--h2-accent-ink)] border-[var(--h2-accent-primary)]'
                : 'bg-[var(--h2-surface-2)] text-[var(--h2-text-secondary)] border-[var(--h2-border-subtle)] hover:text-[var(--h2-text-primary)]'
            }`}
          >
            Historique &amp; Audit {canAudit ? `(${relatedLogs.length})` : '(Restreint)'}
          </button>
        </div>

        {tab === 'summary' && (
          <div className="space-y-5">
            <div className="p-3.5 rounded-[var(--h2-radius-md)] bg-[var(--h2-surface-2)] border border-[var(--h2-border-subtle)]">
              <div className="text-[11px] font-semibold text-[var(--h2-text-muted)] uppercase">Objet technique</div>
              <div className="mt-1 font-bold text-sm text-[var(--h2-text-primary)]">{quote.projectTitle}</div>
              <div className="mt-1 text-[11px] text-[var(--h2-text-secondary)]">
                Client : {quote.clientName} · {quote.clientPhone || 'Téléphone N/A'} · Région : {quote.region}
              </div>
            </div>

            {/* Bordereau */}
            <div className="overflow-x-auto rounded-[var(--h2-radius-md)] border border-[var(--h2-border-subtle)]">
              <table className="w-full text-left text-xs">
                <thead className="bg-[var(--h2-surface-2)] text-[var(--h2-text-muted)] uppercase text-[11px] font-semibold">
                  <tr>
                    <th className="py-2.5 px-3">Désignation</th>
                    <th className="py-2.5 px-3 text-center">Qté</th>
                    <th className="py-2.5 px-3 text-center">Unité</th>
                    <th className="py-2.5 px-3 text-right">PU HT</th>
                    <th className="py-2.5 px-3 text-right">Total HT</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--h2-border-subtle)]">
                  {quote.items.map((item, idx) => (
                    <tr key={item.id || idx}>
                      <td className="py-2.5 px-3 font-medium text-[var(--h2-text-primary)]">{item.description}</td>
                      <td className="py-2.5 px-3 text-center font-mono tabular-nums">{item.quantity}</td>
                      <td className="py-2.5 px-3 text-center text-[var(--h2-text-secondary)]">{item.unit}</td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                        {item.unitPrice.toLocaleString('fr-FR')} F
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-semibold text-[var(--h2-text-primary)] tabular-nums">
                        {item.totalPrice.toLocaleString('fr-FR')} F
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Totaux & Option A */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-[var(--h2-radius-md)] bg-[var(--h2-surface-2)] border border-[var(--h2-border-subtle)] space-y-2">
                <div className="flex justify-between">
                  <span className="text-[var(--h2-text-secondary)]">Sous-total HT :</span>
                  <span className="font-mono font-semibold tabular-nums">
                    {quote.subtotal.toLocaleString('fr-FR')} FCFA
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--h2-text-secondary)]">TVA ({quote.taxRatePercent}%) :</span>
                  <span className="font-mono font-semibold tabular-nums">
                    {quote.taxAmount.toLocaleString('fr-FR')} FCFA
                  </span>
                </div>
                <div className="flex justify-between pt-2 border-t border-[var(--h2-border-subtle)] text-sm font-bold">
                  <span>Engagement TTC :</span>
                  <span className="font-mono text-[var(--h2-accent-primary)] tabular-nums">
                    {quote.total.toLocaleString('fr-FR')} FCFA
                  </span>
                </div>
                {quote.notes && (
                  <div className="pt-2 border-t border-[var(--h2-border-subtle)] text-[11px] text-[var(--h2-text-muted)]">
                    <strong>Conditions :</strong> {quote.notes}
                  </div>
                )}
              </div>

              <div className="p-4 rounded-[var(--h2-radius-md)] bg-[var(--h2-surface-2)] border border-[var(--h2-border-subtle)] space-y-3">
                <div>
                  <div className="flex items-center gap-1.5 font-bold text-[var(--h2-text-primary)]">
                    <Wallet className="w-3.5 h-3.5 text-[var(--h2-status-nominal)]" aria-hidden="true" />
                    <span>Suivi Financier &amp; Facturation GED (Option A)</span>
                  </div>
                  {canFinances ? (
                    <div className="mt-2 space-y-1 text-[11px]">
                      <div>
                        Encaissements rattachés à ce devis :{' '}
                        <strong className="font-mono text-[var(--h2-status-nominal)]">
                          {collectedForQuote.toLocaleString('fr-FR')} FCFA
                        </strong>{' '}
                        ({linkedPayments.length} paiement(s))
                      </div>
                      {remainingForQuote !== null && (
                        <div>
                          Reste à encaisser sur devis :{' '}
                          <strong className="font-mono text-[var(--h2-accent-primary)]">
                            {remainingForQuote.toLocaleString('fr-FR')} FCFA
                          </strong>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="mt-1.5 text-[11px] text-[var(--h2-text-muted)] flex items-center gap-1.5">
                      <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>Détails des paiements réservés aux rôles Finances / Direction / Audit.</span>
                    </div>
                  )}
                </div>

                {canSites && (
                  <div className="pt-2 border-t border-[var(--h2-border-subtle)]">
                    <div className="flex items-center gap-1.5 font-semibold text-[var(--h2-text-primary)]">
                      <HardHat className="w-3.5 h-3.5 text-[var(--h2-accent-primary)]" aria-hidden="true" />
                      <span>Chantiers liés ({linkedSites.length})</span>
                    </div>
                    {linkedSites.length > 0 && (
                      <div className="mt-1 space-y-1 text-[11px] text-[var(--h2-text-secondary)]">
                        {linkedSites.map((s) => (
                          <div key={s.id}>
                            <span className="font-mono font-bold">{s.code}</span> · {s.name} ({SITE_STATUS_LABELS[s.status]})
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {canDocuments && (
                  <div className="pt-2 border-t border-[var(--h2-border-subtle)]">
                    <div className="flex items-center gap-1.5 font-semibold text-[var(--h2-text-primary)]">
                      <FolderArchive className="w-3.5 h-3.5 text-[var(--h2-accent-primary)]" aria-hidden="true" />
                      <span>Documents / Factures GED liés ({linkedDocs.length})</span>
                    </div>
                    {linkedDocs.length > 0 && (
                      <div className="mt-1 space-y-1 text-[11px] text-[var(--h2-text-secondary)]">
                        {linkedDocs.map((d) => (
                          <div key={d.id}>
                            {d.title} {d.category === 'invoice' ? '· Facture archivée' : ''}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {tab === 'edit' && (
          <div className="space-y-4">
            {!canWriteQuotes ? (
              <H2AlertBanner
                tone="info"
                title="Modification non autorisée"
                message="Votre rôle permet uniquement la consultation des devis (écriture réservée aux rôles Direction, DAF et Commercial)."
              />
            ) : isLockedStatus ? (
              <H2AlertBanner
                tone="warning"
                title="Devis verrouillé"
                message={`Le devis ${quote.quoteNumber} est au statut « ${statusInfo.label} ». Seuls les devis en brouillon, envoyés ou en négociation peuvent être modifiés.`}
              />
            ) : (
              <form onSubmit={handleSave} className="space-y-4">
                {formError && (
                  <H2AlertBanner
                    tone="critical"
                    title="Validation requise"
                    message={formError}
                    onDismiss={() => setFormError(null)}
                  />
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <H2Select
                    label="Client Destinataire"
                    required
                    value={clientId}
                    onChange={(e) => setClientId(e.target.value)}
                    options={clients.map((c) => ({
                      value: c.id,
                      label: `${c.fullName} (${c.company || c.region})`,
                    }))}
                  />
                  <H2Select
                    label="Région d'Exécution"
                    required
                    value={region}
                    onChange={(e) => setRegion(e.target.value)}
                    options={SENEGAL_REGIONS.map((r) => ({ value: r, label: r }))}
                  />
                </div>

                <H2Input
                  label="Intitulé du Projet"
                  required
                  value={projectTitle}
                  onChange={(e) => setProjectTitle(e.target.value)}
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <H2Input
                    label="Durée de validité (jours)"
                    type="number"
                    min={1}
                    max={365}
                    required
                    value={validityDays}
                    onChange={(e) => setValidityDays(Number(e.target.value))}
                    className="font-mono"
                  />
                  <H2Input
                    label="Taux TVA (%)"
                    type="number"
                    min={0}
                    max={100}
                    step="0.5"
                    required
                    value={taxRatePercent}
                    onChange={(e) => setTaxRatePercent(Number(e.target.value))}
                    className="font-mono"
                  />
                </div>

                <div className="space-y-2 pt-2 border-t border-[var(--h2-border-subtle)]">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[var(--h2-text-primary)]">
                      Lignes du bordereau ({items.length})
                    </span>
                    <ActionButton
                      type="button"
                      variant="ghost"
                      size="sm"
                      icon={<Plus className="w-3.5 h-3.5" />}
                      onClick={() =>
                        setItems([...items, { description: '', quantity: 1, unit: 'forfait', unitPrice: 0 }])
                      }
                    >
                      Ajouter une ligne
                    </ActionButton>
                  </div>

                  <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                    {items.map((item, idx) => (
                      <div
                        key={idx}
                        className="grid grid-cols-12 items-center gap-2 bg-[var(--h2-surface-2)] p-2.5 rounded-[var(--h2-radius-md)] border border-[var(--h2-border-subtle)]"
                      >
                        <input
                          type="text"
                          required
                          value={item.description}
                          onChange={(e) => {
                            const next = [...items];
                            next[idx] = { ...next[idx], description: e.target.value };
                            setItems(next);
                          }}
                          placeholder="Désignation"
                          className="h2-focus-ring col-span-12 sm:col-span-5 p-2 sm:p-1.5 bg-[var(--h2-surface-1)] text-[var(--h2-text-primary)] border border-[var(--h2-border-subtle)] rounded text-xs"
                        />
                        <input
                          type="number"
                          min="0.01"
                          step="any"
                          required
                          value={item.quantity}
                          onChange={(e) => {
                            const next = [...items];
                            next[idx] = { ...next[idx], quantity: Number(e.target.value) };
                            setItems(next);
                          }}
                          aria-label="Quantité"
                          className="h2-focus-ring col-span-3 sm:col-span-2 p-2 sm:p-1.5 bg-[var(--h2-surface-1)] text-[var(--h2-text-primary)] border border-[var(--h2-border-subtle)] rounded text-xs font-mono text-center"
                        />
                        <input
                          type="text"
                          required
                          value={item.unit}
                          onChange={(e) => {
                            const next = [...items];
                            next[idx] = { ...next[idx], unit: e.target.value };
                            setItems(next);
                          }}
                          aria-label="Unité"
                          className="h2-focus-ring col-span-3 sm:col-span-2 p-2 sm:p-1.5 bg-[var(--h2-surface-1)] text-[var(--h2-text-primary)] border border-[var(--h2-border-subtle)] rounded text-xs text-center"
                        />
                        <input
                          type="number"
                          min="0"
                          step="1000"
                          required
                          value={item.unitPrice}
                          onChange={(e) => {
                            const next = [...items];
                            next[idx] = { ...next[idx], unitPrice: Number(e.target.value) };
                            setItems(next);
                          }}
                          aria-label="Prix unitaire HT"
                          className="h2-focus-ring col-span-4 sm:col-span-2 p-2 sm:p-1.5 bg-[var(--h2-surface-1)] text-[var(--h2-text-primary)] border border-[var(--h2-border-subtle)] rounded text-xs font-mono text-right"
                        />
                        <button
                          type="button"
                          disabled={items.length <= 1}
                          onClick={() => setItems(items.filter((_, i) => i !== idx))}
                          aria-label="Supprimer cette ligne"
                          className="h2-focus-ring col-span-2 sm:col-span-1 inline-flex items-center justify-center p-2 sm:p-1 text-[var(--h2-status-critical)] hover:opacity-80 disabled:opacity-30 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-[var(--h2-surface-2)] border border-[var(--h2-border-strong)] p-3.5 rounded-[var(--h2-radius-lg)] flex justify-between items-center">
                  <span className="font-semibold text-[var(--h2-text-secondary)]">
                    Total recalculé TTC (HT {editSubtotal.toLocaleString('fr-FR')} F + TVA {taxRatePercent}%)
                  </span>
                  <span className="font-mono font-bold text-base text-[var(--h2-accent-primary)] tabular-nums">
                    {editTotal.toLocaleString('fr-FR')} FCFA
                  </span>
                </div>

                <H2Textarea
                  label="Conditions de règlement & Garantie"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />

                <div className="flex justify-end gap-2 pt-2">
                  <ActionButton type="button" variant="secondary" size="sm" onClick={() => setTab('summary')}>
                    Annuler
                  </ActionButton>
                  <ActionButton
                    type="submit"
                    variant="primary"
                    size="sm"
                    loading={saving}
                    icon={<Save className="w-3.5 h-3.5" />}
                  >
                    Enregistrer les modifications
                  </ActionButton>
                </div>
              </form>
            )}
          </div>
        )}

        {tab === 'audit' && (
          <div className="space-y-2">
            {!canAudit ? (
              <H2AlertBanner
                tone="info"
                title="Historique d'audit restreint (RBAC)"
                message="La consultation du journal d'audit est réservée aux rôles Super Admin, Direction Générale, DAF et Auditeur."
              />
            ) : relatedLogs.length === 0 ? (
              <p className="text-[var(--h2-text-muted)] py-4 text-center">
                Aucune entrée d&apos;audit enregistrée pour ce devis dans la session courante.
              </p>
            ) : (
              relatedLogs.map((log) => (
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
