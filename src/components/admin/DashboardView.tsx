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
  UserProfile,
} from '../../types';
import { Banknote, HardHat, FileCheck, Users, TrendingUp, Clock } from 'lucide-react';
import { ActionButton, ChartDatum, ChartFrame, KpiCard, StatusBadge, TimelineEntry, TimelineList } from '../ui';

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
  auditLogs,
  currentProfile,
  onNavigateTab,
}) => {
  // Calculs strictement dynamiques synchronisés avec les données réelles
  const acceptedQuotes = quotes.filter((q) => q.status === 'accepted');
  const revenueTotal = acceptedQuotes.reduce((acc, q) => acc + q.total, 0);

  const totalPaymentsReceived = payments.reduce((acc, p) => acc + p.amount, 0);
  const totalExpensesPaid = expenses.reduce((acc, e) => acc + e.amount, 0);
  const netCashBalance = totalPaymentsReceived - totalExpensesPaid;

  const activeSites = sites.filter(
    (s) => s.status === 'drilling' || s.status === 'casing' || s.status === 'pumping_test'
  );
  const totalMetersDrilled = sites.reduce((acc, s) => acc + s.drilledDepthM, 0);

  const convertedLeads = leads.filter((l) => l.status === 'converted');
  const conversionRate = leads.length > 0 ? Math.round((convertedLeads.length / leads.length) * 100) : 0;

  const regionCounts: Record<string, number> = {};
  [...sites, ...leads].forEach((item) => {
    if (item.region) {
      regionCounts[item.region] = (regionCounts[item.region] || 0) + 1;
    }
  });

  const regionChartData: ChartDatum[] = Object.entries(regionCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([region, totalCount]) => ({
      label: region,
      value: totalCount,
      secondaryValue: sites.filter((s) => s.region === region).length,
    }));

  const recentTimelineEntries: TimelineEntry[] = auditLogs.slice(0, 5).map((log) => ({
    id: log.id,
    title: log.details,
    description: `Entité : ${log.entityType}`,
    timestamp: new Date(log.timestamp).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }),
    actor: `${log.userEmail} (${log.userRole})`,
    status: { tone: 'info', label: log.action },
  }));

  return (
    <div className="space-y-8">
      {/* Top Banner & Context */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--h2-text-primary)] tracking-tight text-balance">
            Tableau de Bord Opérationnel &amp; Financier
          </h1>
          <p className="text-xs sm:text-sm text-[var(--h2-text-secondary)] mt-1">
            Calculs automatiques synchronisés avec les bases chantiers, devis et trésorerie.
          </p>
        </div>

        <div className="text-xs text-[var(--h2-text-secondary)]">
          Connecté : <strong className="text-[var(--h2-text-primary)]">{currentProfile.name}</strong>{' '}
          <span className="text-[var(--h2-text-muted)]">({currentProfile.title})</span>
        </div>
      </div>

      {/* KPI Cards Grid (HYDROGEN 2037) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <KpiCard
          title="CA Facturé (Validé)"
          value={revenueTotal.toLocaleString('fr-FR')}
          unit="FCFA"
          subtitle={`${acceptedQuotes.length} devis acceptés`}
          icon={<FileCheck className="w-5 h-5" />}
          status={{ tone: 'nominal', label: 'Validé' }}
          onClick={() => onNavigateTab('quotes')}
          actionLabel="Devis"
        />

        <KpiCard
          title="Trésorerie Nette"
          value={netCashBalance.toLocaleString('fr-FR')}
          unit="FCFA"
          subtitle="Encaissements - Dépenses"
          icon={<Banknote className="w-5 h-5" />}
          status={{
            tone: netCashBalance >= 0 ? 'nominal' : 'warning',
            label: netCashBalance >= 0 ? 'Positive' : 'À surveiller',
          }}
          onClick={() => onNavigateTab('finances')}
          actionLabel="Trésorerie"
        />

        <KpiCard
          title="Chantiers Actifs"
          value={activeSites.length}
          unit="en cours"
          subtitle={`${totalMetersDrilled} m forés au total`}
          icon={<HardHat className="w-5 h-5" />}
          status={{ tone: activeSites.length > 0 ? 'info' : 'neutral', label: 'Terrain' }}
          onClick={() => onNavigateTab('sites')}
          actionLabel="Suivi"
        />

        <KpiCard
          title="Pipeline CRM"
          value={leads.length}
          unit={`leads (${conversionRate}%)`}
          subtitle={`${convertedLeads.length} convertis en clients`}
          icon={<Users className="w-5 h-5" />}
          status={{ tone: 'info', label: 'Commercial' }}
          onClick={() => onNavigateTab('crm')}
          actionLabel="Pipeline"
        />
      </div>

      {/* 2-Column Split: Active Sites Overview + Regional Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Chantiers en cours */}
        <div className="lg:col-span-7 h2-surface rounded-[var(--h2-radius-xl)] p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-base font-bold text-[var(--h2-text-primary)] flex items-center gap-2">
              <HardHat className="w-4 h-4 text-[var(--h2-accent-primary)]" aria-hidden="true" />
              <span>Avancement des chantiers sur le terrain</span>
            </h2>
            <ActionButton variant="ghost" size="sm" onClick={() => onNavigateTab('sites')}>
              Tous les chantiers
            </ActionButton>
          </div>

          <div className="space-y-4">
            {sites.length === 0 ? (
              <div className="p-6 text-center text-xs text-[var(--h2-text-muted)] bg-[var(--h2-surface-2)] rounded-[var(--h2-radius-lg)] border border-dashed border-[var(--h2-border-subtle)]">
                Aucun chantier actif enregistré pour le moment.
              </div>
            ) : (
              sites.slice(0, 3).map((site) => {
                const progressPercent =
                  site.targetDepthM > 0 ? Math.min(100, Math.round((site.drilledDepthM / site.targetDepthM) * 100)) : 0;

                return (
                  <div
                    key={site.id}
                    className="p-4 rounded-[var(--h2-radius-lg)] bg-[var(--h2-surface-2)] border border-[var(--h2-border-subtle)] space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs">
                      <div>
                        <span className="font-bold text-[var(--h2-text-primary)] text-sm">{site.name}</span>
                        <div className="text-[var(--h2-text-muted)] mt-0.5">
                          {site.locality} ({site.region}) · Client : {site.clientName}
                        </div>
                      </div>
                      <span className="font-mono font-semibold text-[var(--h2-text-primary)] tabular-nums shrink-0">
                        {site.drilledDepthM} m / {site.targetDepthM} m ({progressPercent}%)
                      </span>
                    </div>

                    <div className="w-full bg-[var(--h2-surface-3)] rounded-full h-2 overflow-hidden">
                      <div
                        className="bg-[var(--h2-accent-primary)] h-2 rounded-full transition-all duration-300"
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-[var(--h2-text-muted)]">
                      <span>Responsable : {site.supervisorName}</span>
                      {site.flowRateM3h > 0 && (
                        <StatusBadge tone="nominal" label={`Débit : ${site.flowRateM3h} m³/h`} />
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Column: Répartition Régionale */}
        <div className="lg:col-span-5">
          {regionChartData.length === 0 ? (
            <div className="h2-surface rounded-[var(--h2-radius-xl)] p-6 space-y-4 h-full flex flex-col justify-between">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-[var(--h2-accent-primary)]" aria-hidden="true" />
                <h2 className="font-display text-base font-bold text-[var(--h2-text-primary)]">
                  Répartition géographique au Sénégal
                </h2>
              </div>
              <div className="p-6 text-center text-xs text-[var(--h2-text-muted)] bg-[var(--h2-surface-2)] rounded-[var(--h2-radius-lg)] border border-dashed border-[var(--h2-border-subtle)]">
                Aucune donnée régionale enregistrée pour le moment.
              </div>
            </div>
          ) : (
            <ChartFrame
              title="Répartition géographique au Sénégal"
              subtitle="Dossiers cumulés (prospects & chantiers) par région"
              unit="dossiers"
              data={regionChartData}
              primaryLabel="Total dossiers"
              secondaryLabel="Chantiers engagés"
            />
          )}
        </div>
      </div>

      {/* Recent Audit Log Preview */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-base font-bold text-[var(--h2-text-primary)] flex items-center gap-2">
            <Clock className="w-4 h-4 text-[var(--h2-accent-primary)]" aria-hidden="true" />
            <span>Activité récente &amp; Journal d&apos;Audit</span>
          </h2>
          <ActionButton variant="ghost" size="sm" onClick={() => onNavigateTab('audit')}>
            Voir tout l&apos;historique
          </ActionButton>
        </div>

        <TimelineList
          entries={recentTimelineEntries}
          emptyMessage="Aucun événement enregistré dans le journal d'audit pour le moment."
        />
      </div>
    </div>
  );
};
