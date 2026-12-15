/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

export interface ChartDatum {
  /** Libellé d'axe (ex: Jan, Dakar, Lot 1) */
  label: string;
  /** Valeur numérique réelle */
  value: number;
  /** Valeur comparative optionnelle (ex: objectif ou dépense) */
  secondaryValue?: number;
}

export interface ChartFrameProps {
  /** Titre du graphique */
  title: string;
  /** Sous-titre ou contexte analytique */
  subtitle?: string;
  /** Unité des valeurs (ex: FCFA, m, m³/h) */
  unit: string;
  /** Série de données */
  data: ChartDatum[];
  /** Libellés de légende */
  primaryLabel: string;
  secondaryLabel?: string;
  /** Formatage personnalisé des valeurs */
  formatValue?: (val: number) => string;
  className?: string;
}

export const ChartFrame: React.FC<ChartFrameProps> = ({
  title,
  subtitle,
  unit,
  data,
  primaryLabel,
  secondaryLabel,
  formatValue = (v) => v.toLocaleString('fr-FR'),
  className = '',
}) => {
  const maxValue = Math.max(
    1,
    ...data.map((d) => Math.max(d.value, d.secondaryValue ?? 0))
  );

  return (
    <section
      aria-label={title}
      className={`h2-surface rounded-[var(--h2-radius-lg)] p-5 ${className}`}
    >
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h3 className="font-display text-base font-bold text-[var(--h2-text-primary)]">
            {title}
          </h3>
          {subtitle && (
            <p className="mt-0.5 text-xs text-[var(--h2-text-muted)]">{subtitle}</p>
          )}
        </div>
        <div className="flex items-center gap-4 text-xs text-[var(--h2-text-secondary)]">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-[var(--h2-accent-primary)]" aria-hidden="true" />
            <span>{primaryLabel}</span>
          </span>
          {secondaryLabel && (
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-[var(--h2-accent-violet)]" aria-hidden="true" />
              <span>{secondaryLabel}</span>
            </span>
          )}
          <span className="font-mono text-[var(--h2-text-muted)]">({unit})</span>
        </div>
      </div>

      {data.length === 0 ? (
        <div className="mt-6 py-10 text-center text-sm text-[var(--h2-text-muted)]">
          Aucune mesure enregistrée pour ce graphique.
        </div>
      ) : (
        <div className="mt-5 space-y-3">
          {data.map((item) => {
            const primaryPct = Math.max(2, Math.round((item.value / maxValue) * 100));
            const secondaryPct =
              item.secondaryValue !== undefined
                ? Math.max(2, Math.round((item.secondaryValue / maxValue) * 100))
                : null;

            return (
              <div key={item.label} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-[var(--h2-text-secondary)] truncate">
                    {item.label}
                  </span>
                  <span className="font-mono tabular-nums text-[var(--h2-text-primary)] whitespace-nowrap">
                    {formatValue(item.value)} {unit}
                    {item.secondaryValue !== undefined && (
                      <span className="text-[var(--h2-text-muted)]">
                        {' '}
                        / {formatValue(item.secondaryValue)} {unit}
                      </span>
                    )}
                  </span>
                </div>

                <div className="space-y-1">
                  <div className="h-2.5 w-full rounded-sm bg-[var(--h2-surface-2)] overflow-hidden">
                    <div
                      className="h-full rounded-sm bg-[var(--h2-accent-primary)] transition-[width] duration-300 ease-[var(--h2-ease-out)]"
                      style={{ width: `${primaryPct}%` }}
                    />
                  </div>
                  {secondaryPct !== null && (
                    <div className="h-2 w-full rounded-sm bg-[var(--h2-surface-2)] overflow-hidden">
                      <div
                        className="h-full rounded-sm bg-[var(--h2-accent-violet)] transition-[width] duration-300 ease-[var(--h2-ease-out)]"
                        style={{ width: `${secondaryPct}%` }}
                      />
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
