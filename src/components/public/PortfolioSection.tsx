/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { IMAGES } from '../../assets/images';
import { MapPin, ArrowUpRight } from 'lucide-react';
import { ActionButton, H2AlertBanner } from '../ui';

interface PortfolioSectionProps {
  onOpenCalculator: () => void;
}

export const PortfolioSection: React.FC<PortfolioSectionProps> = ({ onOpenCalculator }) => {
  const [activeCategory, setActiveCategory] = useState<string>('all');

  const projects = [
    {
      id: 'proj-1',
      title: 'Station de pompage solaire maraîchère 7.8 m³/h',
      category: 'agriculture',
      region: 'Zone des Niayes (Région de Thiès)',
      image: IMAGES.solarPumping,
      depth: '45 mètres',
      flow: '7.8 m³/h continu',
      casing: 'PVC Alimentaire Ø125 mm',
      description:
        "Forage rotary profond avec pack solaire 12 panneaux pour l'irrigation autonome de 3 hectares de maraîchage. Débit suffisant pour remplir un bassin de rétention en 4 heures de plein ensoleillement.",
    },
    {
      id: 'proj-2',
      title: "Château d'eau métallique galvanisé 10 m³ avec cuve",
      category: 'community',
      region: 'Bassin Arachidier (Région de Fatick)',
      image: IMAGES.waterTower,
      depth: '38 mètres',
      flow: '6.2 m³/h',
      casing: 'PVC Pression 16 bars Ø140 mm',
      description:
        "Ouvrage d'adduction d'eau avec tour métallique surélevée à 6 mètres. Permet une distribution gravitaire permanente pour un hameau rural et un jardin communautaire maraîcher.",
    },
    {
      id: 'proj-3',
      title: 'Forage rotary en milieu sédimentaire & nappe phréatique',
      category: 'residential',
      region: 'Petite Côte (Saly Joseph, Mbour)',
      image: IMAGES.heroDrilling,
      depth: '28 mètres',
      flow: '4.5 m³/h',
      casing: 'PVC Alimentaire Ø110 mm',
      description:
        "Mini forage réalisé en 48 heures dans la cour d'une résidence avec crépines usinées d'usine et massif filtrant en quartz. Eau limpide pour usage domestique et arrosage.",
    },
    {
      id: 'proj-4',
      title: 'Contrôle de débit et analyse physico-chimique de nappe',
      category: 'quality',
      region: 'Axe Thiès - Tivaouane',
      image: IMAGES.hydraulicTech,
      depth: '52 mètres',
      flow: '6.5 m³/h',
      casing: 'Tubage double tubulaire',
      description:
        "Essai de pompage par paliers de 6 heures et mesure de conductivité pour garantir l'absence d'intrusion saline et vérifier la recharge de l'aquifère.",
    },
  ];

  const categories = [
    { id: 'all', label: 'Toutes les références' },
    { id: 'agriculture', label: 'Maraîchage & Agriculture' },
    { id: 'residential', label: 'Résidentiel & Villas' },
    { id: 'community', label: "Châteaux d'eau & Collectivités" },
  ];

  const filteredProjects =
    activeCategory === 'all' ? projects : projects.filter((p) => p.category === activeCategory);

  return (
    <section
      id="portfolio"
      className="py-16 lg:py-24 bg-[var(--h2-surface-1)] border-b border-[var(--h2-border-subtle)]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-3xl mb-10">
          <div className="text-xs font-semibold uppercase tracking-wider text-[var(--h2-accent-primary)] mb-2">
            Savoir-faire et procédés techniques
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[var(--h2-text-primary)] tracking-tight text-balance">
            Références types de réalisations hydrauliques
          </h2>
          <p className="mt-4 text-base sm:text-lg text-[var(--h2-text-secondary)] leading-relaxed">
            Exemples concrets de configurations de forages d&apos;eau, de systèmes solaires et de
            châteaux d&apos;eau adaptés aux réalités hydrogéologiques du Sénégal.
          </p>
        </div>

        {/* Explicit Disclosure Banner */}
        <div className="mb-10">
          <H2AlertBanner
            tone="info"
            title="Note de transparence technique"
            message="Les projets ci-dessous présentent des configurations types et des cas d'usage illustratifs de notre méthodologie d'ingénierie et de nos équipements de forage au Sénégal. Les profondeurs, débits et tubages mentionnés correspondent aux standards réels mis en œuvre sur nos chantiers."
          />
        </div>

        {/* Filter tabs */}
        <div
          role="tablist"
          aria-label="Filtrer les références par catégorie"
          className="flex items-center gap-1.5 sm:gap-2 mb-10 p-1.5 bg-[var(--h2-surface-2)] border border-[var(--h2-border-subtle)] rounded-[var(--h2-radius-lg)] max-w-full overflow-x-auto sm:w-fit"
        >
          {categories.map((cat) => {
            const active = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveCategory(cat.id)}
                className={`h2-focus-ring min-h-[38px] px-3.5 py-1.5 text-xs rounded-[var(--h2-radius-md)] transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[var(--h2-surface-1)] text-[var(--h2-text-primary)] shadow-[var(--h2-shadow-sm)] border border-[var(--h2-border-subtle)] font-semibold'
                    : 'text-[var(--h2-text-muted)] hover:text-[var(--h2-text-primary)] border border-transparent font-medium'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Projects Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {filteredProjects.map((project) => (
            <div
              key={project.id}
              className="group h2-surface rounded-[var(--h2-radius-xl)] overflow-hidden hover:border-[var(--h2-border-strong)] hover:shadow-[var(--h2-shadow-md)] transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                <div className="relative h-64 sm:h-72 overflow-hidden bg-slate-950">
                  <img
                    src={project.image}
                    alt={project.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent flex items-end p-5">
                    <div className="flex items-center gap-1.5 text-xs text-white font-medium">
                      <MapPin className="w-3.5 h-3.5 text-cyan-300 shrink-0" aria-hidden="true" />
                      <span>{project.region}</span>
                    </div>
                  </div>
                </div>

                <div className="p-6">
                  <h3 className="font-display text-xl font-bold text-[var(--h2-text-primary)] mb-2 group-hover:text-[var(--h2-accent-primary)] transition-colors">
                    {project.title}
                  </h3>

                  <p className="text-sm text-[var(--h2-text-secondary)] leading-relaxed mb-6">
                    {project.description}
                  </p>

                  {/* Technical Specifications Strip */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-2 p-3.5 bg-[var(--h2-surface-2)] rounded-[var(--h2-radius-md)] border border-[var(--h2-border-subtle)] text-xs">
                    <div>
                      <div className="text-[11px] text-[var(--h2-text-muted)]">Profondeur</div>
                      <div className="font-mono font-semibold text-[var(--h2-text-primary)] tabular-nums">
                        {project.depth}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-[var(--h2-text-muted)]">Débit nominal</div>
                      <div className="font-mono font-semibold text-[var(--h2-text-primary)] tabular-nums">
                        {project.flow}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-[var(--h2-text-muted)]">Tubage</div>
                      <div
                        className="font-mono font-semibold text-[var(--h2-text-primary)] truncate"
                        title={project.casing}
                      >
                        {project.casing}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-6 pt-0">
                <ActionButton
                  type="button"
                  variant="secondary"
                  size="sm"
                  fullWidth
                  onClick={onOpenCalculator}
                  iconRight={<ArrowUpRight className="w-3.5 h-3.5" />}
                >
                  Chiffrer une installation similaire
                </ActionButton>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
