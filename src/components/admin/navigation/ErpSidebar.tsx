/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { UserProfile } from '../../../types';
import { AdminTabId, ROLE_LABELS } from '../../../services/permissions';
import { PWAInstallButton } from '../../pwa/PWAInstallButton';
import { ErpNavGroupConfig } from './erpNavConfig';

interface ErpSidebarProps {
  groups: ErpNavGroupConfig[];
  activeTab: string;
  collapsed: boolean;
  onToggleCollapse: () => void;
  onSelectTab: (tab: AdminTabId) => void;
  currentProfile: UserProfile;
  unreadByTab?: Partial<Record<AdminTabId, number>>;
}

export const ErpSidebar: React.FC<ErpSidebarProps> = ({
  groups,
  activeTab,
  collapsed,
  onToggleCollapse,
  onSelectTab,
  currentProfile,
  unreadByTab = {},
}) => {
  const roleLabel = ROLE_LABELS[currentProfile.role] || currentProfile.role;

  return (
    <aside
      aria-label="Navigation principale ERP"
      className={`hidden lg:flex flex-col justify-between shrink-0 no-print sticky top-[4.75rem] h-[calc(100dvh-5.5rem)] my-3 ml-3 rounded-[var(--h2-radius-xl)] bg-[var(--h2-surface-1)] border border-[var(--h2-border-subtle)] shadow-[var(--h2-shadow-md)] transition-[width] duration-200 ease-out overflow-visible ${
        collapsed ? 'w-[76px]' : 'w-64'
      }`}
    >
      {/* Top Collapse Toggle Strip */}
      <div
        className={`px-3 pt-3 pb-2 border-b border-[var(--h2-border-subtle)] flex items-center ${
          collapsed ? 'justify-center' : 'justify-between gap-2'
        }`}
      >
        {!collapsed && (
          <span className="px-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--h2-text-muted)] truncate">
            Navigation ERP
          </span>
        )}
        <button
          type="button"
          onClick={onToggleCollapse}
          aria-expanded={!collapsed}
          aria-label={collapsed ? 'Déplier la barre latérale' : 'Réduire la barre latérale'}
          title={collapsed ? 'Déplier la barre latérale' : 'Réduire la barre latérale'}
          className="h2-focus-ring inline-flex items-center justify-center min-h-[36px] min-w-[36px] rounded-[var(--h2-radius-md)] bg-[var(--h2-surface-2)] hover:bg-[var(--h2-surface-3)] border border-[var(--h2-border-subtle)] text-[var(--h2-text-secondary)] hover:text-[var(--h2-text-primary)] transition-colors cursor-pointer shrink-0"
        >
          {collapsed ? (
            <PanelLeftOpen className="w-4 h-4" aria-hidden="true" />
          ) : (
            <PanelLeftClose className="w-4 h-4" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Grouped Navigation Items */}
      <nav aria-label="Modules métier ERP" className="flex-1 overflow-y-auto overflow-x-visible p-2.5 space-y-4">
        {groups.map((group) => (
          <div key={group.id} className="space-y-1">
            {!collapsed ? (
              <div className="px-2.5 pt-1 pb-0.5 text-[10px] font-bold uppercase tracking-wider text-[var(--h2-text-muted)] truncate">
                {group.label}
              </div>
            ) : (
              <div
                aria-hidden="true"
                className="mx-3 my-1.5 border-t border-[var(--h2-border-subtle)] first:hidden"
              />
            )}

            {group.items.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              const badgeCount = unreadByTab[item.id] ?? 0;

              return (
                <div key={item.id} className="relative group">
                  <button
                    type="button"
                    onClick={() => onSelectTab(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    aria-label={collapsed ? item.label : undefined}
                    title={collapsed ? `${item.label} — ${item.description}` : undefined}
                    className={`h2-focus-ring w-full flex items-center min-h-[42px] rounded-[var(--h2-radius-md)] text-xs font-medium transition-colors cursor-pointer ${
                      collapsed ? 'justify-center px-2 py-2' : 'justify-between gap-2.5 px-3 py-2 text-left'
                    } ${
                      isActive
                        ? 'bg-[var(--h2-accent-soft)] text-[var(--h2-text-primary)] font-semibold border border-[var(--h2-border-strong)] shadow-[var(--h2-shadow-sm)]'
                        : 'text-[var(--h2-text-secondary)] hover:bg-[var(--h2-surface-2)] hover:text-[var(--h2-text-primary)] border border-transparent'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          isActive ? 'text-[var(--h2-accent-primary)]' : 'text-[var(--h2-text-muted)]'
                        }`}
                        aria-hidden="true"
                      />
                      {!collapsed && <span className="truncate">{item.label}</span>}
                    </span>

                    {!collapsed && badgeCount > 0 && (
                      <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-[var(--h2-accent-soft)] text-[var(--h2-accent-primary)] border border-[var(--h2-border-strong)] font-mono text-[10px] font-bold tabular-nums shrink-0">
                        {badgeCount > 9 ? '9+' : badgeCount}
                      </span>
                    )}

                    {collapsed && badgeCount > 0 && (
                      <span
                        aria-hidden="true"
                        className="absolute top-1.5 right-2 w-2 h-2 rounded-full bg-[var(--h2-accent-primary)] ring-2 ring-[var(--h2-surface-1)]"
                      />
                    )}
                  </button>

                  {/* Accessible Hover/Focus Tooltip in Compact Mode */}
                  {collapsed && (
                    <div
                      role="tooltip"
                      className="pointer-events-none opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-150 absolute left-full top-1/2 -translate-y-1/2 ml-2.5 z-40 px-3 py-1.5 rounded-[var(--h2-radius-md)] bg-[var(--h2-surface-1)] border border-[var(--h2-border-strong)] shadow-[var(--h2-shadow-md)] whitespace-nowrap"
                    >
                      <div className="text-xs font-semibold text-[var(--h2-text-primary)] flex items-center gap-2">
                        <span>{item.label}</span>
                        {badgeCount > 0 && (
                          <span className="font-mono text-[10px] text-[var(--h2-accent-primary)]">
                            ({badgeCount})
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] text-[var(--h2-text-muted)]">{group.label}</div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Bottom Compact Role & PWA Card */}
      <div className="p-2.5 border-t border-[var(--h2-border-subtle)] bg-[var(--h2-surface-2)] rounded-b-[var(--h2-radius-xl)] space-y-2">
        {!collapsed ? (
          <>
            <PWAInstallButton variant="sidebar" />
            <div className="px-2 py-1 text-[11px] text-[var(--h2-text-muted)] truncate">
              Profil actif :{' '}
              <span className="font-semibold text-[var(--h2-text-secondary)]">{roleLabel}</span>
            </div>
          </>
        ) : (
          <div
            title={`${currentProfile.name} · ${roleLabel}`}
            className="flex items-center justify-center py-1 text-[10px] font-mono font-bold text-[var(--h2-accent-primary)]"
          >
            H2
          </div>
        )}
      </div>
    </aside>
  );
};
