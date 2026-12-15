/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { StatusBadge, StatusTone } from './StatusBadge';

export interface KpiCardProps {
  /** Titre de l'indicateur */
  title: string;
  /** Valeur principale formatée */
  value: string | number;
  /** Unité ou devise optionnelle (ex: FCFA, m³/h, chantiers) */
  unit?: string;
  /** Sous-texte contextuel réel (période, source, comparaison) */
  subtitle?: string;
  /** Icône technique optionnelle */
  icon?: React.ReactNode;
  /** Statut sémantique optionnel avec texte explicite */
  status?: { tone: StatusTone; label: string };
  /** Action au clic (transforme la carte en bouton accessible) */
  onClick?: () => void;
  /** Libellé d'action explicite affiché au survol si cliquable */
  actionLabel?: string;
  /** Classe CSS complémentaire */
  className?: string;
}

export const KpiCard: React.FC<KpiCardProps> = ({
  title,
  value,
  unit,
  subtitle,
  icon,
  status,
  onClick,
  actionLabel,
  className = '',
}) => {
  const content = (
    <>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-xs font-semibold text-[var(--h2-text-muted)] tracking-tight truncate">
            {title}
          </div>
          <div className="mt-2 flex items-baseline gap-1.5 flex-wrap">
            <span className="font-display font-mono tabular-nums text-2xl sm:text-3xl font-bold tracking-tight text-[var(--h2-text-primary)]">
              {value}
            </span>
            {unit && (
              <span className="text-xs font-semibold text-[var(--h2-text-secondary)]">
                {unit}
              </span>
            )}
          </div>
        </div>
        {icon && (
          <div
            className="w-10 h-10 rounded-[var(--h2-radius-md)] bg-[var(--h2-accent-soft)] text-[var(--h2-accent-primary)] flex items-center justify-center shrink-0"
            aria-hidden="true"
          >
            {icon}
          </div>
        )}
      </div>

      {(subtitle || status || (onClick && actionLabel)) && (
        <div className="mt-4 pt-3 border-t border-[var(--h2-border-subtle)] flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2 min-w-0">
            {status && <StatusBadge tone={status.tone} label={status.label} />}
            {subtitle && (
              <span className="text-xs text-[var(--h2-text-secondary)] truncate">
                {subtitle}
              </span>
            )}
          </div>
          {onClick && actionLabel && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--h2-accent-primary)] shrink-0">
              <span>{actionLabel}</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </span>
          )}
        </div>
      )}
    </>
  );

  const baseClass = `h2-surface rounded-[var(--h2-radius-lg)] p-5 text-left transition-[border-color,box-shadow,transform] duration-150 ease-[var(--h2-ease-out)] ${
    onClick
      ? 'h2-focus-ring w-full cursor-pointer hover:border-[var(--h2-border-strong)] hover:shadow-[var(--h2-shadow-md)] active:scale-[0.995]'
      : ''
  } ${className}`;

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={baseClass}>
        {content}
      </button>
    );
  }

  return <div className={baseClass}>{content}</div>;
};
