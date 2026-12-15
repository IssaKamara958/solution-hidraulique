/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Check, Info, ArrowRight } from 'lucide-react';
import { ActionButton } from '../ui';

interface PricingSectionProps {
  onOpenCalculator: () => void;
}

export const PricingSection: React.FC<PricingSectionProps> = ({ onOpenCalculator }) => {
  const pricingPacks = [
    {
      title: 'Mini Forage Domestique & Résidentiel',
      audience: 'Idéal pour villas, vergers familiaux et résidences secondaires',
      indicativePrice: '1 850 000 FCFA',
      priceDetails: 'Base indicative pour 25 à 30 mètres de profondeur',
      highlight: false,
      features: [
        'Foration rotary Ø140 mm',
        'Tubage PVC alimentaire Ø110 mm certifié',
        "Crépines d'usine calibrées & massif filtrant",
        'Pompe immergée électrique 1.5 CV',
        "Coffret de protection manque d'eau",
        'Tête de puits maçonnée & vanne 1"1/4',
        "Essai de pompage et clarification d'eau",
      ],
    },
    {
      title: 'Pack Solaire Maraîcher Autonome',
      audience: 'Pour exploitations de 1 à 3 hectares (Niayes, Thiès, Fatick)',
      indicativePrice: '3 850 000 FCFA',
      priceDetails: 'Base indicative pour 35 à 45 mètres avec générateur solaire',
      highlight: true,
      features: [
        'Foration rotary Ø160 mm haut débit',
        'Tubage PVC pression 16 bars Ø125 mm',
        'Pompe solaire immergée MPPT grand débit (4 à 8 m³/h)',
        'Générateur solaire photovoltaïque 8 à 12 panneaux',
        'Structure métallique traitée anticorrosion',
        "Raccordement direct aux rampes d'irrigation",
        "0 FCFA de facture d'énergie pour toujours",
      ],
    },
    {
      title: "Pack Complet Forage + Château d'Eau",
      audience: 'Pour fermes intégrées, coopératives et grands domaines',
      indicativePrice: '6 400 000 FCFA',
      priceDetails: 'Forage profond + tour métallique galvanisée 6m + cuve 5 000 L',
      highlight: false,
      features: [
        'Foration jusqu’à 55 mètres en sol dur ou meuble',
        'Tubage complet alimentaire Ø125/140 mm',
        "Château d'eau métallique galvanisé hauteur 6 mètres",
        'Cuve polyéthylène alimentaire traitée anti-algues 5 000 L',
        'Pompage solaire haute capacité automatique',
        'Distribution gravitaire permanente jour et nuit',
        'Analyse bactériologique et physico-chimique incluse',
      ],
    },
  ];

  const unitPrices = [
    {
      item: 'Foration rotary en sol sédimentaire (sable, argile)',
      unit: 'Le mètre linéaire',
      price: '35 000 à 45 000 FCFA',
    },
    {
      item: 'Tubage PVC pression alimentaire Ø125mm + crépines',
      unit: 'Le mètre linéaire',
      price: '18 000 à 22 000 FCFA',
    },
    {
      item: 'Kit pompage solaire immergé complet (panneaux + variateur + pompe)',
      unit: 'Le forfait équipé',
      price: '1 200 000 à 2 400 000 FCFA',
    },
    {
      item: "Château d'eau métallique 6m avec cuve 3 000 L",
      unit: "L'ouvrage monté",
      price: '1 500 000 à 2 100 000 FCFA',
    },
    {
      item: "Sondage géophysique électrique d'implantation (Schlumberger)",
      unit: 'Par point de sondage',
      price: '180 000 à 250 000 FCFA',
    },
    {
      item: 'Nettoyage et réhabilitation par air-lift (forage ensablé)',
      unit: "L'intervention",
      price: '250 000 à 450 000 FCFA',
    },
  ];

  return (
    <section
      id="pricing"
      className="py-16 lg:py-24 bg-[var(--h2-bg-canvas)] border-b border-[var(--h2-border-subtle)]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="max-w-3xl mb-14">
          <div className="text-xs font-semibold uppercase tracking-wider text-[var(--h2-accent-primary)] mb-2">
            Transparence tarifaire
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[var(--h2-text-primary)] tracking-tight text-balance">
            Grille de tarifs indicatifs en Francs CFA (XOF)
          </h2>
          <p className="mt-4 text-base sm:text-lg text-[var(--h2-text-secondary)] leading-relaxed">
            Chaque sous-sol ayant ses spécificités hydrogéologiques, ces tarifs sont donnés
            à titre indicatif et sont confirmés par un devis technique ferme après étude.
          </p>
        </div>

        {/* 3 Main Packages */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch mb-16">
          {pricingPacks.map((pack, idx) => (
            <div
              key={idx}
              className={`h2-surface rounded-[var(--h2-radius-xl)] p-7 flex flex-col justify-between transition-all duration-200 ${
                pack.highlight
                  ? 'border-[var(--h2-accent-primary)] shadow-[var(--h2-shadow-glow)]'
                  : 'border-[var(--h2-border-subtle)]'
              }`}
            >
              <div>
                {pack.highlight && (
                  <div className="text-xs font-semibold uppercase tracking-wider text-[var(--h2-accent-primary)] mb-2">
                    Configuration la plus demandée
                  </div>
                )}
                <h3 className="font-display text-xl font-bold text-[var(--h2-text-primary)] mb-2">
                  {pack.title}
                </h3>
                <p className="text-xs text-[var(--h2-text-muted)] mb-6">{pack.audience}</p>

                <div className="mb-6 p-4 rounded-[var(--h2-radius-lg)] bg-[var(--h2-surface-2)] border border-[var(--h2-border-subtle)]">
                  <div className="text-xs text-[var(--h2-text-muted)] font-medium mb-1">
                    Estimation indicative
                  </div>
                  <div className="text-2xl sm:text-3xl font-extrabold text-[var(--h2-text-primary)] font-mono tabular-nums">
                    {pack.indicativePrice}
                  </div>
                  <div className="text-[11px] text-[var(--h2-text-secondary)] mt-1">
                    {pack.priceDetails}
                  </div>
                </div>

                <div className="space-y-3 mb-8">
                  {pack.features.map((feat, fIdx) => (
                    <div key={fIdx} className="flex items-start gap-2.5 text-xs text-[var(--h2-text-secondary)]">
                      <Check
                        className="w-4 h-4 text-[var(--h2-accent-turquoise)] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              <ActionButton
                type="button"
                variant={pack.highlight ? 'primary' : 'secondary'}
                size="md"
                fullWidth
                onClick={onOpenCalculator}
                iconRight={<ArrowRight className="w-3.5 h-3.5" />}
              >
                Personnaliser ce pack
              </ActionButton>
            </div>
          ))}
        </div>

        {/* Detailed Unit Pricing Breakdown Table */}
        <div className="h2-surface rounded-[var(--h2-radius-xl)] p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h3 className="font-display text-lg font-bold text-[var(--h2-text-primary)]">
                Bordereau des prix unitaires moyens (BPU)
              </h3>
              <p className="text-xs text-[var(--h2-text-muted)] mt-0.5">
                Éléments unitaires servant au calcul de nos devis chiffrés.
              </p>
            </div>
            <div className="text-xs text-[var(--h2-text-secondary)] flex items-center gap-1.5 bg-[var(--h2-surface-2)] border border-[var(--h2-border-subtle)] px-3 py-1.5 rounded-[var(--h2-radius-md)] shrink-0">
              <Info className="w-4 h-4 text-[var(--h2-accent-primary)] shrink-0" aria-hidden="true" />
              <span>Hors taxes (TVA 18% applicable selon statut fiscal)</span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-[var(--h2-border-subtle)] text-[var(--h2-text-muted)] uppercase text-[11px] font-semibold tracking-wider">
                  <th scope="col" className="py-3 pr-4">
                    Prestation ou Matériel
                  </th>
                  <th scope="col" className="py-3 px-4">
                    Unité de mesure
                  </th>
                  <th scope="col" className="py-3 pl-4 text-right">
                    Fourchette de prix indicatif
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--h2-border-subtle)]">
                {unitPrices.map((row, idx) => (
                  <tr key={idx} className="hover:bg-[var(--h2-surface-2)] transition-colors">
                    <td className="py-3.5 pr-4 font-medium text-[var(--h2-text-primary)]">{row.item}</td>
                    <td className="py-3.5 px-4 text-[var(--h2-text-muted)]">{row.unit}</td>
                    <td className="py-3.5 pl-4 text-right font-mono font-semibold text-[var(--h2-accent-primary)] tabular-nums">
                      {row.price}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
};
