/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { CompanySettings } from '../../types';
import { ActionButton, CommandModal } from '../ui';

interface LegalModalProps {
  type: 'mentions' | 'privacy' | null;
  onClose: () => void;
  settings: CompanySettings;
}

export const LegalModal: React.FC<LegalModalProps> = ({ type, onClose, settings }) => {
  return (
    <CommandModal
      isOpen={Boolean(type)}
      onClose={onClose}
      size="lg"
      title={type === 'mentions' ? 'Mentions Légales' : 'Politique de Confidentialité'}
      description={`${settings.companyName} · Cadre réglementaire République du Sénégal`}
      footer={
        <ActionButton variant="primary" size="sm" onClick={onClose}>
          Fermer
        </ActionButton>
      }
    >
      <div className="flex items-center gap-2 mb-4 text-xs font-semibold text-[var(--h2-accent-primary)]">
        <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>Document officiel d&apos;information réglementaire</span>
      </div>

      {type === 'mentions' ? (
        <div className="space-y-4 text-xs text-[var(--h2-text-secondary)] leading-relaxed">
          <div>
            <h3 className="font-display font-bold text-[var(--h2-text-primary)] text-sm mb-1">
              1. Éditeur de la Plateforme
            </h3>
            <p>
              La plateforme web <strong>{settings.companyName}</strong> est éditée par l&apos;entreprise
              d&apos;ingénierie hydraulique et de forage dirigée par <strong>{settings.directorName}</strong> au
              Sénégal.
            </p>
            <ul className="list-disc list-inside mt-2 space-y-0.5 font-mono text-[11px]">
              <li>Numéro RCCM : {settings.rccm}</li>
              <li>Numéro NINEA : {settings.ninea}</li>
              <li>Siège Dakar : {settings.addressDakar}</li>
              <li>Base technique Thiès : {settings.addressThies}</li>
              <li>Téléphone officiel : {settings.phone}</li>
              <li>Email de contact : {settings.email}</li>
            </ul>
          </div>

          <div>
            <h3 className="font-display font-bold text-[var(--h2-text-primary)] text-sm mb-1">
              2. Directeur de la Publication
            </h3>
            <p>
              Le directeur de la publication est <strong>{settings.directorName}</strong>, en sa qualité de
              Directeur Général et Fondateur.
            </p>
          </div>

          <div>
            <h3 className="font-display font-bold text-[var(--h2-text-primary)] text-sm mb-1">
              3. Propriété Intellectuelle
            </h3>
            <p>
              L&apos;ensemble des contenus, marques, éléments graphiques, photographies et schémas techniques
              présents sur ce site sont protégés par les lois relatives à la propriété intellectuelle en
              République du Sénégal.
            </p>
          </div>

          <div>
            <h3 className="font-display font-bold text-[var(--h2-text-primary)] text-sm mb-1">
              4. Réglementation des Forages
            </h3>
            <p>
              Les ouvrages de forages et prélèvements d&apos;eau souterraine sont réalisés dans le strict
              respect du Code de l&apos;Eau de la République du Sénégal et sous la supervision des services
              régionaux de l&apos;Hydraulique (DGPRE).
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-4 text-xs text-[var(--h2-text-secondary)] leading-relaxed">
          <div>
            <h3 className="font-display font-bold text-[var(--h2-text-primary)] text-sm mb-1">
              1. Conformité avec la législation sénégalaise (CDP)
            </h3>
            <p>
              Conformément à la <strong>Loi n° 2008-12 du 25 janvier 2008</strong> portant sur la protection
              des données à caractère personnel, {settings.companyName} s&apos;engage à préserver la
              confidentialité des informations recueillies auprès de ses clients et partenaires.
            </p>
          </div>

          <div>
            <h3 className="font-display font-bold text-[var(--h2-text-primary)] text-sm mb-1">
              2. Données collectées
            </h3>
            <p>
              Les données collectées (nom, numéro de téléphone, région, usage de l&apos;eau, coordonnées de
              projet) proviennent exclusivement des formulaires de demande de devis et de contact.
            </p>
          </div>

          <div>
            <h3 className="font-display font-bold text-[var(--h2-text-primary)] text-sm mb-1">
              3. Finalité des traitements
            </h3>
            <p>
              Ces données sont uniquement utilisées pour l&apos;établissement des devis techniques, la
              planification des visites géologiques et le suivi d&apos;exécution des chantiers. Aucune donnée
              n&apos;est revendue à des tiers.
            </p>
          </div>

          <div>
            <h3 className="font-display font-bold text-[var(--h2-text-primary)] text-sm mb-1">
              4. Droits d&apos;accès et de rectification
            </h3>
            <p>
              Vous disposez d&apos;un droit d&apos;accès, de modification et de suppression de vos informations
              personnelles sur simple demande par email à : <strong>{settings.email}</strong>.
            </p>
          </div>
        </div>
      )}
    </CommandModal>
  );
};
