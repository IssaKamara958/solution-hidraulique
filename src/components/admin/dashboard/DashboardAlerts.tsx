/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AlertTriangle, ArrowRight, CheckCircle2, Info } from 'lucide-react';
import { AdminTabId } from '../../../services/permissions';
import { StatusBadge } from '../../ui';
import { DashboardAlertItem } from './dashboardMetrics';

interface DashboardAlertsProps {
  alerts: DashboardAlertItem[];
  onNavigateTab: (tab: AdminTabId) => void;
}

export const DashboardAlerts: React.FC<DashboardAlertsProps> = ({
  alerts,
  onNavigateTab,
}) => {
  return (
    <section
      aria-label="Alertes et signaux faibles opérationnels"
      className="h2-surface rounded-[var(--h2-radius-xl)] p-5 sm:p-6 space-y-4"
    >
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-base font-bold text-[var(--h2-text-primary)] flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-[var(--h2-status-warning)]" aria-hidden="true" />
            <span>Alertes &amp; Signaux Faibles</span>
          </h2>
          <p className="text-xs text-[var(--h2-text-muted)] mt-0.5">
            Points d’attention filtrés exclusivement sur vos modules autorisés.
          </p>
        </div>
        <StatusBadge
          tone={alerts.some((a) => a.tone === 'critical') ? 'critical' : alerts.length > 0 ? 'warning' : 'nominal'}
          label={`${alerts.length} alerte(s)`}
        />
      </div>

      {alerts.length === 0 ? (
        <div className="p-5 rounded-[var(--h2-radius-lg)] bg-[var(--h2-surface-2)] border border-[var(--h2-border-subtle)] flex items-center gap-3 text-xs text-[var(--h2-text-secondary)]">
          <CheckCircle2 className="w-5 h-5 text-[var(--h2-status-nominal)] shrink-0" aria-hidden="true" />
          <span>Aucune anomalie ni action urgente détectée sur votre périmètre opérationnel.</span>
        </div>
      ) : (
        <ul className="space-y-2.5">
          {alerts.map((alert) => (
            <li key={alert.id}>
              <button
                type="button"
                onClick={() => onNavigateTab(alert.targetTab)}
                className="h2-focus-ring w-full text-left p-3.5 rounded-[var(--h2-radius-lg)] bg-[var(--h2-surface-2)] hover:bg-[var(--h2-surface-3)] border border-[var(--h2-border-subtle)] transition-colors flex items-start justify-between gap-3 cursor-pointer"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <StatusBadge
                      tone={alert.tone}
                      label={
                        alert.tone === 'critical'
                          ? 'Critique'
                          : alert.tone === 'warning'
                            ? 'Attention'
                            : 'À suivre'
                      }
                    />
                    <span className="text-xs font-bold text-[var(--h2-text-primary)]">
                      {alert.title}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--h2-text-muted)] flex items-start gap-1.5">
                    <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[var(--h2-accent-primary)]" aria-hidden="true" />
                    <span>{alert.detail}</span>
                  </p>
                </div>

                <ArrowRight
                  className="w-4 h-4 text-[var(--h2-text-muted)] shrink-0 mt-1"
                  aria-hidden="true"
                />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};
