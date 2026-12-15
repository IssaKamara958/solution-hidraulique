/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Partner, PartnerInteraction, PartnerStatus, PartnerCategory, UserRole } from '../../types';
import { Plus, Search, FileText, X, MessageSquare } from 'lucide-react';
import { hasPermission } from '../../services/permissions';
import { partnerInteractionCreateSchema } from '../../services/validation';

interface PartnersAdminViewProps {
  partners: Partner[];
  partnerInteractions: PartnerInteraction[];
  onUpdatePartnerStatus: (partnerId: string, status: PartnerStatus) => Promise<void> | void;
  onAddPartner: (newPartner: Omit<Partner, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void> | void;
  onAddPartnerInteraction: (input: {
    partnerId: string;
    interactionType: PartnerInteraction['interactionType'];
    summary: string;
    nextAction?: string;
    date: string;
  }) => Promise<void>;
  currentRole: UserRole;
}

export const PartnersAdminView: React.FC<PartnersAdminViewProps> = ({
  partners,
  partnerInteractions,
  onUpdatePartnerStatus,
  onAddPartner,
  onAddPartnerInteraction,
  currentRole,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedPartnerForInteractions, setSelectedPartnerForInteractions] = useState<Partner | null>(null);
  const [interactionType, setInteractionType] = useState<PartnerInteraction['interactionType']>('call');
  const [interactionSummary, setInteractionSummary] = useState('');
  const [interactionNextAction, setInteractionNextAction] = useState('');
  const [interactionDate, setInteractionDate] = useState(new Date().toISOString().split('T')[0]);
  const [interactionError, setInteractionError] = useState<string | null>(null);
  const [submittingInteraction, setSubmittingInteraction] = useState(false);

  const canWritePartners = hasPermission(currentRole, 'partners:write');

  // New partner state
  const [companyName, setCompanyName] = useState('');
  const [category, setCategory] = useState<PartnerCategory>('equipment_supplier');
  const [contactPerson, setContactPerson] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [region, setRegion] = useState('Dakar');
  const [notes, setNotes] = useState('');
  const [contractRef, setContractRef] = useState('');

  const filteredPartners = partners.filter((p) => {
    const matchesSearch =
      p.companyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.contactPerson.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.phone.includes(searchTerm) ||
      p.region.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleCreatePartner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName.trim() || !contactPerson.trim() || !phone.trim() || !canWritePartners) return;

    await onAddPartner({
      companyName: companyName.trim(),
      category,
      contactPerson: contactPerson.trim(),
      phone: phone.trim(),
      email: email.trim(),
      region,
      status: 'prospect',
      verifiedQualifications: false,
      notes: notes.trim(),
      contractRef: contractRef.trim() || undefined,
    });

    setShowAddModal(false);
    setCompanyName('');
    setContactPerson('');
    setPhone('');
    setEmail('');
    setNotes('');
    setContractRef('');
  };

  const handleLogInteraction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPartnerForInteractions || !canWritePartners) return;
    setInteractionError(null);

    const parsed = partnerInteractionCreateSchema.safeParse({
      partnerId: selectedPartnerForInteractions.id,
      interactionType,
      summary: interactionSummary,
      nextAction: interactionNextAction.trim() || undefined,
      date: interactionDate,
    });

    if (!parsed.success) {
      setInteractionError(parsed.error.issues[0]?.message || 'Veuillez vérifier la saisie.');
      return;
    }

    try {
      setSubmittingInteraction(true);
      await onAddPartnerInteraction(parsed.data);
      setInteractionSummary('');
      setInteractionNextAction('');
    } catch (err: unknown) {
      setInteractionError(err instanceof Error ? err.message : "Erreur lors de l'enregistrement de l'échange.");
    } finally {
      setSubmittingInteraction(false);
    }
  };

  const interactionTypeLabels: Record<PartnerInteraction['interactionType'], string> = {
    call: 'Appel téléphonique',
    meeting: 'Réunion / Entretien',
    quote_request: 'Demande de devis fournisseur',
    site_visit: 'Visite terrain / Dépôt',
    contract: 'Négociation / Contrat',
  };

  const getCategoryLabel = (cat: PartnerCategory) => {
    switch (cat) {
      case 'equipment_supplier':
        return 'Fournisseur Équipements';
      case 'agri_coop':
        return 'Coopérative Maraîchère';
      case 'study_office':
        return "Bureau d'Études Hydro";
      case 'ngo_institution':
        return 'ONG & Institution';
      case 'drilling_artisan':
        return 'Artisan & Forage Local';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Registre des Partenaires &amp; Alliances
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Gestion des conventions, fournisseurs d&apos;équipements certifiés et coopératives agricoles.
          </p>
        </div>

        {canWritePartners && (
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-xs font-semibold transition-colors cursor-pointer shadow-xs self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Inscrire un Partenaire</span>
          </button>
        )}
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Rechercher partenaire, contact, région..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          {['all', 'prospect', 'under_review', 'verified', 'contracted'].map((st) => (
            <button
              type="button"
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg font-medium cursor-pointer ${
                statusFilter === st
                  ? 'bg-slate-900 text-white font-semibold'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {st === 'all'
                ? 'Tous les statuts'
                : st === 'contracted'
                  ? 'Contractualisé'
                  : st === 'verified'
                    ? 'Vérifié'
                    : st === 'under_review'
                      ? 'En révision'
                      : 'Prospect'}
            </button>
          ))}
        </div>
      </div>

      {/* Partners List */}
      {filteredPartners.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-xs text-slate-400">
          Aucun partenaire enregistré dans le registre pour le moment.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredPartners.map((partner) => (
            <div key={partner.id} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <span className="text-xs font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded border border-teal-100">
                    {getCategoryLabel(partner.category)}
                  </span>

                  <select
                    value={partner.status}
                    disabled={!canWritePartners}
                    onChange={(e) => onUpdatePartnerStatus(partner.id, e.target.value as PartnerStatus)}
                    className="text-xs font-semibold border border-slate-200 rounded-lg py-1 px-2 bg-slate-50 focus:outline-none cursor-pointer disabled:opacity-60"
                  >
                    <option value="prospect">1. Prospect</option>
                    <option value="under_review">2. En cours de vérification</option>
                    <option value="verified">3. Critères validés</option>
                    <option value="contracted">4. Contractualisé</option>
                  </select>
                </div>

                <h3 className="text-lg font-bold text-slate-900 mb-1">{partner.companyName}</h3>

                <div className="space-y-1 text-xs text-slate-600 mb-4">
                  <div className="font-semibold text-slate-800">Contact : {partner.contactPerson}</div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-slate-500 font-mono break-all">
                    <span>{partner.phone}</span>
                    {partner.email && (
                      <>
                        <span>·</span>
                        <span>{partner.email}</span>
                      </>
                    )}
                  </div>
                  <div className="text-slate-500">Région : {partner.region}</div>
                </div>

                {partner.notes && (
                  <p className="text-xs text-slate-600 leading-relaxed mb-4 bg-slate-50 p-3 rounded-xl border border-slate-200/80">
                    {partner.notes}
                  </p>
                )}
              </div>

              <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                {partner.contractRef ? (
                  <div className="flex items-center gap-1.5 text-slate-700 font-mono text-[11px]">
                    <FileText className="w-3.5 h-3.5 text-teal-600" />
                    <span>Réf : {partner.contractRef}</span>
                  </div>
                ) : (
                  <span className="text-[11px] text-slate-400">Aucun contrat signé</span>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setInteractionError(null);
                    setSelectedPartnerForInteractions(partner);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  <MessageSquare className="w-3.5 h-3.5 text-teal-600" />
                  <span>
                    Suivi ({partnerInteractions.filter((i) => i.partnerId === partner.id).length})
                  </span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Partner Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="relative bg-white rounded-2xl shadow-2xl max-w-lg w-full border border-slate-200 p-6 my-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h3 className="text-base font-bold text-slate-900">Inscrire un Partenaire</h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreatePartner} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Nom de l&apos;Entreprise ou de la Structure *
                </label>
                <input
                  type="text"
                  required
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="Ex: Sahel Solaire SARL, COMAP Niayes..."
                  className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Catégorie *
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as PartnerCategory)}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs"
                  >
                    <option value="equipment_supplier">Fournisseur d&apos;équipements</option>
                    <option value="agri_coop">Coopérative maraîchère</option>
                    <option value="study_office">Bureau d&apos;études hydrogéologiques</option>
                    <option value="ngo_institution">ONG &amp; Institution</option>
                    <option value="drilling_artisan">Artisan foreur local</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Région *
                  </label>
                  <input
                    type="text"
                    required
                    value={region}
                    onChange={(e) => setRegion(e.target.value)}
                    placeholder="Ex: Thiès, Dakar, Saint-Louis..."
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Personne de Contact *
                  </label>
                  <input
                    type="text"
                    required
                    value={contactPerson}
                    onChange={(e) => setContactPerson(e.target.value)}
                    placeholder="Nom du responsable"
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Téléphone *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+221 77 000 00 00"
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Email *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="contact@partenaire.sn"
                  className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Référence de Contrat / Accord (Si applicable)
                </label>
                <input
                  type="text"
                  value={contractRef}
                  onChange={(e) => setContractRef(e.target.value)}
                  placeholder="Ex: CONV-CADRE-2026-03"
                  className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Observations &amp; Justificatifs techniques
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Matériel distribué, certifications, conditions accordées..."
                  className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg font-semibold cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg font-semibold cursor-pointer"
                >
                  Enregistrer Partenaire
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Partner Interactions Modal */}
      {selectedPartnerForInteractions && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="relative bg-white rounded-2xl shadow-2xl max-w-2xl w-full border border-slate-200 p-6 my-8 max-h-[90dvh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Historique des Échanges : {selectedPartnerForInteractions.companyName}
                </h3>
                <p className="text-[11px] text-slate-500">
                  Contact : {selectedPartnerForInteractions.contactPerson} · {selectedPartnerForInteractions.phone}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPartnerForInteractions(null)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {canWritePartners && (
              <form
                onSubmit={handleLogInteraction}
                className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3 mb-5 text-xs"
              >
                <div className="font-bold text-slate-800">Consigner un nouvel échange</div>
                {interactionError && (
                  <div className="p-2 rounded-lg bg-red-50 border border-red-200 text-red-700">
                    {interactionError}
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                      Type d&apos;échange
                    </label>
                    <select
                      value={interactionType}
                      onChange={(e) =>
                        setInteractionType(e.target.value as PartnerInteraction['interactionType'])
                      }
                      className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs"
                    >
                      <option value="call">Appel téléphonique</option>
                      <option value="meeting">Réunion / Entretien</option>
                      <option value="quote_request">Demande de devis fournisseur</option>
                      <option value="site_visit">Visite terrain / Dépôt</option>
                      <option value="contract">Négociation / Contrat</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                      Date *
                    </label>
                    <input
                      type="date"
                      required
                      value={interactionDate}
                      onChange={(e) => setInteractionDate(e.target.value)}
                      className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Compte-rendu *
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={interactionSummary}
                    onChange={(e) => setInteractionSummary(e.target.value)}
                    placeholder="Ex: Négociation remise 10% sur les lots de crépines 200mm..."
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs"
                  />
                </div>

                <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
                  <div className="flex-1">
                    <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                      Prochaine action
                    </label>
                    <input
                      type="text"
                      value={interactionNextAction}
                      onChange={(e) => setInteractionNextAction(e.target.value)}
                      placeholder="Ex: Relancer proforma vendredi..."
                      className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={submittingInteraction}
                    className="px-4 py-2 bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white rounded-lg font-semibold cursor-pointer whitespace-nowrap"
                  >
                    {submittingInteraction ? 'Ajout...' : 'Ajouter au Suivi'}
                  </button>
                </div>
              </form>
            )}

            <div className="space-y-3 text-xs">
              {partnerInteractions.filter((i) => i.partnerId === selectedPartnerForInteractions.id).length === 0 ? (
                <div className="p-8 text-center text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                  Aucun échange enregistré avec ce partenaire pour le moment.
                </div>
              ) : (
                partnerInteractions
                  .filter((i) => i.partnerId === selectedPartnerForInteractions.id)
                  .map((item) => (
                    <div key={item.id} className="p-4 rounded-xl border border-slate-200 space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                        <span className="font-bold text-teal-700">
                          {interactionTypeLabels[item.interactionType] || item.interactionType}
                        </span>
                        <span className="font-mono tabular-nums">
                          {item.date} · {item.authorName}
                        </span>
                      </div>
                      <p className="text-slate-800 leading-relaxed">{item.summary}</p>
                      {item.nextAction && (
                        <div className="text-[11px] text-slate-600 pt-1">
                          <span className="font-semibold text-slate-800">Suite prévue : </span>
                          {item.nextAction}
                        </div>
                      )}
                    </div>
                  ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
