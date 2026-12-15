/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Lead, Client, LeadStatus, WaterUse, EnergyType, UserRole } from '../../types';
import { Search, Plus, CheckCircle, FilePlus } from 'lucide-react';
import { hasPermission } from '../../services/permissions';
import { ActionButton, CommandModal, H2Input, H2Select, H2Textarea } from '../ui';

interface LeadsCRMViewProps {
  leads: Lead[];
  clients: Client[];
  onUpdateLeadStatus: (leadId: string, status: LeadStatus) => Promise<void> | void;
  onAddLead: (lead: Omit<Lead, 'id' | 'createdAt' | 'updatedAt' | 'status'>) => Promise<void> | void;
  onConvertToClient: (lead: Lead) => Promise<void> | void;
  onCreateQuoteForLead: (lead: Lead) => void;
  currentRole: UserRole;
}

export const LeadsCRMView: React.FC<LeadsCRMViewProps> = ({
  leads,
  onUpdateLeadStatus,
  onAddLead,
  onConvertToClient,
  onCreateQuoteForLead,
  currentRole,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [showAddModal, setShowAddModal] = useState(false);

  const canWriteLeads = hasPermission(currentRole, 'leads:write');
  const canConvertClient = hasPermission(currentRole, 'clients:write');
  const canCreateQuote = hasPermission(currentRole, 'quotes:write');

  // Form states
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [region, setRegion] = useState('Thiès');
  const [locality, setLocality] = useState('');
  const [waterUse] = useState<WaterUse>('agriculture');
  const [depthM, setDepthM] = useState(35);
  const [energySource, setEnergySource] = useState<EnergyType>('solar');
  const [estimatedAmount, setEstimatedAmount] = useState(3500000);
  const [source, setSource] = useState<'website' | 'whatsapp' | 'referral' | 'partner' | 'direct'>('direct');
  const [notes, setNotes] = useState('');

  const filteredLeads = leads.filter((lead) => {
    const matchesSearch =
      lead.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lead.phone.includes(searchTerm) ||
      lead.locality.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lead.region.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'all' || lead.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleCreateLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim() || !canWriteLeads) return;

    await onAddLead({
      fullName: fullName.trim(),
      phone: phone.trim(),
      email: email.trim() || undefined,
      region,
      locality: locality.trim() || region,
      waterUse,
      estimatedDepthM: Number(depthM),
      energySource,
      requiresStorage: true,
      estimatedAmount: Number(estimatedAmount),
      source,
      notes: notes.trim() || undefined,
    });

    setShowAddModal(false);
    setFullName('');
    setPhone('');
    setEmail('');
    setLocality('');
    setNotes('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--h2-text-primary)] tracking-tight">
            Gestion des Prospects &amp; Pipeline Commercial (CRM)
          </h1>
          <p className="text-xs sm:text-sm text-[var(--h2-text-secondary)] mt-1">
            Suivi des demandes de forage entrant par le site web, WhatsApp et les partenaires.
          </p>
        </div>

        {canWriteLeads && (
          <ActionButton
            variant="primary"
            size="md"
            icon={<Plus className="w-4 h-4" />}
            onClick={() => setShowAddModal(true)}
            className="self-start sm:self-auto"
          >
            Nouveau Prospect
          </ActionButton>
        )}
      </div>

      {/* Filter and Search Bar */}
      <div className="h2-surface p-4 rounded-[var(--h2-radius-lg)] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[var(--h2-text-muted)] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            aria-label="Rechercher un prospect"
            placeholder="Rechercher par nom, téléphone, localité, région..."
            className="h2-focus-ring w-full pl-9 pr-3 min-h-[40px] py-2 text-xs bg-[var(--h2-surface-2)] text-[var(--h2-text-primary)] placeholder:text-[var(--h2-text-muted)] border border-[var(--h2-border-subtle)] rounded-[var(--h2-radius-md)]"
          />
        </div>

        <div className="flex items-center gap-1.5 text-xs overflow-x-auto max-w-full pb-0.5 sm:pb-0 sm:flex-wrap">
          {['all', 'new', 'contacted', 'quoted', 'converted', 'lost'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`h2-focus-ring px-3 min-h-[36px] py-1.5 rounded-[var(--h2-radius-md)] font-semibold transition-colors cursor-pointer capitalize whitespace-nowrap shrink-0 border ${
                statusFilter === st
                  ? 'bg-[var(--h2-accent-primary)] text-[var(--h2-accent-ink)] border-[var(--h2-accent-primary)]'
                  : 'bg-[var(--h2-surface-2)] text-[var(--h2-text-secondary)] border-[var(--h2-border-subtle)] hover:text-[var(--h2-text-primary)]'
              }`}
            >
              {st === 'all' ? 'Tous les statuts' : st}
            </button>
          ))}
        </div>
      </div>

      {/* Leads Table */}
      <div className="h2-surface rounded-[var(--h2-radius-xl)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[var(--h2-surface-2)] border-b border-[var(--h2-border-subtle)] text-[var(--h2-text-muted)] uppercase tracking-wider text-[11px] font-semibold">
              <tr>
                <th className="py-3 px-4">Prospect &amp; Contact</th>
                <th className="py-3 px-4">Localisation &amp; Usage</th>
                <th className="py-3 px-4">Profondeur &amp; Énergie</th>
                <th className="py-3 px-4 text-right">Montant Estimé</th>
                <th className="py-3 px-4">Statut &amp; Source</th>
                <th className="py-3 px-4 text-right">Actions Commerciales</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--h2-border-subtle)]">
              {filteredLeads.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-[var(--h2-text-muted)] text-xs">
                    Aucun prospect enregistré pour le moment.
                  </td>
                </tr>
              ) : (
                filteredLeads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-[var(--h2-surface-2)] transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-[var(--h2-text-primary)] text-sm">{lead.fullName}</div>
                      <div className="flex items-center gap-2 text-[var(--h2-text-secondary)] mt-0.5 flex-wrap">
                        <span className="font-mono">{lead.phone}</span>
                        {lead.email && <span>· {lead.email}</span>}
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-medium text-[var(--h2-text-primary)]">{lead.locality}</div>
                      <div className="text-[var(--h2-text-muted)] text-[11px]">
                        {lead.region} · Usage : {lead.waterUse}
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-mono tabular-nums font-semibold text-[var(--h2-text-primary)]">
                        {lead.estimatedDepthM} m
                      </div>
                      <div className="text-[var(--h2-text-muted)] text-[11px]">
                        {lead.energySource === 'solar' ? 'Solaire autonome' : 'Électrique / Hybride'}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <span className="font-mono font-bold text-[var(--h2-accent-primary)] tabular-nums">
                        {lead.estimatedAmount.toLocaleString('fr-FR')} FCFA
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="space-y-1">
                        <select
                          value={lead.status}
                          disabled={!canWriteLeads}
                          aria-label={`Statut de ${lead.fullName}`}
                          onChange={(e) => onUpdateLeadStatus(lead.id, e.target.value as LeadStatus)}
                          className="h2-focus-ring text-[11px] font-semibold rounded-[var(--h2-radius-sm)] border border-[var(--h2-border-subtle)] bg-[var(--h2-surface-2)] text-[var(--h2-text-primary)] py-1 px-2 cursor-pointer disabled:opacity-60"
                        >
                          <option value="new">Nouveau prospect</option>
                          <option value="contacted">Contacté</option>
                          <option value="quoted">Devis transmis</option>
                          <option value="converted">Converti client</option>
                          <option value="lost">Sans suite</option>
                        </select>
                        <div className="text-[10px] text-[var(--h2-text-muted)]">Source : {lead.source}</div>
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {canCreateQuote && (
                          <button
                            type="button"
                            onClick={() => onCreateQuoteForLead(lead)}
                            title="Générer un devis chiffré officiel"
                            aria-label={`Générer un devis pour ${lead.fullName}`}
                            className="h2-focus-ring p-2 text-[var(--h2-accent-primary)] hover:bg-[var(--h2-accent-soft)] rounded-[var(--h2-radius-sm)] transition-colors cursor-pointer"
                          >
                            <FilePlus className="w-4 h-4" />
                          </button>
                        )}

                        {canConvertClient && lead.status !== 'converted' && (
                          <ActionButton
                            variant="secondary"
                            size="sm"
                            onClick={() => onConvertToClient(lead)}
                            icon={<CheckCircle className="w-3.5 h-3.5 text-[var(--h2-status-nominal)]" />}
                          >
                            Client
                          </ActionButton>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Lead Modal */}
      <CommandModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        size="md"
        title="Nouveau Prospect CRM"
        description="Enregistrement manuel dans le pipeline commercial"
      >
        <form onSubmit={handleCreateLead} className="space-y-4">
          <H2Input
            label="Nom et Prénom / Entreprise"
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Ex: Ibrahima Diop ou Ferme Agricole"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <H2Input
              label="Téléphone"
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+221 77 000 00 00"
              className="font-mono"
            />
            <H2Input
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="contact@exemple.sn"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <H2Select
              label="Région"
              required
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              options={[
                { value: 'Thiès', label: 'Thiès' },
                { value: 'Dakar', label: 'Dakar' },
                { value: 'Fatick', label: 'Fatick' },
                { value: 'Diourbel', label: 'Diourbel' },
                { value: 'Saint-Louis', label: 'Saint-Louis' },
                { value: 'Louga', label: 'Louga' },
                { value: 'Kaolack', label: 'Kaolack' },
              ]}
            />
            <H2Input
              label="Localité / Village"
              type="text"
              value={locality}
              onChange={(e) => setLocality(e.target.value)}
              placeholder="Ex: Pout, Kayar..."
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <H2Input
              label="Profondeur (m)"
              type="number"
              min={5}
              max={500}
              value={depthM}
              onChange={(e) => setDepthM(Number(e.target.value))}
              className="font-mono"
            />
            <H2Select
              label="Énergie"
              value={energySource}
              onChange={(e) => setEnergySource(e.target.value as EnergyType)}
              options={[
                { value: 'solar', label: 'Solaire' },
                { value: 'grid', label: 'Senelec' },
                { value: 'generator', label: 'Groupe' },
                { value: 'hybrid', label: 'Hybride' },
              ]}
            />
            <H2Select
              label="Source"
              value={source}
              onChange={(e) => setSource(e.target.value as 'website' | 'whatsapp' | 'referral' | 'partner' | 'direct')}
              options={[
                { value: 'direct', label: 'Direct' },
                { value: 'whatsapp', label: 'WhatsApp' },
                { value: 'website', label: 'Site Web' },
                { value: 'referral', label: 'Recommandation' },
                { value: 'partner', label: 'Partenaire' },
              ]}
            />
          </div>

          <H2Input
            label="Budget / Montant Estimé (FCFA)"
            type="number"
            min={0}
            value={estimatedAmount}
            onChange={(e) => setEstimatedAmount(Number(e.target.value))}
            className="font-mono"
          />

          <H2Textarea
            label="Notes & Contraintes de chantier"
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Informations terrain..."
          />

          <div className="pt-2 flex justify-end gap-2">
            <ActionButton type="button" variant="secondary" size="sm" onClick={() => setShowAddModal(false)}>
              Annuler
            </ActionButton>
            <ActionButton type="submit" variant="primary" size="sm">
              Enregistrer Prospect
            </ActionButton>
          </div>
        </form>
      </CommandModal>
    </div>
  );
};
