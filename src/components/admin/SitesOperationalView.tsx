/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Site, SiteLog, SiteStatus, Client, UserRole, SitePrefillDraft } from '../../types';
import { Plus, MapPin, FileText, Clock } from 'lucide-react';
import { hasPermission } from '../../services/permissions';
import { ActionButton, CommandModal, H2AlertBanner, H2Input, H2Select, H2Textarea, StatusBadge } from '../ui';

interface SitesOperationalViewProps {
  sites: Site[];
  siteLogs: SiteLog[];
  clients: Client[];
  onUpdateSiteStatus: (siteId: string, status: SiteStatus) => Promise<void> | void;
  onAddSiteLog: (input: {
    site: Site;
    workDone: string;
    drilledDepthTodayM: number;
    flowMeasuredM3h?: number;
    challenges?: string;
    nextSteps?: string;
  }) => Promise<void> | void;
  onAddSite: (input: {
    quoteId?: string;
    code: string;
    name: string;
    clientId: string;
    region: string;
    locality: string;
    targetDepthM: number;
    startDate: string;
    supervisorName: string;
    notes: string;
  }) => Promise<void> | void;
  prefillDraft?: SitePrefillDraft | null;
  onClearPrefill?: () => void;
  currentRole: UserRole;
  defaultSupervisorName: string;
}

export const SitesOperationalView: React.FC<SitesOperationalViewProps> = ({
  sites,
  siteLogs,
  clients,
  onUpdateSiteStatus,
  onAddSiteLog,
  onAddSite,
  prefillDraft,
  onClearPrefill,
  currentRole,
  defaultSupervisorName,
}) => {
  const [selectedSiteId, setSelectedSiteId] = useState<string | null>(null);
  const [showAddSiteModal, setShowAddSiteModal] = useState<boolean>(false);
  const [showAddLogModal, setShowAddLogModal] = useState<boolean>(false);

  const canWriteSites = hasPermission(currentRole, 'sites:write');
  const canWriteLogs = hasPermission(currentRole, 'site_logs:write');

  const selectedSite = selectedSiteId ? sites.find((s) => s.id === selectedSiteId) || null : null;

  const [linkedQuoteId, setLinkedQuoteId] = useState<string | undefined>(undefined);
  const [name, setName] = useState<string>('');
  const [selectedClientId, setSelectedClientId] = useState<string>(clients[0]?.id || '');
  useEffect(() => {
    if (!selectedClientId && clients[0]?.id) {
      setSelectedClientId(clients[0].id);
    }
  }, [clients, selectedClientId]);

  const [region, setRegion] = useState<string>('Thiès');
  const [locality, setLocality] = useState<string>('');
  const [targetDepthM, setTargetDepthM] = useState<number>(45);
  const [supervisorName, setSupervisorName] = useState<string>(defaultSupervisorName);
  const [startDate, setStartDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState<string>('');

  useEffect(() => {
    if (prefillDraft) {
      setLinkedQuoteId(prefillDraft.quoteId);
      setSelectedClientId(prefillDraft.clientId);
      setName(prefillDraft.name);
      setRegion(prefillDraft.region);
      setLocality(prefillDraft.locality);
      setTargetDepthM(prefillDraft.targetDepthM);
      setNotes(prefillDraft.notes);
      setShowAddSiteModal(true);
      onClearPrefill?.();
    }
  }, [prefillDraft, onClearPrefill]);

  const [logWorkDone, setLogWorkDone] = useState<string>('');
  const [logDrilledTodayM, setLogDrilledTodayM] = useState<number>(10);
  const [logFlowMeasured, setLogFlowMeasured] = useState<number>(0);
  const [logChallenges, setLogChallenges] = useState<string>('');
  const [logNextSteps, setLogNextSteps] = useState<string>('');

  const handleCreateSite = async (e: React.FormEvent) => {
    e.preventDefault();
    const client = clients.find((c) => c.id === selectedClientId) || clients[0];
    if (!client || !name.trim() || !canWriteSites) return;

    const code = `CHT-${new Date().getFullYear()}-${String(sites.length + 1).padStart(3, '0')}`;
    await onAddSite({
      quoteId: linkedQuoteId,
      code,
      name: name.trim(),
      clientId: client.id,
      region,
      locality: locality.trim() || region,
      targetDepthM: Number(targetDepthM),
      startDate,
      supervisorName: supervisorName.trim() || defaultSupervisorName,
      notes: notes.trim(),
    });

    setLinkedQuoteId(undefined);
    setName('');
    setLocality('');
    setNotes('');
    setShowAddSiteModal(false);
  };

  const handleAddLogSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSite || !logWorkDone.trim() || !canWriteLogs) return;

    await onAddSiteLog({
      site: selectedSite,
      workDone: logWorkDone.trim(),
      drilledDepthTodayM: Number(logDrilledTodayM),
      flowMeasuredM3h: Number(logFlowMeasured) || undefined,
      challenges: logChallenges.trim() || undefined,
      nextSteps: logNextSteps.trim() || undefined,
    });

    setLogWorkDone('');
    setLogChallenges('');
    setLogNextSteps('');
    setShowAddLogModal(false);
  };

  const currentSiteLogs = selectedSite ? siteLogs.filter((l) => l.siteId === selectedSite.id) : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--h2-text-primary)] tracking-tight">
            Chantiers de Forage &amp; Suivi Opérationnel
          </h1>
          <p className="text-xs sm:text-sm text-[var(--h2-text-secondary)] mt-1">
            Supervision technique, coupes lithologiques, avancement métrique et journaux de chantier.
          </p>
        </div>

        {canWriteSites && (
          <ActionButton
            variant="primary"
            size="md"
            icon={<Plus className="w-4 h-4" />}
            onClick={() => {
              setLinkedQuoteId(undefined);
              setShowAddSiteModal(true);
            }}
            className="self-start sm:self-auto"
          >
            Ouvrir un Nouveau Chantier
          </ActionButton>
        )}
      </div>

      {sites.length === 0 ? (
        <div className="h2-surface rounded-[var(--h2-radius-xl)] p-10 text-center text-xs text-[var(--h2-text-muted)]">
          Aucun chantier actif enregistré pour le moment.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {sites.map((site) => {
            const progressPercent =
              site.targetDepthM > 0 ? Math.min(100, Math.round((site.drilledDepthM / site.targetDepthM) * 100)) : 0;

            return (
              <div
                key={site.id}
                className="h2-surface rounded-[var(--h2-radius-xl)] p-6 flex flex-col justify-between hover:border-[var(--h2-border-strong)] transition-colors"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <span className="font-mono font-bold text-xs text-[var(--h2-accent-primary)] bg-[var(--h2-accent-soft)] px-2.5 py-1 rounded-[var(--h2-radius-sm)] border border-[var(--h2-border-subtle)]">
                      {site.code}
                    </span>

                    <select
                      value={site.status}
                      disabled={!canWriteSites}
                      aria-label={`Statut du chantier ${site.code}`}
                      onChange={(e) => onUpdateSiteStatus(site.id, e.target.value as SiteStatus)}
                      className="h2-focus-ring text-xs font-semibold border border-[var(--h2-border-subtle)] rounded-[var(--h2-radius-sm)] py-1 px-2 bg-[var(--h2-surface-2)] text-[var(--h2-text-primary)] cursor-pointer disabled:opacity-60"
                    >
                      <option value="scheduled">Planifié</option>
                      <option value="drilling">Forage en cours</option>
                      <option value="casing">Pose tubage / crépines</option>
                      <option value="pumping_test">Essai de pompage</option>
                      <option value="completed">Réceptionné / Livré</option>
                      <option value="paused">En pause</option>
                    </select>
                  </div>

                  <h2 className="font-display text-base font-bold text-[var(--h2-text-primary)] mb-1">
                    {site.name}
                  </h2>
                  <div className="text-xs text-[var(--h2-text-muted)] flex flex-wrap items-center gap-x-2 gap-y-1 mb-4">
                    <MapPin className="w-3.5 h-3.5 text-[var(--h2-accent-primary)]" aria-hidden="true" />
                    <span>
                      {site.locality} ({site.region})
                    </span>
                    <span>·</span>
                    <span>Client : {site.clientName}</span>
                  </div>

                  <div className="p-3.5 bg-[var(--h2-surface-2)] rounded-[var(--h2-radius-lg)] border border-[var(--h2-border-subtle)] space-y-2 mb-4">
                    <div className="flex justify-between text-xs">
                      <span className="text-[var(--h2-text-secondary)]">Profondeur forée :</span>
                      <span className="font-mono tabular-nums font-bold text-[var(--h2-text-primary)]">
                        {site.drilledDepthM} m / {site.targetDepthM} m ({progressPercent}%)
                      </span>
                    </div>

                    <div className="w-full bg-[var(--h2-surface-3)] rounded-full h-2 overflow-hidden">
                      <div
                        className="bg-[var(--h2-accent-primary)] h-2 rounded-full transition-all duration-300"
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>

                    <div className="flex justify-between items-center text-[11px] text-[var(--h2-text-muted)] pt-1">
                      <span>Responsable : {site.supervisorName}</span>
                      {site.flowRateM3h > 0 ? (
                        <StatusBadge tone="nominal" label={`Débit : ${site.flowRateM3h} m³/h`} />
                      ) : (
                        <span>En attente d&apos;essai</span>
                      )}
                    </div>
                  </div>

                  <p className="text-xs text-[var(--h2-text-secondary)] leading-relaxed mb-4">{site.notes}</p>
                </div>

                <div className="pt-3 border-t border-[var(--h2-border-subtle)] flex items-center justify-between gap-3">
                  <span className="text-[11px] font-mono text-[var(--h2-text-muted)]">Début : {site.startDate}</span>

                  <ActionButton
                    variant="secondary"
                    size="sm"
                    icon={<FileText className="w-3.5 h-3.5 text-[var(--h2-accent-primary)]" />}
                    onClick={() => setSelectedSiteId(site.id)}
                  >
                    Journal de Chantier
                  </ActionButton>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Site Detail & Daily Intervention Log Modal */}
      <CommandModal
        isOpen={Boolean(selectedSite)}
        onClose={() => setSelectedSiteId(null)}
        size="lg"
        title={selectedSite ? `${selectedSite.code} — ${selectedSite.name}` : 'Journal de Chantier'}
        description={
          selectedSite
            ? `Localisation : ${selectedSite.locality} (${selectedSite.region}) · Chef de chantier : ${selectedSite.supervisorName}`
            : undefined
        }
        footer={
          <ActionButton variant="secondary" size="sm" onClick={() => setSelectedSiteId(null)}>
            Fermer
          </ActionButton>
        }
      >
        {selectedSite && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--h2-text-secondary)]">
                Historique des interventions journalières ({currentSiteLogs.length})
              </h4>
              {canWriteLogs && (
                <ActionButton
                  variant="primary"
                  size="sm"
                  icon={<Plus className="w-3.5 h-3.5" />}
                  onClick={() => setShowAddLogModal(true)}
                >
                  Ajouter un compte-rendu journalier
                </ActionButton>
              )}
            </div>

            <div className="space-y-4">
              {currentSiteLogs.length === 0 ? (
                <div className="p-8 text-center text-[var(--h2-text-muted)] text-xs bg-[var(--h2-surface-2)] rounded-[var(--h2-radius-lg)] border border-dashed border-[var(--h2-border-subtle)]">
                  Aucun compte-rendu journalier consigné pour le moment.
                </div>
              ) : (
                currentSiteLogs.map((log) => (
                  <div
                    key={log.id}
                    className="p-4 rounded-[var(--h2-radius-lg)] bg-[var(--h2-surface-2)] border border-[var(--h2-border-subtle)] space-y-2 text-xs"
                  >
                    <div className="flex flex-wrap justify-between items-center gap-2 text-[var(--h2-text-muted)]">
                      <div className="flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5 text-[var(--h2-accent-primary)]" aria-hidden="true" />
                        <span className="font-semibold text-[var(--h2-text-primary)]">Date : {log.logDate}</span>
                        <span>· Par {log.authorName}</span>
                      </div>
                      {log.drilledDepthTodayM && log.drilledDepthTodayM > 0 && (
                        <span className="font-mono font-bold text-[var(--h2-accent-primary)] tabular-nums">
                          +{log.drilledDepthTodayM} m forés ce jour
                        </span>
                      )}
                    </div>

                    <p className="text-[var(--h2-text-secondary)] leading-relaxed font-medium">{log.workDone}</p>

                    {log.challenges && (
                      <H2AlertBanner
                        tone="warning"
                        title="Difficultés rencontrées"
                        message={log.challenges}
                      />
                    )}

                    {log.nextSteps && (
                      <div className="text-[var(--h2-text-secondary)]">
                        <span className="font-semibold text-[var(--h2-text-primary)]">Prochaine étape : </span>
                        {log.nextSteps}
                      </div>
                    )}

                    {log.flowMeasuredM3h && log.flowMeasuredM3h > 0 && (
                      <div className="font-mono text-[var(--h2-status-nominal)] font-bold">
                        Débit d&apos;essai mesuré : {log.flowMeasuredM3h} m³/h
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </CommandModal>

      {/* Add Log Modal */}
      <CommandModal
        isOpen={Boolean(showAddLogModal && selectedSite)}
        onClose={() => setShowAddLogModal(false)}
        size="md"
        title={selectedSite ? `Compte-rendu Journalier : ${selectedSite.code}` : 'Compte-rendu'}
      >
        <form onSubmit={handleAddLogSubmit} className="space-y-4">
          <H2Textarea
            label="Travaux réalisés & couches géologiques traversées"
            required
            rows={3}
            value={logWorkDone}
            onChange={(e) => setLogWorkDone(e.target.value)}
            placeholder="Ex: Forage rotary de 19 à 28m, traversée couche sableuse aquifère..."
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <H2Input
              label="Mètres forés aujourd'hui (m)"
              type="number"
              min={0}
              value={logDrilledTodayM}
              onChange={(e) => setLogDrilledTodayM(Number(e.target.value))}
              className="font-mono"
            />
            <H2Input
              label="Débit mesuré si essai (m³/h)"
              type="number"
              step="0.1"
              min={0}
              value={logFlowMeasured}
              onChange={(e) => setLogFlowMeasured(Number(e.target.value))}
              className="font-mono"
            />
          </div>

          <H2Input
            label="Difficultés rencontrées / Anomalies"
            type="text"
            value={logChallenges}
            onChange={(e) => setLogChallenges(e.target.value)}
            placeholder="Ex: Perte de circulation de boue, usure tricône..."
          />

          <H2Input
            label="Prochaines étapes prévues"
            type="text"
            value={logNextSteps}
            onChange={(e) => setLogNextSteps(e.target.value)}
            placeholder="Ex: Raccordement pompe solaire et mise en eau..."
          />

          <div className="flex justify-end gap-2 pt-2">
            <ActionButton type="button" variant="secondary" size="sm" onClick={() => setShowAddLogModal(false)}>
              Annuler
            </ActionButton>
            <ActionButton type="submit" variant="primary" size="sm">
              Enregistrer l&apos;Intervention
            </ActionButton>
          </div>
        </form>
      </CommandModal>

      {/* Add Site Modal */}
      <CommandModal
        isOpen={showAddSiteModal}
        onClose={() => setShowAddSiteModal(false)}
        size="md"
        title="Ouvrir un Nouveau Chantier"
      >
        {clients.length === 0 ? (
          <div className="p-6 text-center space-y-4 text-xs text-[var(--h2-text-secondary)]">
            <p>
              Aucun client actif n&apos;est enregistré. Convertissez d&apos;abord un prospect en client dans le module{' '}
              <strong className="text-[var(--h2-text-primary)]">CRM &amp; Prospects</strong>.
            </p>
            <ActionButton type="button" variant="primary" size="sm" onClick={() => setShowAddSiteModal(false)}>
              Compris
            </ActionButton>
          </div>
        ) : (
          <form onSubmit={handleCreateSite} className="space-y-4">
            <H2Input
              label="Intitulé du Chantier"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Forage Agricole Niayes - Ferme Touba"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <H2Select
                label="Client Associé"
                required
                value={selectedClientId}
                onChange={(e) => setSelectedClientId(e.target.value)}
                options={clients.map((c) => ({ value: c.id, label: c.fullName }))}
              />
              <H2Select
                label="Région"
                required
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                options={[
                  { value: 'Thiès', label: 'Thiès' },
                  { value: 'Dakar', label: 'Dakar' },
                  { value: 'Fatick', label: 'Fatick' },
                  { value: 'Diourbel', label: 'Diourbel' },
                  { value: 'Saint-Louis', label: 'Saint-Louis' },
                  { value: 'Louga', label: 'Louga' },
                ]}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <H2Input
                label="Commune / Localité"
                type="text"
                required
                value={locality}
                onChange={(e) => setLocality(e.target.value)}
                placeholder="Ex: Kayar, Somone, Foundiougne..."
              />
              <H2Input
                label="Profondeur Cible (m)"
                type="number"
                min={1}
                required
                value={targetDepthM}
                onChange={(e) => setTargetDepthM(Number(e.target.value))}
                className="font-mono"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <H2Input
                label="Chef de Chantier Responsable"
                type="text"
                value={supervisorName}
                onChange={(e) => setSupervisorName(e.target.value)}
              />
              <H2Input
                label="Date de Démarrage"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="font-mono"
              />
            </div>

            <H2Textarea
              label="Notes et Consignes d'Équipe"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Contraintes d'accès camion, présence de ligne électrique..."
            />

            <div className="flex justify-end gap-2 pt-2">
              <ActionButton type="button" variant="secondary" size="sm" onClick={() => setShowAddSiteModal(false)}>
                Annuler
              </ActionButton>
              <ActionButton type="submit" variant="primary" size="sm">
                Créer Chantier
              </ActionButton>
            </div>
          </form>
        )}
      </CommandModal>
    </div>
  );
};
