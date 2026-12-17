/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { AlertCircle, Droplets, HardHat, MapPin, User } from 'lucide-react';
import { Site } from '../../../types';
import { AdminTabId } from '../../../services/permissions';
import { ActionButton, StatusBadge, StatusTone } from '../../ui';
import { SITE_STATUS_LABELS } from './dashboardMetrics';

type SiteFilterTab = 'all' | 'active' | 'pending_paused' | 'completed';

interface OperationsOverviewProps {
  sites: Site[];
  onNavigateTab: (tab: AdminTabId) => void;
}

const FILTER_TABS: Array<{ id: SiteFilterTab; label: string }> = [
  { id: 'all', label: 'Tous' },
  { id: 'active', label: 'Actifs' },
  { id: 'pending_paused', label: 'En attente / Pause' },
  { id: 'completed', label: 'Terminés' },
];

function getSiteTone(status: Site['status']): StatusTone {
  switch (status) {
    case 'completed':
      return 'nominal';
    case 'paused':
      return 'critical';
    case 'scheduled':
      return 'warning';
    default:
      return 'info';
  }
}

export const OperationsOverview: React.FC<OperationsOverviewProps> = ({
  sites,
  onNavigateTab,
}) => {
  const [filter, setFilter] = useState<SiteFilterTab>('all');

  const filteredSites = useMemo(() => {
    switch (filter) {
      case 'active':
        return sites.filter(
          (s) => s.status === 'drilling' || s.status === 'casing' || s.status === 'pumping_test'
        );
      case 'pending_paused':
        return sites.filter((s) => s.status === 'scheduled' || s.status === 'paused');
      case 'completed':
        return sites.filter((s) => s.status === 'completed');
      default:
        return sites;
    }
  }, [sites, filter]);

  return (
    <section
      aria-label="Synthèse opérationnelle des chantiers de forage"
      className="h2-surface rounded-[var(--h2-radius-xl)] p-5 sm:p-6 space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-base sm:text-lg font-bold text-[var(--h2-text-primary)] flex items-center gap-2">
            <HardHat className="w-5 h-5 text-[var(--h2-accent-primary)]" aria-hidden="true" />
            <span>Synthèse Opérationnelle des Chantiers</span>
          </h2>
          <p className="text-xs text-[var(--h2-text-muted)] mt-0.5">
            Avancement des forages, débits mesurés et équipes responsables sur le terrain.
          </p>
        </div>

        <ActionButton variant="secondary" size="sm" onClick={() => onNavigateTab('sites')}>
          Ouvrir le module Chantiers
        </ActionButton>
      </div>

      {/* Filtres de statut */}
      <div
        role="group"
        aria-label="Filtrer les chantiers par statut"
        className="inline-flex flex-wrap items-center gap-1 p-1 rounded-[var(--h2-radius-md)] bg-[var(--h2-surface-2)] border border-[var(--h2-border-subtle)]"
      >
        {FILTER_TABS.map((tab) => {
          const active = filter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              aria-pressed={active}
              onClick={() => setFilter(tab.id)}
              className={`h2-focus-ring min-h-[34px] px-3 py-1 rounded-[calc(var(--h2-radius-md)-4px)] text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                active
                  ? 'bg-[var(--h2-surface-1)] text-[var(--h2-accent-primary)] shadow-[var(--h2-shadow-sm)]'
                  : 'text-[var(--h2-text-muted)] hover:text-[var(--h2-text-primary)]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {filteredSites.length === 0 ? (
        <div className="p-6 text-center text-xs text-[var(--h2-text-muted)] bg-[var(--h2-surface-2)] rounded-[var(--h2-radius-lg)] border border-dashed border-[var(--h2-border-subtle)]">
          Aucun chantier ne correspond à ce filtre pour le moment.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredSites.slice(0, 6).map((site) => {
            const progressPercent =
              site.targetDepthM > 0
                ? Math.min(100, Math.round((site.drilledDepthM / site.targetDepthM) * 100))
                : 0;
            const hasAlert =
              site.status === 'paused' ||
              (site.status === 'completed' && (!site.flowRateM3h || site.flowRateM3h <= 0));

            return (
              <article
                key={site.id}
                className="p-4 rounded-[var(--h2-radius-lg)] bg-[var(--h2-surface-2)] border border-[var(--h2-border-subtle)] space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-[11px] font-bold text-[var(--h2-accent-primary)]">
                          {site.code}
                        </span>
                        <StatusBadge
                          tone={getSiteTone(site.status)}
                          label={SITE_STATUS_LABELS[site.status]}
                        />
                      </div>
                      <h3 className="font-display text-sm font-bold text-[var(--h2-text-primary)] mt-1 truncate">
                        {site.name}
                      </h3>
                    </div>

                    {hasAlert && (
                      <span
                        title="Attention requise sur ce chantier"
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[var(--h2-radius-sm)] bg-[var(--h2-status-warning-bg)] text-[var(--h2-status-warning)] text-[10px] font-semibold shrink-0"
                      >
                        <AlertCircle className="w-3 h-3" aria-hidden="true" />
                        Suivi
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[var(--h2-text-muted)]">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-[var(--h2-accent-primary)]" aria-hidden="true" />
                      {site.locality} ({site.region})
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <User className="w-3 h-3" aria-hidden="true" />
                      {site.supervisorName}
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs tabular-nums">
                    <span className="text-[var(--h2-text-secondary)]">Profondeur forée</span>
                    <span className="font-mono font-bold text-[var(--h2-text-primary)]">
                      {site.drilledDepthM} m / {site.targetDepthM} m ({progressPercent} %)
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[var(--h2-surface-3)] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        site.status === 'paused'
                          ? 'bg-[var(--h2-status-critical)]'
                          : site.status === 'completed'
                            ? 'bg-[var(--h2-status-nominal)]'
                            : 'bg-[var(--h2-accent-primary)]'
                      }`}
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                </div>

                <div className="pt-2 border-t border-[var(--h2-border-subtle)] flex items-center justify-between gap-2 text-[11px] text-[var(--h2-text-muted)] tabular-nums">
                  <span>
                    Démarrage :{' '}
                    {site.startDate
                      ? new Date(site.startDate).toLocaleDateString('fr-FR')
                      : 'Non défini'}
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono font-semibold text-[var(--h2-text-primary)]">
                    <Droplets className="w-3.5 h-3.5 text-[var(--h2-accent-cyan)]" aria-hidden="true" />
                    {site.flowRateM3h > 0 ? `${site.flowRateM3h} m³/h` : 'Débit N/D'}
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
