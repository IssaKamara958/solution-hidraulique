/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { StatusTone } from './StatusBadge';

export interface H2AlertBannerProps {
  /** Niveau sémantique */
  tone: Exclude<StatusTone, 'neutral'>;
  /** Titre court de l'alerte */
  title: string;
  /** Message détaillé */
  message: string;
  /** Action optionnelle */
  action?: { label: string; onClick: () => void };
  /** Callback de fermeture optionnel */
  onDismiss?: () => void;
  className?: string;
}

const ALERT_TONE_STYLES: Record<
  H2AlertBannerProps['tone'],
  { bg: string; border: string; accent: string; Icon: React.ComponentType<{ className?: string }> }
> = {
  nominal: {
    bg: 'bg-[var(--h2-status-nominal-bg)]',
    border: 'border-[var(--h2-status-nominal-border)]',
    accent: 'text-[var(--h2-status-nominal)]',
    Icon: CheckCircle2,
  },
  warning: {
    bg: 'bg-[var(--h2-status-warning-bg)]',
    border: 'border-[var(--h2-status-warning-border)]',
    accent: 'text-[var(--h2-status-warning)]',
    Icon: AlertTriangle,
  },
  critical: {
    bg: 'bg-[var(--h2-status-critical-bg)]',
    border: 'border-[var(--h2-status-critical-border)]',
    accent: 'text-[var(--h2-status-critical)]',
    Icon: XCircle,
  },
  info: {
    bg: 'bg-[var(--h2-status-info-bg)]',
    border: 'border-[var(--h2-status-info-border)]',
    accent: 'text-[var(--h2-status-info)]',
    Icon: Info,
  },
};

export const H2AlertBanner: React.FC<H2AlertBannerProps> = ({
  tone,
  title,
  message,
  action,
  onDismiss,
  className = '',
}) => {
  const cfg = ALERT_TONE_STYLES[tone];
  const Icon = cfg.Icon;

  return (
    <div
      role={tone === 'critical' ? 'alert' : 'status'}
      className={`rounded-[var(--h2-radius-md)] border px-4 py-3 flex items-start justify-between gap-3 ${cfg.bg} ${cfg.border} ${className}`}
    >
      <div className="flex items-start gap-3 min-w-0">
        <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${cfg.accent}`} aria-hidden="true" />
        <div className="min-w-0">
          <div className={`text-sm font-semibold ${cfg.accent}`}>{title}</div>
          <p className="mt-0.5 text-xs text-[var(--h2-text-secondary)]">{message}</p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {action && (
          <button
            type="button"
            onClick={action.onClick}
            className="h2-focus-ring px-2.5 min-h-[36px] rounded-[var(--h2-radius-sm)] text-xs font-semibold text-[var(--h2-text-primary)] bg-[var(--h2-surface-1)] border border-[var(--h2-border-subtle)] hover:border-[var(--h2-border-strong)] whitespace-nowrap cursor-pointer"
          >
            {action.label}
          </button>
        )}
        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Fermer la notification"
            className="h2-focus-ring inline-flex items-center justify-center min-h-[36px] min-w-[36px] rounded-[var(--h2-radius-sm)] text-[var(--h2-text-muted)] hover:text-[var(--h2-text-primary)] cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
};

export interface H2NotificationItem {
  id: string;
  title: string;
  detail: string;
  timestamp: string;
  tone: StatusTone;
  unread?: boolean;
  onSelect?: () => void;
}

export interface H2NotificationListProps {
  items: H2NotificationItem[];
  emptyMessage?: string;
  className?: string;
}

export const H2NotificationList: React.FC<H2NotificationListProps> = ({
  items,
  emptyMessage = 'Aucune alerte opérationnelle active.',
  className = '',
}) => {
  if (items.length === 0) {
    return (
      <div className={`h2-surface rounded-[var(--h2-radius-lg)] p-6 text-center text-sm text-[var(--h2-text-muted)] ${className}`}>
        {emptyMessage}
      </div>
    );
  }

  return (
    <ul className={`h2-surface rounded-[var(--h2-radius-lg)] divide-y divide-[var(--h2-border-subtle)] overflow-hidden ${className}`}>
      {items.map((item) => {
        const toneColor =
          item.tone === 'critical'
            ? 'text-[var(--h2-status-critical)]'
            : item.tone === 'warning'
              ? 'text-[var(--h2-status-warning)]'
              : item.tone === 'nominal'
                ? 'text-[var(--h2-status-nominal)]'
                : 'text-[var(--h2-accent-primary)]';

        const inner = (
          <div className="flex items-start justify-between gap-3 w-full text-left">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className={`text-sm font-semibold ${item.unread ? 'text-[var(--h2-text-primary)]' : 'text-[var(--h2-text-secondary)]'}`}>
                  {item.title}
                </span>
                {item.unread && (
                  <span className={`text-[11px] font-semibold ${toneColor}`}>
                    Non lu
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-xs text-[var(--h2-text-muted)]">{item.detail}</p>
            </div>
            <time className="text-xs font-mono tabular-nums text-[var(--h2-text-muted)] whitespace-nowrap shrink-0">
              {item.timestamp}
            </time>
          </div>
        );

        return (
          <li key={item.id}>
            {item.onSelect ? (
              <button
                type="button"
                onClick={item.onSelect}
                className="h2-focus-ring w-full px-4 py-3.5 hover:bg-[var(--h2-surface-2)] transition-colors cursor-pointer block"
              >
                {inner}
              </button>
            ) : (
              <div className="px-4 py-3.5">{inner}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
};
