/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Phone, Shield, ArrowRight, Menu, X, Calculator } from 'lucide-react';
import { CompanySettings } from '../../types';
import { PWAInstallButton } from '../pwa/PWAInstallButton';
import { IMAGES } from '../../assets/images';
import { ActionButton, ThemeSwitcher } from '../ui';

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
    <header className="sticky top-0 z-40 h2-glass border-x-0 border-t-0 pt-[env(safe-area-inset-top)] no-print">
      {/* Top micro banner for regional operational notice */}
      {settings.bannerNotice && (
        <div className="hidden sm:block bg-[var(--h2-surface-2)] text-[var(--h2-text-secondary)] text-xs py-1.5 px-4 text-center border-b border-[var(--h2-border-subtle)]">
          <span className="inline-flex flex-wrap items-center justify-center gap-1.5 text-xs">
            <span className="text-[var(--h2-accent-primary)] font-semibold">Sénégal :</span>
            <span>{settings.bannerNotice}</span>
          </span>
        </div>
      )}

      {/* Main Navigation Row */}
      <div className="max-w-[1400px] mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4 lg:gap-5">
        {/* Zone 1: Brand logo & wordmark */}
        <button
          type="button"
          onClick={() => handleLinkClick('home')}
          className="h2-focus-ring inline-flex items-center gap-2 sm:gap-2.5 text-left group cursor-pointer rounded-[var(--h2-radius-md)] shrink-0 py-1"
        >
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-[var(--h2-radius-sm)] bg-white p-0.5 border border-[var(--h2-border-subtle)] flex items-center justify-center shrink-0">
            <img
              src={IMAGES.brandLogoMark}
              alt={`Logo ${settings.companyName}`}
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain"
            />
          </div>
          <span className="font-display text-sm sm:text-base xl:text-lg font-bold tracking-tight text-[var(--h2-text-primary)] whitespace-nowrap group-hover:text-[var(--h2-accent-primary)] transition-colors">
            Adama Touré <span className="text-[var(--h2-accent-primary)]">Forage</span>
          </span>
        </button>

        {/* Zone 2: Desktop single-line text navigation links */}
        <nav
          aria-label="Navigation principale"
          className="hidden lg:flex items-center gap-3.5 xl:gap-5 text-[13px] xl:text-sm font-medium text-[var(--h2-text-secondary)]"
        >
          {NAV_LINKS.map((link) => {
            const isActive = activeView === link.id;
            return (
              <button
                key={link.id}
                type="button"
                onClick={() => handleLinkClick(link.id)}
                className={`h2-focus-ring cursor-pointer transition-colors whitespace-nowrap shrink-0 px-1 py-1 rounded-sm hover:text-[var(--h2-text-primary)] ${
                  isActive
                    ? 'text-[var(--h2-accent-primary)] font-semibold'
                    : ''
                }`}
              >
                {link.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Theme Switcher + Phone + ERP CTA + Mobile Drawer Trigger */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <a
            href={`tel:${settings.phone.replace(/\s+/g, '')}`}
            className="h2-focus-ring hidden 2xl:inline-flex items-center gap-1.5 text-xs font-semibold font-mono tabular-nums text-[var(--h2-text-secondary)] hover:text-[var(--h2-accent-primary)] px-2.5 min-h-[40px] rounded-[var(--h2-radius-md)] bg-[var(--h2-surface-2)] border border-[var(--h2-border-subtle)] transition-colors whitespace-nowrap shrink-0"
          >
            <Phone className="w-3.5 h-3.5 text-[var(--h2-accent-primary)]" aria-hidden="true" />
            <span>{settings.phone}</span>
          </a>

          <ThemeSwitcher variant="cycle" />

          <button
            type="button"
            onClick={() => handleLinkClick('admin')}
            className="h2-focus-ring inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 min-h-[40px] py-2 text-xs font-semibold bg-[var(--h2-accent-primary)] hover:bg-[var(--h2-accent-primary-hover)] text-[var(--h2-accent-ink)] rounded-[var(--h2-radius-md)] transition-colors whitespace-nowrap shrink-0 shadow-[var(--h2-shadow-sm)] cursor-pointer"
          >
            <Shield className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="sm:hidden">ERP</span>
            <span className="hidden sm:inline">Espace Opérations &amp; CRM</span>
            <ArrowRight className="hidden sm:inline w-3 h-3 shrink-0" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((open) => !open)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-public-nav"
            aria-label={mobileMenuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            className="h2-focus-ring lg:hidden inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-[var(--h2-radius-md)] border border-[var(--h2-border-subtle)] bg-[var(--h2-surface-1)] text-[var(--h2-text-secondary)] hover:bg-[var(--h2-surface-2)] hover:text-[var(--h2-text-primary)] transition-colors cursor-pointer"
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
          className="lg:hidden bg-[var(--h2-surface-1)] border-t border-[var(--h2-border-subtle)] shadow-[var(--h2-shadow-md)] max-h-[calc(100dvh-4rem)] overflow-y-auto"
        >
          <div className="px-4 py-4 space-y-1">
            {NAV_LINKS.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => handleLinkClick(link.id)}
                className={`h2-focus-ring w-full flex items-center justify-between min-h-[44px] px-3.5 py-2.5 rounded-[var(--h2-radius-md)] text-sm font-medium text-left transition-colors cursor-pointer ${
                  activeView === link.id
                    ? 'bg-[var(--h2-accent-soft)] text-[var(--h2-accent-primary)] font-semibold'
                    : 'text-[var(--h2-text-secondary)] hover:bg-[var(--h2-surface-2)] hover:text-[var(--h2-text-primary)]'
                }`}
              >
                <span>{link.label}</span>
                <ArrowRight className="w-4 h-4 text-[var(--h2-text-muted)]" aria-hidden="true" />
              </button>
            ))}
          </div>

          <div className="px-4 pb-5 pt-3 border-t border-[var(--h2-border-subtle)] space-y-3 bg-[var(--h2-surface-2)]">
            <div className="flex flex-col gap-1.5">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--h2-text-muted)]">
                Thème d&apos;interface
              </span>
              <ThemeSwitcher variant="segmented" compact />
            </div>

            <ActionButton
              type="button"
              variant="primary"
              fullWidth
              icon={<Calculator className="w-4 h-4" />}
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenQuoteModal();
              }}
            >
              Calculer un devis indicatif
            </ActionButton>

            <a
              href={`tel:${settings.phone.replace(/\s+/g, '')}`}
              className="h2-focus-ring w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-[var(--h2-radius-md)] bg-[var(--h2-surface-1)] border border-[var(--h2-border-subtle)] text-[var(--h2-text-primary)] hover:bg-[var(--h2-surface-3)] text-sm font-semibold transition-colors"
            >
              <Phone className="w-4 h-4 text-[var(--h2-accent-primary)]" aria-hidden="true" />
              <span>Appeler : {settings.phone}</span>
            </a>

            <PWAInstallButton variant="dark" className="w-full min-h-[44px]" />
          </div>
        </nav>
      )}
    </header>
  );
};
