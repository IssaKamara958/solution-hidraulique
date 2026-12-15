/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { CheckCircle, ShieldAlert, Send, Building2, Sprout, Layers, Truck, X } from 'lucide-react';
import { PartnerCategory } from '../../types';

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
}

export const PartnersPublicSection: React.FC<PartnersPublicProps> = ({ onSubmitPartnerApplication }) => {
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
    <section id="partners" className="py-16 lg:py-24 bg-slate-50 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-12">
          <div className="text-xs font-semibold uppercase tracking-wider text-teal-700 mb-2">
            Écosystème professionnel &amp; Synergies
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight text-balance">
            Programme Partenaires &amp; Réseau d&apos;Excellence Hydraulique
          </h2>
          <p className="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed">
            Nous collaborons avec un réseau rigoureusement qualifié de fournisseurs d&apos;équipements, coopératives
            agricoles et spécialistes hydrogéologiques afin de garantir des forages pérennes.
          </p>
        </div>

        <div className="mb-12 p-4 rounded-xl bg-white border border-slate-200 flex items-start gap-3 shadow-sm">
          <ShieldAlert className="w-5 h-5 text-teal-600 shrink-0 mt-0.5" />
          <div className="text-xs text-slate-600 leading-relaxed">
            <span className="font-semibold text-slate-900">Charte de transparence des partenariats :</span> Toute
            collaboration fait l&apos;objet d&apos;un processus de vérification formel (documents d&apos;homologation,
            conformité matérielle avec les normes sénégalaises et contrats écrits). Nous ne publions aucun logo ni
            mention institutionnelle sans accord contractuel officiel validé.
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-14">
          {partnerPillars.map((pillar, idx) => {
            const Icon = pillar.icon;
            return (
              <div
                key={idx}
                className="bg-white rounded-2xl p-7 border border-slate-200 shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="w-10 h-10 rounded-lg bg-teal-50 flex items-center justify-center text-teal-700 border border-teal-100 mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mb-2">{pillar.title}</h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-4">{pillar.description}</p>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 text-xs">
                  <span className="font-semibold text-slate-800">Critères d&apos;homologation : </span>
                  <span className="text-slate-600">{pillar.criteria}</span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="p-8 bg-slate-900 rounded-2xl text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-1 max-w-2xl">
            <h3 className="text-xl font-bold text-white">
              Vous êtes fournisseur, coopérative maraîchère ou bureau d&apos;études ?
            </h3>
            <p className="text-xs sm:text-sm text-slate-300">
              Soumettez votre dossier pour rejoindre notre registre de partenaires agréés et développer des synergies
              d&apos;approvisionnement ou de chantiers conjoints.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setErrorMsg(null);
              setSuccessSubmitted(false);
              setShowApplyModal(true);
            }}
            className="px-6 py-3 bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold rounded-lg text-xs transition-colors cursor-pointer shrink-0 shadow-sm whitespace-nowrap"
          >
            Déposer une demande de partenariat
          </button>
        </div>
      </div>

      {/* Partner Application Modal */}
      {showApplyModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="relative bg-white rounded-2xl shadow-2xl max-w-xl w-full border border-slate-200 p-5 sm:p-8 max-h-[92dvh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Candidature au Registre des Partenaires</h3>
                <p className="text-xs text-slate-500">Adama Touré Mini Forage &amp; Solutions Hydrauliques</p>
              </div>
              <button
                type="button"
                onClick={() => setShowApplyModal(false)}
                aria-label="Fermer la fenêtre"
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {successSubmitted ? (
              <div className="text-center py-6 space-y-4">
                <div className="w-12 h-12 bg-teal-100 text-teal-600 rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle className="w-6 h-6" />
                </div>
                <h4 className="text-lg font-bold text-slate-900">Dossier de candidature transmis !</h4>
                <p className="text-xs text-slate-600 max-w-sm mx-auto">
                  Votre demande a bien été transmise à notre équipe Partenariats &amp; Direction. Nous reviendrons vers
                  vous sous 5 jours ouvrés pour la vérification des qualifications.
                </p>
                <button
                  type="button"
                  onClick={() => setShowApplyModal(false)}
                  className="px-5 py-2.5 bg-slate-900 text-white rounded-lg text-xs font-semibold cursor-pointer"
                >
                  Fermer la fenêtre
                </button>
              </div>
            ) : (
              <form onSubmit={handleApply} className="space-y-4 text-xs">
                {errorMsg && (
                  <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 font-medium">
                    {errorMsg}
                  </div>
                )}

                <div>
                  <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Nom de l&apos;organisation ou entreprise *
                  </label>
                  <input
                    type="text"
                    required
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="Ex: Sahel Pompage Tech SARL, Coopérative Niayes Bio..."
                    className="w-full p-2.5 text-xs bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                      Catégorie d&apos;activité *
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as PartnerCategory)}
                      className="w-full p-2.5 text-xs bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
                    >
                      <option value="equipment_supplier">Fournisseur d&apos;équipements</option>
                      <option value="agri_coop">Coopérative agricole</option>
                      <option value="study_office">Bureau d&apos;études hydrogéologiques</option>
                      <option value="ngo_institution">ONG / Institution de développement</option>
                      <option value="drilling_artisan">Artisan foreur / Partenaire local</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                      Région principale d&apos;intervention *
                    </label>
                    <select
                      value={region}
                      onChange={(e) => setRegion(e.target.value)}
                      className="w-full p-2.5 text-xs bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
                    >
                      <option value="Dakar">Dakar</option>
                      <option value="Thiès">Thiès</option>
                      <option value="Fatick">Fatick</option>
                      <option value="Saint-Louis">Saint-Louis</option>
                      <option value="Tout le Sénégal">Tout le Sénégal</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                      Personne de contact / Responsable *
                    </label>
                    <input
                      type="text"
                      required
                      value={contactPerson}
                      onChange={(e) => setContactPerson(e.target.value)}
                      placeholder="Nom et fonction"
                      className="w-full p-2.5 text-xs bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                      Téléphone professionnel *
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+221 77 000 00 00"
                      className="w-full p-2.5 text-xs bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Adresse email officielle *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="contact@entreprise.sn"
                    className="w-full p-2.5 text-xs bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Présentation des produits / proposition de collaboration
                  </label>
                  <textarea
                    rows={3}
                    value={proposalNotes}
                    onChange={(e) => setProposalNotes(e.target.value)}
                    placeholder="Présentez brièvement vos garanties, certifications (ISO, TÜV, NINEA) et le type de synergie souhaitée..."
                    className="w-full p-2.5 text-xs bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white rounded-lg font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{submitting ? 'Envoi en cours...' : 'Soumettre ma demande de partenariat'}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
