/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ArrowRight, CheckCircle2, Droplets, SunMedium, ShieldCheck } from 'lucide-react';
import { CompanySettings } from '../../types';
import { IMAGES } from '../../assets/images';

interface HeroSectionProps {
  settings: CompanySettings;
  onOpenCalculator: () => void;
  onNavigate: (view: string) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  settings,
  onOpenCalculator,
  onNavigate,
}) => {
  return (
    <section className="relative pt-8 pb-16 lg:pt-14 lg:pb-24 bg-gradient-to-b from-slate-100/60 to-white overflow-hidden border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Trust kicker metadata without pills */}
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold uppercase tracking-wider text-teal-700 mb-3">
          <span>Ingénierie de l'eau</span>
          <span aria-hidden="true" className="text-slate-300">·</span>
          <span>Forages productifs</span>
          <span aria-hidden="true" className="text-slate-300">·</span>
          <span>Sénégal</span>
        </div>

        {/* 2-column split with items-stretch */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          
          {/* Left Column: Headline and CTAs */}
          <div className="lg:col-span-7 space-y-6">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight leading-[1.15] text-balance">
              Solutions de mini forage d'eau et pompage solaire haute performance
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
              Entreprise spécialisée dans les forages rotary et marteau fond de trou, 
              l'adduction d'eau potable et les systèmes solaires autonomes pour exploitations 
              agricoles, résidences et collectivités au Sénégal.
            </p>

            {/* Value checklist */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 text-sm text-slate-700">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
                <span>Tubage PVC alimentaire certifié 16 bars</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
                <span>Pompes solaires MPPT sans carburant</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
                <span>Études géophysiques & implantation</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
                <span>Garantie de débit mesuré et eau claire</span>
              </div>
            </div>

            {/* Primary actions */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
              <button
                onClick={onOpenCalculator}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-lg transition-colors shadow-sm cursor-pointer whitespace-nowrap"
              >
                <span>Calculer un devis indicatif</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => onNavigate('services')}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-slate-700 hover:text-slate-900 bg-white hover:bg-slate-50 border border-slate-300 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Explorer nos services</span>
              </button>
            </div>

            {/* Unboxed regional credibility label */}
            <div className="pt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
              <span>Bases opérationnelles : Dakar & Thiès</span>
              <span aria-hidden="true">·</span>
              <span>Conformité DGPRE & Normes OMS</span>
            </div>
          </div>

          {/* Right Column: High-fidelity image showcase */}
          <div className="lg:col-span-5">
            <div className="relative rounded-2xl overflow-hidden shadow-lg border border-slate-200 bg-slate-900 group">
              <img
                src={IMAGES.heroDrilling}
                alt="Chantier de forage rotary moderne en cours au Sénégal"
                referrerPolicy="no-referrer"
                className="w-full h-60 sm:h-80 md:h-96 lg:h-[420px] object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-900/20 to-transparent flex flex-col justify-end p-5">
                <div className="text-white text-xs font-medium space-y-1">
                  <div className="flex items-center gap-2 text-teal-300">
                    <Droplets className="w-4 h-4" />
                    <span className="font-semibold uppercase tracking-wider text-[11px]">Intervention de forage</span>
                  </div>
                  <p className="text-slate-200 text-sm font-semibold">
                    Foreuse rotary compacte adaptée aux terrains sahéliens
                  </p>
                  <p className="text-slate-400 text-xs">
                    Traversée rapide des sables, grès et marnes avec circulation de boue contrôlée.
                  </p>
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* 4-column KPI strip below the hero split */}
        <div className="mt-10 sm:mt-12 pt-8 border-t border-slate-200 grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-6 sm:gap-6 text-left">
          <div className="space-y-1">
            <div className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-slate-900 font-mono tabular-nums">
              15 à 120 m
            </div>
            <div className="text-[11px] sm:text-xs text-slate-500 uppercase tracking-wider font-semibold">
              Profondeurs de nappe maîtrisées
            </div>
            <div className="text-xs text-slate-600">
              Aquifères superficiels et profonds
            </div>
          </div>

          <div className="space-y-1">
            <div className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-slate-900 font-mono tabular-nums">
              100% Solaire
            </div>
            <div className="text-[11px] sm:text-xs text-slate-500 uppercase tracking-wider font-semibold">
              Pompage à zéro coût de carburant
            </div>
            <div className="text-xs text-slate-600">
              Systèmes Lorentz et Grundfos MPPT
            </div>
          </div>

          <div className="space-y-1">
            <div className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-slate-900 font-mono tabular-nums">
              125 / 160 mm
            </div>
            <div className="text-[11px] sm:text-xs text-slate-500 uppercase tracking-wider font-semibold">
              Diamètres normalisés
            </div>
            <div className="text-xs text-slate-600">
              Tubages alimentaires agréés DGPRE
            </div>
          </div>

          <div className="space-y-1">
            <div className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-slate-900 font-mono tabular-nums">
              48 à 72 h
            </div>
            <div className="text-[11px] sm:text-xs text-slate-500 uppercase tracking-wider font-semibold">
              Délai moyen de foration
            </div>
            <div className="text-xs text-slate-600">
              Équipes mobiles sur tout le Sénégal
            </div>
          </div>
        </div>

      </div>
    </section>
  );
};
