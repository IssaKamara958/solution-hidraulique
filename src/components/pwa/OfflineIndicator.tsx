/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed left-4 bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-50 flex items-center gap-2 rounded-lg bg-amber-700 px-3 py-2 text-xs font-medium text-white shadow-lg border border-amber-500/40 max-w-[calc(100vw-6rem)] no-print"
    >
      <WifiOff className="w-3.5 h-3.5 shrink-0" />
      <span className="truncate">Mode hors ligne — Données locales actives</span>
    </div>
  );
};
