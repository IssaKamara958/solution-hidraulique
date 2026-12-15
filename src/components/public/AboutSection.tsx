/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { IMAGES } from '../../assets/images';
import { CompanySettings } from '../../types';
import { ShieldCheck, Compass, HeartHandshake, Award, ArrowRight } from 'lucide-react';
import { ActionButton } from '../ui';

interface AboutSectionProps {
  settings: CompanySettings;
  onOpenCalculator: () => void;
}

export const AboutSection: React.FC<AboutSectionProps> = ({ settings, onOpenCalculator }) => {
  return (
    <section
      id="about"
      className="py-16 lg:py-24 bg-[var(--h2-bg-canvas)] border-b border-[var(--h2-border-subtle)]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Header */}
        <div className="max-w-3xl mb-14">
          <div className="text-xs font-semibold uppercase tracking-wider text-[var(--h2-accent-primary)] mb-2">
            Notre vision &amp; engagement pour l&apos;eau
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[var(--h2-text-primary)] tracking-tight text-balance">
            Une ingénierie de forage responsable au service du développement sénégalais
          </h2>
          <p className="mt-4 text-base sm:text-lg text-[var(--h2-text-secondary)] leading-relaxed">
            Fondée et dirigée par {settings.directorName}, notre entreprise allie maîtrise des techniques modernes
            de foration mécanique rotary et valorisation de l&apos;énergie solaire pour sécuriser
            l&apos;approvisionnement en eau.
          </p>
        </div>

        {/* 2-Column Story Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center mb-16">
          <div className="lg:col-span-6 space-y-5 text-sm sm:text-base text-[var(--h2-text-secondary)] leading-relaxed">
            <h3 className="font-display text-2xl font-bold text-[var(--h2-text-primary)] tracking-tight">
              L&apos;ambition d&apos;Adama Touré : Rendre le forage productif accessible et durable
            </h3>

            <p>
              Au Sénégal, l&apos;eau souterraine est une richesse vitale mais fragile. Trop de forages traditionnels
              souffrent d&apos;ensablement précoce, de pompes inadaptées ou de coûts de carburant prohibitifs qui
              paralysent les maraîchers après quelques mois d&apos;exploitation.
            </p>

            <p>
              Notre mission est de rompre avec ces écueils : chaque chantier fait l&apos;objet d&apos;un dimensionnement
              hydrogéologique préalable, d&apos;un tubage en PVC alimentaire épais respectant les normes de l&apos;OMS
              et d&apos;un couplage avec des pompes solaires sans consommation de combustible fossile.
            </p>

            <div className="h2-surface p-5 rounded-[var(--h2-radius-lg)] space-y-2.5 text-xs">
              <div className="font-display font-bold text-[var(--h2-text-primary)] text-sm">
                Nos 3 engagements fondamentaux :
              </div>
              <ul className="space-y-2 text-[var(--h2-text-secondary)]">
                <li className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--h2-accent-primary)] mt-1.5 shrink-0" />
                  <span>
                    <strong className="text-[var(--h2-text-primary)]">Préservation de la ressource :</strong> Respect
                    scrupuleux des débits critiques pour éviter la salinisation des nappes côtières.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--h2-accent-primary)] mt-1.5 shrink-0" />
                  <span>
                    <strong className="text-[var(--h2-text-primary)]">Matériaux certifiés :</strong> Aucun plastique
                    recyclé toxique, uniquement des tubages PVC de qualité alimentaire.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--h2-accent-primary)] mt-1.5 shrink-0" />
                  <span>
                    <strong className="text-[var(--h2-text-primary)]">Autonomie énergétique :</strong> Priorité absolue
                    au pompage solaire au fil du soleil.
                  </span>
                </li>
              </ul>
            </div>

            <div className="pt-1">
              <ActionButton
                type="button"
                variant="outline"
                size="md"
                onClick={onOpenCalculator}
                iconRight={<ArrowRight className="w-4 h-4" />}
              >
                Simuler votre projet hydraulique
              </ActionButton>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative rounded-[var(--h2-radius-xl)] overflow-hidden shadow-[var(--h2-shadow-glow)] border border-[var(--h2-glass-border)] bg-slate-950">
              <img
                src={IMAGES.hydraulicTech}
                alt="Contrôle technique et analyse d'eau sur site au Sénégal"
                referrerPolicy="no-referrer"
                className="w-full h-80 sm:h-96 lg:h-[420px] object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/25 to-transparent flex items-end p-6">
                <div className="text-white space-y-1">
                  <div className="text-xs font-semibold text-cyan-300 uppercase tracking-wider">
                    Contrôle qualité &amp; essais
                  </div>
                  <div className="text-sm font-bold">
                    Mesure systématique du débit et de la conductivité de chaque forage
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 4 Pillars of Excellence */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="h2-surface p-6 rounded-[var(--h2-radius-xl)] space-y-2.5">
            <div className="w-9 h-9 rounded-[var(--h2-radius-md)] bg-[var(--h2-accent-soft)] text-[var(--h2-accent-primary)] border border-[var(--h2-border-subtle)] flex items-center justify-center">
              <Compass className="w-5 h-5" aria-hidden="true" />
            </div>
            <h4 className="font-display text-base font-bold text-[var(--h2-text-primary)]">
              Expertise géologique
            </h4>
            <p className="text-xs text-[var(--h2-text-secondary)] leading-relaxed">
              Connaissance fine des aquifères du bassin sédimentaire sénégalais (Niayes, Continental Terminal,
              Maestrichtien).
            </p>
          </div>

          <div className="h2-surface p-6 rounded-[var(--h2-radius-xl)] space-y-2.5">
            <div className="w-9 h-9 rounded-[var(--h2-radius-md)] bg-[var(--h2-accent-soft)] text-[var(--h2-accent-primary)] border border-[var(--h2-border-subtle)] flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" aria-hidden="true" />
            </div>
            <h4 className="font-display text-base font-bold text-[var(--h2-text-primary)]">
              Normes sanitaires DGPRE
            </h4>
            <p className="text-xs text-[var(--h2-text-secondary)] leading-relaxed">
              Respect des recommandations de la Direction de la Gestion et de la Planification des Ressources en Eau.
            </p>
          </div>

          <div className="h2-surface p-6 rounded-[var(--h2-radius-xl)] space-y-2.5">
            <div className="w-9 h-9 rounded-[var(--h2-radius-md)] bg-[var(--h2-accent-soft)] text-[var(--h2-accent-primary)] border border-[var(--h2-border-subtle)] flex items-center justify-center">
              <Award className="w-5 h-5" aria-hidden="true" />
            </div>
            <h4 className="font-display text-base font-bold text-[var(--h2-text-primary)]">
              Garantie opérationnelle
            </h4>
            <p className="text-xs text-[var(--h2-text-secondary)] leading-relaxed">
              Garantie sur la foration, les tubages et le matériel de pompage avec service après-vente réactif.
            </p>
          </div>

          <div className="h2-surface p-6 rounded-[var(--h2-radius-xl)] space-y-2.5">
            <div className="w-9 h-9 rounded-[var(--h2-radius-md)] bg-[var(--h2-accent-soft)] text-[var(--h2-accent-primary)] border border-[var(--h2-border-subtle)] flex items-center justify-center">
              <HeartHandshake className="w-5 h-5" aria-hidden="true" />
            </div>
            <h4 className="font-display text-base font-bold text-[var(--h2-text-primary)]">
              Proximité territoriale
            </h4>
            <p className="text-xs text-[var(--h2-text-secondary)] leading-relaxed">
              Bases et dépôts d&apos;intervention rapide basés à Dakar et Thiès pour desservir l&apos;ensemble des
              régions.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
