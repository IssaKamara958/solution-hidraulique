/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Compass, Search } from 'lucide-react';
import { UserRole } from '../../../types';
import { AdminTabId } from '../../../services/permissions';
import { CommandModal, StatusBadge } from '../../ui';
import {
  buildGlobalSearchResults,
  ErpNavigationData,
  GlobalSearchResultItem,
} from './erpNavConfig';

interface GlobalCommandSearchProps {
  isOpen: boolean;
  onClose: () => void;
  role: UserRole;
  navigationData?: ErpNavigationData;
  onSelectTab: (tab: AdminTabId) => void;
}

export const GlobalCommandSearch: React.FC<GlobalCommandSearchProps> = ({
  isOpen,
  onClose,
  role,
  navigationData,
  onSelectTab,
}) => {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const results = useMemo(
    () => buildGlobalSearchResults(query, role, navigationData),
    [query, role, navigationData]
  );

  useEffect(() => {
    if (!isOpen) {
      setQuery('');
      setActiveIndex(0);
      return;
    }
    const timer = window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
    return () => window.cancelAnimationFrame(timer);
  }, [isOpen]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  const handleSelectItem = (item: GlobalSearchResultItem) => {
    onSelectTab(item.targetTab);
    onClose();
  };

  const handleInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (results.length === 0) return;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((prev) => (prev + 1) % results.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((prev) => (prev - 1 + results.length) % results.length);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const target = results[activeIndex];
      if (target) {
        handleSelectItem(target);
      }
    }
  };

  return (
    <CommandModal
      isOpen={isOpen}
      onClose={onClose}
      size="lg"
      title="Recherche Globale ERP"
      description="Accès rapide aux modules et données autorisés pour votre rôle (Ctrl+K / ⌘K)"
    >
      <div className="space-y-4">
        {/* Search Bar */}
        <div className="relative">
          <Search
            className="w-4 h-4 text-[var(--h2-text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleInputKeyDown}
            placeholder="Rechercher un module, prospect, devis, chantier, stock ou document..."
            aria-label="Rechercher dans les modules et données ERP autorisés"
            className="h2-focus-ring w-full pl-10 pr-4 min-h-[44px] py-2.5 rounded-[var(--h2-radius-md)] bg-[var(--h2-surface-2)] border border-[var(--h2-border-subtle)] text-sm text-[var(--h2-text-primary)] placeholder:text-[var(--h2-text-muted)]"
          />
        </div>

        {/* Results */}
        {results.length === 0 ? (
          <div className="py-10 text-center space-y-2 rounded-[var(--h2-radius-lg)] bg-[var(--h2-surface-2)] border border-[var(--h2-border-subtle)]">
            <Compass className="w-6 h-6 text-[var(--h2-text-muted)] mx-auto" aria-hidden="true" />
            <div className="text-sm font-semibold text-[var(--h2-text-primary)]">
              Aucun résultat accessible trouvé
            </div>
            <p className="text-xs text-[var(--h2-text-muted)] max-w-md mx-auto">
              Essayez un autre mot-clé (nom client, numéro de devis, code chantier, article ou module).
            </p>
          </div>
        ) : (
          <ul
            role="listbox"
            aria-label="Résultats de recherche ERP"
            className="divide-y divide-[var(--h2-border-subtle)] rounded-[var(--h2-radius-lg)] border border-[var(--h2-border-subtle)] bg-[var(--h2-surface-1)] max-h-[52dvh] overflow-y-auto"
          >
            {results.map((item, idx) => {
              const isHighlighted = idx === activeIndex;
              return (
                <li key={item.id} role="option" aria-selected={isHighlighted}>
                  <button
                    type="button"
                    onClick={() => handleSelectItem(item)}
                    onMouseEnter={() => setActiveIndex(idx)}
                    className={`h2-focus-ring w-full px-4 py-3 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                      isHighlighted
                        ? 'bg-[var(--h2-accent-soft)]'
                        : 'hover:bg-[var(--h2-surface-2)]'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs sm:text-sm font-semibold text-[var(--h2-text-primary)] truncate">
                          {item.title}
                        </span>
                        <StatusBadge tone="info" label={item.categoryLabel} />
                      </div>
                      <p className="text-xs text-[var(--h2-text-muted)] truncate mt-0.5">
                        {item.subtitle}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {item.badgeText && item.categoryLabel !== 'Module ERP' && (
                        <span className="hidden sm:inline-block font-mono text-[10px] uppercase px-2 py-0.5 rounded-sm bg-[var(--h2-surface-2)] border border-[var(--h2-border-subtle)] text-[var(--h2-text-secondary)]">
                          {item.badgeText}
                        </span>
                      )}
                      <ArrowRight
                        className={`w-4 h-4 ${
                          isHighlighted
                            ? 'text-[var(--h2-accent-primary)]'
                            : 'text-[var(--h2-text-muted)]'
                        }`}
                        aria-hidden="true"
                      />
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        )}

        <div className="flex items-center justify-between gap-2 text-[11px] text-[var(--h2-text-muted)] pt-1">
          <span>↑ ↓ naviguer · Entrée ouvrir · Échap fermer</span>
          <span className="font-mono tabular-nums">{results.length} résultat(s)</span>
        </div>
      </div>
    </CommandModal>
  );
};
