/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Lead, Client, LeadStatus, WaterUse, EnergyType } from '../../types';
import { 
  Users, 
  Search, 
  Plus, 
  Phone, 
  Mail, 
  MapPin, 
  CheckCircle, 
  ArrowRight, 
  Clock, 
  FilePlus, 
  X 
} from 'lucide-react';
import { addAuditLog } from '../../services/store';

interface LeadsCRMViewProps {
  leads: Lead[];
  clients: Client[];
  onUpdateLeadStatus: (leadId: string, status: LeadStatus) => void;
  onAddLead: (lead: Lead) => void;
  onConvertToClient: (lead: Lead) => void;
  onCreateQuoteForLead: (lead: Lead) => void;
  currentRole: string;
}

export const LeadsCRMView: React.FC<LeadsCRMViewProps> = ({
  leads,
  clients,
  onUpdateLeadStatus,
  onAddLead,
  onConvertToClient,
  onCreateQuoteForLead,
  currentRole,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [showAddModal, setShowAddModal] = useState(false);

  // Form states
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [region, setRegion] = useState('Thiès');
  const [locality, setLocality] = useState('');
  const [waterUse, setWaterUse] = useState<WaterUse>('agriculture');
  const [depthM, setDepthM] = useState(35);
  const [energySource, setEnergySource] = useState<EnergyType>('solar');
  const [estimatedAmount, setEstimatedAmount] = useState(3500000);
  const [source, setSource] = useState<'website' | 'whatsapp' | 'referral' | 'partner' | 'direct'>('direct');
  const [notes, setNotes] = useState('');

  const filteredLeads = leads.filter(lead => {
    const matchesSearch = lead.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lead.phone.includes(searchTerm) ||
      lead.locality.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lead.region.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || lead.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleCreateLead = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim()) return;

    const newLead: Lead = {
      id: `lead-${Date.now()}`,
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
      status: 'new',
      source,
      notes: notes.trim() || undefined,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    onAddLead(newLead);
    addAuditLog(
      currentRole as any,
      'commercial@adamatoure-forage.sn',
      'LEAD_MANUAL_CREATED',
      'Lead',
      newLead.id,
      `Création manuelle du prospect : ${newLead.fullName} (${newLead.region}, source: ${newLead.source}).`
    );

    setShowAddModal(false);
    // Reset form
    setFullName('');
    setPhone('');
    setEmail('');
    setLocality('');
    setNotes('');
  };

  const getStatusLabel = (status: LeadStatus) => {
    switch (status) {
      case 'new': return 'Nouveau prospect';
      case 'contacted': return 'Contacté / Qualification';
      case 'quoted': return 'Devis transmis';
      case 'converted': return 'Converti en client';
      case 'lost': return 'Projet sans suite';
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header and Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Gestion des Prospects & Pipeline Commercial (CRM)
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Suivi des demandes de forage entrant par le site web, WhatsApp et les partenaires.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-xs font-semibold transition-colors cursor-pointer shadow-xs whitespace-nowrap self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Nouveau Prospect</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Rechercher par nom, téléphone, localité, région..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>

        {/* Filter buttons */}
        <div className="flex items-center gap-1.5 text-xs overflow-x-auto max-w-full pb-0.5 sm:pb-0 sm:flex-wrap">
          {['all', 'new', 'contacted', 'quoted', 'converted', 'lost'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer capitalize whitespace-nowrap shrink-0 ${
                statusFilter === st
                  ? 'bg-slate-900 text-white font-semibold'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {st === 'all' ? 'Tous les statuts' : st}
            </button>
          ))}
        </div>
      </div>

      {/* Leads Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider text-[11px] font-semibold">
              <tr>
                <th className="py-3 px-4">Prospect & Contact</th>
                <th className="py-3 px-4">Localisation & Usage</th>
                <th className="py-3 px-4">Profondeur & Énergie</th>
                <th className="py-3 px-4 text-right">Montant Estimé</th>
                <th className="py-3 px-4">Statut & Source</th>
                <th className="py-3 px-4 text-right">Actions Commerciales</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredLeads.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400 text-xs">
                    Aucun prospect ne correspond à vos critères de recherche.
                  </td>
                </tr>
              ) : (
                filteredLeads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-slate-50/80 transition-colors">
                    
                    {/* Contact */}
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900 text-sm">{lead.fullName}</div>
                      <div className="flex items-center gap-2 text-slate-500 mt-0.5">
                        <span className="font-mono">{lead.phone}</span>
                        {lead.email && <span>· {lead.email}</span>}
                      </div>
                    </td>

                    {/* Location & Usage */}
                    <td className="py-3.5 px-4">
                      <div className="font-medium text-slate-800">{lead.locality}</div>
                      <div className="text-slate-500 text-[11px]">{lead.region} · Usage : {lead.waterUse}</div>
                    </td>

                    {/* Depth & Energy */}
                    <td className="py-3.5 px-4">
                      <div className="font-mono font-semibold text-slate-800">{lead.estimatedDepthM} m</div>
                      <div className="text-slate-500 text-[11px]">
                        {lead.energySource === 'solar' ? 'Solaire autonome' : 'Électrique / Hybride'}
                      </div>
                    </td>

                    {/* Estimated Amount */}
                    <td className="py-3.5 px-4 text-right">
                      <span className="font-mono font-bold text-slate-900 tabular-nums">
                        {lead.estimatedAmount.toLocaleString('fr-FR')} FCFA
                      </span>
                    </td>

                    {/* Status & Source */}
                    <td className="py-3.5 px-4">
                      <div className="space-y-1">
                        <select
                          value={lead.status}
                          onChange={(e) => onUpdateLeadStatus(lead.id, e.target.value as LeadStatus)}
                          className="text-[11px] font-semibold rounded-md border border-slate-200 bg-white py-1 px-1.5 focus:outline-none cursor-pointer"
                        >
                          <option value="new">Nouveau prospect</option>
                          <option value="contacted">Contacté</option>
                          <option value="quoted">Devis transmis</option>
                          <option value="converted">Converti client</option>
                          <option value="lost">Sans suite</option>
                        </select>
                        <div className="text-[10px] text-slate-400">
                          Source : {lead.source}
                        </div>
                      </div>
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => onCreateQuoteForLead(lead)}
                          title="Générer un devis chiffré officiel"
                          className="p-1.5 text-teal-600 hover:text-teal-800 hover:bg-teal-50 rounded-lg transition-colors cursor-pointer"
                        >
                          <FilePlus className="w-4 h-4" />
                        </button>
                        
                        {lead.status !== 'converted' && (
                          <button
                            onClick={() => onConvertToClient(lead)}
                            title="Convertir en Client actif"
                            className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-[11px] font-semibold transition-colors cursor-pointer"
                          >
                            <CheckCircle className="w-3 h-3 text-teal-400" />
                            <span>Client</span>
                          </button>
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
      {showAddModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="relative bg-white rounded-2xl shadow-2xl max-w-lg w-full border border-slate-200 p-5 sm:p-6 my-4 sm:my-8 max-h-[92dvh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h3 className="text-base font-bold text-slate-900">Nouveau Prospect CRM</h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateLead} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Nom et Prénom / Entreprise *
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Ex: Ibrahima Diop ou Ferme Agricole"
                  className="w-full p-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 text-xs"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="contact@exemple.sn"
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Région *
                  </label>
                  <select
                    value={region}
                    onChange={(e) => setRegion(e.target.value)}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs"
                  >
                    <option value="Thiès">Thiès</option>
                    <option value="Dakar">Dakar</option>
                    <option value="Fatick">Fatick</option>
                    <option value="Diourbel">Diourbel</option>
                    <option value="Saint-Louis">Saint-Louis</option>
                    <option value="Louga">Louga</option>
                    <option value="Kaolack">Kaolack</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Localité / Village
                  </label>
                  <input
                    type="text"
                    value={locality}
                    onChange={(e) => setLocality(e.target.value)}
                    placeholder="Ex: Pout, Kayar..."
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Profondeur (m)
                  </label>
                  <input
                    type="number"
                    value={depthM}
                    onChange={(e) => setDepthM(Number(e.target.value))}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Énergie
                  </label>
                  <select
                    value={energySource}
                    onChange={(e) => setEnergySource(e.target.value as EnergyType)}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs"
                  >
                    <option value="solar">Solaire</option>
                    <option value="grid">Senelec</option>
                    <option value="generator">Groupe</option>
                    <option value="hybrid">Hybride</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Source
                  </label>
                  <select
                    value={source}
                    onChange={(e) => setSource(e.target.value as any)}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs"
                  >
                    <option value="direct">Direct</option>
                    <option value="whatsapp">WhatsApp</option>
                    <option value="website">Site Web</option>
                    <option value="referral">Recommandation</option>
                    <option value="partner">Partenaire</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Budget / Montant Estimé (FCFA)
                </label>
                <input
                  type="number"
                  value={estimatedAmount}
                  onChange={(e) => setEstimatedAmount(Number(e.target.value))}
                  className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Notes & Contraintes de chantier
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Informations terrain..."
                  className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-semibold cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg font-semibold cursor-pointer"
                >
                  Enregistrer Prospect
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
