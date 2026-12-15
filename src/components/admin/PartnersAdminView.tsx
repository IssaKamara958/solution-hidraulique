/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Partner, PartnerInteraction, PartnerStatus, PartnerCategory, UserRole } from '../../types';
import { Plus, Search, FileText, MessageSquare } from 'lucide-react';
import { hasPermission } from '../../services/permissions';
import { partnerInteractionCreateSchema } from '../../services/validation';
import {
  ActionButton,
  CommandModal,
  H2AlertBanner,
  H2Input,
  H2Select,
  H2Textarea,
  StatusBadge,
} from '../ui';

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
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--h2-text-primary)] tracking-tight">
            Registre des Partenaires &amp; Alliances
          </h1>
          <p className="text-xs sm:text-sm text-[var(--h2-text-secondary)] mt-1">
            Gestion des conventions, fournisseurs d&apos;équipements certifiés et coopératives agricoles.
          </p>
        </div>

        {canWritePartners && (
          <ActionButton
            variant="primary"
            size="md"
            icon={<Plus className="w-4 h-4" />}
            onClick={() => setShowAddModal(true)}
            className="self-start sm:self-auto"
          >
            Inscrire un Partenaire
          </ActionButton>
        )}
      </div>

      {/* Filter and Search Bar */}
      <div className="h2-surface p-4 rounded-[var(--h2-radius-lg)] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search
            className="w-4 h-4 text-[var(--h2-text-muted)] absolute left-3 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            aria-label="Rechercher un partenaire"
            placeholder="Rechercher partenaire, contact, région..."
            className="h2-focus-ring w-full pl-9 pr-3 min-h-[40px] py-2 text-xs bg-[var(--h2-surface-2)] text-[var(--h2-text-primary)] placeholder:text-[var(--h2-text-muted)] border border-[var(--h2-border-subtle)] rounded-[var(--h2-radius-md)]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          {['all', 'prospect', 'under_review', 'verified', 'contracted'].map((st) => (
            <button
              type="button"
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`h2-focus-ring px-3 min-h-[36px] py-1.5 rounded-[var(--h2-radius-md)] font-semibold cursor-pointer border transition-colors ${
                statusFilter === st
                  ? 'bg-[var(--h2-accent-primary)] text-[var(--h2-accent-ink)] border-[var(--h2-accent-primary)]'
                  : 'bg-[var(--h2-surface-2)] text-[var(--h2-text-secondary)] border-[var(--h2-border-subtle)] hover:text-[var(--h2-text-primary)]'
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
        <div className="h2-surface rounded-[var(--h2-radius-xl)] p-10 text-center text-xs text-[var(--h2-text-muted)]">
          Aucun partenaire enregistré dans le registre pour le moment.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredPartners.map((partner) => (
            <div
              key={partner.id}
              className="h2-surface rounded-[var(--h2-radius-xl)] p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <StatusBadge tone="info" label={getCategoryLabel(partner.category)} />

                  <select
                    value={partner.status}
                    disabled={!canWritePartners}
                    aria-label={`Statut du partenaire ${partner.companyName}`}
                    onChange={(e) => onUpdatePartnerStatus(partner.id, e.target.value as PartnerStatus)}
                    className="h2-focus-ring text-xs font-semibold border border-[var(--h2-border-subtle)] rounded-[var(--h2-radius-sm)] py-1.5 px-2.5 bg-[var(--h2-surface-2)] text-[var(--h2-text-primary)] cursor-pointer disabled:opacity-60"
                  >
                    <option value="prospect">1. Prospect</option>
                    <option value="under_review">2. En cours de vérification</option>
                    <option value="verified">3. Critères validés</option>
                    <option value="contracted">4. Contractualisé</option>
                  </select>
                </div>

                <h3 className="font-display text-lg font-bold text-[var(--h2-text-primary)] mb-1">
                  {partner.companyName}
                </h3>

                <div className="space-y-1 text-xs text-[var(--h2-text-secondary)] mb-4">
                  <div className="font-semibold text-[var(--h2-text-primary)]">
                    Contact : {partner.contactPerson}
                  </div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[var(--h2-text-muted)] font-mono break-all">
                    <span>{partner.phone}</span>
                    {partner.email && (
                      <>
                        <span>·</span>
                        <span>{partner.email}</span>
                      </>
                    )}
                  </div>
                  <div className="text-[var(--h2-text-muted)]">Région : {partner.region}</div>
                </div>

                {partner.notes && (
                  <p className="text-xs text-[var(--h2-text-secondary)] leading-relaxed mb-4 bg-[var(--h2-surface-2)] p-3 rounded-[var(--h2-radius-md)] border border-[var(--h2-border-subtle)]">
                    {partner.notes}
                  </p>
                )}
              </div>

              <div className="pt-3 border-t border-[var(--h2-border-subtle)] flex flex-wrap items-center justify-between gap-2 text-xs">
                {partner.contractRef ? (
                  <div className="flex items-center gap-1.5 text-[var(--h2-text-secondary)] font-mono text-[11px]">
                    <FileText className="w-3.5 h-3.5 text-[var(--h2-accent-primary)]" aria-hidden="true" />
                    <span>Réf : {partner.contractRef}</span>
                  </div>
                ) : (
                  <span className="text-[11px] text-[var(--h2-text-muted)]">Aucun contrat signé</span>
                )}

                <ActionButton
                  variant="secondary"
                  size="sm"
                  icon={<MessageSquare className="w-3.5 h-3.5 text-[var(--h2-accent-primary)]" />}
                  onClick={() => {
                    setInteractionError(null);
                    setSelectedPartnerForInteractions(partner);
                  }}
                >
                  Suivi ({partnerInteractions.filter((i) => i.partnerId === partner.id).length})
                </ActionButton>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Partner Modal */}
      <CommandModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        size="md"
        title="Inscrire un Partenaire"
        description="Ajout d'un fournisseur, bureau d'études ou coopérative partenaire"
      >
        <form onSubmit={handleCreatePartner} className="space-y-4">
          <H2Input
            label="Nom de l'Entreprise ou de la Structure"
            type="text"
            required
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            placeholder="Ex: Sahel Solaire SARL, COMAP Niayes..."
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <H2Select
              label="Catégorie"
              required
              value={category}
              onChange={(e) => setCategory(e.target.value as PartnerCategory)}
              options={[
                { value: 'equipment_supplier', label: "Fournisseur d'équipements" },
                { value: 'agri_coop', label: 'Coopérative maraîchère' },
                { value: 'study_office', label: "Bureau d'études hydrogéologiques" },
                { value: 'ngo_institution', label: 'ONG & Institution' },
                { value: 'drilling_artisan', label: 'Artisan foreur local' },
              ]}
            />
            <H2Input
              label="Région"
              type="text"
              required
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              placeholder="Ex: Thiès, Dakar, Saint-Louis..."
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <H2Input
              label="Personne de Contact"
              type="text"
              required
              value={contactPerson}
              onChange={(e) => setContactPerson(e.target.value)}
              placeholder="Nom du responsable"
            />
            <H2Input
              label="Téléphone"
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+221 77 000 00 00"
              className="font-mono"
            />
          </div>

          <H2Input
            label="Email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="contact@partenaire.sn"
          />

          <H2Input
            label="Référence de Contrat / Accord (Si applicable)"
            type="text"
            value={contractRef}
            onChange={(e) => setContractRef(e.target.value)}
            placeholder="Ex: CONV-CADRE-2026-03"
            className="font-mono"
          />

          <H2Textarea
            label="Observations & Justificatifs techniques"
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Matériel distribué, certifications, conditions accordées..."
          />

          <div className="flex justify-end gap-2 pt-2">
            <ActionButton type="button" variant="secondary" size="sm" onClick={() => setShowAddModal(false)}>
              Annuler
            </ActionButton>
            <ActionButton type="submit" variant="primary" size="sm">
              Enregistrer Partenaire
            </ActionButton>
          </div>
        </form>
      </CommandModal>

      {/* Partner Interactions Modal */}
      <CommandModal
        isOpen={Boolean(selectedPartnerForInteractions)}
        onClose={() => setSelectedPartnerForInteractions(null)}
        size="lg"
        title={
          selectedPartnerForInteractions
            ? `Historique des Échanges : ${selectedPartnerForInteractions.companyName}`
            : 'Historique des Échanges'
        }
        description={
          selectedPartnerForInteractions
            ? `Contact : ${selectedPartnerForInteractions.contactPerson} · ${selectedPartnerForInteractions.phone}`
            : undefined
        }
      >
        {selectedPartnerForInteractions && (
          <div className="space-y-5">
            {canWritePartners && (
              <form
                onSubmit={handleLogInteraction}
                className="p-4 rounded-[var(--h2-radius-lg)] bg-[var(--h2-surface-2)] border border-[var(--h2-border-subtle)] space-y-3"
              >
                <div className="text-xs font-bold text-[var(--h2-text-primary)]">
                  Consigner un nouvel échange
                </div>
                {interactionError && (
                  <H2AlertBanner tone="critical" title="Erreur d'enregistrement" message={interactionError} />
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <H2Select
                    label="Type d'échange"
                    value={interactionType}
                    onChange={(e) =>
                      setInteractionType(e.target.value as PartnerInteraction['interactionType'])
                    }
                    options={[
                      { value: 'call', label: 'Appel téléphonique' },
                      { value: 'meeting', label: 'Réunion / Entretien' },
                      { value: 'quote_request', label: 'Demande de devis fournisseur' },
                      { value: 'site_visit', label: 'Visite terrain / Dépôt' },
                      { value: 'contract', label: 'Négociation / Contrat' },
                    ]}
                  />
                  <H2Input
                    label="Date"
                    type="date"
                    required
                    value={interactionDate}
                    onChange={(e) => setInteractionDate(e.target.value)}
                    className="font-mono"
                  />
                </div>

                <H2Textarea
                  label="Compte-rendu"
                  rows={2}
                  required
                  value={interactionSummary}
                  onChange={(e) => setInteractionSummary(e.target.value)}
                  placeholder="Ex: Négociation remise 10% sur les lots de crépines 200mm..."
                />

                <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
                  <div className="flex-1">
                    <H2Input
                      label="Prochaine action"
                      type="text"
                      value={interactionNextAction}
                      onChange={(e) => setInteractionNextAction(e.target.value)}
                      placeholder="Ex: Relancer proforma vendredi..."
                    />
                  </div>
                  <ActionButton type="submit" variant="primary" size="md" loading={submittingInteraction}>
                    Ajouter au Suivi
                  </ActionButton>
                </div>
              </form>
            )}

            <div className="space-y-3 text-xs">
              {partnerInteractions.filter((i) => i.partnerId === selectedPartnerForInteractions.id).length ===
              0 ? (
                <div className="p-8 text-center text-[var(--h2-text-muted)] bg-[var(--h2-surface-2)] rounded-[var(--h2-radius-lg)] border border-dashed border-[var(--h2-border-subtle)]">
                  Aucun échange enregistré avec ce partenaire pour le moment.
                </div>
              ) : (
                partnerInteractions
                  .filter((i) => i.partnerId === selectedPartnerForInteractions.id)
                  .map((item) => (
                    <div
                      key={item.id}
                      className="p-4 rounded-[var(--h2-radius-lg)] bg-[var(--h2-surface-2)] border border-[var(--h2-border-subtle)] space-y-1.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--h2-text-muted)]">
                        <span className="font-bold text-[var(--h2-accent-primary)]">
                          {interactionTypeLabels[item.interactionType] || item.interactionType}
                        </span>
                        <span className="font-mono tabular-nums">
                          {item.date} · {item.authorName}
                        </span>
                      </div>
                      <p className="text-[var(--h2-text-primary)] leading-relaxed">{item.summary}</p>
                      {item.nextAction && (
                        <div className="text-[11px] text-[var(--h2-text-secondary)] pt-1">
                          <span className="font-semibold text-[var(--h2-text-primary)]">Suite prévue : </span>
                          {item.nextAction}
                        </div>
                      )}
                    </div>
                  ))
              )}
            </div>
          </div>
        )}
      </CommandModal>
    </div>
  );
};
