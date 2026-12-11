/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Phone, Shield, ArrowRight } from 'lucide-react';
import { CompanySettings } from '../../types';

interface NavbarProps {
  settings: CompanySettings;
  activeView: string;
  onNavigate: (view: string) => void;
  onOpenQuoteModal: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  settings,
  activeView,
  onNavigate,
  onOpenQuoteModal,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
      {/* Top micro banner for regional operational notice */}
      {settings.bannerNotice && (
        <div className="bg-slate-900 text-slate-300 text-xs py-1.5 px-4 text-center border-b border-slate-800">
          <span className="inline-flex items-center gap-1.5 text-xs text-slate-300">
            <span className="text-teal-400 font-medium">Sénégal :</span>
            {settings.bannerNotice}
          </span>
        </div>
      )}

      {/* Strict 3-zone Top Bar Contract */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand wordmark (single element, no pills) */}
        <button
          onClick={() => onNavigate('home')}
          className="text-left group cursor-pointer focus:outline-none"
        >
          <span className="text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 group-hover:text-teal-600 transition-colors">
            Adama Touré <span className="text-teal-600">Forage</span>
          </span>
        </button>

        {/* Zone 2: 4-5 single-line clean text links with hover underline */}
        <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-slate-600">
          <button
            onClick={() => onNavigate('services')}
            className={`cursor-pointer transition-colors whitespace-nowrap hover:text-slate-900 ${
              activeView === 'services' ? 'text-teal-600 font-semibold' : ''
            }`}
          >
            Services
          </button>
          <button
            onClick={() => onNavigate('pricing')}
            className={`cursor-pointer transition-colors whitespace-nowrap hover:text-slate-900 ${
              activeView === 'pricing' ? 'text-teal-600 font-semibold' : ''
            }`}
          >
            Tarifs indicatifs
          </button>
          <button
            onClick={() => onNavigate('portfolio')}
            className={`cursor-pointer transition-colors whitespace-nowrap hover:text-slate-900 ${
              activeView === 'portfolio' ? 'text-teal-600 font-semibold' : ''
            }`}
          >
            Réalisations types
          </button>
          <button
            onClick={() => onNavigate('partners')}
            className={`cursor-pointer transition-colors whitespace-nowrap hover:text-slate-900 ${
              activeView === 'partners' ? 'text-teal-600 font-semibold' : ''
            }`}
          >
            Partenaires
          </button>
          <button
            onClick={() => onNavigate('about')}
            className={`cursor-pointer transition-colors whitespace-nowrap hover:text-slate-900 ${
              activeView === 'about' ? 'text-teal-600 font-semibold' : ''
            }`}
          >
            À propos
          </button>
          <button
            onClick={() => onNavigate('contact')}
            className={`cursor-pointer transition-colors whitespace-nowrap hover:text-slate-900 ${
              activeView === 'contact' ? 'text-teal-600 font-semibold' : ''
            }`}
          >
            Contact
          </button>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href={`tel:${settings.phone.replace(/\s+/g, '')}`}
            className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-teal-600 px-2.5 py-1.5 rounded-lg border border-slate-200 transition-colors whitespace-nowrap"
          >
            <Phone className="w-3.5 h-3.5 text-teal-600" />
            <span>{settings.phone}</span>
          </a>

          <button
            onClick={() => onNavigate('admin')}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shadow-sm cursor-pointer"
          >
            <Shield className="w-3.5 h-3.5 text-teal-400" />
            <span>Espace Opérations & CRM</span>
            <ArrowRight className="w-3 h-3 text-slate-400" />
          </button>
        </div>
      </div>
    </header>
  );
};
