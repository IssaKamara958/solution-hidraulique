/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ArrowLeft, LogOut, Search, X } from 'lucide-react';
import { UserProfile } from '../../../types';
import { isSupabaseConfigured } from '../../../services/supabase';
import { AdminTabId, ROLE_LABELS } from '../../../services/permissions';
import { PWAInstallButton } from '../../pwa/PWAInstallButton';
import { ThemeSwitcher } from '../../ui';
import { IMAGES } from '../../../assets/images';
import { ErpNavGroupConfig, ErpNavItemConfig } from './erpNavConfig';

interface ErpMobileDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  groups: ErpNavGroupConfig[];
  allowedItems: ErpNavItemConfig[];
  activeTab: string;
  onSelectTab: (tab: AdminTabId) => void;
  onOpenSearch: () => void;
  onExitAdmin: () => void;
  onSignOut?: () => void;
  currentProfile: UserProfile;
  unreadByTab?: Partial<Record<AdminTabId, number>>;
}

export const ErpMobileDrawer: React.FC<ErpMobileDrawerProps> = ({
  isOpen,
  onClose,
  groups,
  allowedItems,
  activeTab,
  onSelectTab,
  onOpenSearch,
  onExitAdmin,
  onSignOut,
  currentProfile,
  unreadByTab = {},
}) => {
  const roleLabel = ROLE_LABELS[currentProfile.role] || currentProfile.role;
  const initials =
    currentProfile.name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((n) => n[0].toUpperCase())
      .join('') || 'AT';

  const quickBarItems = allowedItems.slice(0, 4);

  return (
    <>
      {/* Slide-over Mobile & Tablet Drawer */}
      {isOpen && (
        <div
          className="lg:hidden fixed inset-0 z-40 bg-slate-950/70 backdrop-blur-xs flex no-print"
          onClick={onClose}
        >
          <nav
            aria-label="Menu ERP mobile"
            className="w-80 max-w-[86vw] h-full bg-[var(--h2-surface-1)] border-r border-[var(--h2-border-subtle)] shadow-2xl flex flex-col justify-between overflow-y-auto pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 space-y-4">
              {/* Drawer Header */}
              <div className="flex justify-between items-center pb-3 border-b border-[var(--h2-border-subtle)]">
                <div className="flex items-center gap-2.5 min-w-0">
                  <img
                    src={IMAGES.brandLogoMark}
                    alt="Logo Adama Touré ERP"
                    referrerPolicy="no-referrer"
                    className="w-8 h-8 object-contain rounded-sm bg-white p-0.5 shrink-0"
                  />
                  <span className="font-display font-bold text-sm text-[var(--h2-text-primary)] truncate">
                    Adama Touré <span className="text-[var(--h2-accent-primary)]">ERP</span>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Fermer le menu ERP"
                  className="h2-focus-ring inline-flex items-center justify-center min-h-[44px] min-w-[44px] text-[var(--h2-text-muted)] hover:text-[var(--h2-text-primary)] rounded-[var(--h2-radius-md)] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Quick Search Trigger inside Drawer */}
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenSearch();
                }}
                className="h2-focus-ring w-full flex items-center gap-2.5 px-3.5 min-h-[44px] rounded-[var(--h2-radius-md)] bg-[var(--h2-surface-2)] border border-[var(--h2-border-subtle)] text-xs font-medium text-[var(--h2-text-secondary)] hover:text-[var(--h2-text-primary)] cursor-pointer text-left"
              >
                <Search className="w-4 h-4 text-[var(--h2-accent-primary)] shrink-0" aria-hidden="true" />
                <span>Recherche globale (modules &amp; dossiers)...</span>
              </button>

              {/* Theme Selector */}
              <div className="pb-3 border-b border-[var(--h2-border-subtle)]">
                <ThemeSwitcher compact />
              </div>

              {/* Grouped Modules */}
              <div className="space-y-4">
                {groups.map((group) => (
                  <div key={group.id} className="space-y-1">
                    <div className="px-2 text-[10px] font-bold uppercase tracking-wider text-[var(--h2-text-muted)]">
                      {group.label}
                    </div>
                    {group.items.map((item) => {
                      const Icon = item.icon;
                      const isActive = activeTab === item.id;
                      const badgeCount = unreadByTab[item.id] ?? 0;

                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            onSelectTab(item.id);
                            onClose();
                          }}
                          aria-current={isActive ? 'page' : undefined}
                          className={`h2-focus-ring w-full flex items-center justify-between gap-3 px-3.5 min-h-[44px] py-2.5 rounded-[var(--h2-radius-md)] text-sm font-medium text-left cursor-pointer transition-colors ${
                            isActive
                              ? 'bg-[var(--h2-accent-soft)] text-[var(--h2-text-primary)] font-semibold border border-[var(--h2-border-strong)]'
                              : 'text-[var(--h2-text-secondary)] hover:bg-[var(--h2-surface-2)] hover:text-[var(--h2-text-primary)] border border-transparent'
                          }`}
                        >
                          <span className="flex items-center gap-3 min-w-0">
                            <Icon
                              className={`w-4 h-4 shrink-0 ${
                                isActive ? 'text-[var(--h2-accent-primary)]' : 'text-[var(--h2-text-muted)]'
                              }`}
                              aria-hidden="true"
                            />
                            <span className="truncate">{item.label}</span>
                          </span>
                          {badgeCount > 0 && (
                            <span className="font-mono text-[11px] font-bold px-1.5 py-0.5 rounded-full bg-[var(--h2-accent-soft)] text-[var(--h2-accent-primary)] border border-[var(--h2-border-strong)] tabular-nums shrink-0">
                              {badgeCount > 9 ? '9+' : badgeCount}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>

            {/* Footer Actions */}
            <div className="p-4 border-t border-[var(--h2-border-subtle)] bg-[var(--h2-surface-2)] space-y-3">
              <PWAInstallButton variant="sidebar" className="min-h-[44px]" />

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onExitAdmin();
                  }}
                  className="h2-focus-ring inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 rounded-[var(--h2-radius-md)] bg-[var(--h2-surface-1)] border border-[var(--h2-border-subtle)] text-xs font-semibold text-[var(--h2-text-primary)] cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Site Public</span>
                </button>

                {onSignOut && isSupabaseConfigured && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onSignOut();
                    }}
                    className="h2-focus-ring inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 rounded-[var(--h2-radius-md)] bg-[var(--h2-status-critical-bg)] border border-[var(--h2-status-critical-border)] text-xs font-semibold text-[var(--h2-status-critical)] cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Quitter</span>
                  </button>
                )}
              </div>

              <div className="flex items-center gap-3 pt-1">
                <div className="w-9 h-9 rounded-full bg-[var(--h2-accent-primary)] text-[var(--h2-accent-ink)] flex items-center justify-center font-bold text-xs shrink-0">
                  {initials}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-semibold text-[var(--h2-text-primary)] truncate">
                    {currentProfile.name}
                  </div>
                  <div className="text-[11px] text-[var(--h2-text-muted)] truncate">{roleLabel}</div>
                </div>
              </div>
            </div>
          </nav>
        </div>
      )}

      {/* Mobile Quick Bottom Navigation Bar */}
      <nav
        aria-label="Accès rapide ERP mobile"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 h2-glass border-x-0 border-b-0 pb-[env(safe-area-inset-bottom)] no-print"
      >
        <div className="grid grid-cols-4 gap-1 px-2 py-1.5">
          {quickBarItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`h2-focus-ring flex flex-col items-center justify-center gap-0.5 min-h-[46px] px-1 py-1 rounded-[var(--h2-radius-md)] text-[10px] font-semibold transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[var(--h2-accent-soft)] text-[var(--h2-accent-primary)]'
                    : 'text-[var(--h2-text-muted)] hover:text-[var(--h2-text-primary)]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="truncate max-w-full">{item.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};
