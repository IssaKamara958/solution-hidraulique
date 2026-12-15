/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { CheckCircle, Send, Building2, Sprout, Layers, Truck } from 'lucide-react';
import { PartnerCategory } from '../../types';
import {
  ActionButton,
  CommandModal,
  H2AlertBanner,
  H2Input,
  H2Select,
  H2Textarea,
} from '../ui';

export interface PartnerApplicationInput {
  companyName: string;
  category: PartnerCategory;
  contactPerson: string;
  phone: string;
  email: string;
  region: string;
  notes: string;
}

interface PartnersPublicProps {
  onSubmitPartnerApplication: (application: PartnerApplicationInput) => Promise<void> | void;
  whatsappNumber?: string;
}

const PARTNER_CATEGORY_OPTIONS = [
  { value: 'equipment_supplier', label: "Fournisseur d'équipements" },
  { value: 'agri_coop', label: 'Coopérative agricole' },
  { value: 'study_office', label: "Bureau d'études hydrogéologiques" },
  { value: 'ngo_institution', label: 'ONG / Institution de développement' },
  { value: 'drilling_artisan', label: 'Artisan foreur / Partenaire local' },
];

const PARTNER_REGION_OPTIONS = [
  { value: 'Dakar', label: 'Dakar' },
  { value: 'Thiès', label: 'Thiès' },
  { value: 'Fatick', label: 'Fatick' },
  { value: 'Saint-Louis', label: 'Saint-Louis' },
  { value: 'Tout le Sénégal', label: 'Tout le Sénégal' },
];

export const PartnersPublicSection: React.FC<PartnersPublicProps> = ({
  onSubmitPartnerApplication,
  whatsappNumber = '+221774709718',
}) => {
  const [showApplyModal, setShowApplyModal] = useState<boolean>(false);
  const [companyName, setCompanyName] = useState<string>('');
  const [category, setCategory] = useState<PartnerCategory>('equipment_supplier');
  const [contactPerson, setContactPerson] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [region, setRegion] = useState<string>('Dakar');
  const [proposalNotes, setProposalNotes] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successSubmitted, setSuccessSubmitted] = useState<boolean>(false);

  const partnerPillars = [
    {
      icon: Truck,
      title: 'Fournisseurs de matériel hydraulique & solaire',
      description:
        'Distributeurs de tubes PVC certifiés alimentaires, crépines usinées, pompes solaires Grundfos/Lorentz et panneaux photovoltaïques.',
      criteria:
        'Garantie constructeur minimum 2 ans, fiches techniques certifiées, disponibilité locale de pièces détachées au Sénégal.',
    },
    {
      icon: Sprout,
      title: 'Coopératives & Groupements Agricoles',
      description:
        'GIE et associations de maraîchers dans les Niayes, la vallée du fleuve et le bassin arachidier recherchant des forages productifs groupés.',
      criteria:
        "Regroupement officiel de producteurs, projet d'irrigation structuré, convention de maintenance préventive.",
    },
    {
      icon: Layers,
      title: "Bureaux d'Études & Géophysiciens",
      description:
        "Cabinets spécialisés en hydrogéologie, géophysique par sondage électrique et études d'impact environnemental (EIES).",
      criteria:
        "Équipements de mesure étalonnés, qualification universitaire ou professionnelle reconnue par le Ministère de l'Hydraulique.",
    },
    {
      icon: Building2,
      title: 'Entreprises de BTP & Génie Civil',
      description:
        "Sociétés de construction nécessitant l'adduction d'eau de chantier, l'abattement de nappe ou des forages d'eau de secours.",
      criteria: 'Entreprise immatriculée au RCCM, respect des règles HSE et coordination technique de chantier.',
    },
  ];

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (companyName.trim().length < 2 || contactPerson.trim().length < 2 || phone.trim().length < 6) {
      setErrorMsg('Veuillez renseigner les champs obligatoires (entreprise, responsable et téléphone).');
      return;
    }

    try {
      setSubmitting(true);
      await onSubmitPartnerApplication({
        companyName: companyName.trim(),
        category,
        contactPerson: contactPerson.trim(),
        phone: phone.trim(),
        email: email.trim(),
        region,
        notes: proposalNotes.trim() || 'Candidature reçue via le formulaire de partenariat en ligne.',
      });
      setSuccessSubmitted(true);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Erreur lors de la transmission de votre candidature.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="partners"
      className="py-16 lg:py-24 bg-[var(--h2-bg-canvas)] border-b border-[var(--h2-border-subtle)]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-12">
          <div className="text-xs font-semibold uppercase tracking-wider text-[var(--h2-accent-primary)] mb-2">
            Écosystème professionnel &amp; Synergies
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[var(--h2-text-primary)] tracking-tight text-balance">
            Programme Partenaires &amp; Réseau d&apos;Excellence Hydraulique
          </h2>
          <p className="mt-4 text-base sm:text-lg text-[var(--h2-text-secondary)] leading-relaxed">
            Nous collaborons avec un réseau rigoureusement qualifié de fournisseurs d&apos;équipements, coopératives
            agricoles et spécialistes hydrogéologiques afin de garantir des forages pérennes.
          </p>
        </div>

        <div className="mb-12">
          <H2AlertBanner
            tone="info"
            title="Charte de transparence des partenariats"
            message="Toute collaboration fait l'objet d'un processus de vérification formel (documents d'homologation, conformité matérielle avec les normes sénégalaises et contrats écrits). Nous ne publions aucun logo ni mention institutionnelle sans accord contractuel officiel validé."
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-14">
          {partnerPillars.map((pillar, idx) => {
            const Icon = pillar.icon;
            return (
              <div
                key={idx}
                className="h2-surface rounded-[var(--h2-radius-xl)] p-7 flex flex-col justify-between hover:border-[var(--h2-border-strong)] transition-colors"
              >
                <div>
                  <div className="w-10 h-10 rounded-[var(--h2-radius-md)] bg-[var(--h2-accent-soft)] flex items-center justify-center text-[var(--h2-accent-primary)] border border-[var(--h2-border-subtle)] mb-4">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-lg font-bold text-[var(--h2-text-primary)] mb-2">
                    {pillar.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[var(--h2-text-secondary)] leading-relaxed mb-4">
                    {pillar.description}
                  </p>
                </div>

                <div className="p-3.5 bg-[var(--h2-surface-2)] rounded-[var(--h2-radius-md)] border border-[var(--h2-border-subtle)] text-xs">
                  <span className="font-semibold text-[var(--h2-text-primary)]">Critères d&apos;homologation : </span>
                  <span className="text-[var(--h2-text-secondary)]">{pillar.criteria}</span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="p-8 h2-glass rounded-[var(--h2-radius-xl)] shadow-[var(--h2-shadow-glow)] flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-1 max-w-2xl">
            <h3 className="font-display text-xl font-bold text-[var(--h2-text-primary)]">
              Vous êtes fournisseur, coopérative maraîchère ou bureau d&apos;études ?
            </h3>
            <p className="text-xs sm:text-sm text-[var(--h2-text-secondary)]">
              Soumettez votre dossier pour rejoindre notre registre de partenaires agréés et développer des synergies
              d&apos;approvisionnement ou de chantiers conjoints.
            </p>
          </div>
          <ActionButton
            type="button"
            variant="primary"
            size="md"
            onClick={() => {
              setErrorMsg(null);
              setSuccessSubmitted(false);
              setShowApplyModal(true);
            }}
            className="shrink-0"
          >
            Déposer une demande de partenariat
          </ActionButton>
        </div>
      </div>

      {/* Partner Application Modal */}
      <CommandModal
        isOpen={showApplyModal}
        onClose={() => setShowApplyModal(false)}
        size="md"
        title="Candidature au Registre des Partenaires"
        description="Adama Touré Mini Forage & Solutions Hydrauliques"
      >
        {successSubmitted ? (
          <div className="text-center py-6 space-y-4">
            <div className="w-12 h-12 bg-[var(--h2-status-nominal-bg)] text-[var(--h2-status-nominal)] border border-[var(--h2-status-nominal-border)] rounded-full flex items-center justify-center mx-auto">
              <CheckCircle className="w-6 h-6" aria-hidden="true" />
            </div>
            <h3 className="font-display text-lg font-bold text-[var(--h2-text-primary)]">
              Dossier de candidature transmis !
            </h3>
            <p className="text-xs text-[var(--h2-text-secondary)] max-w-sm mx-auto leading-relaxed">
              Votre demande a bien été transmise à notre équipe Partenariats &amp; Direction. Nous reviendrons vers
              vous sous 5 jours ouvrés pour la vérification des qualifications.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-1">
              <a
                href={`https://wa.me/${whatsappNumber.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
                  [
                    `Bonjour Issa KAMARA (Assistant d'Adama Touré),`,
                    `Je viens de déposer une candidature partenaire sur le site officiel :`,
                    ``,
                    `*CONTEXTE :* PARTENARIAT`,
                    `- Organisation / Entreprise : ${companyName.trim()}`,
                    `- Catégorie : ${PARTNER_CATEGORY_OPTIONS.find((o) => o.value === category)?.label || category}`,
                    `- Région d'intervention : ${region}`,
                    `- Contact / Responsable : ${contactPerson.trim()}`,
                    `- Téléphone : ${phone.trim()}`,
                    `- Email : ${email.trim() || 'Non renseigné'}`,
                    `- Proposition : ${proposalNotes.trim() || 'Dossier transmis via le portail'}`,
                  ].join('\n')
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="h2-focus-ring w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[40px] px-4 py-2 bg-[var(--h2-status-nominal)] hover:opacity-90 text-white rounded-[var(--h2-radius-md)] text-xs font-semibold transition-opacity cursor-pointer"
              >
                <span>Suivi WhatsApp · Issa KAMARA</span>
              </a>
              <ActionButton
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setShowApplyModal(false)}
              >
                Fermer
              </ActionButton>
            </div>
          </div>
        ) : (
          <form onSubmit={handleApply} noValidate className="space-y-4">
            {errorMsg && (
              <H2AlertBanner tone="critical" title="Validation requise" message={errorMsg} />
            )}

            <H2Input
              label="Nom de l'organisation ou entreprise"
              type="text"
              required
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="Ex: Sahel Pompage Tech SARL, Coopérative Niayes Bio..."
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <H2Select
                label="Catégorie d'activité"
                required
                value={category}
                onChange={(e) => setCategory(e.target.value as PartnerCategory)}
                options={PARTNER_CATEGORY_OPTIONS}
              />

              <H2Select
                label="Région principale d'intervention"
                required
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                options={PARTNER_REGION_OPTIONS}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <H2Input
                label="Personne de contact / Responsable"
                type="text"
                required
                value={contactPerson}
                onChange={(e) => setContactPerson(e.target.value)}
                placeholder="Nom et fonction"
              />

              <H2Input
                label="Téléphone professionnel"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+221 77 000 00 00"
                className="font-mono"
              />
            </div>

            <H2Input
              label="Adresse email officielle"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="contact@entreprise.sn"
            />

            <H2Textarea
              label="Présentation des produits / proposition de collaboration"
              rows={3}
              value={proposalNotes}
              onChange={(e) => setProposalNotes(e.target.value)}
              placeholder="Présentez brièvement vos garanties, certifications (ISO, TÜV, NINEA) et le type de synergie souhaitée..."
            />

            <ActionButton
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              loading={submitting}
              icon={<Send className="w-3.5 h-3.5" />}
            >
              {submitting ? 'Envoi en cours...' : 'Soumettre ma demande de partenariat'}
            </ActionButton>
          </form>
        )}
      </CommandModal>
    </section>
  );
};
