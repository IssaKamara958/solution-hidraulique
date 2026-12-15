/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { StatusBadge, StatusTone } from './StatusBadge';

export interface TimelineEntry {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  actor?: string;
  status?: { tone: StatusTone; label: string };
}

export interface TimelineListProps {
  /** Liste chronologique des événements */
  entries: TimelineEntry[];
  /** Message si la chronologie est vide */
  emptyMessage?: string;
  className?: string;
}

export const TimelineList: React.FC<TimelineListProps> = ({
  entries,
  emptyMessage = 'Aucun événement enregistré dans la chronologie.',
  className = '',
}) => {
  if (entries.length === 0) {
    return (
      <div className={`h2-surface rounded-[var(--h2-radius-lg)] p-6 text-center text-sm text-[var(--h2-text-muted)] ${className}`}>
        {emptyMessage}
      </div>
    );
  }

  return (
    <ol className={`h2-surface rounded-[var(--h2-radius-lg)] p-5 space-y-5 ${className}`}>
      {entries.map((entry, idx) => {
        const isLast = idx === entries.length - 1;
        return (
          <li key={entry.id} className="relative pl-6">
            {!isLast && (
              <span
                aria-hidden="true"
                className="absolute left-[7px] top-4 bottom-[-20px] w-px bg-[var(--h2-border-subtle)]"
              />
            )}
            <span
              aria-hidden="true"
              className="absolute left-0 top-1.5 w-3.5 h-3.5 rounded-full bg-[var(--h2-surface-1)] border-2 border-[var(--h2-accent-primary)]"
            />
            <div className="flex items-start justify-between gap-3 flex-wrap">
              <div className="min-w-0">
                <h4 className="text-sm font-semibold text-[var(--h2-text-primary)]">
                  {entry.title}
                </h4>
                <p className="mt-0.5 text-xs text-[var(--h2-text-secondary)]">
                  {entry.description}
                </p>
                {entry.actor && (
                  <div className="mt-1 text-xs text-[var(--h2-text-muted)]">
                    Intervenant : <span className="font-medium text-[var(--h2-text-secondary)]">{entry.actor}</span>
                  </div>
                )}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {entry.status && <StatusBadge tone={entry.status.tone} label={entry.status.label} />}
                <time className="text-xs font-mono tabular-nums text-[var(--h2-text-muted)]">
                  {entry.timestamp}
                </time>
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
};
