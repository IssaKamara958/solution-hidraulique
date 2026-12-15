/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  Drill,
  Sun,
  ShieldCheck,
  Wrench,
  Droplets,
  Compass,
  ArrowRight,
  Check,
} from 'lucide-react';
import { IMAGES } from '../../assets/images';
import { ActionButton } from '../ui';

interface ServicesSectionProps {
  onOpenCalculator: () => void;
}

export const ServicesSection: React.FC<ServicesSectionProps> = ({ onOpenCalculator }) => {
  const services = [
    {
      index: '01',
      title: 'Mini forage hydraulique & rotary',
      subtitle: 'Foration mécanique rapide de 15 à 120 mètres',
      description:
        "Forages adaptés aux sols du Sénégal (sables quaternaires, grès du Maestrichtien, calcaires de l'Éocène). Équipements rotary compacts permettant d'accéder aux cours intérieures et périmètres maraîchers.",
      features: [
        'Diamètres 125 mm, 140 mm et 160 mm',
        'Tubage PVC pression alimentaire 16 bars certifié',
        "Crépines usinées en usine avec fente calibrée",
        'Massif filtrant en gravier de quartz lavé',
        'Cimentation sanitaire de tête de puits anti-contamination',
      ],
      icon: Drill,
      image: IMAGES.heroDrilling,
    },
    {
      index: '02',
      title: 'Pompage solaire photovoltaïque',
      subtitle: "Autonomie hydrique totale sans facture d'électricité ni gasoil",
      description:
        "Dimensionnement hydraulique et solaire précis pour faire fonctionner des pompes immergées au fil du soleil. Alimentation de bassins de rétention, irrigation goutte-à-goutte ou distribution sous pression.",
      features: [
        'Pompes immergées solaires Grundfos et Lorentz',
        'Panneaux solaires monocristallins haute efficacité',
        'Variateurs solaires MPPT avec protection marche à sec',
        'Fonctionnement sans batterie pour une longévité maximale',
        'Économies immédiates sur le groupe électrogène',
      ],
      icon: Sun,
      image: IMAGES.solarPumping,
    },
    {
      index: '03',
      title: "Châteaux d'eau & réservoirs de stockage",
      subtitle: 'Distribution gravitaire sous pression constante',
      description:
        "Conception et montage de tours métalliques galvanisées et réservoirs en polyéthylène alimentaire haute densité de 2 m³ à 20 m³. Assure l'alimentation continue même la nuit.",
      features: [
        'Hauteurs de structure de 3m, 6m, 9m et 12m',
        'Acier galvanisé à chaud anticorrosion maritime',
        'Cuves alimentaires traitées anti-UV et anti-algues',
        "Raccordements complets en PEHD et vannes d'arrêt",
        "Échelle de sécurité à crinoline et trappe d'inspection",
      ],
      icon: Droplets,
      image: IMAGES.waterTower,
    },
    {
      index: '04',
      title: 'Étude hydrogéologique & implantation',
      subtitle: 'Réduction maximale du risque de forage sec',
      description:
        "Analyse préalable de la géologie locale et mesures géophysiques par sondage électrique vertical (Schlumberger). Identification précise des éponges aquifères et de l'interface eau douce / biseau salé.",
      features: [
        'Étude documentaire des forages existants de la zone',
        'Sondage géophysique de résistivité électrique',
        'Repérage de la nappe phréatique et nappe captive',
        'Rapport technique certifié avant engagement des travaux',
        "Optimisation de la profondeur d'implantation",
      ],
      icon: Compass,
      image: IMAGES.hydraulicTech,
    },
    {
      index: '05',
      title: "Traitement & potabilisation d'eau",
      subtitle: 'Conformité chimique et bactériologique',
      description:
        "Solutions de filtration sur sable, déferrisation, adoucissement et stérilisation ultraviolette pour rendre l'eau de nappe parfaitement potable et adaptée à la consommation humaine.",
      features: [
        'Prélèvement et analyse en laboratoire certifié',
        'Filtration mécanique des sédiments et particules',
        'Stérilisateurs UV pour élimination bactériologique',
        'Systèmes de déferrisation pour eaux ferrugineuses',
      ],
      icon: ShieldCheck,
      image: null,
    },
    {
      index: '06',
      title: 'Maintenance & réhabilitation de forages',
      subtitle: "Restauration du débit d'origine des ouvrages ensablés",
      description:
        "Interventions curatives sur forages existants en perte de rendement : soufflage à l'air comprimé (air-lift), brossage de crépines, remplacement de pompes immergées et réfection de têtes de puits.",
      features: [
        "Diagnostic par caméra d'inspection endoscopique",
        'Nettoyage haute pression et désensablage par air-lift',
        'Remplacement de pompes défectueuses sous 48h',
        "Contrat annuel d'entretien préventif pour exploitations",
      ],
      icon: Wrench,
      image: null,
    },
  ];

  return (
    <section
      id="services"
      className="py-16 lg:py-24 bg-[var(--h2-surface-1)] border-b border-[var(--h2-border-subtle)]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-3xl mb-14">
          <div className="text-xs font-semibold uppercase tracking-wider text-[var(--h2-accent-primary)] mb-2">
            Notre champ d&apos;expertise technique
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[var(--h2-text-primary)] tracking-tight text-balance">
            Services complets d&apos;adduction d&apos;eau &amp; hydraulique rurale
          </h2>
          <p className="mt-4 text-base sm:text-lg text-[var(--h2-text-secondary)] leading-relaxed">
            De l&apos;étude de sol géophysique jusqu&apos;à la mise en service du pompage solaire,
            chaque étape est exécutée selon les normes de l&apos;art hydraulique ouest-africain.
          </p>
        </div>

        {/* Bento grid of services */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {services.map((service) => {
            const Icon = service.icon;
            return (
              <div
                key={service.index}
                className="bg-[var(--h2-surface-2)] rounded-[var(--h2-radius-xl)] p-6 sm:p-7 border border-[var(--h2-border-subtle)] hover:border-[var(--h2-border-strong)] hover:shadow-[var(--h2-shadow-md)] transition-all duration-200 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-sm font-mono font-bold text-[var(--h2-accent-primary)]">
                      {service.index}.
                    </span>
                    <div className="w-10 h-10 rounded-[var(--h2-radius-md)] bg-[var(--h2-accent-soft)] flex items-center justify-center text-[var(--h2-accent-primary)] border border-[var(--h2-border-subtle)]">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                  </div>

                  <h3 className="font-display text-xl font-bold text-[var(--h2-text-primary)] mb-1">
                    {service.title}
                  </h3>
                  <div className="text-xs text-[var(--h2-accent-turquoise)] font-semibold mb-3">
                    {service.subtitle}
                  </div>

                  <p className="text-sm text-[var(--h2-text-secondary)] leading-relaxed mb-5">
                    {service.description}
                  </p>

                  <div className="space-y-2 border-t border-[var(--h2-border-subtle)] pt-4 mb-6">
                    {service.features.map((feat, idx) => (
                      <div key={idx} className="flex items-start gap-2 text-xs text-[var(--h2-text-secondary)]">
                        <Check
                          className="w-3.5 h-3.5 text-[var(--h2-accent-turquoise)] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <ActionButton
                  type="button"
                  variant="secondary"
                  size="sm"
                  fullWidth
                  onClick={onOpenCalculator}
                  iconRight={<ArrowRight className="w-3.5 h-3.5" />}
                >
                  Chiffrer ce service
                </ActionButton>
              </div>
            );
          })}
        </div>

        {/* Technical Callout Strip */}
        <div className="mt-14 p-6 sm:p-8 h2-glass rounded-[var(--h2-radius-xl)] shadow-[var(--h2-shadow-glow)] flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-1 max-w-2xl">
            <h3 className="font-display text-lg font-bold text-[var(--h2-text-primary)]">
              Besoin d&apos;un dimensionnement sur mesure pour votre exploitation ?
            </h3>
            <p className="text-sm text-[var(--h2-text-secondary)]">
              Nos ingénieurs calculent le débit horaire nécessaire selon la surface de vos cultures
              (maraîchage, arboriculture) ou le nombre de têtes de bétail.
            </p>
          </div>
          <ActionButton
            type="button"
            variant="primary"
            size="md"
            onClick={onOpenCalculator}
            className="shrink-0"
          >
            Obtenir une estimation personnalisée
          </ActionButton>
        </div>
      </div>
    </section>
  );
};
