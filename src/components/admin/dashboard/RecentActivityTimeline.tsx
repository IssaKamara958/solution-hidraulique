/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Clock } from 'lucide-react';
import { AdminTabId } from '../../../services/permissions';
import { ActionButton, TimelineEntry, TimelineList } from '../../ui';

interface RecentActivityTimelineProps {
  entries: TimelineEntry[];
  canAudit: boolean;
  onNavigateTab: (tab: AdminTabId) => void;
}

export const RecentActivityTimeline: React.FC<RecentActivityTimelineProps> = ({
  entries,
  canAudit,
  onNavigateTab,
}) => {
  return (
    <section aria-label="Activité récente" className="space-y-3">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h2 className="font-display text-base font-bold text-[var(--h2-text-primary)] flex items-center gap-2">
            <Clock className="w-4 h-4 text-[var(--h2-accent-primary)]" aria-hidden="true" />
            <span>
              {canAudit ? 'Activité Récente & Journal d’Audit' : 'Activité Récente du Périmètre'}
            </span>
          </h2>
          <p className="text-xs text-[var(--h2-text-muted)] mt-0.5">
            {canAudit
              ? 'Événements système horodatés issus du journal d’audit.'
              : 'Derniers mouvements datés enregistrés dans vos modules autorisés.'}
          </p>
        </div>

        {canAudit && (
          <ActionButton variant="ghost" size="sm" onClick={() => onNavigateTab('audit')}>
            Ouvrir le journal complet
          </ActionButton>
        )}
      </div>

      <TimelineList
        entries={entries}
        emptyMessage="Aucun événement horodaté enregistré pour votre périmètre pour le moment."
      />
    </section>
  );
};
