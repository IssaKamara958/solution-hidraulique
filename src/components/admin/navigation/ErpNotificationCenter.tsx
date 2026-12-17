/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { AdminTabId } from '../../../services/permissions';
import { H2NotificationItem, H2NotificationList } from '../../ui';
import { ErpNotificationRecord } from './erpNavConfig';

interface ErpNotificationCenterProps {
  notifications: ErpNotificationRecord[];
  readIds: Set<string>;
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onSelectTab: (tab: AdminTabId) => void;
}

export const ErpNotificationCenter: React.FC<ErpNotificationCenterProps> = ({
  notifications,
  readIds,
  onMarkRead,
  onMarkAllRead,
  onSelectTab,
}) => {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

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

  const unreadCount = useMemo(
    () => notifications.filter((n) => !readIds.has(n.id)).length,
    [notifications, readIds]
  );

  const listItems: H2NotificationItem[] = useMemo(
    () =>
      notifications.map((notif) => ({
        id: notif.id,
        title: notif.title,
        detail: notif.detail,
        timestamp: notif.timestamp,
        tone: notif.tone,
        unread: !readIds.has(notif.id),
        onSelect: () => {
          onMarkRead(notif.id);
          onSelectTab(notif.targetTab);
          setOpen(false);
        },
      })),
    [notifications, readIds, onMarkRead, onSelectTab]
  );

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        aria-label={
          unreadCount > 0
            ? `Centre de notifications (${unreadCount} non lue(s))`
            : 'Centre de notifications'
        }
        title="Centre de notifications"
        onClick={() => setOpen((prev) => !prev)}
        className="h2-focus-ring relative inline-flex items-center justify-center min-h-[40px] min-w-[40px] px-2.5 rounded-[var(--h2-radius-md)] bg-[var(--h2-surface-2)] hover:bg-[var(--h2-surface-3)] border border-[var(--h2-border-subtle)] text-[var(--h2-text-primary)] transition-colors cursor-pointer shrink-0"
      >
        <Bell className="w-4 h-4 text-[var(--h2-accent-primary)]" aria-hidden="true" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[var(--h2-status-critical)] text-white font-mono text-[10px] font-bold leading-none flex items-center justify-center shadow-xs tabular-nums">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div
          id={panelId}
          role="dialog"
          aria-label="Notifications opérationnelles ERP"
          className="h2-surface absolute right-0 mt-2 w-[min(92vw,380px)] rounded-[var(--h2-radius-xl)] shadow-[var(--h2-shadow-glow)] border border-[var(--h2-border-strong)] overflow-hidden z-40"
        >
          <div className="px-4 py-3 border-b border-[var(--h2-border-subtle)] bg-[var(--h2-surface-2)] flex items-center justify-between gap-2">
            <div>
              <div className="font-display text-sm font-bold text-[var(--h2-text-primary)]">
                Notifications métier
              </div>
              <div className="text-[11px] text-[var(--h2-text-muted)]">
                {unreadCount > 0
                  ? `${unreadCount} alerte(s) non lue(s) pour votre périmètre`
                  : 'Toutes les alertes de votre périmètre sont lues'}
              </div>
            </div>

            {unreadCount > 0 && (
              <button
                type="button"
                onClick={onMarkAllRead}
                className="h2-focus-ring inline-flex items-center gap-1 px-2.5 min-h-[32px] rounded-[var(--h2-radius-sm)] bg-[var(--h2-surface-1)] border border-[var(--h2-border-subtle)] hover:border-[var(--h2-border-strong)] text-[11px] font-semibold text-[var(--h2-accent-primary)] cursor-pointer whitespace-nowrap shrink-0"
              >
                <CheckCheck className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Tout lire</span>
              </button>
            )}
          </div>

          <div className="max-h-[60dvh] overflow-y-auto p-2">
            <H2NotificationList
              items={listItems}
              emptyMessage="Aucune alerte opérationnelle active sur vos modules autorisés."
            />
          </div>
        </div>
      )}
    </div>
  );
};
