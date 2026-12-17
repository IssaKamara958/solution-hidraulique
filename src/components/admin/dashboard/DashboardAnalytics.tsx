/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { BarChart3, Banknote, Handshake, HardHat, MapPin } from 'lucide-react';
import {
  MonthlyCommercialPoint,
  MonthlyFinancialPoint,
  PartnerPerformancePoint,
  RegionalActivityPoint,
  SiteStatusChartItem,
  DashboardRoleScope,
  formatFcfa,
} from './dashboardMetrics';

interface DashboardAnalyticsProps {
  scope: DashboardRoleScope;
  commercialSeries: MonthlyCommercialPoint[];
  financialSeries: MonthlyFinancialPoint[];
  siteStatusDistribution: SiteStatusChartItem[];
  regionalActivity: RegionalActivityPoint[];
  partnerPerformance: PartnerPerformancePoint[];
}

function formatCompactFcfa(value: number): string {
  if (Math.abs(value) >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(1).replace('.0', '')} M`;
  }
  if (Math.abs(value) >= 1_000) {
    return `${Math.round(value / 1_000)} k`;
  }
  return `${Math.round(value)}`;
}

const EmptyAnalyticsCard: React.FC<{
  title: string;
  subtitle: string;
  message: string;
  icon: React.ReactNode;
}> = ({ title, subtitle, message, icon }) => (
  <article className="h2-surface rounded-[var(--h2-radius-xl)] p-5 flex flex-col justify-between gap-4">
    <div className="flex items-start gap-2.5">
      <div className="w-8 h-8 rounded-[var(--h2-radius-md)] bg-[var(--h2-accent-soft)] text-[var(--h2-accent-primary)] flex items-center justify-center shrink-0">
        {icon}
      </div>
      <div className="min-w-0">
        <h3 className="font-display text-sm sm:text-base font-bold text-[var(--h2-text-primary)]">
          {title}
        </h3>
        <p className="text-xs text-[var(--h2-text-muted)]">{subtitle}</p>
      </div>
    </div>
    <div className="p-5 rounded-[var(--h2-radius-lg)] bg-[var(--h2-surface-2)] border border-dashed border-[var(--h2-border-subtle)] text-center text-xs text-[var(--h2-text-muted)]">
      {message}
    </div>
  </article>
);

export const DashboardAnalytics: React.FC<DashboardAnalyticsProps> = ({
  scope,
  commercialSeries,
  financialSeries,
  siteStatusDistribution,
  regionalActivity,
  partnerPerformance,
}) => {
  const [hoveredCommercialIdx, setHoveredCommercialIdx] = useState<number | null>(null);
  const [hoveredFinancialIdx, setHoveredFinancialIdx] = useState<number | null>(null);

  const hasAnyAnalytics =
    scope.canCrm || scope.canQuotes || scope.canFinances || scope.canSites || scope.canPartners;

  if (!hasAnyAnalytics) return null;

  const maxCommercialVal = Math.max(
    1,
    ...commercialSeries.flatMap((p) => [p.leadsCount, p.quotesCount, p.acceptedQuotesCount])
  );

  const maxFinancialVal = Math.max(
    1,
    ...financialSeries.flatMap((p) => [p.billedTotal, p.collectedTotal, p.expensesTotal])
  );

  const maxRegionalFolders = Math.max(1, ...regionalActivity.map((r) => r.totalFolders));
  const totalSitesStatusCount = Math.max(
    1,
    siteStatusDistribution.reduce((sum, item) => sum + item.count, 0)
  );
  const maxPartnerAmount = Math.max(1, ...partnerPerformance.map((p) => p.ordersTotalAmount));

  return (
    <section aria-label="Analyses visuelles des performances" className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-display text-sm font-bold uppercase tracking-[0.06em] text-[var(--h2-text-secondary)]">
          Analytique Visuelle
        </h2>
        <span className="text-[11px] font-mono text-[var(--h2-text-muted)]">
          Données réelles filtrées sur la période
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 1. PERFORMANCE FINANCIÈRE (STRICTEMENT FINANCES) */}
        {scope.canFinances && (
          financialSeries.length === 0 ? (
            <EmptyAnalyticsCard
              title="Flux Financiers Mensuels"
              subtitle="Encaissements vs Engagements sur devis validés vs Dépenses (FCFA)"
              message="Aucun mouvement financier ou devis accepté daté sur la période sélectionnée."
              icon={<Banknote className="w-4 h-4" aria-hidden="true" />}
            />
          ) : (
            <article className="h2-surface rounded-[var(--h2-radius-xl)] p-5 space-y-4">
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <div>
                  <h3 className="font-display text-sm sm:text-base font-bold text-[var(--h2-text-primary)]">
                    Flux Financiers Mensuels
                  </h3>
                  <p className="text-xs text-[var(--h2-text-muted)]">
                    Comparatif engagements sur devis validés, encaissements et dépenses (FCFA)
                  </p>
                </div>
                <span className="px-2 py-1 rounded-[var(--h2-radius-sm)] bg-[var(--h2-surface-2)] font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--h2-text-secondary)]">
                  Unité : FCFA
                </span>
              </div>

              {/* Tooltip de détail dynamique */}
              <div className="min-h-[34px] px-3 py-1.5 rounded-[var(--h2-radius-md)] bg-[var(--h2-surface-2)] border border-[var(--h2-border-subtle)] text-[11px] flex flex-wrap items-center justify-between gap-2 tabular-nums">
                {hoveredFinancialIdx !== null && financialSeries[hoveredFinancialIdx] ? (
                  <>
                    <span className="font-bold text-[var(--h2-text-primary)] uppercase">
                      {financialSeries[hoveredFinancialIdx].label}
                    </span>
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="text-[var(--h2-accent-primary)] font-mono">
                        Devis validés : {formatFcfa(financialSeries[hoveredFinancialIdx].billedTotal)}
                      </span>
                      <span className="text-[var(--h2-status-nominal)] font-mono">
                        Encaissé : {formatFcfa(financialSeries[hoveredFinancialIdx].collectedTotal)}
                      </span>
                      <span className="text-[var(--h2-status-warning)] font-mono">
                        Dépenses : {formatFcfa(financialSeries[hoveredFinancialIdx].expensesTotal)}
                      </span>
                    </div>
                  </>
                ) : (
                  <span className="text-[var(--h2-text-muted)]">
                    Survolez ou sélectionnez un mois pour afficher le détail exact en FCFA.
                  </span>
                )}
              </div>

              <div className="w-full overflow-x-auto">
                <svg
                  viewBox="0 0 560 220"
                  role="img"
                  aria-label="Graphique mensuel des flux financiers en FCFA"
                  className="w-full min-w-[360px] h-52 overflow-visible"
                >
                  {/* Axes et graduations Y */}
                  {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
                    const y = 175 - ratio * 145;
                    const val = maxFinancialVal * ratio;
                    return (
                      <g key={ratio}>
                        <line
                          x1="48"
                          x2="544"
                          y1={y}
                          y2={y}
                          stroke="var(--h2-border-subtle)"
                          strokeDasharray={ratio === 0 ? undefined : '3 3'}
                        />
                        <text
                          x="42"
                          y={y + 3}
                          textAnchor="end"
                          fill="var(--h2-text-muted)"
                          fontSize="9"
                          fontFamily="var(--h2-font-mono)"
                        >
                          {formatCompactFcfa(val)}
                        </text>
                      </g>
                    );
                  })}

                  {financialSeries.map((point, idx) => {
                    const slotW = 496 / financialSeries.length;
                    const groupX = 48 + idx * slotW + slotW * 0.16;
                    const barW = Math.min(18, Math.max(8, (slotW * 0.68) / 3 - 2));

                    const billedH = Math.max(
                      point.billedTotal > 0 ? 4 : 0,
                      (point.billedTotal / maxFinancialVal) * 145
                    );
                    const collectedH = Math.max(
                      point.collectedTotal > 0 ? 4 : 0,
                      (point.collectedTotal / maxFinancialVal) * 145
                    );
                    const expensesH = Math.max(
                      point.expensesTotal > 0 ? 4 : 0,
                      (point.expensesTotal / maxFinancialVal) * 145
                    );

                    const isHovered = hoveredFinancialIdx === idx;
                    return (
                      <g
                        key={point.monthKey}
                        tabIndex={0}
                        onMouseEnter={() => setHoveredFinancialIdx(idx)}
                        onMouseLeave={() => setHoveredFinancialIdx(null)}
                        onFocus={() => setHoveredFinancialIdx(idx)}
                        onBlur={() => setHoveredFinancialIdx(null)}
                        className="cursor-pointer outline-none"
                      >
                        <rect
                          x={48 + idx * slotW}
                          y={24}
                          width={slotW}
                          height={155}
                          rx={6}
                          fill={isHovered ? 'var(--h2-accent-soft)' : 'transparent'}
                        />
                        <rect
                          x={groupX}
                          y={175 - billedH}
                          width={barW}
                          height={billedH}
                          rx={3}
                          fill="var(--h2-accent-primary)"
                        />
                        <rect
                          x={groupX + barW + 3}
                          y={175 - collectedH}
                          width={barW}
                          height={collectedH}
                          rx={3}
                          fill="var(--h2-status-nominal)"
                        />
                        <rect
                          x={groupX + (barW + 3) * 2}
                          y={175 - expensesH}
                          width={barW}
                          height={expensesH}
                          rx={3}
                          fill="var(--h2-status-warning)"
                        />
                        <text
                          x={48 + idx * slotW + slotW / 2}
                          y={196}
                          textAnchor="middle"
                          fill="var(--h2-text-secondary)"
                          fontSize="10"
                          fontFamily="var(--h2-font-mono)"
                        >
                          {point.label}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-[11px] text-[var(--h2-text-secondary)]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[var(--h2-accent-primary)]" />
                  Engagements sur devis validés
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[var(--h2-status-nominal)]" />
                  Encaissements
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[var(--h2-status-warning)]" />
                  Dépenses
                </span>
              </div>
            </article>
          )
        )}

        {/* 2. ÉVOLUTION COMMERCIALE (CRM OU DEVIS) */}
        {(scope.canCrm || scope.canQuotes) && (
          commercialSeries.length === 0 ? (
            <EmptyAnalyticsCard
              title="Dynamique Commerciale"
              subtitle="Prospects reçus, devis émis et acceptés"
              message="Aucune demande CRM ni devis daté sur la période sélectionnée."
              icon={<BarChart3 className="w-4 h-4" aria-hidden="true" />}
            />
          ) : (
            <article className="h2-surface rounded-[var(--h2-radius-xl)] p-5 space-y-4">
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <div>
                  <h3 className="font-display text-sm sm:text-base font-bold text-[var(--h2-text-primary)]">
                    Dynamique Commerciale
                  </h3>
                  <p className="text-xs text-[var(--h2-text-muted)]">
                    Volume mensuel des leads, devis émis et validations
                  </p>
                </div>
                <span className="px-2 py-1 rounded-[var(--h2-radius-sm)] bg-[var(--h2-surface-2)] font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--h2-text-secondary)]">
                  Unité : dossiers
                </span>
              </div>

              <div className="min-h-[34px] px-3 py-1.5 rounded-[var(--h2-radius-md)] bg-[var(--h2-surface-2)] border border-[var(--h2-border-subtle)] text-[11px] flex flex-wrap items-center justify-between gap-2 tabular-nums">
                {hoveredCommercialIdx !== null && commercialSeries[hoveredCommercialIdx] ? (
                  <>
                    <span className="font-bold text-[var(--h2-text-primary)] uppercase">
                      {commercialSeries[hoveredCommercialIdx].label}
                    </span>
                    <div className="flex flex-wrap items-center gap-3">
                      {scope.canCrm && (
                        <span className="text-[var(--h2-accent-cyan)] font-mono">
                          Prospects : {commercialSeries[hoveredCommercialIdx].leadsCount}
                        </span>
                      )}
                      {scope.canQuotes && (
                        <>
                          <span className="text-[var(--h2-accent-violet)] font-mono">
                            Devis émis : {commercialSeries[hoveredCommercialIdx].quotesCount}
                          </span>
                          <span className="text-[var(--h2-status-nominal)] font-mono">
                            Acceptés : {commercialSeries[hoveredCommercialIdx].acceptedQuotesCount}
                          </span>
                        </>
                      )}
                    </div>
                  </>
                ) : (
                  <span className="text-[var(--h2-text-muted)]">
                    Survolez ou sélectionnez un mois pour afficher le détail commercial.
                  </span>
                )}
              </div>

              <div className="w-full overflow-x-auto">
                <svg
                  viewBox="0 0 560 220"
                  role="img"
                  aria-label="Graphique mensuel commercial des prospects et devis"
                  className="w-full min-w-[360px] h-52 overflow-visible"
                >
                  {[0, 0.5, 1].map((ratio) => {
                    const y = 175 - ratio * 145;
                    const val = Math.round(maxCommercialVal * ratio);
                    return (
                      <g key={ratio}>
                        <line
                          x1="36"
                          x2="544"
                          y1={y}
                          y2={y}
                          stroke="var(--h2-border-subtle)"
                          strokeDasharray={ratio === 0 ? undefined : '3 3'}
                        />
                        <text
                          x="30"
                          y={y + 3}
                          textAnchor="end"
                          fill="var(--h2-text-muted)"
                          fontSize="9"
                          fontFamily="var(--h2-font-mono)"
                        >
                          {val}
                        </text>
                      </g>
                    );
                  })}

                  {commercialSeries.map((point, idx) => {
                    const slotW = 508 / commercialSeries.length;
                    const groupX = 36 + idx * slotW + slotW * 0.18;
                    const barW = Math.min(18, Math.max(8, (slotW * 0.64) / 3 - 2));

                    const leadsH = Math.max(
                      point.leadsCount > 0 ? 5 : 0,
                      (point.leadsCount / maxCommercialVal) * 145
                    );
                    const quotesH = Math.max(
                      point.quotesCount > 0 ? 5 : 0,
                      (point.quotesCount / maxCommercialVal) * 145
                    );
                    const accH = Math.max(
                      point.acceptedQuotesCount > 0 ? 5 : 0,
                      (point.acceptedQuotesCount / maxCommercialVal) * 145
                    );
                    const isHovered = hoveredCommercialIdx === idx;

                    return (
                      <g
                        key={point.monthKey}
                        tabIndex={0}
                        onMouseEnter={() => setHoveredCommercialIdx(idx)}
                        onMouseLeave={() => setHoveredCommercialIdx(null)}
                        onFocus={() => setHoveredCommercialIdx(idx)}
                        onBlur={() => setHoveredCommercialIdx(null)}
                        className="cursor-pointer outline-none"
                      >
                        <rect
                          x={36 + idx * slotW}
                          y={24}
                          width={slotW}
                          height={155}
                          rx={6}
                          fill={isHovered ? 'var(--h2-accent-soft)' : 'transparent'}
                        />
                        {scope.canCrm && (
                          <rect
                            x={groupX}
                            y={175 - leadsH}
                            width={barW}
                            height={leadsH}
                            rx={3}
                            fill="var(--h2-accent-cyan)"
                          />
                        )}
                        {scope.canQuotes && (
                          <>
                            <rect
                              x={scope.canCrm ? groupX + barW + 3 : groupX}
                              y={175 - quotesH}
                              width={barW}
                              height={quotesH}
                              rx={3}
                              fill="var(--h2-accent-violet)"
                            />
                            <rect
                              x={scope.canCrm ? groupX + (barW + 3) * 2 : groupX + barW + 3}
                              y={175 - accH}
                              width={barW}
                              height={accH}
                              rx={3}
                              fill="var(--h2-status-nominal)"
                            />
                          </>
                        )}
                        <text
                          x={36 + idx * slotW + slotW / 2}
                          y={196}
                          textAnchor="middle"
                          fill="var(--h2-text-secondary)"
                          fontSize="10"
                          fontFamily="var(--h2-font-mono)"
                        >
                          {point.label}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-[11px] text-[var(--h2-text-secondary)]">
                {scope.canCrm && (
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-xs bg-[var(--h2-accent-cyan)]" />
                    Prospects CRM
                  </span>
                )}
                {scope.canQuotes && (
                  <>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-xs bg-[var(--h2-accent-violet)]" />
                      Devis émis
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-xs bg-[var(--h2-status-nominal)]" />
                      Devis acceptés
                    </span>
                  </>
                )}
              </div>
            </article>
          )
        )}

        {/* 3. ACTIVITÉ OPÉRATIONNELLE (STATUTS CHANTIERS & LINÉAIRE FORÉ) */}
        {scope.canSites && (
          siteStatusDistribution.length === 0 ? (
            <EmptyAnalyticsCard
              title="Répartition des Chantiers par Phase"
              subtitle="Avancement opérationnel & mètres forés"
              message="Aucun chantier enregistré sur la période sélectionnée."
              icon={<HardHat className="w-4 h-4" aria-hidden="true" />}
            />
          ) : (
            <article className="h2-surface rounded-[var(--h2-radius-xl)] p-5 space-y-4">
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <div>
                  <h3 className="font-display text-sm sm:text-base font-bold text-[var(--h2-text-primary)]">
                    Répartition des Chantiers par Phase
                  </h3>
                  <p className="text-xs text-[var(--h2-text-muted)]">
                    Volume par statut terrain et linéaire foré cumulé
                  </p>
                </div>
                <span className="px-2 py-1 rounded-[var(--h2-radius-sm)] bg-[var(--h2-surface-2)] font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--h2-text-secondary)]">
                  Unité : chantiers / m
                </span>
              </div>

              <ul className="space-y-3">
                {siteStatusDistribution.map((item) => {
                  const pct = Math.round((item.count / totalSitesStatusCount) * 100);
                  const barTone =
                    item.status === 'completed'
                      ? 'bg-[var(--h2-status-nominal)]'
                      : item.status === 'paused'
                        ? 'bg-[var(--h2-status-critical)]'
                        : item.status === 'scheduled'
                          ? 'bg-[var(--h2-status-warning)]'
                          : 'bg-[var(--h2-accent-primary)]';

                  return (
                    <li key={item.status} className="space-y-1.5">
                      <div className="flex items-center justify-between gap-3 text-xs">
                        <span className="font-semibold text-[var(--h2-text-primary)]">
                          {item.label}
                        </span>
                        <span className="font-mono text-[11px] text-[var(--h2-text-secondary)] tabular-nums">
                          {item.count} chantier(s) ({pct} %) · {item.metersDrilled} m
                        </span>
                      </div>
                      <div className="h-2.5 w-full rounded-full bg-[var(--h2-surface-2)] overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${barTone}`}
                          style={{ width: `${Math.max(4, pct)}%` }}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
            </article>
          )
        )}

        {/* 4. COUVERTURE GÉOGRAPHIQUE AU SÉNÉGAL */}
        {(scope.canSites || scope.canCrm) && (
          regionalActivity.length === 0 ? (
            <EmptyAnalyticsCard
              title="Activité Régionale au Sénégal"
              subtitle="Implantation des prospects & forages"
              message="Aucune donnée régionale géolocalisée sur la période sélectionnée."
              icon={<MapPin className="w-4 h-4" aria-hidden="true" />}
            />
          ) : (
            <article className="h2-surface rounded-[var(--h2-radius-xl)] p-5 space-y-4">
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <div>
                  <h3 className="font-display text-sm sm:text-base font-bold text-[var(--h2-text-primary)]">
                    Activité Régionale au Sénégal
                  </h3>
                  <p className="text-xs text-[var(--h2-text-muted)]">
                    Concentration géographique autorisée selon votre périmètre
                  </p>
                </div>
                <span className="px-2 py-1 rounded-[var(--h2-radius-sm)] bg-[var(--h2-surface-2)] font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--h2-text-secondary)]">
                  Unité : dossiers
                </span>
              </div>

              <ul className="space-y-3">
                {regionalActivity.map((row) => {
                  const pct = Math.round((row.totalFolders / maxRegionalFolders) * 100);
                  return (
                    <li key={row.region} className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-[var(--h2-text-primary)] truncate">
                          {row.region}
                        </span>
                        <span className="font-mono text-[11px] text-[var(--h2-text-secondary)] tabular-nums shrink-0">
                          {scope.canSites && `${row.sitesCount} chantier(s) · ${row.metersDrilled} m`}
                          {scope.canSites && scope.canCrm ? ' | ' : ''}
                          {scope.canCrm && `${row.leadsCount} prospect(s)`}
                        </span>
                      </div>
                      <div className="h-2.5 w-full rounded-full bg-[var(--h2-surface-2)] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[var(--h2-accent-cyan)] transition-all duration-300"
                          style={{ width: `${Math.max(4, pct)}%` }}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
            </article>
          )
        )}

        {/* 5. PERFORMANCE PARTENAIRES (UNIQUEMENT SI DONNÉES COMPARABLES DISPONIBLES) */}
        {scope.canPartners && partnerPerformance.length > 0 && (
          <article className="h2-surface rounded-[var(--h2-radius-xl)] p-5 space-y-4 lg:col-span-2">
            <div className="flex items-start justify-between gap-3 flex-wrap">
              <div className="flex items-start gap-2.5">
                <div className="w-8 h-8 rounded-[var(--h2-radius-md)] bg-[var(--h2-accent-soft)] text-[var(--h2-accent-primary)] flex items-center justify-center shrink-0">
                  <Handshake className="w-4 h-4" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-display text-sm sm:text-base font-bold text-[var(--h2-text-primary)]">
                    Volume d’Approvisionnement Partenaires
                  </h3>
                  <p className="text-xs text-[var(--h2-text-muted)]">
                    Montant cumulé des commandes fournisseurs enregistrées par partenaire
                  </p>
                </div>
              </div>
              <span className="px-2 py-1 rounded-[var(--h2-radius-sm)] bg-[var(--h2-surface-2)] font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--h2-text-secondary)]">
                Unité : FCFA
              </span>
            </div>

            <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {partnerPerformance.map((p) => {
                const pct = Math.round((p.ordersTotalAmount / maxPartnerAmount) * 100);
                return (
                  <li
                    key={p.partnerId}
                    className="p-3.5 rounded-[var(--h2-radius-lg)] bg-[var(--h2-surface-2)] border border-[var(--h2-border-subtle)] space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-[var(--h2-text-primary)] truncate">
                        {p.companyName}
                      </span>
                      <span className="font-mono font-semibold text-[var(--h2-accent-primary)] tabular-nums shrink-0">
                        {formatFcfa(p.ordersTotalAmount)}
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-[var(--h2-surface-3)] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[var(--h2-accent-turquoise)]"
                        style={{ width: `${Math.max(4, pct)}%` }}
                      />
                    </div>
                    <div className="text-[11px] text-[var(--h2-text-muted)] font-mono tabular-nums">
                      {p.ordersCount} commande(s) sur la période
                    </div>
                  </li>
                );
              })}
            </ul>
          </article>
        )}
      </div>
    </section>
  );
};
