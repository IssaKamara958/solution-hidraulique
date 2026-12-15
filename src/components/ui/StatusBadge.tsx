/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { CheckCircle2, AlertTriangle, XCircle, Info, MinusCircle } from 'lucide-react';

export type StatusTone = 'nominal' | 'warning' | 'critical' | 'info' | 'neutral';

export interface StatusBadgeProps {
  /** Niveau sémantique du statut */
  tone: StatusTone;
  /** Libellé textuel explicite (jamais de couleur seule) */
  label: string;
  /** Icône personnalisée optionnelle */
  icon?: React.ReactNode;
  /** Classe CSS complémentaire */
  className?: string;
}

const TONE_STYLES: Record<StatusTone, { bg: string; border: string; text: string; Icon: React.ComponentType<{ className?: string }> }> = {
  nominal: {
    bg: 'bg-[var(--h2-status-nominal-bg)]',
    border: 'border-[var(--h2-status-nominal-border)]',
    text: 'text-[var(--h2-status-nominal)]',
    Icon: CheckCircle2,
  },
  warning: {
    bg: 'bg-[var(--h2-status-warning-bg)]',
    border: 'border-[var(--h2-status-warning-border)]',
    text: 'text-[var(--h2-status-warning)]',
    Icon: AlertTriangle,
  },
  critical: {
    bg: 'bg-[var(--h2-status-critical-bg)]',
    border: 'border-[var(--h2-status-critical-border)]',
    text: 'text-[var(--h2-status-critical)]',
    Icon: XCircle,
  },
  info: {
    bg: 'bg-[var(--h2-status-info-bg)]',
    border: 'border-[var(--h2-status-info-border)]',
    text: 'text-[var(--h2-status-info)]',
    Icon: Info,
  },
  neutral: {
    bg: 'bg-[var(--h2-status-neutral-bg)]',
    border: 'border-[var(--h2-status-neutral-border)]',
    text: 'text-[var(--h2-status-neutral)]',
    Icon: MinusCircle,
  },
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({ tone, label, icon, className = '' }) => {
  const cfg = TONE_STYLES[tone];
  const DefaultIcon = cfg.Icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[var(--h2-radius-sm)] border text-xs font-semibold leading-none whitespace-nowrap shrink-0 ${cfg.bg} ${cfg.border} ${cfg.text} ${className}`}
    >
      <span className="inline-flex items-center shrink-0" aria-hidden="true">
        {icon || <DefaultIcon className="w-3.5 h-3.5" />}
      </span>
      <span>{label}</span>
    </span>
  );
};
