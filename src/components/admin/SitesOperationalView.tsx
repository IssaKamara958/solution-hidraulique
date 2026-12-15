/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Site, SiteLog, SiteStatus, Client, UserRole, SitePrefillDraft } from '../../types';
import { Plus, MapPin, FileText, X, Clock } from 'lucide-react';
import { hasPermission } from '../../services/permissions';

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
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Chantiers de Forage & Suivi Opérationnel
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Supervision technique, coupes lithologiques, avancement métrique et journaux de chantier.
          </p>
        </div>

        {canWriteSites && (
          <button
            type="button"
            onClick={() => {
              setLinkedQuoteId(undefined);
              setShowAddSiteModal(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-xs font-semibold transition-colors cursor-pointer shadow-xs self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Ouvrir un Nouveau Chantier</span>
          </button>
        )}
      </div>

      {sites.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-xs text-slate-400">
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
                className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between hover:border-teal-500/50 transition-colors"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <span className="font-mono font-bold text-xs text-teal-700 bg-teal-50 px-2 py-1 rounded-md border border-teal-100">
                      {site.code}
                    </span>

                    <select
                      value={site.status}
                      disabled={!canWriteSites}
                      onChange={(e) => onUpdateSiteStatus(site.id, e.target.value as SiteStatus)}
                      className="text-xs font-semibold border border-slate-200 rounded-lg py-1 px-2 bg-slate-50 focus:outline-none cursor-pointer disabled:opacity-60"
                    >
                      <option value="scheduled">Planifié</option>
                      <option value="drilling">Forage en cours</option>
                      <option value="casing">Pose tubage / crépines</option>
                      <option value="pumping_test">Essai de pompage</option>
                      <option value="completed">Réceptionné / Livré</option>
                      <option value="paused">En pause</option>
                    </select>
                  </div>

                  <h3 className="text-base font-bold text-slate-900 mb-1">{site.name}</h3>
                  <div className="text-xs text-slate-500 flex flex-wrap items-center gap-x-2 gap-y-1 mb-4">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    <span>
                      {site.locality} ({site.region})
                    </span>
                    <span>·</span>
                    <span>Client : {site.clientName}</span>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 space-y-2 mb-4">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-600">Profondeur forée :</span>
                      <span className="font-mono font-bold text-slate-900">
                        {site.drilledDepthM} m / {site.targetDepthM} m ({progressPercent}%)
                      </span>
                    </div>

                    <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                      <div
                        className="bg-teal-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>

                    <div className="flex justify-between items-center text-[11px] text-slate-500 pt-1">
                      <span>Responsable : {site.supervisorName}</span>
                      {site.flowRateM3h > 0 ? (
                        <span className="font-mono font-bold text-teal-700">Débit : {site.flowRateM3h} m³/h</span>
                      ) : (
                        <span>En attente d&apos;essai</span>
                      )}
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed mb-4">{site.notes}</p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[11px] text-slate-400">Début : {site.startDate}</span>

                  <button
                    onClick={() => setSelectedSiteId(site.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5 text-teal-400" />
                    <span>Journal de Chantier</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Site Detail & Daily Intervention Log Modal */}
      {selectedSite && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="relative bg-white rounded-2xl shadow-2xl max-w-3xl w-full border border-slate-200 p-6 sm:p-8 my-8 max-h-[88vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 mb-6">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-xs text-teal-700 bg-teal-50 px-2 py-0.5 rounded">
                    {selectedSite.code}
                  </span>
                  <h3 className="text-lg font-bold text-slate-900">{selectedSite.name}</h3>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Localisation : {selectedSite.locality} ({selectedSite.region}) · Chef de chantier :{' '}
                  {selectedSite.supervisorName}
                </p>
              </div>

              <button
                onClick={() => setSelectedSiteId(null)}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex items-center justify-between mb-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Historique des interventions journalières ({currentSiteLogs.length})
              </h4>
              {canWriteLogs && (
                <button
                  onClick={() => setShowAddLogModal(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-xs font-semibold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Ajouter un compte-rendu journalier</span>
                </button>
              )}
            </div>

            <div className="space-y-4">
              {currentSiteLogs.length === 0 ? (
                <div className="p-8 text-center text-slate-400 text-xs bg-slate-50 rounded-xl border border-dashed border-slate-200">
                  Aucun compte-rendu journalier consigné pour le moment.
                </div>
              ) : (
                currentSiteLogs.map((log) => (
                  <div key={log.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2 text-xs">
                    <div className="flex justify-between items-center text-slate-500">
                      <div className="flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5 text-teal-600" />
                        <span className="font-semibold text-slate-800">Date : {log.logDate}</span>
                        <span>· Par {log.authorName}</span>
                      </div>
                      {log.drilledDepthTodayM && log.drilledDepthTodayM > 0 && (
                        <span className="font-mono font-bold text-teal-700">
                          +{log.drilledDepthTodayM} m forés ce jour
                        </span>
                      )}
                    </div>

                    <p className="text-slate-700 leading-relaxed font-medium">{log.workDone}</p>

                    {log.challenges && (
                      <div className="text-amber-800 bg-amber-50 p-2 rounded-lg border border-amber-200/60">
                        <span className="font-semibold">Difficultés rencontrées : </span>
                        {log.challenges}
                      </div>
                    )}

                    {log.nextSteps && (
                      <div className="text-slate-600">
                        <span className="font-semibold text-slate-800">Prochaine étape : </span>
                        {log.nextSteps}
                      </div>
                    )}

                    {log.flowMeasuredM3h && log.flowMeasuredM3h > 0 && (
                      <div className="font-mono text-teal-700 font-bold">
                        Débit d&apos;essai mesuré : {log.flowMeasuredM3h} m³/h
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>

            <div className="mt-8 pt-4 border-t border-slate-200 flex justify-end">
              <button
                onClick={() => setSelectedSiteId(null)}
                className="px-4 py-2 bg-slate-900 text-white rounded-lg text-xs font-semibold cursor-pointer"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Log Modal */}
      {showAddLogModal && selectedSite && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="relative bg-white rounded-2xl shadow-2xl max-w-lg w-full border border-slate-200 p-6 my-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h3 className="text-base font-bold text-slate-900">
                Compte-rendu Journalier : {selectedSite.code}
              </h3>
              <button onClick={() => setShowAddLogModal(false)} className="text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddLogSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Travaux réalisés & couches géologiques traversées *
                </label>
                <textarea
                  required
                  rows={3}
                  value={logWorkDone}
                  onChange={(e) => setLogWorkDone(e.target.value)}
                  placeholder="Ex: Forage rotary de 19 à 28m, traversée couche sableuse aquifère..."
                  className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Mètres forés aujourd&apos;hui (m)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={logDrilledTodayM}
                    onChange={(e) => setLogDrilledTodayM(Number(e.target.value))}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs font-mono"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Débit mesuré si essai (m³/h)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min={0}
                    value={logFlowMeasured}
                    onChange={(e) => setLogFlowMeasured(Number(e.target.value))}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Difficultés rencontrées / Anomalies
                </label>
                <input
                  type="text"
                  value={logChallenges}
                  onChange={(e) => setLogChallenges(e.target.value)}
                  placeholder="Ex: Perte de circulation de boue, usure tricône..."
                  className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Prochaines étapes prévues
                </label>
                <input
                  type="text"
                  value={logNextSteps}
                  onChange={(e) => setLogNextSteps(e.target.value)}
                  placeholder="Ex: Raccordement pompe solaire et mise en eau..."
                  className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddLogModal(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg font-semibold cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg font-semibold cursor-pointer"
                >
                  Enregistrer l&apos;Intervention
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Site Modal */}
      {showAddSiteModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="relative bg-white rounded-2xl shadow-2xl max-w-lg w-full border border-slate-200 p-6 my-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h3 className="text-base font-bold text-slate-900">Ouvrir un Nouveau Chantier</h3>
              <button onClick={() => setShowAddSiteModal(false)} className="text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            {clients.length === 0 ? (
              <div className="p-6 text-center space-y-3 text-xs text-slate-600">
                <p>
                  Aucun client actif n&apos;est enregistré. Convertissez d&apos;abord un prospect en client dans le module{' '}
                  <strong>CRM & Prospects</strong>.
                </p>
                <button
                  type="button"
                  onClick={() => setShowAddSiteModal(false)}
                  className="px-4 py-2 bg-slate-900 text-white rounded-lg font-semibold cursor-pointer"
                >
                  Compris
                </button>
              </div>
            ) : (
              <form onSubmit={handleCreateSite} className="space-y-3.5 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Intitulé du Chantier *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ex: Forage Agricole Niayes - Ferme Touba"
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                      Client Associé *
                    </label>
                    <select
                      value={selectedClientId}
                      onChange={(e) => setSelectedClientId(e.target.value)}
                      className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs"
                    >
                      {clients.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.fullName}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                      Région *
                    </label>
                    <select
                      value={region}
                      onChange={(e) => setRegion(e.target.value)}
                      className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs"
                    >
                      <option value="Thiès">Thiès</option>
                      <option value="Dakar">Dakar</option>
                      <option value="Fatick">Fatick</option>
                      <option value="Diourbel">Diourbel</option>
                      <option value="Saint-Louis">Saint-Louis</option>
                      <option value="Louga">Louga</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                      Commune / Localité *
                    </label>
                    <input
                      type="text"
                      required
                      value={locality}
                      onChange={(e) => setLocality(e.target.value)}
                      placeholder="Ex: Kayar, Somone, Foundiougne..."
                      className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                      Profondeur Cible (m) *
                    </label>
                    <input
                      type="number"
                      min={1}
                      required
                      value={targetDepthM}
                      onChange={(e) => setTargetDepthM(Number(e.target.value))}
                      className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                      Chef de Chantier Responsable
                    </label>
                    <input
                      type="text"
                      value={supervisorName}
                      onChange={(e) => setSupervisorName(e.target.value)}
                      className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                      Date de Démarrage
                    </label>
                    <input
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Notes et Consignes d&apos;Équipe
                  </label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Contraintes d'accès camion, présence de ligne électrique..."
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowAddSiteModal(false)}
                    className="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg font-semibold cursor-pointer"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg font-semibold cursor-pointer"
                  >
                    Créer Chantier
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
