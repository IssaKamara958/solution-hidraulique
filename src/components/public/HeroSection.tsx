/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ArrowRight, CheckCircle2, Droplets } from 'lucide-react';
import { CompanySettings } from '../../types';
import { IMAGES } from '../../assets/images';
import { ActionButton, StatusBadge } from '../ui';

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
    <section className="relative pt-8 pb-16 lg:pt-14 lg:pb-24 h2-grid-backdrop overflow-hidden border-b border-[var(--h2-border-subtle)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Trust kicker metadata without pill clutter */}
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold uppercase tracking-wider text-[var(--h2-accent-primary)] mb-3">
          <span>Ingénierie de l&apos;eau</span>
          <span aria-hidden="true" className="text-[var(--h2-border-strong)]">·</span>
          <span>Forages productifs</span>
          <span aria-hidden="true" className="text-[var(--h2-border-strong)]">·</span>
          <span>Sénégal</span>
        </div>

        {/* 2-column split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Column: Headline and CTAs */}
          <div className="lg:col-span-7 space-y-6">
            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[var(--h2-text-primary)] tracking-tight leading-[1.12] text-balance">
              Solutions de mini forage d&apos;eau et pompage solaire haute performance
            </h1>

            <p className="text-base sm:text-lg text-[var(--h2-text-secondary)] leading-relaxed max-w-2xl">
              Entreprise spécialisée dans les forages rotary et marteau fond de trou,
              l&apos;adduction d&apos;eau potable et les systèmes solaires autonomes pour exploitations
              agricoles, résidences et collectivités au Sénégal.
            </p>

            {/* Value checklist */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 text-sm text-[var(--h2-text-secondary)]">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[var(--h2-accent-turquoise)] shrink-0" aria-hidden="true" />
                <span>Tubage PVC alimentaire certifié 16 bars</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[var(--h2-accent-turquoise)] shrink-0" aria-hidden="true" />
                <span>Pompes solaires MPPT sans carburant</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[var(--h2-accent-turquoise)] shrink-0" aria-hidden="true" />
                <span>Études géophysiques &amp; implantation</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[var(--h2-accent-turquoise)] shrink-0" aria-hidden="true" />
                <span>Garantie de débit mesuré et eau claire</span>
              </div>
            </div>

            {/* Primary actions */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
              <ActionButton
                type="button"
                variant="primary"
                size="lg"
                onClick={onOpenCalculator}
                iconRight={<ArrowRight className="w-4 h-4" />}
              >
                Calculer un devis indicatif
              </ActionButton>

              <ActionButton
                type="button"
                variant="outline"
                size="lg"
                onClick={() => onNavigate('services')}
              >
                Explorer nos services
              </ActionButton>
            </div>

            {/* Regional credibility label */}
            <div className="pt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--h2-text-muted)]">
              <span>Bases opérationnelles : {settings.addressDakar.split(',')[0]} &amp; Thiès</span>
              <span aria-hidden="true">·</span>
              <span>Conformité DGPRE &amp; Normes OMS</span>
            </div>
          </div>

          {/* Right Column: High-fidelity image showcase */}
          <div className="lg:col-span-5">
            <div className="relative rounded-[var(--h2-radius-xl)] overflow-hidden shadow-[var(--h2-shadow-glow)] border border-[var(--h2-glass-border)] bg-slate-950 group">
              <img
                src={IMAGES.heroDrilling}
                alt="Chantier de forage rotary moderne en cours au Sénégal"
                referrerPolicy="no-referrer"
                className="w-full h-60 sm:h-80 md:h-96 lg:h-[420px] object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-transparent flex flex-col justify-end p-5">
                <div className="text-white text-xs font-medium space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-cyan-300">
                      <Droplets className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span className="font-semibold uppercase tracking-wider text-[11px]">
                        Intervention de forage
                      </span>
                    </div>
                    <StatusBadge
                      tone="info"
                      label="Rotary 120 m"
                      className="!bg-slate-950/80 !border-cyan-400/40 !text-cyan-300 backdrop-blur-xs"
                    />
                  </div>
                  <p className="text-white text-sm font-semibold">
                    Foreuse rotary compacte adaptée aux terrains sahéliens
                  </p>
                  <p className="text-slate-300 text-xs">
                    Traversée rapide des sables, grès et marnes avec circulation de boue contrôlée.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 4-column KPI strip */}
        <div className="mt-10 sm:mt-12 pt-8 border-t border-[var(--h2-border-subtle)] grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-6 sm:gap-6 text-left">
          <div className="h2-surface rounded-[var(--h2-radius-lg)] p-4 space-y-1">
            <div className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-[var(--h2-text-primary)] font-mono tabular-nums">
              15 à 120 m
            </div>
            <div className="text-[11px] sm:text-xs text-[var(--h2-accent-primary)] uppercase tracking-wider font-semibold">
              Profondeurs de nappe maîtrisées
            </div>
            <div className="text-xs text-[var(--h2-text-muted)]">
              Aquifères superficiels et profonds
            </div>
          </div>

          <div className="h2-surface rounded-[var(--h2-radius-lg)] p-4 space-y-1">
            <div className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-[var(--h2-text-primary)] font-mono tabular-nums">
              100% Solaire
            </div>
            <div className="text-[11px] sm:text-xs text-[var(--h2-accent-primary)] uppercase tracking-wider font-semibold">
              Pompage à zéro coût de carburant
            </div>
            <div className="text-xs text-[var(--h2-text-muted)]">
              Systèmes Lorentz et Grundfos MPPT
            </div>
          </div>

          <div className="h2-surface rounded-[var(--h2-radius-lg)] p-4 space-y-1">
            <div className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-[var(--h2-text-primary)] font-mono tabular-nums">
              125 / 160 mm
            </div>
            <div className="text-[11px] sm:text-xs text-[var(--h2-accent-primary)] uppercase tracking-wider font-semibold">
              Diamètres normalisés
            </div>
            <div className="text-xs text-[var(--h2-text-muted)]">
              Tubages alimentaires agréés DGPRE
            </div>
          </div>

          <div className="h2-surface rounded-[var(--h2-radius-lg)] p-4 space-y-1">
            <div className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-[var(--h2-text-primary)] font-mono tabular-nums">
              48 à 72 h
            </div>
            <div className="text-[11px] sm:text-xs text-[var(--h2-accent-primary)] uppercase tracking-wider font-semibold">
              Délai moyen de foration
            </div>
            <div className="text-xs text-[var(--h2-text-muted)]">
              Équipes mobiles sur tout le Sénégal
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
