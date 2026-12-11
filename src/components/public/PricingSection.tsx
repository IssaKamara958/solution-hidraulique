/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Check, Info, ArrowRight } from 'lucide-react';

interface PricingSectionProps {
  onOpenCalculator: () => void;
}

export const PricingSection: React.FC<PricingSectionProps> = ({ onOpenCalculator }) => {
  const pricingPacks = [
    {
      title: "Mini Forage Domestique & Résidentiel",
      audience: "Idéal pour villas, vergers familiaux et résidences secondaires",
      indicativePrice: "1 850 000 FCFA",
      priceDetails: "Base indicative pour 25 à 30 mètres de profondeur",
      highlight: false,
      features: [
        "Foration rotary Ø140 mm",
        "Tubage PVC alimentaire Ø110 mm certifié",
        "Crépines d'usine calibrées & massif filtrant",
        "Pompe immergée électrique 1.5 CV",
        "Coffret de protection manque d'eau",
        "Tête de puits maçonnée & vanne 1\"1/4",
        "Essai de pompage et clarification d'eau",
      ],
    },
    {
      title: "Pack Solaire Maraîcher Autonome",
      audience: "Pour exploitations de 1 à 3 hectares (Niayes, Thiès, Fatick)",
      indicativePrice: "3 850 000 FCFA",
      priceDetails: "Base indicative pour 35 à 45 mètres avec générateur solaire",
      highlight: true,
      features: [
        "Foration rotary Ø160 mm haut débit",
        "Tubage PVC pression 16 bars Ø125 mm",
        "Pompe solaire immergée MPPT grand débit (4 à 8 m³/h)",
        "Générateur solaire photovoltaïque 8 à 12 panneaux",
        "Structure métallique traitée anticorrosion",
        "Raccordement direct aux rampes d'irrigation",
        "0 FCFA de facture d'énergie pour toujours",
      ],
    },
    {
      title: "Pack Complet Forage + Château d'Eau",
      audience: "Pour fermes intégrées, coopératives et grands domaines",
      indicativePrice: "6 400 000 FCFA",
      priceDetails: "Forage profond + tour métallique galvanisée 6m + cuve 5 000 L",
      highlight: false,
      features: [
        "Foration jusqu'à 55 mètres en sol dur ou meuble",
        "Tubage complet alimentaire Ø125/140 mm",
        "Château d'eau métallique galvanisé hauteur 6 mètres",
        "Cuve polyéthylène alimentaire traitée anti-algues 5 000 L",
        "Pompage solaire haute capacité automatique",
        "Distribution gravitaire permanente jour et nuit",
        "Analyse bactériologique et physico-chimique incluse",
      ],
    },
  ];

  const unitPrices = [
    { item: "Foration rotary en sol sédimentaire (sable, argile)", unit: "Le mètre linéaire", price: "35 000 à 45 000 FCFA" },
    { item: "Tubage PVC pression alimentaire Ø125mm + crépines", unit: "Le mètre linéaire", price: "18 000 à 22 000 FCFA" },
    { item: "Kit pompage solaire immergé complet (panneaux + variateur + pompe)", unit: "Le forfait équipé", price: "1 200 000 à 2 400 000 FCFA" },
    { item: "Château d'eau métallique 6m avec cuve 3 000 L", unit: "L'ouvrage monté", price: "1 500 000 à 2 100 000 FCFA" },
    { item: "Sondage géophysique électrique d'implantation (Schlumberger)", unit: "Par point de sondage", price: "180 000 à 250 000 FCFA" },
    { item: "Nettoyage et réhabilitation par air-lift (forage ensablé)", unit: "L'intervention", price: "250 000 à 450 000 FCFA" },
  ];

  return (
    <section id="pricing" className="py-16 lg:py-24 bg-slate-50 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="max-w-3xl mb-14">
          <div className="text-xs font-semibold uppercase tracking-wider text-teal-700 mb-2">
            Transparence tarifaire
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight text-balance">
            Grille de tarifs indicatifs en Francs CFA (XOF)
          </h2>
          <p className="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed">
            Chaque sous-sol ayant ses spécificités hydrogéologiques, ces tarifs sont donnés 
            à titre indicatif et sont confirmés par un devis technique ferme après étude.
          </p>
        </div>

        {/* 3 Main Packages */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch mb-16">
          {pricingPacks.map((pack, idx) => (
            <div 
              key={idx}
              className={`rounded-2xl p-7 border flex flex-col justify-between transition-all duration-200 ${
                pack.highlight 
                  ? 'bg-white border-teal-500 shadow-lg ring-1 ring-teal-500/30' 
                  : 'bg-white border-slate-200 shadow-sm'
              }`}
            >
              <div>
                {pack.highlight && (
                  <div className="text-xs font-semibold uppercase tracking-wider text-teal-700 mb-2">
                    Configuration la plus demandée
                  </div>
                )}
                <h3 className="text-xl font-bold text-slate-900 mb-2">
                  {pack.title}
                </h3>
                <p className="text-xs text-slate-500 mb-6">
                  {pack.audience}
                </p>

                <div className="mb-6 p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                  <div className="text-xs text-slate-500 font-medium mb-1">
                    Estimation indicative
                  </div>
                  <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-mono tabular-nums">
                    {pack.indicativePrice}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1">
                    {pack.priceDetails}
                  </div>
                </div>

                <div className="space-y-3 mb-8">
                  {pack.features.map((feat, fIdx) => (
                    <div key={fIdx} className="flex items-start gap-2.5 text-xs text-slate-700">
                      <Check className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              <button
                onClick={onOpenCalculator}
                className={`w-full py-3 px-4 rounded-lg text-xs font-semibold transition-colors cursor-pointer flex items-center justify-center gap-2 ${
                  pack.highlight
                    ? 'bg-teal-600 hover:bg-teal-700 text-white shadow-sm'
                    : 'bg-slate-900 hover:bg-slate-800 text-white'
                }`}
              >
                <span>Personnaliser ce pack</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>

        {/* Detailed Unit Pricing Breakdown Table */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                Bordereau des prix unitaires moyens (BPU)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Éléments unitaires servant au calcul de nos devis chiffrés.
              </p>
            </div>
            <div className="text-xs text-slate-500 flex items-center gap-1.5 bg-slate-100 px-3 py-1.5 rounded-lg shrink-0">
              <Info className="w-4 h-4 text-teal-600" />
              <span>Hors taxes (TVA 18% applicable selon statut fiscal)</span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 uppercase text-[11px] font-semibold tracking-wider">
                  <th className="py-3 pr-4">Prestation ou Matériel</th>
                  <th className="py-3 px-4">Unité de mesure</th>
                  <th className="py-3 pl-4 text-right">Fourchette de prix indicatif</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {unitPrices.map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 pr-4 font-medium text-slate-800">{row.item}</td>
                    <td className="py-3.5 px-4 text-slate-500">{row.unit}</td>
                    <td className="py-3.5 pl-4 text-right font-mono font-semibold text-slate-900 tabular-nums">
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
