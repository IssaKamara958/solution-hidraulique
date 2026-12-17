/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import { CompanySettings, UserProfile } from '../../types';
import { AdminTabId } from '../../services/permissions';
import {
  buildErpNotifications,
  ERP_NAV_GROUPS,
  ErpNavigationData,
  getAllowedNavItems,
  getGroupedNavItems,
} from './navigation/erpNavConfig';
import { ErpMobileDrawer } from './navigation/ErpMobileDrawer';
import { ErpSidebar } from './navigation/ErpSidebar';
import { ErpTopbar } from './navigation/ErpTopbar';
import { GlobalCommandSearch } from './navigation/GlobalCommandSearch';

const SIDEBAR_COLLAPSE_STORAGE_KEY = 'at_hydrogen_sidebar_collapsed_v1';

interface AdminLayoutProps {
  currentProfile: UserProfile;
  activeTab: string;
  onSelectTab: (tab: AdminTabId) => void;
  onExitAdmin: () => void;
  onSignOut?: () => void;
  settings: CompanySettings;
  navigationData?: ErpNavigationData;
  children: React.ReactNode;
}

function readInitialSidebarCollapsed(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(SIDEBAR_COLLAPSE_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

function getNotifStorageKey(profileId: string): string {
  return `at_hydrogen_notif_read_v1_${profileId}`;
}

function loadReadNotifIds(profileId: string): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(getNotifStorageKey(profileId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function saveReadNotifIds(profileId: string, ids: string[]) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(getNotifStorageKey(profileId), JSON.stringify(ids.slice(-150)));
  } catch {
    // Ignorer erreur quota localStorage
  }
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({
  currentProfile,
  activeTab,
  onSelectTab,
  onExitAdmin,
  onSignOut,
  navigationData,
  children,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() =>
    readInitialSidebarCollapsed()
  );
  const [readIdsList, setReadIdsList] = useState<string[]>(() =>
    loadReadNotifIds(currentProfile.id)
  );

  useEffect(() => {
    setReadIdsList(loadReadNotifIds(currentProfile.id));
  }, [currentProfile.id]);

  const handleToggleSidebarCollapse = () => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(SIDEBAR_COLLAPSE_STORAGE_KEY, String(next));
      } catch {
        // Ignorer erreur quota localStorage
      }
      return next;
    });
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
      }

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        const target = event.target as HTMLElement | null;
        const isTypingField =
          target &&
          (target.tagName === 'INPUT' ||
            target.tagName === 'TEXTAREA' ||
            target.tagName === 'SELECT' ||
            target.isContentEditable);

        if (isTypingField && !searchOpen) return;

        event.preventDefault();
        setMobileMenuOpen(false);
        setSearchOpen((prev) => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [searchOpen]);

  const allowedNavItems = useMemo(
    () => getAllowedNavItems(currentProfile.role),
    [currentProfile.role]
  );

  const groupedNavItems = useMemo(
    () => getGroupedNavItems(currentProfile.role),
    [currentProfile.role]
  );

  const activeNavItem = useMemo(
    () => allowedNavItems.find((item) => item.id === activeTab),
    [allowedNavItems, activeTab]
  );

  const activeGroupLabel = useMemo(() => {
    if (!activeNavItem) return undefined;
    return ERP_NAV_GROUPS.find((g) => g.id === activeNavItem.group)?.label;
  }, [activeNavItem]);

  const notifications = useMemo(
    () => buildErpNotifications(currentProfile.role, navigationData),
    [currentProfile.role, navigationData]
  );

  const readIdsSet = useMemo(() => new Set(readIdsList), [readIdsList]);

  const handleMarkNotificationRead = (id: string) => {
    if (readIdsSet.has(id)) return;
    const next = [...readIdsList, id];
    setReadIdsList(next);
    saveReadNotifIds(currentProfile.id, next);
  };

  const handleMarkAllNotificationsRead = () => {
    const next = Array.from(new Set([...readIdsList, ...notifications.map((n) => n.id)]));
    setReadIdsList(next);
    saveReadNotifIds(currentProfile.id, next);
  };

  const unreadByTab = useMemo(() => {
    const counts: Partial<Record<AdminTabId, number>> = {};
    for (const notif of notifications) {
      if (!readIdsSet.has(notif.id)) {
        counts[notif.targetTab] = (counts[notif.targetTab] ?? 0) + 1;
      }
    }
    return counts;
  }, [notifications, readIdsSet]);

  return (
    <div className="h2-canvas min-h-dvh flex flex-col">
      <ErpTopbar
        currentProfile={currentProfile}
        activeGroupLabel={activeGroupLabel}
        activeTabLabel={activeNavItem?.label}
        mobileMenuOpen={mobileMenuOpen}
        onToggleMobileMenu={() => setMobileMenuOpen((prev) => !prev)}
        sidebarCollapsed={sidebarCollapsed}
        onToggleSidebarCollapse={handleToggleSidebarCollapse}
        onOpenSearch={() => setSearchOpen(true)}
        notifications={notifications}
        readNotificationIds={readIdsSet}
        onMarkNotificationRead={handleMarkNotificationRead}
        onMarkAllNotificationsRead={handleMarkAllNotificationsRead}
        onSelectTab={onSelectTab}
        onExitAdmin={onExitAdmin}
        onSignOut={onSignOut}
      />

      <div className="flex-1 flex min-w-0">
        <ErpSidebar
          groups={groupedNavItems}
          activeTab={activeTab}
          collapsed={sidebarCollapsed}
          onToggleCollapse={handleToggleSidebarCollapse}
          onSelectTab={onSelectTab}
          currentProfile={currentProfile}
          unreadByTab={unreadByTab}
        />

        <ErpMobileDrawer
          isOpen={mobileMenuOpen}
          onClose={() => setMobileMenuOpen(false)}
          groups={groupedNavItems}
          allowedItems={allowedNavItems}
          activeTab={activeTab}
          onSelectTab={onSelectTab}
          onOpenSearch={() => setSearchOpen(true)}
          onExitAdmin={onExitAdmin}
          onSignOut={onSignOut}
          currentProfile={currentProfile}
          unreadByTab={unreadByTab}
        />

        <main className="flex-1 min-w-0 overflow-y-auto p-4 sm:p-6 lg:p-8 pb-[max(5.5rem,env(safe-area-inset-bottom))] lg:pb-8">
          <div className="max-w-7xl mx-auto min-w-0">{children}</div>
        </main>
      </div>

      <GlobalCommandSearch
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        role={currentProfile.role}
        navigationData={navigationData}
        onSelectTab={onSelectTab}
      />
    </div>
  );
};
