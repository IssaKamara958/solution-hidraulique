/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  AuditLogEntry,
  Client,
  DocumentRecord,
  EnergyType,
  Lead,
  LeadStatus,
  Payment,
  Quote,
  Site,
  UserProfile,
  UserRole,
  WaterUse,
} from '../../types';
import {
  Search,
  Plus,
  CheckCircle,
  FilePlus,
  Eye,
  Users,
  TrendingUp,
  UserCheck,
  Sparkles,
} from 'lucide-react';
import { canAccessTab, hasPermission } from '../../services/permissions';
import { leadCreateSchema } from '../../services/validation';
import {
  ActionButton,
  CommandModal,
  H2AlertBanner,
  H2Input,
  H2Select,
  H2Textarea,
  KpiCard,
  StatusBadge,
} from '../ui';
import {
  ENERGY_LABELS,
  getCommercialStaffOptions,
  LEAD_STATUS_META,
  resolveAssignedStaffLabel,
  SENEGAL_REGIONS,
  SOURCE_LABELS,
  WATER_USE_LABELS,
} from './crm/crmUtils';
import { LeadDetailModal } from './crm/LeadDetailModal';
import { ClientDetailModal } from './crm/ClientDetailModal';
import { ClientDirectoryPanel } from './crm/ClientDirectoryPanel';

interface LeadsCRMViewProps {
  leads: Lead[];
  clients: Client[];
  profiles?: UserProfile[];
  currentProfile?: UserProfile | null;
  quotes?: Quote[];
  sites?: Site[];
  payments?: Payment[];
  documents?: DocumentRecord[];
  auditLogs?: AuditLogEntry[];
  onUpdateLeadStatus: (leadId: string, status: LeadStatus) => Promise<void> | void;
  onUpdateLead?: (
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
  onUpdateClient?: (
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
  onAddLead: (lead: Omit<Lead, 'id' | 'createdAt' | 'updatedAt' | 'status'>) => Promise<void> | void;
  onConvertToClient: (lead: Lead) => Promise<void> | void;
  onCreateQuoteForLead: (lead: Lead) => void;
  onCreateQuoteForClient?: (client: Client) => void;
  onNavigateTab?: (tab: string) => void;
  currentRole: UserRole;
}

export const LeadsCRMView: React.FC<LeadsCRMViewProps> = ({
  leads,
  clients,
  profiles = [],
  currentProfile,
  quotes = [],
  sites = [],
  payments = [],
  documents = [],
  auditLogs = [],
  onUpdateLeadStatus,
  onUpdateLead,
  onUpdateClient,
  onAddLead,
  onConvertToClient,
  onCreateQuoteForLead,
  onCreateQuoteForClient,
  onNavigateTab,
  currentRole,
}) => {
  const [subView, setSubView] = useState<'leads' | 'clients'>('leads');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [regionFilter, setRegionFilter] = useState<string>('all');
  const [sourceFilter, setSourceFilter] = useState<string>('all');
  const [assignedFilter, setAssignedFilter] = useState<string>('all');

  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);

  const canWriteLeads = hasPermission(currentRole, 'leads:write');
  const canConvertClient = hasPermission(currentRole, 'clients:write');
  const canCreateQuote = hasPermission(currentRole, 'quotes:write');
  const canAccessQuotes = canAccessTab(currentRole, 'quotes');

  // Create Lead form states
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [region, setRegion] = useState('Thiès');
  const [locality, setLocality] = useState('');
  const [waterUse, setWaterUse] = useState<WaterUse>('agriculture');
  const [depthM, setDepthM] = useState(35);
  const [energySource, setEnergySource] = useState<EnergyType>('solar');
  const [requiresStorage, setRequiresStorage] = useState(true);
  const [estimatedAmount, setEstimatedAmount] = useState(3500000);
  const [source, setSource] = useState<Lead['source']>('direct');
  const [assignedTo, setAssignedTo] = useState('');
  const [notes, setNotes] = useState('');
  const [createError, setCreateError] = useState<string | null>(null);
  const [creatingLead, setCreatingLead] = useState(false);

  const staffOptions = useMemo(
    () => getCommercialStaffOptions(profiles, currentProfile),
    [profiles, currentProfile]
  );

  const availableRegions = useMemo(() => {
    const set = new Set(SENEGAL_REGIONS);
    leads.forEach((l) => {
      if (l.region) set.add(l.region);
    });
    return Array.from(set);
  }, [leads]);

  const metrics = useMemo(() => {
    const newCount = leads.filter((l) => l.status === 'new').length;
    const activeLeads = leads.filter((l) => l.status !== 'converted' && l.status !== 'lost');
    const activePipelineTotal = activeLeads.reduce((sum, l) => sum + l.estimatedAmount, 0);
    const convertedCount = leads.filter((l) => l.status === 'converted').length;
    const conversionRate = leads.length > 0 ? Math.round((convertedCount / leads.length) * 100) : 0;

    return {
      totalLeads: leads.length,
      newCount,
      activeLeadsCount: activeLeads.length,
      activePipelineTotal,
      convertedCount,
      conversionRate,
      totalClients: clients.length,
    };
  }, [leads, clients]);

  const filteredLeads = leads.filter((lead) => {
    const q = searchTerm.trim().toLowerCase();
    const matchesSearch =
      !q ||
      lead.fullName.toLowerCase().includes(q) ||
      lead.phone.toLowerCase().includes(q) ||
      lead.locality.toLowerCase().includes(q) ||
      lead.region.toLowerCase().includes(q) ||
      (lead.email || '').toLowerCase().includes(q) ||
      (lead.notes || '').toLowerCase().includes(q);

    const matchesStatus = statusFilter === 'all' || lead.status === statusFilter;
    const matchesRegion = regionFilter === 'all' || lead.region === regionFilter;
    const matchesSource = sourceFilter === 'all' || lead.source === sourceFilter;
    const matchesAssigned =
      assignedFilter === 'all' ||
      (assignedFilter === 'unassigned' && !lead.assignedTo) ||
      lead.assignedTo === assignedFilter;

    return matchesSearch && matchesStatus && matchesRegion && matchesSource && matchesAssigned;
  });

  const handleCreateLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canWriteLeads) return;
    setCreateError(null);

    const parsed = leadCreateSchema.safeParse({
      fullName,
      phone,
      email,
      region,
      locality: locality.trim() || region,
      waterUse,
      estimatedDepthM: Number(depthM),
      energySource,
      requiresStorage,
      estimatedAmount: Number(estimatedAmount),
      source,
      assignedTo,
      notes,
    });

    if (!parsed.success) {
      setCreateError(parsed.error.issues[0]?.message || 'Veuillez vérifier les informations saisies.');
      return;
    }

    setCreatingLead(true);
    try {
      await onAddLead({
        fullName: parsed.data.fullName,
        phone: parsed.data.phone,
        email: parsed.data.email || undefined,
        region: parsed.data.region,
        locality: parsed.data.locality,
        waterUse: parsed.data.waterUse,
        estimatedDepthM: parsed.data.estimatedDepthM,
        energySource: parsed.data.energySource,
        requiresStorage: parsed.data.requiresStorage,
        estimatedAmount: parsed.data.estimatedAmount,
        source: parsed.data.source,
        assignedTo: parsed.data.assignedTo || undefined,
        notes: parsed.data.notes || undefined,
      });

      setShowAddModal(false);
      setFullName('');
      setPhone('');
      setEmail('');
      setLocality('');
      setWaterUse('agriculture');
      setRequiresStorage(true);
      setAssignedTo('');
      setNotes('');
    } catch (err: unknown) {
      setCreateError(err instanceof Error ? err.message : 'Erreur lors de la création du prospect.');
    } finally {
      setCreatingLead(false);
    }
  };

  const handleSaveLeadModal = async (
    leadId: string,
    updates: Parameters<NonNullable<LeadsCRMViewProps['onUpdateLead']>>[1]
  ) => {
    if (onUpdateLead) {
      await onUpdateLead(leadId, updates);
      return;
    }
    await onUpdateLeadStatus(leadId, updates.status);
  };

  const handleSaveClientModal = async (
    clientId: string,
    updates: Parameters<NonNullable<LeadsCRMViewProps['onUpdateClient']>>[1]
  ) => {
    if (onUpdateClient) {
      await onUpdateClient(clientId, updates);
      setSelectedClient((prev) => (prev && prev.id === clientId ? { ...prev, ...updates } : prev));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--h2-text-primary)] tracking-tight">
            CRM Prospects &amp; Clients 360°
          </h1>
          <p className="text-xs sm:text-sm text-[var(--h2-text-secondary)] mt-1">
            Qualification commerciale multi-canaux, suivi des prospects et fiches clients intégrées.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {canWriteLeads && (
            <ActionButton
              variant="primary"
              size="md"
              icon={<Plus className="w-4 h-4" />}
              onClick={() => {
                setCreateError(null);
                setShowAddModal(true);
              }}
            >
              Nouveau Prospect
            </ActionButton>
          )}
        </div>
      </div>

      {/* KPIs Pipeline & Annuaire */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          title="Prospects enregistrés"
          value={metrics.totalLeads}
          icon={<Users className="w-5 h-5" />}
          status={{ tone: metrics.newCount > 0 ? 'info' : 'nominal', label: `${metrics.newCount} nouveau(x)` }}
          subtitle="Entrants Web, WhatsApp & terrain"
        />
        <KpiCard
          title="Opportunités actives"
          value={metrics.activeLeadsCount}
          icon={<Sparkles className="w-5 h-5" />}
          subtitle="Statuts Nouveau, Contacté ou Devis"
        />
        <KpiCard
          title="Pipeline prospects estimé"
          value={metrics.activePipelineTotal.toLocaleString('fr-FR')}
          unit="FCFA"
          icon={<TrendingUp className="w-5 h-5" />}
          subtitle="Potentiel non encore converti"
        />
        <KpiCard
          title="Annuaire Clients actifs"
          value={metrics.totalClients}
          icon={<UserCheck className="w-5 h-5" />}
          status={{ tone: 'nominal', label: `Conversion ${metrics.conversionRate}%` }}
          subtitle={`${metrics.convertedCount} prospect(s) converti(s)`}
          onClick={() => setSubView(subView === 'leads' ? 'clients' : 'leads')}
          actionLabel={subView === 'leads' ? 'Ouvrir Annuaire' : 'Voir Pipeline'}
        />
      </div>

      {/* Switch Pipeline Prospects / Annuaire Clients 360° */}
      <div
        role="tablist"
        aria-label="Sous-vues CRM"
        className="h2-surface p-2 rounded-[var(--h2-radius-lg)] flex items-center gap-2 overflow-x-auto"
      >
        <button
          type="button"
          role="tab"
          aria-selected={subView === 'leads'}
          onClick={() => setSubView('leads')}
          className={`h2-focus-ring px-4 min-h-[38px] py-1.5 rounded-[var(--h2-radius-md)] text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 border ${
            subView === 'leads'
              ? 'bg-[var(--h2-accent-primary)] text-[var(--h2-accent-ink)] border-[var(--h2-accent-primary)]'
              : 'bg-transparent text-[var(--h2-text-secondary)] border-transparent hover:bg-[var(--h2-surface-2)] hover:text-[var(--h2-text-primary)]'
          }`}
        >
          Pipeline Prospects ({leads.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={subView === 'clients'}
          onClick={() => setSubView('clients')}
          className={`h2-focus-ring px-4 min-h-[38px] py-1.5 rounded-[var(--h2-radius-md)] text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 border ${
            subView === 'clients'
              ? 'bg-[var(--h2-accent-primary)] text-[var(--h2-accent-ink)] border-[var(--h2-accent-primary)]'
              : 'bg-transparent text-[var(--h2-text-secondary)] border-transparent hover:bg-[var(--h2-surface-2)] hover:text-[var(--h2-text-primary)]'
          }`}
        >
          Annuaire Clients 360° ({clients.length})
        </button>
      </div>

      {subView === 'clients' ? (
        <ClientDirectoryPanel
          clients={clients}
          quotes={quotes}
          sites={sites}
          payments={payments}
          documents={documents}
          currentRole={currentRole}
          onSelectClient={(cli) => setSelectedClient(cli)}
          onCreateQuoteForClient={onCreateQuoteForClient}
        />
      ) : (
        <>
          {/* Filter and Search Bar */}
          <div className="h2-surface p-4 rounded-[var(--h2-radius-lg)] space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
              <div>
                <label className="block text-[11px] font-semibold text-[var(--h2-text-muted)] mb-1">
                  Recherche multi-champs
                </label>
                <div className="relative">
                  <Search
                    className="w-4 h-4 text-[var(--h2-text-muted)] absolute left-3 top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    aria-label="Rechercher un prospect"
                    placeholder="Nom, tél, localité, notes..."
                    className="h2-focus-ring w-full pl-9 pr-3 min-h-[40px] py-2 text-xs bg-[var(--h2-surface-2)] text-[var(--h2-text-primary)] placeholder:text-[var(--h2-text-muted)] border border-[var(--h2-border-subtle)] rounded-[var(--h2-radius-md)]"
                  />
                </div>
              </div>

              <H2Select
                label="Région"
                value={regionFilter}
                onChange={(e) => setRegionFilter(e.target.value)}
                options={[
                  { value: 'all', label: 'Toutes les régions' },
                  ...availableRegions.map((r) => ({ value: r, label: r })),
                ]}
              />

              <H2Select
                label="Source d'acquisition"
                value={sourceFilter}
                onChange={(e) => setSourceFilter(e.target.value)}
                options={[
                  { value: 'all', label: 'Toutes les sources' },
                  ...Object.entries(SOURCE_LABELS).map(([value, label]) => ({ value, label })),
                ]}
              />

              <H2Select
                label="Commercial assigné"
                value={assignedFilter}
                onChange={(e) => setAssignedFilter(e.target.value)}
                options={[
                  { value: 'all', label: 'Tous les commerciaux' },
                  { value: 'unassigned', label: 'Non assigné' },
                  ...staffOptions.filter((o) => o.value !== ''),
                ]}
              />
            </div>

            <div className="flex items-center gap-1.5 text-xs overflow-x-auto max-w-full pb-0.5 sm:pb-0 sm:flex-wrap pt-2 border-t border-[var(--h2-border-subtle)]">
              {(['all', 'new', 'contacted', 'quoted', 'converted', 'lost'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`h2-focus-ring px-3 min-h-[34px] py-1.5 rounded-[var(--h2-radius-md)] font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 border ${
                    statusFilter === st
                      ? 'bg-[var(--h2-accent-primary)] text-[var(--h2-accent-ink)] border-[var(--h2-accent-primary)]'
                      : 'bg-[var(--h2-surface-2)] text-[var(--h2-text-secondary)] border-[var(--h2-border-subtle)] hover:text-[var(--h2-text-primary)]'
                  }`}
                >
                  {st === 'all' ? `Tous les statuts (${leads.length})` : LEAD_STATUS_META[st].label}
                </button>
              ))}
            </div>
          </div>

          {/* Leads Table */}
          <div className="h2-surface rounded-[var(--h2-radius-xl)] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[var(--h2-surface-2)] border-b border-[var(--h2-border-subtle)] text-[var(--h2-text-muted)] uppercase tracking-wider text-[11px] font-semibold">
                  <tr>
                    <th className="py-3 px-4">Prospect &amp; Contact</th>
                    <th className="py-3 px-4">Localisation &amp; Besoin</th>
                    <th className="py-3 px-4">Technique &amp; Énergie</th>
                    <th className="py-3 px-4 text-right">Budget Estimé</th>
                    <th className="py-3 px-4">Statut &amp; Assignation</th>
                    <th className="py-3 px-4 text-right">Actions Commerciales</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--h2-border-subtle)]">
                  {filteredLeads.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-[var(--h2-text-muted)] text-xs">
                        Aucun prospect ne correspond aux filtres actifs.
                      </td>
                    </tr>
                  ) : (
                    filteredLeads.map((lead) => {
                      const linkedClient = clients.find(
                        (c) => c.leadId === lead.id || (lead.phone && c.phone === lead.phone)
                      );
                      const statusInfo = LEAD_STATUS_META[lead.status];
                      return (
                        <tr key={lead.id} className="hover:bg-[var(--h2-surface-2)] transition-colors">
                          <td className="py-3.5 px-4">
                            <div className="font-bold text-[var(--h2-text-primary)] text-sm">{lead.fullName}</div>
                            <div className="flex items-center gap-1.5 text-[var(--h2-text-secondary)] mt-0.5 flex-wrap">
                              <span className="font-mono">{lead.phone}</span>
                              {lead.email && <span>· {lead.email}</span>}
                            </div>
                            {lead.notes && (
                              <div className="text-[11px] text-[var(--h2-text-muted)] truncate max-w-[240px] mt-0.5">
                                {lead.notes}
                              </div>
                            )}
                          </td>

                          <td className="py-3.5 px-4">
                            <div className="font-medium text-[var(--h2-text-primary)]">
                              {lead.locality}, {lead.region}
                            </div>
                            <div className="text-[var(--h2-text-muted)] text-[11px]">
                              {WATER_USE_LABELS[lead.waterUse]} · {lead.requiresStorage ? 'Avec stockage' : 'Sans stockage'}
                            </div>
                          </td>

                          <td className="py-3.5 px-4">
                            <div className="font-mono tabular-nums font-semibold text-[var(--h2-text-primary)]">
                              {lead.estimatedDepthM} m
                            </div>
                            <div className="text-[var(--h2-text-muted)] text-[11px]">
                              {ENERGY_LABELS[lead.energySource]}
                            </div>
                          </td>

                          <td className="py-3.5 px-4 text-right">
                            <span className="font-mono font-bold text-[var(--h2-accent-primary)] tabular-nums">
                              {lead.estimatedAmount.toLocaleString('fr-FR')} FCFA
                            </span>
                            <div className="text-[10px] text-[var(--h2-text-muted)] mt-0.5">
                              {SOURCE_LABELS[lead.source]}
                            </div>
                          </td>

                          <td className="py-3.5 px-4">
                            <div className="space-y-1.5">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <select
                                  value={lead.status}
                                  disabled={!canWriteLeads}
                                  aria-label={`Statut de ${lead.fullName}`}
                                  onChange={(e) => onUpdateLeadStatus(lead.id, e.target.value as LeadStatus)}
                                  className="h2-focus-ring text-[11px] font-semibold rounded-[var(--h2-radius-sm)] border border-[var(--h2-border-subtle)] bg-[var(--h2-surface-2)] text-[var(--h2-text-primary)] py-1 px-2 cursor-pointer disabled:opacity-60"
                                >
                                  <option value="new">Nouveau prospect</option>
                                  <option value="contacted">Contacté</option>
                                  <option value="quoted">Devis transmis</option>
                                  <option value="converted">Converti client</option>
                                  <option value="lost">Sans suite</option>
                                </select>
                                <StatusBadge tone={statusInfo.tone} label={statusInfo.conceptualStage} />
                              </div>
                              <div className="text-[11px] text-[var(--h2-text-muted)]">
                                Assigné : {resolveAssignedStaffLabel(lead.assignedTo, profiles, currentProfile)}
                              </div>
                            </div>
                          </td>

                          <td className="py-3.5 px-4 text-right">
                            <div className="flex items-center justify-end gap-1.5 flex-wrap">
                              <ActionButton
                                variant="secondary"
                                size="sm"
                                icon={<Eye className="w-3.5 h-3.5 text-[var(--h2-accent-primary)]" />}
                                onClick={() => setSelectedLead(lead)}
                              >
                                Fiche
                              </ActionButton>

                              {canCreateQuote && canAccessQuotes && (
                                <button
                                  type="button"
                                  onClick={() => onCreateQuoteForLead(lead)}
                                  title="Générer un devis chiffré officiel"
                                  aria-label={`Générer un devis pour ${lead.fullName}`}
                                  className="h2-focus-ring p-2 text-[var(--h2-accent-primary)] hover:bg-[var(--h2-accent-soft)] rounded-[var(--h2-radius-sm)] transition-colors cursor-pointer"
                                >
                                  <FilePlus className="w-4 h-4" />
                                </button>
                              )}

                              {linkedClient ? (
                                <ActionButton
                                  variant="secondary"
                                  size="sm"
                                  onClick={() => setSelectedClient(linkedClient)}
                                >
                                  Client 360°
                                </ActionButton>
                              ) : (
                                canConvertClient &&
                                lead.status !== 'converted' && (
                                  <ActionButton
                                    variant="secondary"
                                    size="sm"
                                    onClick={() => onConvertToClient(lead)}
                                    icon={<CheckCircle className="w-3.5 h-3.5 text-[var(--h2-status-nominal)]" />}
                                  >
                                    Client
                                  </ActionButton>
                                )
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* Add Lead Modal */}
      <CommandModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        size="lg"
        title="Nouveau Prospect CRM"
        description="Enregistrement complet dans le pipeline commercial"
      >
        <form onSubmit={handleCreateLead} className="space-y-4">
          {createError && (
            <H2AlertBanner
              tone="critical"
              title="Validation requise"
              message={createError}
              onDismiss={() => setCreateError(null)}
            />
          )}

          <H2Input
            label="Nom et Prénom / Entreprise"
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Ex: Ibrahima Diop ou Ferme Agricole"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <H2Input
              label="Téléphone"
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+221 77 000 00 00"
              className="font-mono"
            />
            <H2Input
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="contact@exemple.sn"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <H2Select
              label="Région"
              required
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              options={SENEGAL_REGIONS.map((r) => ({ value: r, label: r }))}
            />
            <H2Input
              label="Localité / Village"
              type="text"
              required
              value={locality}
              onChange={(e) => setLocality(e.target.value)}
              placeholder="Ex: Pout, Kayar..."
            />
            <H2Select
              label="Usage de l'eau"
              value={waterUse}
              onChange={(e) => setWaterUse(e.target.value as WaterUse)}
              options={Object.entries(WATER_USE_LABELS).map(([value, label]) => ({ value, label }))}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <H2Input
              label="Profondeur estimée (m)"
              type="number"
              min={5}
              max={500}
              value={depthM}
              onChange={(e) => setDepthM(Number(e.target.value))}
              className="font-mono"
            />
            <H2Select
              label="Énergie"
              value={energySource}
              onChange={(e) => setEnergySource(e.target.value as EnergyType)}
              options={Object.entries(ENERGY_LABELS).map(([value, label]) => ({ value, label }))}
            />
            <H2Select
              label="Source"
              value={source}
              onChange={(e) => setSource(e.target.value as Lead['source'])}
              options={Object.entries(SOURCE_LABELS).map(([value, label]) => ({ value, label }))}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <H2Input
              label="Budget / Montant Estimé (FCFA)"
              type="number"
              min={0}
              value={estimatedAmount}
              onChange={(e) => setEstimatedAmount(Number(e.target.value))}
              className="font-mono"
            />
            <H2Select
              label="Commercial assigné"
              value={assignedTo}
              onChange={(e) => setAssignedTo(e.target.value)}
              options={staffOptions}
            />
          </div>

          <label className="inline-flex items-center gap-2.5 text-xs font-medium text-[var(--h2-text-primary)] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={requiresStorage}
              onChange={(e) => setRequiresStorage(e.target.checked)}
              className="h2-focus-ring w-4 h-4 accent-[var(--h2-accent-primary)] rounded"
            />
            <span>Inclut un besoin de stockage (château d&apos;eau / cuve tampon)</span>
          </label>

          <H2Textarea
            label="Notes & Contraintes de chantier"
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Informations terrain..."
          />

          <div className="pt-2 flex justify-end gap-2">
            <ActionButton type="button" variant="secondary" size="sm" onClick={() => setShowAddModal(false)}>
              Annuler
            </ActionButton>
            <ActionButton type="submit" variant="primary" size="sm" loading={creatingLead}>
              Enregistrer Prospect
            </ActionButton>
          </div>
        </form>
      </CommandModal>

      {/* Fiche & Édition Prospect */}
      <LeadDetailModal
        lead={selectedLead}
        clients={clients}
        profiles={profiles}
        auditLogs={auditLogs}
        currentProfile={currentProfile}
        currentRole={currentRole}
        onClose={() => setSelectedLead(null)}
        onSaveLead={handleSaveLeadModal}
        onConvertToClient={onConvertToClient}
        onCreateQuoteForLead={onCreateQuoteForLead}
        onOpenClient360={(cli) => setSelectedClient(cli)}
      />

      {/* Fiche Client 360° */}
      <ClientDetailModal
        client={selectedClient}
        leads={leads}
        quotes={quotes}
        sites={sites}
        payments={payments}
        documents={documents}
        auditLogs={auditLogs}
        currentRole={currentRole}
        onClose={() => setSelectedClient(null)}
        onSaveClient={handleSaveClientModal}
        onCreateQuoteForClient={onCreateQuoteForClient}
        onNavigateTab={onNavigateTab}
      />
    </div>
  );
};
