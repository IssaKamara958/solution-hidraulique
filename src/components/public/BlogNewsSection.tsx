/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { BookOpen, ArrowRight, X, Clock, Calendar } from 'lucide-react';

export const BlogNewsSection: React.FC = () => {
  const [selectedArticle, setSelectedArticle] = useState<any | null>(null);

  const articles = [
    {
      id: 'art-1',
      title: "Rentabilité du pompage solaire vs groupe électrogène diesel dans les Niayes",
      category: "Économie & Énergie",
      readTime: "5 min de lecture",
      date: "Avril 2026",
      summary: "Une analyse financière chiffrée démontrant l'amortissement d'un kit solaire Grundfos en moins de 14 mois face à l'envolée des coûts du carburant gasoil.",
      content: `
        Au Sénégal, l'un des postes de dépenses les plus lourds pour un exploitant maraîcher reste le carburant pour faire tourner les motopompes et groupes électrogènes.
        
        1. Le gouffre financier du thermique :
        Pour pomper en moyenne 30 m³ par jour, un groupe consomme environ 5 à 7 litres de gasoil, soit une dépense mensuelle dépassant souvent 120 000 à 160 000 FCFA, sans compter l'huile, les filtres et les pannes fréquentes.
        
        2. L'atout solaire en Afrique de l'Ouest :
        Avec un ensoleillement moyen de plus de 2 800 heures par an au Sénégal, un générateur solaire correctement orienté (15° plein Sud) fournit une puissance continue et gratuite.
        
        3. Retour sur investissement :
        Le surcoût d'investissement initial d'un variateur MPPT et de panneaux monocristallins est intégralement amorti entre 12 et 16 mois. Au-delà, l'eau d'irrigation est produite à un coût marginal proche de zéro.
      `,
    },
    {
      id: 'art-2',
      title: "Tubage alimentaire certifié vs PVC recyclé : Ce que tout propriétaire doit savoir",
      category: "Normes & Santé",
      readTime: "4 min de lecture",
      date: "Mars 2026",
      summary: "Pourquoi l'utilisation de tuyaux d'évacuation bon marché fragilise irrémédiablement un forage d'eau potable et contamine la nappe phréatique.",
      content: `
        Le tubage constitue la colonne vertébrale d'un forage d'eau. Une fois descendu dans le sol à 40 mètres, il est impossible de le remplacer sans condamner l'ouvrage.
        
        1. Les dangers du faux PVC assainissement :
        Certains artisans peu scrupuleux proposent des devis anormalement bas en utilisant des tubes d'évacuation eaux usées à parois fines ou en plastique recyclé contenant des métaux lourds et des plastifiants toxiques.
        
        2. Écrasement sous la pression lithologique :
        À partir de 25 mètres de profondeur, la pression des sables mouvants et de l'eau est énorme. Un tube non calibré 16 bars risque de s'écraser, bloquant définitivement la pompe immergée.
        
        3. L'exigence de qualité chez Adama Touré :
        Nous utilisons exclusivement du PVC pression alimentaire certifié (normes NFT et DIN), fileté en usine, garantissant une absence totale de migration chimique dans l'eau de consommation.
      `,
    },
    {
      id: 'art-3',
      title: "Quel diamètre de forage choisir : 125 mm ou 160 mm ?",
      category: "Guide Technique",
      readTime: "6 min de lecture",
      date: "Février 2026",
      summary: "Comment dimensionner le diamètre de votre ouvrage selon vos besoins réels : villa familiale, embouche bovine ou périmètre maraîcher intensif.",
      content: `
        Le choix du diamètre de forage n'est pas anodin : il détermine le calibre maximal de la pompe immergée et la vitesse d'entrée de l'eau dans les crépines.
        
        1. Le diamètre 125 mm (extérieur) :
        Recommandé pour un usage domestique, maraîchage modeste (moins de 1 hectare) ou élevage familial. Il accueille parfaitement des pompes immergées de 3 et 4 pouces offrant un débit jusqu'à 6 m³/h.
        
        2. Le diamètre 160 mm :
        Indispensable pour les débits élevés (8 à 15 m³/h), l'irrigation par aspersion ou aspersion canon, et les réseaux d'adduction communautaire. Il permet de poser des pompes plus puissantes tout en maintenant une vitesse d'écoulement basse qui préserve l'ensablement des crépines.
      `,
    },
    {
      id: 'art-4',
      title: "Entretien préventif des forages et pompes solaires avant l'hivernage",
      category: "Maintenance",
      readTime: "4 min de lecture",
      date: "Janvier 2026",
      summary: "Les 5 vérifications indispensables pour protéger vos installations électriques contre les surtensions d'orage et les remontées de boue.",
      content: `
        La saison des pluies (hivernage) soumet les équipements hydrauliques et solaires à rude épreuve : foudre, humidité et ruissellements de surface.
        
        1. Contrôle des parafoudres et prises de terre :
        La résistance de la prise de terre du champ solaire doit être inférieure à 10 Ohms pour dévier les surtensions d'orage loin des variateurs MPPT.
        
        2. Étanchéité de la tête de puits :
        La dalle de protection sanitaire doit être surélevée d'au moins 30 cm par rapport au sol naturel pour empêcher les eaux de pluie chargées de boue de pénétrer dans le forage.
        
        3. Nettoyage des panneaux solaires :
        La poussière combinée aux premières gouttes crée une croûte opaque qui réduit le rendement de plus de 30%. Un lavage doux le matin est préconisé.
      `,
    },
  ];

  return (
    <section className="py-16 lg:py-24 bg-slate-50 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="max-w-3xl mb-12">
          <div className="text-xs font-semibold uppercase tracking-wider text-teal-700 mb-2">
            Guides techniques & Actualités
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight text-balance">
            Conseils pratiques pour réussir son forage au Sénégal
          </h2>
          <p className="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed">
            Des fiches techniques claires rédigées par nos experts hydrogéologues pour vous aider 
            à prendre les meilleures décisions pour votre approvisionnement en eau.
          </p>
        </div>

        {/* Articles Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {articles.map((article) => (
            <div 
              key={article.id}
              className="bg-white rounded-2xl p-7 border border-slate-200 hover:border-teal-500/50 hover:shadow-md transition-all duration-200 flex flex-col justify-between"
            >
              <div>
                {/* Zero-pill metadata with typographical separators */}
                <div className="flex items-center gap-2 text-xs text-slate-500 mb-3">
                  <span className="font-semibold text-teal-700">{article.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{article.readTime}</span>
                  <span aria-hidden="true">·</span>
                  <span>{article.date}</span>
                </div>

                <h3 className="text-xl font-bold text-slate-900 mb-3 leading-snug">
                  {article.title}
                </h3>

                <p className="text-sm text-slate-600 leading-relaxed mb-6">
                  {article.summary}
                </p>
              </div>

              <button
                onClick={() => setSelectedArticle(article)}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-700 hover:text-teal-800 cursor-pointer self-start"
              >
                <span>Lire le guide complet</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>

      </div>

      {/* Article Reader Modal */}
      {selectedArticle && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="relative bg-white rounded-2xl shadow-2xl max-w-2xl w-full border border-slate-200 p-6 sm:p-8 my-8">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span className="font-semibold text-teal-700">{selectedArticle.category}</span>
                <span aria-hidden="true">·</span>
                <span>{selectedArticle.readTime}</span>
              </div>
              <button
                onClick={() => setSelectedArticle(null)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <h3 className="text-2xl font-bold text-slate-900 mb-4 leading-tight">
              {selectedArticle.title}
            </h3>

            <div className="text-xs sm:text-sm text-slate-700 leading-relaxed space-y-4 whitespace-pre-line border-t border-slate-100 pt-4">
              {selectedArticle.content}
            </div>

            <div className="mt-8 pt-4 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setSelectedArticle(null)}
                className="px-5 py-2.5 bg-slate-900 text-white rounded-lg text-xs font-semibold cursor-pointer"
              >
                Fermer l'article
              </button>
            </div>
          </div>
        </div>
      )}

    </section>
  );
};
