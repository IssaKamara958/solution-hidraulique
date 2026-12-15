/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import { ActionButton } from './ActionButton';

export interface DataTableColumn<T> {
  /** Identifiant unique de colonne */
  key: string;
  /** En-tête affiché */
  header: string;
  /** Alignement horizontal (right recommandé pour montants/mesures) */
  align?: 'left' | 'right' | 'center';
  /** Active le tri client sur cette colonne */
  sortable?: boolean;
  /** Clé d'extraction pour le tri */
  sortValue?: (row: T) => string | number;
  /** Rendu de cellule */
  render: (row: T) => React.ReactNode;
  /** Largeur optionnelle */
  widthClass?: string;
}

export interface DataTableProps<T> {
  /** Données à afficher */
  rows: T[];
  /** Extracteur de clé React unique */
  getRowId: (row: T) => string;
  /** Définition des colonnes */
  columns: Array<DataTableColumn<T>>;
  /** Légende accessible du tableau */
  caption?: string;
  /** État de chargement (affiche des lignes squelettes) */
  loading?: boolean;
  /** Message si aucune donnée */
  emptyTitle?: string;
  /** Description si aucune donnée */
  emptyDescription?: string;
  /** Action optionnelle sur état vide */
  emptyAction?: { label: string; onClick: () => void };
  /** Gestionnaire de clic sur ligne */
  onRowClick?: (row: T) => void;
  className?: string;
}

export function DataTable<T>({
  rows,
  getRowId,
  columns,
  caption,
  loading = false,
  emptyTitle = 'Aucune donnée disponible',
  emptyDescription = 'Les enregistrements apparaîtront ici dès qu’ils seront saisis.',
  emptyAction,
  onRowClick,
  className = '',
}: DataTableProps<T>) {
  const [sortState, setSortState] = useState<{ key: string; direction: 'asc' | 'desc' } | null>(null);

  const sortedRows = useMemo(() => {
    if (!sortState) return rows;
    const col = columns.find((c) => c.key === sortState.key);
    if (!col || !col.sortValue) return rows;
    const extract = col.sortValue;
    return [...rows].sort((a, b) => {
      const av = extract(a);
      const bv = extract(b);
      if (typeof av === 'number' && typeof bv === 'number') {
        return sortState.direction === 'asc' ? av - bv : bv - av;
      }
      return sortState.direction === 'asc'
        ? String(av).localeCompare(String(bv), 'fr')
        : String(bv).localeCompare(String(av), 'fr');
    });
  }, [rows, columns, sortState]);

  const handleSort = (key: string) => {
    setSortState((prev) => {
      if (!prev || prev.key !== key) return { key, direction: 'asc' };
      if (prev.direction === 'asc') return { key, direction: 'desc' };
      return null;
    });
  };

  if (loading) {
    return (
      <div className={`h2-surface rounded-[var(--h2-radius-lg)] overflow-hidden ${className}`}>
        <div className="p-4 space-y-3" aria-busy="true" aria-label="Chargement du tableau">
          {[0, 1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="h-10 rounded-[var(--h2-radius-sm)] bg-[var(--h2-surface-2)] border border-[var(--h2-border-subtle)] opacity-75"
            />
          ))}
        </div>
      </div>
    );
  }

  if (rows.length === 0) {
    return (
      <div className={`h2-surface rounded-[var(--h2-radius-lg)] p-8 text-center ${className}`}>
        <p className="font-display text-base font-semibold text-[var(--h2-text-primary)]">{emptyTitle}</p>
        <p className="mt-1 text-sm text-[var(--h2-text-muted)] max-w-md mx-auto">{emptyDescription}</p>
        {emptyAction && (
          <div className="mt-4">
            <ActionButton size="sm" onClick={emptyAction.onClick}>
              {emptyAction.label}
            </ActionButton>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={`h2-surface rounded-[var(--h2-radius-lg)] overflow-hidden ${className}`}>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          {caption && <caption className="sr-only">{caption}</caption>}
          <thead className="bg-[var(--h2-surface-2)] border-b border-[var(--h2-border-subtle)]">
            <tr>
              {columns.map((col) => {
                const isSorted = sortState?.key === col.key;
                const alignClass =
                  col.align === 'right'
                    ? 'text-right justify-end'
                    : col.align === 'center'
                      ? 'text-center justify-center'
                      : 'text-left justify-start';

                return (
                  <th
                    key={col.key}
                    scope="col"
                    aria-sort={
                      isSorted
                        ? sortState.direction === 'asc'
                          ? 'ascending'
                          : 'descending'
                        : col.sortable
                          ? 'none'
                          : undefined
                    }
                    className={`px-4 py-3 text-xs font-semibold text-[var(--h2-text-secondary)] whitespace-nowrap ${
                      col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : 'text-left'
                    } ${col.widthClass || ''}`}
                  >
                    {col.sortable && col.sortValue ? (
                      <button
                        type="button"
                        onClick={() => handleSort(col.key)}
                        className={`h2-focus-ring inline-flex items-center gap-1.5 rounded px-1 py-0.5 hover:text-[var(--h2-text-primary)] cursor-pointer ${alignClass}`}
                      >
                        <span>{col.header}</span>
                        {isSorted ? (
                          sortState.direction === 'asc' ? (
                            <ArrowUp className="w-3.5 h-3.5 text-[var(--h2-accent-primary)]" aria-hidden="true" />
                          ) : (
                            <ArrowDown className="w-3.5 h-3.5 text-[var(--h2-accent-primary)]" aria-hidden="true" />
                          )
                        ) : (
                          <ArrowUpDown className="w-3.5 h-3.5 opacity-50" aria-hidden="true" />
                        )}
                      </button>
                    ) : (
                      col.header
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--h2-border-subtle)]">
            {sortedRows.map((row) => (
              <tr
                key={getRowId(row)}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={`transition-colors duration-100 ${
                  onRowClick
                    ? 'cursor-pointer hover:bg-[var(--h2-surface-2)]'
                    : 'hover:bg-[var(--h2-surface-2)]/60'
                }`}
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={`px-4 py-3 text-sm text-[var(--h2-text-primary)] align-middle ${
                      col.align === 'right'
                        ? 'text-right font-mono tabular-nums'
                        : col.align === 'center'
                          ? 'text-center'
                          : 'text-left'
                    }`}
                  >
                    {col.render(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
