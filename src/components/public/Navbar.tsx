/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Phone, Shield, ArrowRight, Menu, X, Calculator } from 'lucide-react';
import { CompanySettings } from '../../types';
import { PWAInstallButton } from '../pwa/PWAInstallButton';
import { IMAGES } from '../../assets/images';

interface NavbarProps {
  settings: CompanySettings;
  activeView: string;
  onNavigate: (view: string) => void;
  onOpenQuoteModal: () => void;
}

const NAV_LINKS = [
  { id: 'services', label: 'Services' },
  { id: 'pricing', label: 'Tarifs indicatifs' },
  { id: 'portfolio', label: 'Réalisations types' },
  { id: 'partners', label: 'Partenaires' },
  { id: 'about', label: 'À propos' },
  { id: 'contact', label: 'Contact' },
];

export const Navbar: React.FC<NavbarProps> = ({
  settings,
  activeView,
  onNavigate,
  onOpenQuoteModal,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleLinkClick = (id: string) => {
    setMobileMenuOpen(false);
    onNavigate(id);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 pt-[env(safe-area-inset-top)] no-print">
      {/* Top micro banner for regional operational notice (hidden on xs to honor mobile sticky cap) */}
      {settings.bannerNotice && (
        <div className="hidden sm:block bg-slate-900 text-slate-300 text-xs py-1.5 px-4 text-center border-b border-slate-800">
          <span className="inline-flex flex-wrap items-center justify-center gap-1.5 text-xs text-slate-300">
            <span className="text-teal-400 font-medium">Sénégal :</span>
            <span>{settings.bannerNotice}</span>
          </span>
        </div>
      )}

      {/* Main Navigation Row */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-6 lg:gap-8">
        {/* Zone 1: Brand logo & wordmark */}
        <button
          type="button"
          onClick={() => handleLinkClick('home')}
          className="inline-flex items-center gap-1.5 sm:gap-2.5 text-left group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 rounded-lg min-w-0"
        >
          <img
            src={IMAGES.brandLogoMark}
            alt={`Logo ${settings.companyName}`}
            referrerPolicy="no-referrer"
            className="w-9 h-9 sm:w-11 sm:h-11 object-contain shrink-0"
          />
          <span className="text-sm sm:text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap truncate group-hover:text-teal-600 transition-colors">
            Adama Touré <span className="text-teal-600">Forage</span>
          </span>
        </button>

        {/* Zone 2: Desktop single-line text navigation links */}
        <nav
          aria-label="Navigation principale"
          className="hidden lg:flex items-center gap-6 xl:gap-7 text-sm font-medium text-slate-600"
        >
          {NAV_LINKS.map((link) => (
            <button
              key={link.id}
              type="button"
              onClick={() => handleLinkClick(link.id)}
              className={`cursor-pointer transition-colors whitespace-nowrap shrink-0 hover:text-slate-900 focus-visible:outline-none focus-visible:underline ${
                activeView === link.id ? 'text-teal-600 font-semibold' : ''
              }`}
            >
              {link.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: Primary action + Mobile/Tablet menu button */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          <a
            href={`tel:${settings.phone.replace(/\s+/g, '')}`}
            className="hidden xl:inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-teal-600 px-2.5 py-2 rounded-lg border border-slate-200 transition-colors whitespace-nowrap shrink-0"
          >
            <Phone className="w-3.5 h-3.5 text-teal-600" />
            <span>{settings.phone}</span>
          </a>

          <button
            type="button"
            onClick={() => handleLinkClick('admin')}
            className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-4 min-h-[40px] py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 shadow-sm cursor-pointer"
          >
            <Shield className="w-3.5 h-3.5 text-teal-400 shrink-0" />
            <span className="sm:hidden">ERP</span>
            <span className="hidden sm:inline">Espace Opérations &amp; CRM</span>
            <ArrowRight className="hidden sm:inline w-3 h-3 text-slate-400 shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((open) => !open)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-public-nav"
            aria-label={mobileMenuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            className="lg:hidden inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile & Tablet Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          id="mobile-public-nav"
          aria-label="Navigation mobile"
          className="lg:hidden bg-white border-t border-slate-200 shadow-lg max-h-[calc(100dvh-4rem)] overflow-y-auto"
        >
          <div className="px-4 py-4 space-y-1">
            {NAV_LINKS.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => handleLinkClick(link.id)}
                className={`w-full flex items-center justify-between min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm font-medium text-left transition-colors cursor-pointer ${
                  activeView === link.id
                    ? 'bg-teal-50 text-teal-700 font-semibold'
                    : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <span>{link.label}</span>
                <ArrowRight className="w-4 h-4 text-slate-400" />
              </button>
            ))}
          </div>

          <div className="px-4 pb-5 pt-3 border-t border-slate-100 space-y-2.5 bg-slate-50/70">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenQuoteModal();
              }}
              className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <Calculator className="w-4 h-4" />
              <span>Calculer un devis indicatif</span>
            </button>

            <a
              href={`tel:${settings.phone.replace(/\s+/g, '')}`}
              className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-800 hover:bg-slate-100 text-sm font-semibold transition-colors"
            >
              <Phone className="w-4 h-4 text-teal-600" />
              <span>Appeler : {settings.phone}</span>
            </a>

            <PWAInstallButton variant="dark" className="w-full min-h-[44px]" />
          </div>
        </nav>
      )}
    </header>
  );
};
