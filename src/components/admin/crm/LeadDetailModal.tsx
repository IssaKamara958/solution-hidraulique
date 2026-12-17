/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import {
  AuditLogEntry,
  Client,
  EnergyType,
  Lead,
  LeadStatus,
  UserProfile,
  UserRole,
  WaterUse,
} from '../../../types';
import { canAccessTab, hasPermission } from '../../../services/permissions';
import { leadUpdateSchema } from '../../../services/validation';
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
  CheckCircle2,
  ExternalLink,
  FilePlus,
  History,
  Lock,
  Mail,
  Phone,
  Save,
  UserCheck,
} from 'lucide-react';
import {
  ENERGY_LABELS,
  findRelatedAuditLogs,
  getCommercialStaffOptions,
  LEAD_STAGE_STEPS,
  LEAD_STATUS_META,
  resolveAssignedStaffLabel,
  SENEGAL_REGIONS,
  SOURCE_LABELS,
  WATER_USE_LABELS,
} from './crmUtils';

interface LeadDetailModalProps {
  lead: Lead | null;
  clients: Client[];
  profiles: UserProfile[];
  auditLogs: AuditLogEntry[];
  currentProfile?: UserProfile | null;
  currentRole: UserRole;
  onClose: () => void;
  onSaveLead: (
    leadId: string,
    updates: {
      fullName: string;
      phone: string;
      email?: string;
      region: string;
      locality: string;
      waterUse: WaterUse;
      estimatedDepthM: number;
      energySource: EnergyType;
      requiresStorage: boolean;
      estimatedAmount: number;
      status: LeadStatus;
      source: Lead['source'];
      assignedTo?: string;
      notes?: string;
    }
  ) => Promise<void> | void;
  onConvertToClient: (lead: Lead) => Promise<void> | void;
  onCreateQuoteForLead: (lead: Lead) => void;
  onOpenClient360: (client: Client) => void;
}

export const LeadDetailModal: React.FC<LeadDetailModalProps> = ({
  lead,
  clients,
  profiles,
  auditLogs,
  currentProfile,
  currentRole,
  onClose,
  onSaveLead,
  onConvertToClient,
  onCreateQuoteForLead,
  onOpenClient360,
}) => {
  const canWriteLeads = hasPermission(currentRole, 'leads:write');
  const canConvertClient = hasPermission(currentRole, 'clients:write');
  const canCreateQuote = hasPermission(currentRole, 'quotes:write');
  const canReadAudit = canAccessTab(currentRole, 'audit');

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [region, setRegion] = useState('Thiès');
  const [locality, setLocality] = useState('');
  const [waterUse, setWaterUse] = useState<WaterUse>('agriculture');
  const [estimatedDepthM, setEstimatedDepthM] = useState(35);
  const [energySource, setEnergySource] = useState<EnergyType>('solar');
  const [requiresStorage, setRequiresStorage] = useState(false);
  const [estimatedAmount, setEstimatedAmount] = useState(0);
  const [status, setStatus] = useState<LeadStatus>('new');
  const [source, setSource] = useState<Lead['source']>('direct');
  const [assignedTo, setAssignedTo] = useState('');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!lead) return;
    setFullName(lead.fullName);
    setPhone(lead.phone);
    setEmail(lead.email || '');
    setRegion(lead.region);
    setLocality(lead.locality);
    setWaterUse(lead.waterUse);
    setEstimatedDepthM(lead.estimatedDepthM);
    setEnergySource(lead.energySource);
    setRequiresStorage(Boolean(lead.requiresStorage));
    setEstimatedAmount(lead.estimatedAmount);
    setStatus(lead.status);
    setSource(lead.source);
    setAssignedTo(lead.assignedTo || '');
    setNotes(lead.notes || '');
    setFormError(null);
  }, [lead]);

  if (!lead) return null;

  const linkedClient = clients.find(
    (c) => c.leadId === lead.id || (lead.phone && c.phone === lead.phone)
  );
  const statusMeta = LEAD_STATUS_META[lead.status];
  const staffOptions = getCommercialStaffOptions(profiles, currentProfile);
  const relatedLogs = canReadAudit ? findRelatedAuditLogs(auditLogs, [lead.id]) : [];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canWriteLeads) return;
    setFormError(null);

    const parsed = leadUpdateSchema.safeParse({
      fullName,
      phone,
      email,
      region,
      locality,
      waterUse,
      estimatedDepthM: Number(estimatedDepthM),
      energySource,
      requiresStorage,
      estimatedAmount: Number(estimatedAmount),
      status,
      source,
      assignedTo,
      notes,
    });

    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message || 'Données prospect invalides.');
      return;
    }

    setSaving(true);
    try {
      await onSaveLead(lead.id, {
        ...parsed.data,
        email: parsed.data.email || undefined,
        assignedTo: parsed.data.assignedTo || undefined,
        notes: parsed.data.notes || undefined,
      });
      onClose();
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : 'Échec de la mise à jour du prospect.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <CommandModal
      isOpen={Boolean(lead)}
      onClose={onClose}
      size="xl"
      title={`Fiche Prospect — ${lead.fullName}`}
      description={`Créé le ${new Date(lead.createdAt).toLocaleDateString('fr-FR')} · Source : ${SOURCE_LABELS[lead.source]} · Responsable : ${resolveAssignedStaffLabel(lead.assignedTo, profiles, currentProfile)}`}
    >
      <div className="space-y-6 text-xs">
        {/* Bandeau étape pipeline & raccourcis */}
        <div className="p-4 rounded-[var(--h2-radius-lg)] bg-[var(--h2-surface-2)] border border-[var(--h2-border-subtle)] space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 flex-wrap">
              <StatusBadge tone={statusMeta.tone} label={statusMeta.label} />
              <span className="text-[var(--h2-text-secondary)] font-medium">
                Étape pipeline : <strong className="text-[var(--h2-text-primary)]">{statusMeta.conceptualStage}</strong>
              </span>
              {linkedClient && (
                <span className="text-[var(--h2-status-nominal)] font-semibold inline-flex items-center gap-1">
                  · <UserCheck className="w-3.5 h-3.5" aria-hidden="true" /> Client lié : {linkedClient.fullName}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <a
                href={`tel:${lead.phone.replace(/\s+/g, '')}`}
                className="h2-focus-ring inline-flex items-center gap-1.5 px-3 min-h-[36px] rounded-[var(--h2-radius-md)] border border-[var(--h2-border-subtle)] bg-[var(--h2-surface-1)] text-[var(--h2-text-primary)] hover:border-[var(--h2-border-strong)] font-semibold"
              >
                <Phone className="w-3.5 h-3.5 text-[var(--h2-accent-primary)]" aria-hidden="true" />
                <span>Appeler</span>
              </a>
              {lead.email && (
                <a
                  href={`mailto:${lead.email}`}
                  className="h2-focus-ring inline-flex items-center gap-1.5 px-3 min-h-[36px] rounded-[var(--h2-radius-md)] border border-[var(--h2-border-subtle)] bg-[var(--h2-surface-1)] text-[var(--h2-text-primary)] hover:border-[var(--h2-border-strong)] font-semibold"
                >
                  <Mail className="w-3.5 h-3.5 text-[var(--h2-accent-primary)]" aria-hidden="true" />
                  <span>Email</span>
                </a>
              )}
              {linkedClient && (
                <ActionButton
                  type="button"
                  variant="secondary"
                  size="sm"
                  icon={<ExternalLink className="w-3.5 h-3.5" />}
                  onClick={() => {
                    onClose();
                    onOpenClient360(linkedClient);
                  }}
                >
                  Ouvrir Client 360°
                </ActionButton>
              )}
              {canCreateQuote && (
                <ActionButton
                  type="button"
                  variant="secondary"
                  size="sm"
                  icon={<FilePlus className="w-3.5 h-3.5" />}
                  onClick={() => {
                    onClose();
                    onCreateQuoteForLead(lead);
                  }}
                >
                  Générer Devis
                </ActionButton>
              )}
              {canConvertClient && !linkedClient && lead.status !== 'converted' && (
                <ActionButton
                  type="button"
                  variant="primary"
                  size="sm"
                  icon={<CheckCircle2 className="w-3.5 h-3.5" />}
                  onClick={async () => {
                    await onConvertToClient(lead);
                    onClose();
                  }}
                >
                  Convertir en Client
                </ActionButton>
              )}
            </div>
          </div>

          {/* Barre visuelle de progression conceptuelle (sans altérer l'ENUM SQL) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-[var(--h2-border-subtle)]">
            {LEAD_STAGE_STEPS.map((step, idx) => {
              const activeIndex = statusMeta.stepIndex;
              const isLost = lead.status === 'lost';
              const isDone = !isLost && activeIndex >= idx;
              const isCurrent = !isLost && activeIndex === idx;
              return (
                <div
                  key={step.status}
                  className={`p-2.5 rounded-[var(--h2-radius-md)] border transition-colors ${
                    isCurrent
                      ? 'bg-[var(--h2-accent-soft)] border-[var(--h2-accent-primary)]'
                      : isDone
                        ? 'bg-[var(--h2-surface-1)] border-[var(--h2-border-strong)]'
                        : 'bg-[var(--h2-surface-1)] border-[var(--h2-border-subtle)] opacity-60'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] font-bold text-[var(--h2-text-primary)]">
                    <span>
                      {idx + 1}. {step.label}
                    </span>
                    {isDone && (
                      <CheckCircle2
                        className="w-3.5 h-3.5 text-[var(--h2-status-nominal)] shrink-0"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                  <div className="text-[11px] text-[var(--h2-text-muted)] mt-0.5">{step.caption}</div>
                </div>
              );
            })}
          </div>
        </div>

        {formError && (
          <H2AlertBanner
            tone="critical"
            title="Validation requise"
            message={formError}
            onDismiss={() => setFormError(null)}
          />
        )}

        {!canWriteLeads && (
          <H2AlertBanner
            tone="info"
            title="Consultation en lecture seule"
            message="Votre rôle autorise la consultation de la fiche prospect mais pas sa modification."
          />
        )}

        {/* Formulaire complet d'édition */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <H2Input
              label="Nom et Prénom / Organisation"
              required
              disabled={!canWriteLeads}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
            <H2Select
              label="Statut Pipeline (SQL)"
              disabled={!canWriteLeads}
              value={status}
              onChange={(e) => setStatus(e.target.value as LeadStatus)}
              options={[
                { value: 'new', label: 'Nouveau prospect' },
                { value: 'contacted', label: 'Contacté' },
                { value: 'quoted', label: 'Devis transmis' },
                { value: 'converted', label: 'Converti client' },
                { value: 'lost', label: 'Sans suite' },
              ]}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <H2Input
              label="Téléphone"
              type="tel"
              required
              disabled={!canWriteLeads}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="font-mono"
            />
            <H2Input
              label="Email"
              type="email"
              disabled={!canWriteLeads}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="contact@exemple.sn"
            />
            <H2Select
              label="Source d'acquisition"
              disabled={!canWriteLeads}
              value={source}
              onChange={(e) => setSource(e.target.value as Lead['source'])}
              options={Object.entries(SOURCE_LABELS).map(([value, label]) => ({ value, label }))}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <H2Select
              label="Région"
              disabled={!canWriteLeads}
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              options={SENEGAL_REGIONS.map((r) => ({ value: r, label: r }))}
            />
            <H2Input
              label="Localité / Village"
              required
              disabled={!canWriteLeads}
              value={locality}
              onChange={(e) => setLocality(e.target.value)}
            />
            <H2Select
              label="Commercial assigné"
              disabled={!canWriteLeads}
              value={assignedTo}
              onChange={(e) => setAssignedTo(e.target.value)}
              options={staffOptions}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <H2Select
              label="Usage de l'eau"
              disabled={!canWriteLeads}
              value={waterUse}
              onChange={(e) => setWaterUse(e.target.value as WaterUse)}
              options={Object.entries(WATER_USE_LABELS).map(([value, label]) => ({ value, label }))}
            />
            <H2Input
              label="Profondeur estimée (m)"
              type="number"
              min={5}
              max={500}
              disabled={!canWriteLeads}
              value={estimatedDepthM}
              onChange={(e) => setEstimatedDepthM(Number(e.target.value))}
              className="font-mono"
            />
            <H2Select
              label="Énergie prévue"
              disabled={!canWriteLeads}
              value={energySource}
              onChange={(e) => setEnergySource(e.target.value as EnergyType)}
              options={Object.entries(ENERGY_LABELS).map(([value, label]) => ({ value, label }))}
            />
            <H2Input
              label="Budget estimé (FCFA)"
              type="number"
              min={0}
              disabled={!canWriteLeads}
              value={estimatedAmount}
              onChange={(e) => setEstimatedAmount(Number(e.target.value))}
              className="font-mono"
            />
          </div>

          <label className="inline-flex items-center gap-2.5 text-xs font-medium text-[var(--h2-text-primary)] cursor-pointer select-none">
            <input
              type="checkbox"
              disabled={!canWriteLeads}
              checked={requiresStorage}
              onChange={(e) => setRequiresStorage(e.target.checked)}
              className="h2-focus-ring w-4 h-4 accent-[var(--h2-accent-primary)] rounded"
            />
            <span>Inclut un besoin de stockage (château d&apos;eau / cuve / bassin tampon)</span>
          </label>

          <H2Textarea
            label="Notes commerciales & contraintes hydrogéologiques"
            rows={3}
            disabled={!canWriteLeads}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Accès foreuse, nature du sol, urgence, disponibilité client..."
          />

          {canWriteLeads && (
            <div className="flex justify-end gap-2 pt-2 border-t border-[var(--h2-border-subtle)]">
              <ActionButton type="button" variant="secondary" size="sm" onClick={onClose}>
                Fermer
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
          )}
        </form>

        {/* Journal d'audit lié (RBAC audit requis) */}
        <div className="pt-4 border-t border-[var(--h2-border-subtle)] space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-[var(--h2-text-primary)]">
            <History className="w-4 h-4 text-[var(--h2-accent-primary)]" aria-hidden="true" />
            <span>Traçabilité &amp; Audit du Prospect</span>
          </div>
          {!canReadAudit ? (
            <div className="p-3 rounded-[var(--h2-radius-md)] bg-[var(--h2-surface-2)] border border-[var(--h2-border-subtle)] text-[11px] text-[var(--h2-text-muted)] flex items-center gap-2">
              <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Journal d&apos;audit complet réservé aux rôles Direction Générale, DAF et Auditeur.</span>
            </div>
          ) : relatedLogs.length === 0 ? (
            <p className="text-[11px] text-[var(--h2-text-muted)]">
              Aucune entrée d&apos;audit enregistrée pour ce prospect dans la session courante.
            </p>
          ) : (
            <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
              {relatedLogs.map((log) => (
                <div
                  key={log.id}
                  className="p-2.5 rounded-[var(--h2-radius-md)] bg-[var(--h2-surface-2)] border border-[var(--h2-border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[11px]"
                >
                  <div>
                    <span className="font-mono font-bold text-[var(--h2-text-primary)]">{log.action}</span>
                    <span className="text-[var(--h2-text-secondary)]"> · {log.details}</span>
                  </div>
                  <div className="text-[var(--h2-text-muted)] font-mono shrink-0">
                    {new Date(log.timestamp).toLocaleString('fr-FR')} · {log.userEmail}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </CommandModal>
  );
};
