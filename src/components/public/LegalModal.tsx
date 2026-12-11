/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { X, ShieldCheck } from 'lucide-react';
import { CompanySettings } from '../../types';

interface LegalModalProps {
  type: 'mentions' | 'privacy' | null;
  onClose: () => void;
  settings: CompanySettings;
}

export const LegalModal: React.FC<LegalModalProps> = ({ type, onClose, settings }) => {
  if (!type) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative bg-white rounded-2xl shadow-2xl max-w-2xl w-full border border-slate-200 p-6 sm:p-8 my-8 max-h-[85vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-4 border-b border-slate-200 mb-6">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-teal-600" />
            <h3 className="text-lg font-bold text-slate-900">
              {type === 'mentions' ? 'Mentions Légales' : 'Politique de Confidentialité'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1 rounded-lg cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {type === 'mentions' ? (
          <div className="space-y-4 text-xs text-slate-600 leading-relaxed">
            <div>
              <h4 className="font-bold text-slate-900 text-sm mb-1">1. Éditeur de la Plateforme</h4>
              <p>
                La plateforme web <strong>{settings.companyName}</strong> est éditée par l'entreprise d'ingénierie hydraulique et de forage dirigée par <strong>{settings.directorName}</strong> au Sénégal.
              </p>
              <ul className="list-disc list-inside mt-2 space-y-0.5">
                <li>Numéro RCCM : {settings.rccm}</li>
                <li>Numéro NINEA : {settings.ninea}</li>
                <li>Siège Dakar : {settings.addressDakar}</li>
                <li>Base technique Thiès : {settings.addressThies}</li>
                <li>Téléphone officiel : {settings.phone}</li>
                <li>Email de contact : {settings.email}</li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold text-slate-900 text-sm mb-1">2. Directeur de la Publication</h4>
              <p>
                Le directeur de la publication est <strong>{settings.directorName}</strong>, en sa qualité de Directeur Général et Fondateur.
              </p>
            </div>

            <div>
              <h4 className="font-bold text-slate-900 text-sm mb-1">3. Propriété Intellectuelle</h4>
              <p>
                L'ensemble des contenus, marques, éléments graphiques, photographies et schémas techniques présents sur ce site sont protégés par les lois relatives à la propriété intellectuelle en République du Sénégal.
              </p>
            </div>

            <div>
              <h4 className="font-bold text-slate-900 text-sm mb-1">4. Réglementation des Forages</h4>
              <p>
                Les ouvrages de forages et prélèvements d'eau souterraine sont réalisés dans le strict respect du Code de l'Eau de la République du Sénégal et sous la supervision des services régionaux de l'Hydraulique (DGPRE).
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-4 text-xs text-slate-600 leading-relaxed">
            <div>
              <h4 className="font-bold text-slate-900 text-sm mb-1">1. Conformité avec la législation sénégalaise (CDP)</h4>
              <p>
                Conformément à la <strong>Loi n° 2008-12 du 25 janvier 2008</strong> portant sur la protection des données à caractère personnel, {settings.companyName} s'engage à préserver la confidentialité des informations recueillies auprès de ses clients et partenaires.
              </p>
            </div>

            <div>
              <h4 className="font-bold text-slate-900 text-sm mb-1">2. Données collectées</h4>
              <p>
                Les données collectées (nom, numéro de téléphone, région, usage de l'eau, coordonnées de projet) proviennent exclusivement des formulaires de demande de devis et de contact.
              </p>
            </div>

            <div>
              <h4 className="font-bold text-slate-900 text-sm mb-1">3. Finalité des traitements</h4>
              <p>
                Ces données sont uniquement utilisées pour l'établissement des devis techniques, la planification des visites géologiques et le suivi d'exécution des chantiers. Aucune donnée n'est revendue à des tiers.
              </p>
            </div>

            <div>
              <h4 className="font-bold text-slate-900 text-sm mb-1">4. Droits d'accès et de rectification</h4>
              <p>
                Vous disposez d'un droit d'accès, de modification et de suppression de vos informations personnelles sur simple demande par email à : <strong>{settings.email}</strong>.
              </p>
            </div>
          </div>
        )}

        <div className="mt-6 pt-4 border-t border-slate-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-900 text-white rounded-lg text-xs font-semibold cursor-pointer"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
};
