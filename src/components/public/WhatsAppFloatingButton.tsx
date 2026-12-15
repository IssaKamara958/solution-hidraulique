/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { MessageSquare } from 'lucide-react';

interface WhatsAppFloatingButtonProps {
  whatsappNumber: string;
  onOpenWhatsApp: () => void;
}

export const WhatsAppFloatingButton: React.FC<WhatsAppFloatingButtonProps> = ({
  whatsappNumber,
  onOpenWhatsApp,
}) => {
  return (
    <aside
      aria-label="Assistance WhatsApp via Issa KAMARA, assistant d'Adama Touré"
      className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-[max(1rem,env(safe-area-inset-right))] z-40 no-print"
    >
      <button
        type="button"
        onClick={onOpenWhatsApp}
        aria-label={`Contacter Issa KAMARA (Assistant d'Adama Touré) sur WhatsApp au ${whatsappNumber}`}
        className="h2-focus-ring flex items-center justify-center gap-2.5 min-h-[48px] min-w-[48px] p-3 sm:px-4 sm:py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-200 group cursor-pointer border border-emerald-500/40"
      >
        <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center shrink-0">
          <MessageSquare className="w-3.5 h-3.5 fill-white text-white" aria-hidden="true" />
        </div>
        <span className="hidden sm:inline text-xs font-semibold whitespace-nowrap">
          WhatsApp · Issa KAMARA
        </span>
      </button>
    </aside>
  );
};
