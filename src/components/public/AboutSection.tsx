/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { IMAGES } from '../../assets/images';
import { CompanySettings } from '../../types';
import { ShieldCheck, Compass, HeartHandshake, Award } from 'lucide-react';

interface AboutSectionProps {
  settings: CompanySettings;
  onOpenCalculator: () => void;
}

export const AboutSection: React.FC<AboutSectionProps> = ({ settings, onOpenCalculator }) => {
  return (
    <section id="about" className="py-16 lg:py-24 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Top Header */}
        <div className="max-w-3xl mb-14">
          <div className="text-xs font-semibold uppercase tracking-wider text-teal-700 mb-2">
            Notre vision & engagement pour l'eau
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight text-balance">
            Une ingénierie de forage responsable au service du développement sénégalais
          </h2>
          <p className="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed">
            Fondée et dirigée par Adama Touré, notre entreprise allie maîtrise des techniques modernes 
            de foration mécanique rotary et valorisation de l'énergie solaire pour sécuriser l'approvisionnement en eau.
          </p>
        </div>

        {/* 2-Column Story Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center mb-16">
          <div className="lg:col-span-6 space-y-5 text-sm sm:text-base text-slate-600 leading-relaxed">
            <h3 className="text-2xl font-bold text-slate-900 tracking-tight">
              L'ambition d'Adama Touré : Rendre le forage productif accessible et durable
            </h3>
            
            <p>
              Au Sénégal, l'eau souterraine est une richesse vitale mais fragile. Trop de forages traditionnels 
              souffrent d'ensablement précoce, de pompes inadaptées ou de coûts de carburant prohibitifs qui 
              paralysent les maraîchers après quelques mois d'exploitation.
            </p>

            <p>
              Notre mission est de rompre avec ces écueils : chaque chantier fait l'objet d'un dimensionnement 
              hydrogéologique préalable, d'un tubage en PVC alimentaire épais respectant les normes de l'OMS 
              et d'un couplage avec des pompes solaires sans consommation de combustible fossile.
            </p>

            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2 text-xs">
              <div className="font-bold text-slate-900 text-sm">Nos 3 engagements fondamentaux :</div>
              <ul className="space-y-1.5 text-slate-700">
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-teal-600" />
                  <span><strong>Préservation de la ressource :</strong> Respect scrupuleux des débits critiques pour éviter la salinisation des nappes côtières.</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-teal-600" />
                  <span><strong>Matériaux certifiés :</strong> Aucun plastique recyclé toxique, uniquement des tubages PVC de qualité alimentaire.</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-teal-600" />
                  <span><strong>Autonomie énergétique :</strong> Priorité absolue au pompage solaire au fil du soleil.</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative rounded-2xl overflow-hidden shadow-lg border border-slate-200">
              <img
                src={IMAGES.hydraulicTech}
                alt="Contrôle technique et analyse d'eau sur site au Sénégal"
                referrerPolicy="no-referrer"
                className="w-full h-80 sm:h-96 lg:h-[420px] object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent flex items-end p-6">
                <div className="text-white space-y-1">
                  <div className="text-xs font-semibold text-teal-300 uppercase tracking-wider">
                    Contrôle qualité & essais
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
          <div className="p-6 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="w-9 h-9 rounded-lg bg-teal-100 text-teal-700 flex items-center justify-center">
              <Compass className="w-5 h-5" />
            </div>
            <h4 className="text-base font-bold text-slate-900">Expertise géologique</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Connaissance fine des aquifères du bassin sédimentaire sénégalais (Niayes, Continental Terminal, Maestrichtien).
            </p>
          </div>

          <div className="p-6 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="w-9 h-9 rounded-lg bg-teal-100 text-teal-700 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h4 className="text-base font-bold text-slate-900">Normes sanitaires DGPRE</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Respect des recommandations de la Direction de la Gestion et de la Planification des Ressources en Eau.
            </p>
          </div>

          <div className="p-6 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="w-9 h-9 rounded-lg bg-teal-100 text-teal-700 flex items-center justify-center">
              <Award className="w-5 h-5" />
            </div>
            <h4 className="text-base font-bold text-slate-900">Garantie opérationnelle</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Garantie sur la foration, les tubages et le matériel de pompage avec service après-vente réactif.
            </p>
          </div>

          <div className="p-6 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="w-9 h-9 rounded-lg bg-teal-100 text-teal-700 flex items-center justify-center">
              <HeartHandshake className="w-5 h-5" />
            </div>
            <h4 className="text-base font-bold text-slate-900">Proximité territoriale</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Bases et dépôts d'intervention rapide basés à Dakar et Thiès pour desservir l'ensemble des régions.
            </p>
          </div>
        </div>

      </div>
    </section>
  );
};
