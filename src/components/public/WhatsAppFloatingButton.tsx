/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { MessageSquare } from 'lucide-react';

interface WhatsAppFloatingButtonProps {
  whatsappNumber: string;
}

export const WhatsAppFloatingButton: React.FC<WhatsAppFloatingButtonProps> = ({ whatsappNumber }) => {
  const cleanNumber = whatsappNumber.replace(/[^0-9]/g, '');
  const presetMessage = encodeURIComponent(
    "Bonjour Adama Touré Forage, je souhaite me renseigner sur un projet de forage et de pompage solaire au Sénégal."
  );

  return (
    <aside aria-label="Assistance WhatsApp directe" className="fixed bottom-5 right-5 z-40">
      <a
        href={`https://wa.me/${cleanNumber}?text=${presetMessage}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Contacter sur WhatsApp"
        className="flex items-center gap-2.5 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-200 group cursor-pointer border border-emerald-500/40"
      >
        <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center">
          <MessageSquare className="w-3.5 h-3.5 fill-white text-white" />
        </div>
        <span className="text-xs font-semibold whitespace-nowrap">
          WhatsApp Direct
        </span>
      </a>
    </aside>
  );
};
