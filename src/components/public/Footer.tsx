/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { CompanySettings } from '../../types';
import { Phone, Mail, MapPin, Shield } from 'lucide-react';
import { PWAInstallButton } from '../pwa/PWAInstallButton';
import { IMAGES } from '../../assets/images';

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
    <footer className="bg-slate-950 text-slate-400 text-xs border-t border-slate-800 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-24 sm:py-16">
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 mb-12">
          
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-white p-1 flex items-center justify-center shrink-0 ring-1 ring-white/15 shadow-xs">
                <img
                  src={IMAGES.brandLogoMark}
                  alt={`Logo ${settings.companyName}`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="min-w-0">
                <div className="text-lg font-bold text-white tracking-tight leading-tight">
                  Adama Touré <span className="text-teal-400">Forage</span>
                </div>
                <div className="text-[10px] font-medium uppercase tracking-wider text-slate-400 mt-0.5">
                  Mini Forage &amp; Solutions Hydrauliques
                </div>
              </div>
            </div>
            <p className="text-slate-400 text-xs leading-relaxed max-w-sm">
              Entreprise sénégalaise spécialisée dans l'ingénierie hydraulique, les forages rotary 
              et le pompage solaire photovoltaïque. Sécurisation durable de la ressource en eau.
            </p>
            <div className="space-y-1 text-[11px] text-slate-500 font-mono">
              <div>RCCM : {settings.rccm}</div>
              <div>NINEA : {settings.ninea}</div>
            </div>
            <div className="pt-1">
              <PWAInstallButton variant="dark" className="w-full sm:w-auto" />
            </div>
          </div>

          {/* Nav Links */}
          <div className="space-y-3">
            <div className="font-semibold text-white uppercase tracking-wider text-[11px]">
              Services & Devis
            </div>
            <ul className="space-y-2">
              <li>
                <button onClick={() => onNavigate('services')} className="hover:text-white transition-colors cursor-pointer">
                  Forage rotary & percussion
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('services')} className="hover:text-white transition-colors cursor-pointer">
                  Pompage solaire autonome
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('services')} className="hover:text-white transition-colors cursor-pointer">
                  Châteaux d'eau & réservoirs
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('pricing')} className="hover:text-white transition-colors cursor-pointer">
                  Grille des tarifs indicatifs
                </button>
              </li>
              <li>
                <button onClick={onOpenQuoteModal} className="text-teal-400 hover:text-teal-300 font-semibold cursor-pointer">
                  Calculateur de devis express
                </button>
              </li>
            </ul>
          </div>

          {/* Company Links */}
          <div className="space-y-3">
            <div className="font-semibold text-white uppercase tracking-wider text-[11px]">
              Entreprise
            </div>
            <ul className="space-y-2">
              <li>
                <button onClick={() => onNavigate('about')} className="hover:text-white transition-colors cursor-pointer">
                  À propos d'Adama Touré
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('portfolio')} className="hover:text-white transition-colors cursor-pointer">
                  Références techniques
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('partners')} className="hover:text-white transition-colors cursor-pointer">
                  Programme partenaires
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('contact')} className="hover:text-white transition-colors cursor-pointer">
                  Contact & Prise de rendez-vous
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('admin')} className="inline-flex items-center gap-1.5 text-teal-400 hover:text-teal-300 font-medium cursor-pointer">
                  <Shield className="w-3 h-3" />
                  <span>Espace Opérations & CRM</span>
                </button>
              </li>
            </ul>
          </div>

          {/* Regional Bases */}
          <div className="space-y-3">
            <div className="font-semibold text-white uppercase tracking-wider text-[11px]">
              Bases opérationnelles
            </div>
            <div className="space-y-2 text-xs">
              <div className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-teal-400 shrink-0 mt-0.5" />
                <span>{settings.addressDakar}</span>
              </div>
              <div className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-teal-400 shrink-0 mt-0.5" />
                <span>{settings.addressThies}</span>
              </div>
              <div className="flex items-center gap-2 pt-1 text-slate-300">
                <Phone className="w-3.5 h-3.5 text-teal-400" />
                <a href={`tel:${settings.phone.replace(/\s+/g, '')}`} className="hover:text-white">
                  {settings.phone}
                </a>
              </div>
              <div className="flex items-center gap-2 text-slate-300">
                <Mail className="w-3.5 h-3.5 text-teal-400" />
                <a href={`mailto:${settings.email}`} className="hover:text-white">
                  {settings.email}
                </a>
              </div>
            </div>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-500">
          <div>
            © {new Date().getFullYear()} {settings.companyName}. Tous droits réservés. République du Sénégal.
          </div>

          <div className="flex items-center gap-5">
            <button
              onClick={() => onOpenLegal('mentions')}
              className="hover:text-slate-300 transition-colors cursor-pointer"
            >
              Mentions légales
            </button>
            <span aria-hidden="true">·</span>
            <button
              onClick={() => onOpenLegal('privacy')}
              className="hover:text-slate-300 transition-colors cursor-pointer"
            >
              Politique de confidentialité (CDP)
            </button>
          </div>
        </div>

      </div>
    </footer>
  );
};
