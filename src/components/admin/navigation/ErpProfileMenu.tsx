/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useId, useRef, useState } from 'react';
import { ArrowLeft, ChevronDown, LogOut, Settings, ShieldCheck } from 'lucide-react';
import { UserProfile } from '../../../types';
import { isSupabaseConfigured } from '../../../services/supabase';
import { AdminTabId, ROLE_LABELS, canAccessTab } from '../../../services/permissions';
import { ThemeSwitcher } from '../../ui';

interface ErpProfileMenuProps {
  currentProfile: UserProfile;
  onSelectTab: (tab: AdminTabId) => void;
  onExitAdmin: () => void;
  onSignOut?: () => void;
}

export const ErpProfileMenu: React.FC<ErpProfileMenuProps> = ({
  currentProfile,
  onSelectTab,
  onExitAdmin,
  onSignOut,
}) => {
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  const canAccessSettings = canAccessTab(currentProfile.role, 'settings');
  const roleLabel = ROLE_LABELS[currentProfile.role] || currentProfile.role;
  const initials =
    currentProfile.name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((n) => n[0].toUpperCase())
      .join('') || 'AT';

  useEffect(() => {
    if (!open) return;

    const handleOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-label={`Menu profil ${currentProfile.name} (${roleLabel})`}
        onClick={() => setOpen((prev) => !prev)}
        className="h2-focus-ring inline-flex items-center gap-2 min-h-[40px] pl-1.5 pr-2.5 py-1 rounded-[var(--h2-radius-md)] bg-[var(--h2-surface-2)] hover:bg-[var(--h2-surface-3)] border border-[var(--h2-border-subtle)] transition-colors cursor-pointer shrink-0 max-w-[230px]"
      >
        <span className="w-7 h-7 rounded-full bg-[var(--h2-accent-primary)] text-[var(--h2-accent-ink)] flex items-center justify-center font-bold text-[11px] shrink-0">
          {initials}
        </span>
        <span className="hidden sm:block text-left min-w-0 leading-tight">
          <span className="block text-[11px] font-semibold text-[var(--h2-text-primary)] truncate">
            {currentProfile.name}
          </span>
          <span className="block text-[10px] text-[var(--h2-accent-primary)] truncate">
            {roleLabel}
          </span>
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-[var(--h2-text-muted)] transition-transform duration-150 shrink-0 ${
            open ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          id={menuId}
          role="menu"
          aria-label="Actions du profil utilisateur"
          className="h2-surface absolute right-0 mt-2 w-[min(90vw,280px)] rounded-[var(--h2-radius-xl)] shadow-[var(--h2-shadow-glow)] border border-[var(--h2-border-strong)] p-2 space-y-2 z-40"
        >
          {/* User Identity Card */}
          <div className="p-2.5 rounded-[var(--h2-radius-md)] bg-[var(--h2-surface-2)] border border-[var(--h2-border-subtle)] space-y-1">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[var(--h2-accent-primary)] shrink-0" aria-hidden="true" />
              <div className="min-w-0">
                <div className="text-xs font-bold text-[var(--h2-text-primary)] truncate">
                  {currentProfile.name}
                </div>
                <div className="text-[11px] text-[var(--h2-text-muted)] truncate">
                  {currentProfile.email}
                </div>
              </div>
            </div>
            <div className="pt-1 flex items-center justify-between gap-2 text-[10px]">
              <span className="font-semibold text-[var(--h2-accent-primary)] truncate">
                {roleLabel}
              </span>
              <span className="font-mono text-[var(--h2-status-nominal)] shrink-0">Actif</span>
            </div>
          </div>

          {/* Embedded Compact Theme Switcher */}
          <div className="px-1.5 py-1 border-b border-[var(--h2-border-subtle)] pb-2.5">
            <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--h2-text-muted)] mb-1.5">
              Thème HYDROGEN 2037
            </div>
            <ThemeSwitcher compact />
          </div>

          {/* Menu Actions */}
          <div className="space-y-1">
            {canAccessSettings && (
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onSelectTab('settings');
                  setOpen(false);
                }}
                className="h2-focus-ring w-full flex items-center gap-2.5 px-3 min-h-[38px] rounded-[var(--h2-radius-sm)] text-xs font-medium text-[var(--h2-text-primary)] hover:bg-[var(--h2-surface-2)] transition-colors cursor-pointer text-left"
              >
                <Settings className="w-4 h-4 text-[var(--h2-accent-primary)] shrink-0" aria-hidden="true" />
                <span>Paramètres Entreprise</span>
              </button>
            )}

            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                onExitAdmin();
              }}
              className="h2-focus-ring w-full flex items-center gap-2.5 px-3 min-h-[38px] rounded-[var(--h2-radius-sm)] text-xs font-medium text-[var(--h2-text-primary)] hover:bg-[var(--h2-surface-2)] transition-colors cursor-pointer text-left"
            >
              <ArrowLeft className="w-4 h-4 text-[var(--h2-text-muted)] shrink-0" aria-hidden="true" />
              <span>Retour au site public</span>
            </button>

            {onSignOut && isSupabaseConfigured && (
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpen(false);
                  onSignOut();
                }}
                className="h2-focus-ring w-full flex items-center gap-2.5 px-3 min-h-[38px] rounded-[var(--h2-radius-sm)] text-xs font-semibold text-[var(--h2-status-critical)] hover:bg-[var(--h2-status-critical-bg)] transition-colors cursor-pointer text-left"
              >
                <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Se déconnecter</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
