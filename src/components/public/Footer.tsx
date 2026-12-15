/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { CompanySettings } from '../../types';
import { Phone, Mail, MapPin, Shield } from 'lucide-react';
import { PWAInstallButton } from '../pwa/PWAInstallButton';
import { IMAGES } from '../../assets/images';
import { ThemeSwitcher } from '../ui';

interface FooterProps {
  settings: CompanySettings;
  onNavigate: (view: string) => void;
  onOpenLegal: (type: 'mentions' | 'privacy') => void;
  onOpenQuoteModal: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  settings,
  onNavigate,
  onOpenLegal,
  onOpenQuoteModal,
}) => {
  return (
    <footer className="bg-[var(--h2-surface-1)] text-[var(--h2-text-secondary)] text-xs border-t border-[var(--h2-border-subtle)] no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-24 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 mb-12">
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-[var(--h2-radius-md)] bg-white p-1 flex items-center justify-center shrink-0 border border-[var(--h2-border-subtle)] shadow-[var(--h2-shadow-sm)]">
                <img
                  src={IMAGES.brandLogoMark}
                  alt={`Logo ${settings.companyName}`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="min-w-0">
                <div className="font-display text-lg font-bold text-[var(--h2-text-primary)] tracking-tight leading-tight">
                  Adama Touré <span className="text-[var(--h2-accent-primary)]">Forage</span>
                </div>
                <div className="text-[10px] font-semibold uppercase tracking-wider text-[var(--h2-text-muted)] mt-0.5">
                  Mini Forage &amp; Solutions Hydrauliques
                </div>
              </div>
            </div>
            <p className="text-[var(--h2-text-secondary)] text-xs leading-relaxed max-w-sm">
              Entreprise sénégalaise spécialisée dans l&apos;ingénierie hydraulique, les forages rotary
              et le pompage solaire photovoltaïque. Sécurisation durable de la ressource en eau.
            </p>
            <div className="space-y-1 text-[11px] text-[var(--h2-text-muted)] font-mono">
              <div>RCCM : {settings.rccm}</div>
              <div>NINEA : {settings.ninea}</div>
            </div>

            <div className="pt-2 space-y-3">
              <div className="space-y-1.5">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--h2-text-muted)]">
                  Thème d&apos;affichage
                </div>
                <ThemeSwitcher variant="segmented" />
              </div>

              <div>
                <PWAInstallButton variant="dark" className="w-full sm:w-auto" />
              </div>
            </div>
          </div>

          {/* Nav Links */}
          <div className="space-y-3">
            <div className="font-display font-semibold text-[var(--h2-text-primary)] uppercase tracking-wider text-[11px]">
              Services &amp; Devis
            </div>
            <ul className="space-y-2">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('services')}
                  className="h2-focus-ring rounded-sm hover:text-[var(--h2-text-primary)] transition-colors cursor-pointer text-left"
                >
                  Forage rotary &amp; percussion
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('services')}
                  className="h2-focus-ring rounded-sm hover:text-[var(--h2-text-primary)] transition-colors cursor-pointer text-left"
                >
                  Pompage solaire autonome
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('services')}
                  className="h2-focus-ring rounded-sm hover:text-[var(--h2-text-primary)] transition-colors cursor-pointer text-left"
                >
                  Châteaux d&apos;eau &amp; réservoirs
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('pricing')}
                  className="h2-focus-ring rounded-sm hover:text-[var(--h2-text-primary)] transition-colors cursor-pointer text-left"
                >
                  Grille des tarifs indicatifs
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenQuoteModal}
                  className="h2-focus-ring rounded-sm text-[var(--h2-accent-primary)] hover:underline font-semibold cursor-pointer text-left"
                >
                  Calculateur de devis express
                </button>
              </li>
            </ul>
          </div>

          {/* Company Links */}
          <div className="space-y-3">
            <div className="font-display font-semibold text-[var(--h2-text-primary)] uppercase tracking-wider text-[11px]">
              Entreprise
            </div>
            <ul className="space-y-2">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="h2-focus-ring rounded-sm hover:text-[var(--h2-text-primary)] transition-colors cursor-pointer text-left"
                >
                  À propos d&apos;Adama Touré
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('portfolio')}
                  className="h2-focus-ring rounded-sm hover:text-[var(--h2-text-primary)] transition-colors cursor-pointer text-left"
                >
                  Références techniques
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('partners')}
                  className="h2-focus-ring rounded-sm hover:text-[var(--h2-text-primary)] transition-colors cursor-pointer text-left"
                >
                  Programme partenaires
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="h2-focus-ring rounded-sm hover:text-[var(--h2-text-primary)] transition-colors cursor-pointer text-left"
                >
                  Contact &amp; Prise de rendez-vous
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('admin')}
                  className="h2-focus-ring rounded-sm inline-flex items-center gap-1.5 text-[var(--h2-accent-primary)] hover:underline font-semibold cursor-pointer text-left"
                >
                  <Shield className="w-3 h-3" aria-hidden="true" />
                  <span>Espace Opérations &amp; CRM</span>
                </button>
              </li>
            </ul>
          </div>

          {/* Regional Bases */}
          <div className="space-y-3">
            <div className="font-display font-semibold text-[var(--h2-text-primary)] uppercase tracking-wider text-[11px]">
              Bases opérationnelles
            </div>
            <div className="space-y-2.5 text-xs">
              <div className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-[var(--h2-accent-primary)] shrink-0 mt-0.5" aria-hidden="true" />
                <span>{settings.addressDakar}</span>
              </div>
              <div className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-[var(--h2-accent-primary)] shrink-0 mt-0.5" aria-hidden="true" />
                <span>{settings.addressThies}</span>
              </div>
              <div className="flex items-center gap-2 pt-1 text-[var(--h2-text-primary)] font-mono tabular-nums">
                <Phone className="w-3.5 h-3.5 text-[var(--h2-accent-primary)]" aria-hidden="true" />
                <a
                  href={`tel:${settings.phone.replace(/\s+/g, '')}`}
                  className="h2-focus-ring rounded-sm hover:text-[var(--h2-accent-primary)] transition-colors"
                >
                  {settings.phone}
                </a>
              </div>
              <div className="flex items-center gap-2 text-[var(--h2-text-primary)]">
                <Mail className="w-3.5 h-3.5 text-[var(--h2-accent-primary)]" aria-hidden="true" />
                <a
                  href={`mailto:${settings.email}`}
                  className="h2-focus-ring rounded-sm hover:text-[var(--h2-accent-primary)] transition-colors break-all"
                >
                  {settings.email}
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-[var(--h2-border-subtle)] flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-[var(--h2-text-muted)]">
          <div>
            © {new Date().getFullYear()} {settings.companyName}. Tous droits réservés. République du Sénégal.
          </div>

          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => onOpenLegal('mentions')}
              className="h2-focus-ring rounded-sm hover:text-[var(--h2-text-primary)] transition-colors cursor-pointer"
            >
              Mentions légales
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => onOpenLegal('privacy')}
              className="h2-focus-ring rounded-sm hover:text-[var(--h2-text-primary)] transition-colors cursor-pointer"
            >
              Politique de confidentialité (CDP)
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
