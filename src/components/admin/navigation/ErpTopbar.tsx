/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  ArrowLeft,
  Database,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  X,
} from 'lucide-react';
import { UserProfile } from '../../../types';
import { isSupabaseConfigured } from '../../../services/supabase';
import { AdminTabId } from '../../../services/permissions';
import { ThemeSwitcher } from '../../ui';
import { IMAGES } from '../../../assets/images';
import { ErpNotificationRecord } from './erpNavConfig';
import { ErpNotificationCenter } from './ErpNotificationCenter';
import { ErpProfileMenu } from './ErpProfileMenu';

interface ErpTopbarProps {
  currentProfile: UserProfile;
  activeGroupLabel?: string;
  activeTabLabel?: string;
  mobileMenuOpen: boolean;
  onToggleMobileMenu: () => void;
  sidebarCollapsed: boolean;
  onToggleSidebarCollapse: () => void;
  onOpenSearch: () => void;
  notifications: ErpNotificationRecord[];
  readNotificationIds: Set<string>;
  onMarkNotificationRead: (id: string) => void;
  onMarkAllNotificationsRead: () => void;
  onSelectTab: (tab: AdminTabId) => void;
  onExitAdmin: () => void;
  onSignOut?: () => void;
}

export const ErpTopbar: React.FC<ErpTopbarProps> = ({
  currentProfile,
  activeGroupLabel,
  activeTabLabel,
  mobileMenuOpen,
  onToggleMobileMenu,
  sidebarCollapsed,
  onToggleSidebarCollapse,
  onOpenSearch,
  notifications,
  readNotificationIds,
  onMarkNotificationRead,
  onMarkAllNotificationsRead,
  onSelectTab,
  onExitAdmin,
  onSignOut,
}) => {
  return (
    <header className="h2-glass sticky top-0 z-30 border-x-0 border-t-0 pt-[env(safe-area-inset-top)] no-print">
      <div className="px-3 sm:px-5 lg:px-6 h-16 flex items-center justify-between gap-2 sm:gap-3">
        {/* Left: Drawer / Sidebar Controls, Brand & Enriched Breadcrumb */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={onToggleMobileMenu}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Fermer le menu ERP' : 'Ouvrir le menu ERP'}
            className="h2-focus-ring lg:hidden inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-[var(--h2-radius-md)] bg-[var(--h2-surface-2)] border border-[var(--h2-border-subtle)] text-[var(--h2-text-primary)] hover:border-[var(--h2-border-strong)] shrink-0 cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <button
            type="button"
            onClick={onToggleSidebarCollapse}
            aria-expanded={!sidebarCollapsed}
            aria-label={sidebarCollapsed ? 'Déplier la navigation latérale' : 'Réduire la navigation latérale'}
            title={sidebarCollapsed ? 'Déplier la navigation latérale' : 'Réduire la navigation latérale'}
            className="h2-focus-ring hidden lg:inline-flex items-center justify-center min-h-[40px] min-w-[40px] rounded-[var(--h2-radius-md)] bg-[var(--h2-surface-2)] hover:bg-[var(--h2-surface-3)] border border-[var(--h2-border-subtle)] text-[var(--h2-text-secondary)] hover:text-[var(--h2-text-primary)] transition-colors shrink-0 cursor-pointer"
          >
            {sidebarCollapsed ? (
              <PanelLeftOpen className="w-4 h-4" aria-hidden="true" />
            ) : (
              <PanelLeftClose className="w-4 h-4" aria-hidden="true" />
            )}
          </button>

          <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-[var(--h2-radius-md)] bg-white p-0.5 border border-[var(--h2-border-subtle)] flex items-center justify-center shrink-0 shadow-[var(--h2-shadow-sm)]">
              <img
                src={IMAGES.brandLogoMark}
                alt="Logo Adama Touré ERP"
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain"
              />
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="font-display text-sm sm:text-base font-bold text-[var(--h2-text-primary)] tracking-tight whitespace-nowrap truncate">
                  <span className="sm:hidden">AT</span>
                  <span className="hidden sm:inline">Adama Touré</span>{' '}
                  <span className="text-[var(--h2-accent-primary)]">ERP</span>
                </span>
                {activeGroupLabel && (
                  <>
                    <span className="hidden xl:inline-block text-[var(--h2-text-muted)] font-mono text-xs">/</span>
                    <span className="hidden xl:inline-block text-[11px] font-semibold uppercase tracking-wider text-[var(--h2-text-muted)] truncate">
                      {activeGroupLabel}
                    </span>
                  </>
                )}
                {activeTabLabel && (
                  <>
                    <span className="hidden md:inline-block text-[var(--h2-text-muted)] font-mono text-xs">/</span>
                    <span className="hidden md:inline-block text-xs text-[var(--h2-text-primary)] font-semibold truncate">
                      {activeTabLabel}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Global Search, Notifications, Theme, DB Badge, Profile Menu & Site Exit */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 min-w-0">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Recherche globale ERP (Ctrl+K)"
            title="Recherche globale ERP (Ctrl+K / ⌘K)"
            className="h2-focus-ring inline-flex items-center justify-between gap-2 min-h-[40px] px-2.5 md:px-3 py-1.5 rounded-[var(--h2-radius-md)] bg-[var(--h2-surface-2)] hover:bg-[var(--h2-surface-3)] border border-[var(--h2-border-subtle)] hover:border-[var(--h2-border-strong)] text-xs text-[var(--h2-text-secondary)] hover:text-[var(--h2-text-primary)] transition-colors cursor-pointer shrink-0"
          >
            <span className="flex items-center gap-2">
              <Search className="w-4 h-4 text-[var(--h2-accent-primary)] shrink-0" aria-hidden="true" />
              <span className="hidden md:inline font-medium whitespace-nowrap">Rechercher...</span>
            </span>
            <kbd className="hidden lg:inline-flex items-center px-1.5 py-0.5 rounded-sm bg-[var(--h2-surface-1)] border border-[var(--h2-border-subtle)] font-mono text-[10px] text-[var(--h2-text-muted)]">
              Ctrl+K
            </kbd>
          </button>

          <ErpNotificationCenter
            notifications={notifications}
            readIds={readNotificationIds}
            onMarkRead={onMarkNotificationRead}
            onMarkAllRead={onMarkAllNotificationsRead}
            onSelectTab={onSelectTab}
          />

          <div className="hidden sm:block">
            <ThemeSwitcher variant="cycle" />
          </div>

          <div className="hidden 2xl:flex items-center gap-1.5 px-2.5 py-1.5 rounded-[var(--h2-radius-md)] bg-[var(--h2-surface-2)] border border-[var(--h2-border-subtle)] text-xs shrink-0">
            <Database className="w-3.5 h-3.5 text-[var(--h2-accent-turquoise)]" aria-hidden="true" />
            <span className="text-[var(--h2-text-secondary)] text-[11px] font-medium whitespace-nowrap">
              {isSupabaseConfigured ? 'Supabase PostgreSQL' : 'Mode Local Autonome'}
            </span>
          </div>

          <ErpProfileMenu
            currentProfile={currentProfile}
            onSelectTab={onSelectTab}
            onExitAdmin={onExitAdmin}
            onSignOut={onSignOut}
          />

          <button
            type="button"
            onClick={onExitAdmin}
            aria-label="Retour au site public"
            title="Retour au site public"
            className="h2-focus-ring hidden lg:inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-[var(--h2-radius-md)] bg-[var(--h2-surface-2)] hover:bg-[var(--h2-surface-3)] border border-[var(--h2-border-subtle)] text-[var(--h2-text-primary)] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Site Public</span>
          </button>
        </div>
      </div>
    </header>
  );
};
