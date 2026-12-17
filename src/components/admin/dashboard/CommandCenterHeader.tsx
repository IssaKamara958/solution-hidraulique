/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import {
  Banknote,
  CalendarClock,
  FileSpreadsheet,
  HardHat,
  Package,
  RefreshCw,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { CompanySettings, UserProfile } from '../../../types';
import { AdminTabId, ROLE_LABELS, canAccessTab } from '../../../services/permissions';
import { ActionButton, StatusBadge } from '../../ui';
import { DASHBOARD_PERIOD_OPTIONS, DashboardPeriod } from './dashboardMetrics';

interface CommandCenterHeaderProps {
  currentProfile: UserProfile;
  settings?: CompanySettings;
  period: DashboardPeriod;
  onPeriodChange: (period: DashboardPeriod) => void;
  lastSyncedAt?: string;
  refreshing?: boolean;
  onRefresh?: () => void;
  onNavigateTab: (tab: AdminTabId) => void;
}

export const CommandCenterHeader: React.FC<CommandCenterHeaderProps> = ({
  currentProfile,
  settings,
  period,
  onPeriodChange,
  lastSyncedAt,
  refreshing = false,
  onRefresh,
  onNavigateTab,
}) => {
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 30000);
    return () => window.clearInterval(timer);
  }, []);

  const timezone = settings?.timezone || 'Africa/Dakar';
  let formattedDateTime = '';
  try {
    formattedDateTime = new Intl.DateTimeFormat('fr-FR', {
      timeZone: timezone,
      weekday: 'long',
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(now);
  } catch {
    formattedDateTime = now.toLocaleString('fr-FR', {
      weekday: 'long',
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  let syncLabel = 'Données session active';
  if (lastSyncedAt) {
    const syncDt = new Date(lastSyncedAt);
    if (!Number.isNaN(syncDt.getTime())) {
      syncLabel = `Synchronisé à ${syncDt.toLocaleTimeString('fr-FR', {
        hour: '2-digit',
        minute: '2-digit',
      })}`;
    }
  }

  const quickActionCandidates: Array<{
    tab: AdminTabId;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { tab: 'sites', label: 'Chantiers', icon: HardHat },
    { tab: 'crm', label: 'CRM', icon: Users },
    { tab: 'quotes', label: 'Devis', icon: FileSpreadsheet },
    { tab: 'finances', label: 'Finances', icon: Banknote },
    { tab: 'logistics', label: 'Stocks', icon: Package },
  ];

  const quickActions = quickActionCandidates.filter((item) =>
    canAccessTab(currentProfile.role, item.tab)
  );

  return (
    <header className="h2-surface rounded-[var(--h2-radius-xl)] p-5 sm:p-6 space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
        <div className="min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--h2-accent-primary)]">
              HYDRAULIC COMMAND CENTER
            </span>
            <StatusBadge
              tone="info"
              label={ROLE_LABELS[currentProfile.role] || currentProfile.role}
            />
          </div>

          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--h2-text-primary)] tracking-tight text-balance">
            Centre de pilotage des opérations hydrauliques
          </h1>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[var(--h2-text-secondary)]">
            <span className="font-semibold text-[var(--h2-text-primary)]">
              {settings?.companyName || 'Adama Touré — Mini Forage & Solutions Hydrauliques'}
            </span>
            {settings?.directorName && (
              <span className="inline-flex items-center gap-1 text-[var(--h2-text-muted)]">
                <ShieldCheck className="w-3.5 h-3.5 text-[var(--h2-accent-primary)]" aria-hidden="true" />
                Direction : {settings.directorName}
              </span>
            )}
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[var(--h2-text-muted)] capitalize tabular-nums">
              <CalendarClock className="w-3.5 h-3.5 text-[var(--h2-accent-primary)]" aria-hidden="true" />
              {formattedDateTime} ({timezone})
            </span>
          </div>
        </div>

        <div className="flex flex-col sm:items-end gap-2.5 shrink-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-1.5 rounded-[var(--h2-radius-md)] bg-[var(--h2-surface-2)] border border-[var(--h2-border-subtle)] text-[11px] font-mono text-[var(--h2-text-secondary)] tabular-nums">
              {syncLabel}
            </span>

            {onRefresh && (
              <ActionButton
                variant="secondary"
                size="sm"
                onClick={onRefresh}
                loading={refreshing}
                icon={<RefreshCw className="w-3.5 h-3.5" />}
              >
                {refreshing ? 'Actualisation...' : 'Actualiser'}
              </ActionButton>
            )}
          </div>

          <div className="text-xs text-[var(--h2-text-muted)]">
            Opérateur :{' '}
            <strong className="text-[var(--h2-text-primary)]">{currentProfile.name}</strong> ·{' '}
            <span>{currentProfile.title}</span>
          </div>
        </div>
      </div>

      {/* Contrôle de période et raccourcis métiers autorisés */}
      <div className="pt-4 border-t border-[var(--h2-border-subtle)] flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-mono uppercase tracking-[0.08em] text-[var(--h2-text-muted)] mr-1">
            Période d’analyse :
          </span>
          <div
            role="group"
            aria-label="Sélection de la période d'analyse"
            className="inline-flex flex-wrap items-center gap-1 p-1 rounded-[var(--h2-radius-md)] bg-[var(--h2-surface-2)] border border-[var(--h2-border-subtle)]"
          >
            {DASHBOARD_PERIOD_OPTIONS.map((opt) => {
              const active = period === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  title={opt.label}
                  onClick={() => onPeriodChange(opt.id)}
                  className={`h2-focus-ring min-h-[34px] px-3 py-1 rounded-[calc(var(--h2-radius-md)-4px)] text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                    active
                      ? 'bg-[var(--h2-surface-1)] text-[var(--h2-accent-primary)] shadow-[var(--h2-shadow-sm)] border border-[var(--h2-border-subtle)]'
                      : 'text-[var(--h2-text-muted)] hover:text-[var(--h2-text-primary)]'
                  }`}
                >
                  {opt.shortLabel}
                </button>
              );
            })}
          </div>
        </div>

        {quickActions.length > 0 && (
          <nav
            aria-label="Accès rapides aux modules autorisés"
            className="flex flex-wrap items-center gap-2"
          >
            {quickActions.slice(0, 4).map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.tab}
                  type="button"
                  onClick={() => onNavigateTab(item.tab)}
                  className="h2-focus-ring inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-[var(--h2-radius-md)] bg-[var(--h2-surface-2)] hover:bg-[var(--h2-surface-3)] border border-[var(--h2-border-subtle)] text-xs font-semibold text-[var(--h2-text-primary)] whitespace-nowrap cursor-pointer transition-colors"
                >
                  <Icon className="w-3.5 h-3.5 text-[var(--h2-accent-primary)]" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        )}
      </div>
    </header>
  );
};
