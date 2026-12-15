/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  Lead, 
  Quote, 
  Site, 
  Expense, 
  Payment, 
  Partner, 
  AuditLogEntry, 
  UserProfile 
} from '../../types';
import { 
  TrendingUp, 
  Banknote, 
  HardHat, 
  FileCheck, 
  Users, 
  Droplet, 
  ShieldCheck, 
  ArrowUpRight,
  ArrowRight,
  Clock
} from 'lucide-react';

interface DashboardViewProps {
  leads: Lead[];
  quotes: Quote[];
  sites: Site[];
  expenses: Expense[];
  payments: Payment[];
  partners: Partner[];
  auditLogs: AuditLogEntry[];
  currentProfile: UserProfile;
  onNavigateTab: (tab: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  leads,
  quotes,
  sites,
  expenses,
  payments,
  partners,
  auditLogs,
  currentProfile,
  onNavigateTab,
}) => {
  // STRICT REQUIREMENT: Dynamically calculated from data arrays, never hardcoded
  const acceptedQuotes = quotes.filter(q => q.status === 'accepted');
  const revenueTotal = acceptedQuotes.reduce((acc, q) => acc + q.total, 0);

  const totalPaymentsReceived = payments.reduce((acc, p) => acc + p.amount, 0);
  const totalExpensesPaid = expenses.reduce((acc, e) => acc + e.amount, 0);
  const netCashBalance = totalPaymentsReceived - totalExpensesPaid;

  const activeSites = sites.filter(s => s.status === 'drilling' || s.status === 'casing' || s.status === 'pumping_test');
  const completedSites = sites.filter(s => s.status === 'completed');
  const totalMetersDrilled = sites.reduce((acc, s) => acc + s.drilledDepthM, 0);

  const convertedLeads = leads.filter(l => l.status === 'converted');
  const conversionRate = leads.length > 0 
    ? Math.round((convertedLeads.length / leads.length) * 100) 
    : 0;

  // Regional distribution calculated directly from sites and leads
  const regionCounts: Record<string, number> = {};
  [...sites, ...leads].forEach(item => {
    if (item.region) {
      regionCounts[item.region] = (regionCounts[item.region] || 0) + 1;
    }
  });

  return (
    <div className="space-y-8">
      
      {/* Top Banner & Context */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Tableau de Bord Opérationnel & Financier
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Calculs automatiques synchronisés avec les bases de données chantiers, devis et trésorerie.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500">
            Connecté en tant que : <strong className="text-slate-800">{currentProfile.name}</strong> ({currentProfile.title})
          </span>
        </div>
      </div>

      {/* KPI Cards Grid (Strict dynamic values with tabular numbers) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        
        {/* Chiffre d'Affaires Devis Acceptés */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">CA Facturé (Validé)</span>
              <FileCheck className="w-4 h-4 text-teal-600" />
            </div>
            <div className="text-2xl font-extrabold text-slate-900 font-mono tabular-nums">
              {revenueTotal.toLocaleString('fr-FR')} <span className="text-sm font-sans text-slate-500">FCFA</span>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>{acceptedQuotes.length} devis acceptés</span>
            <button 
              onClick={() => onNavigateTab('quotes')}
              className="text-teal-600 hover:text-teal-700 font-semibold flex items-center gap-1 cursor-pointer"
            >
              <span>Voir</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* Trésorerie Nette Disponible */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Trésorerie Nette</span>
              <Banknote className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="text-2xl font-extrabold text-slate-900 font-mono tabular-nums">
              {netCashBalance.toLocaleString('fr-FR')} <span className="text-sm font-sans text-slate-500">FCFA</span>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Encaissements - Dépenses</span>
            <button 
              onClick={() => onNavigateTab('finances')}
              className="text-teal-600 hover:text-teal-700 font-semibold flex items-center gap-1 cursor-pointer"
            >
              <span>Trésorerie</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* Chantiers en cours & Mètres Forés */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Chantiers Actifs</span>
              <HardHat className="w-4 h-4 text-amber-600" />
            </div>
            <div className="text-2xl font-extrabold text-slate-900 font-mono tabular-nums">
              {activeSites.length} <span className="text-sm font-sans text-slate-500">en cours</span>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span className="font-mono">{totalMetersDrilled} m forés</span>
            <button 
              onClick={() => onNavigateTab('sites')}
              className="text-teal-600 hover:text-teal-700 font-semibold flex items-center gap-1 cursor-pointer"
            >
              <span>Suivi</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* CRM Prospects & Taux de Conversion */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Pipeline CRM</span>
              <Users className="w-4 h-4 text-teal-600" />
            </div>
            <div className="text-2xl font-extrabold text-slate-900 font-mono tabular-nums">
              {leads.length} <span className="text-sm font-sans text-slate-500">leads ({conversionRate}%)</span>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>{convertedLeads.length} convertis en clients</span>
            <button 
              onClick={() => onNavigateTab('crm')}
              className="text-teal-600 hover:text-teal-700 font-semibold flex items-center gap-1 cursor-pointer"
            >
              <span>Pipeline</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>

      </div>

      {/* 2-Column Split: Active Sites Overview + Regional Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Chantiers en cours prioritaires */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-xs">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <HardHat className="w-4 h-4 text-teal-600" />
              <span>Avancement des chantiers sur le terrain</span>
            </h3>
            <button
              onClick={() => onNavigateTab('sites')}
              className="text-xs text-teal-600 hover:text-teal-700 font-semibold cursor-pointer"
            >
              Tous les chantiers
            </button>
          </div>

          <div className="space-y-4">
            {sites.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                Aucun chantier actif enregistré pour le moment.
              </div>
            ) : (
              sites.slice(0, 3).map((site) => {
                const progressPercent = site.targetDepthM > 0
                  ? Math.min(100, Math.round((site.drilledDepthM / site.targetDepthM) * 100))
                  : 0;

                return (
                  <div key={site.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs">
                      <div>
                        <span className="font-bold text-slate-900 text-sm">{site.name}</span>
                        <div className="text-slate-500 mt-0.5">{site.locality} ({site.region}) · Client : {site.clientName}</div>
                      </div>
                      <span className="font-mono font-semibold text-slate-700 shrink-0">
                        {site.drilledDepthM} m / {site.targetDepthM} m ({progressPercent}%)
                      </span>
                    </div>

                    {/* Progress bar */}
                    <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                      <div
                        className="bg-teal-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span>Responsable : {site.supervisorName}</span>
                      {site.flowRateM3h > 0 && (
                        <span className="font-mono text-teal-700 font-semibold">
                          Débit mesuré : {site.flowRateM3h} m³/h
                        </span>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Column: Répartition Régionale des Demandes & Chantiers */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-xs">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-teal-600" />
              <span>Répartition géographique au Sénégal</span>
            </h3>
          </div>

          <p className="text-xs text-slate-500">
            Volume cumulé des demandes d'adduction et des forages engagés par zone.
          </p>

          <div className="space-y-3 pt-2">
            {Object.keys(regionCounts).length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                Aucune donnée régionale enregistrée pour le moment.
              </div>
            ) : (
              Object.entries(regionCounts).map(([reg, count], idx) => {
                const maxVal = Math.max(...Object.values(regionCounts), 1);
                const barWidth = Math.round((count / maxVal) * 100);
                return (
                  <div key={idx} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-medium text-slate-800">{reg}</span>
                      <span className="font-mono text-slate-500 tabular-nums">{count} dossiers</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                      <div
                        className="bg-slate-800 h-2 rounded-full"
                        style={{ width: `${barWidth}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <div className="pt-4 border-t border-slate-100 text-[11px] text-slate-500">
            Forte concentration sur l'axe maraîcher des Niayes (Thiès/Kayar) et le bassin arachidier (Fatick).
          </div>
        </div>

      </div>

      {/* Recent Audit Log Preview */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-xs">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Clock className="w-4 h-4 text-teal-600" />
            <span>Activité récente & Journal d'Audit</span>
          </h3>
          <button
            onClick={() => onNavigateTab('audit')}
            className="text-xs text-teal-600 hover:text-teal-700 font-semibold cursor-pointer"
          >
            Voir tout l'historique
          </button>
        </div>

        <div className="divide-y divide-slate-100 text-xs">
          {auditLogs.length === 0 ? (
            <div className="py-6 text-center text-slate-400">
              Aucun événement enregistré dans le journal d&apos;audit pour le moment.
            </div>
          ) : (
            auditLogs.slice(0, 4).map((log) => (
              <div key={log.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="space-y-0.5">
                  <div className="font-semibold text-slate-900">{log.details}</div>
                  <div className="text-[11px] text-slate-500">
                    Auteur : {log.userEmail} ({log.userRole}) · Entité : {log.entityType}
                  </div>
                </div>
                <span className="font-mono text-[11px] text-slate-400 shrink-0">
                  {new Date(log.timestamp).toLocaleDateString('fr-FR', {
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>
            ))
          )}
        </div>
      </div>

    </div>
  );
};
