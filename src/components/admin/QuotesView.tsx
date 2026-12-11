/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Quote, QuoteItem, QuoteStatus, Client, CompanySettings } from '../../types';
import { 
  FileSpreadsheet, 
  Plus, 
  Printer, 
  Trash2, 
  CheckCircle, 
  X, 
  Clock, 
  Eye, 
  FileText 
} from 'lucide-react';
import { addAuditLog } from '../../services/store';
import { IMAGES } from '../../assets/images';

interface QuotesViewProps {
  quotes: Quote[];
  clients: Client[];
  settings: CompanySettings;
  onUpdateQuoteStatus: (quoteId: string, status: QuoteStatus) => void;
  onAddQuote: (newQuote: Quote) => void;
  currentRole: string;
}

export const QuotesView: React.FC<QuotesViewProps> = ({
  quotes,
  clients,
  settings,
  onUpdateQuoteStatus,
  onAddQuote,
  currentRole,
}) => {
  const [selectedQuoteForPrint, setSelectedQuoteForPrint] = useState<Quote | null>(null);
  const [showCreateModal, setShowCreateModal] = useState<boolean>(false);
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // New quote form states
  const [selectedClientId, setSelectedClientId] = useState<string>(clients[0]?.id || '');
  const [projectTitle, setProjectTitle] = useState<string>('');
  const [region, setRegion] = useState<string>('Thiès');
  const [validityDays, setValidityDays] = useState<number>(30);
  const [notes, setNotes] = useState<string>('Acompte de 50% au démarrage, 30% après foration/tubage, 20% à la livraison avec analyse d\'eau.');
  
  // Dynamic line items
  const [items, setItems] = useState<Array<{ description: string; quantity: number; unit: string; unitPrice: number }>>([
    { description: "Foration rotary diamètre 140mm en terrain sédimentaire", quantity: 35, unit: "mètre", unitPrice: 40000 },
    { description: "Tubage PVC pression alimentaire Ø125mm 16 bars avec crépines usinées", quantity: 35, unit: "mètre", unitPrice: 18000 },
    { description: "Générateur solaire photovoltaïque avec pompe immergée Grundfos MPPT", quantity: 1, unit: "kit", unitPrice: 1650000 },
  ]);

  const handleAddItem = () => {
    setItems([...items, { description: '', quantity: 1, unit: 'mètre', unitPrice: 0 }]);
  };

  const handleRemoveItem = (index: number) => {
    if (items.length <= 1) return;
    setItems(items.filter((_, i) => i !== index));
  };

  const handleItemChange = (index: number, field: string, value: any) => {
    const updated = [...items];
    (updated[index] as any)[field] = value;
    setItems(updated);
  };

  // Calculations
  const subtotal = items.reduce((acc, it) => acc + (Number(it.quantity) * Number(it.unitPrice)), 0);
  const taxRate = settings.vatRatePercent;
  const taxAmount = Math.round((subtotal * taxRate) / 100);
  const grandTotal = subtotal + taxAmount;

  const handleCreateQuote = (e: React.FormEvent) => {
    e.preventDefault();
    const client = clients.find(c => c.id === selectedClientId) || clients[0];
    if (!client || !projectTitle.trim()) return;

    const newQuoteId = `q-${Date.now()}`;
    const quoteNumber = `DEV-${new Date().getFullYear()}-${String(quotes.length + 1).padStart(4, '0')}`;

    const quoteItems: QuoteItem[] = items.map((it, idx) => ({
      id: `item-${Date.now()}-${idx}`,
      quoteId: newQuoteId,
      description: it.description,
      quantity: Number(it.quantity),
      unit: it.unit,
      unitPrice: Number(it.unitPrice),
      totalPrice: Number(it.quantity) * Number(it.unitPrice),
    }));

    const newQuote: Quote = {
      id: newQuoteId,
      quoteNumber,
      clientId: client.id,
      clientName: client.company ? `${client.fullName} (${client.company})` : client.fullName,
      clientPhone: client.phone,
      projectTitle: projectTitle.trim(),
      region,
      status: 'draft',
      subtotal,
      taxRatePercent: taxRate,
      taxAmount,
      total: grandTotal,
      validityDays,
      notes: notes.trim(),
      createdBy: settings.directorName,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      items: quoteItems,
    };

    onAddQuote(newQuote);
    addAuditLog(
      currentRole as any,
      'devis@adamatoure-forage.sn',
      'QUOTE_CREATED',
      'Quote',
      newQuote.id,
      `Création du devis ${newQuote.quoteNumber} pour ${newQuote.clientName} d'un montant de ${newQuote.total.toLocaleString('fr-FR')} FCFA TTC.`
    );

    setShowCreateModal(false);
  };

  const filteredQuotes = statusFilter === 'all'
    ? quotes
    : quotes.filter(q => q.status === statusFilter);

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Devis & Facturation Opérationnelle
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Génération chiffrée des propositions commerciales avec bordereau unitaire et impression officielle.
          </p>
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-xs font-semibold transition-colors cursor-pointer shadow-xs self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Établir un Nouveau Devis</span>
        </button>
      </div>

      {/* Status filter bar */}
      <div className="flex items-center gap-2 bg-white p-2 rounded-xl border border-slate-200 text-xs overflow-x-auto">
        {['all', 'draft', 'sent', 'negotiation', 'accepted', 'rejected'].map((st) => (
          <button
            key={st}
            onClick={() => setStatusFilter(st)}
            className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer whitespace-nowrap capitalize ${
              statusFilter === st
                ? 'bg-slate-900 text-white font-semibold'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {st === 'all' ? 'Tous les devis' : st}
          </button>
        ))}
      </div>

      {/* Quotes Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider text-[11px] font-semibold">
              <tr>
                <th className="py-3 px-4">Réf. Devis</th>
                <th className="py-3 px-4">Client & Projet</th>
                <th className="py-3 px-4">Région</th>
                <th className="py-3 px-4 text-right">Montant HT</th>
                <th className="py-3 px-4 text-right">Total TTC (18%)</th>
                <th className="py-3 px-4">Statut</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredQuotes.map((quote) => (
                <tr key={quote.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                    {quote.quoteNumber}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="font-semibold text-slate-900">{quote.clientName}</div>
                    <div className="text-[11px] text-slate-500 truncate max-w-xs">{quote.projectTitle}</div>
                  </td>
                  <td className="py-3.5 px-4 font-medium text-slate-700">
                    {quote.region}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono text-slate-600 tabular-nums">
                    {quote.subtotal.toLocaleString('fr-FR')} F
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono font-bold text-slate-900 tabular-nums">
                    {quote.total.toLocaleString('fr-FR')} FCFA
                  </td>
                  <td className="py-3.5 px-4">
                    <select
                      value={quote.status}
                      onChange={(e) => onUpdateQuoteStatus(quote.id, e.target.value as QuoteStatus)}
                      className="text-[11px] font-semibold rounded-md border border-slate-200 bg-white py-1 px-1.5 focus:outline-none cursor-pointer"
                    >
                      <option value="draft">Brouillon</option>
                      <option value="sent">Envoyé au client</option>
                      <option value="negotiation">Négociation</option>
                      <option value="accepted">Accepté / Validé</option>
                      <option value="rejected">Refusé</option>
                    </select>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <button
                      onClick={() => setSelectedQuoteForPrint(quote)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5 text-teal-600" />
                      <span>Voir & Imprimer</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Official Printable Quotation Modal */}
      {selectedQuoteForPrint && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/70 backdrop-blur-sm flex items-start sm:items-center justify-center p-2 sm:p-4">
          <div className="relative bg-white rounded-2xl shadow-2xl max-w-3xl w-full border border-slate-200 p-4 sm:p-10 my-2 sm:my-8">
            
            {/* Action Bar (No-Print) */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 sm:pb-6 border-b border-slate-200 mb-6 no-print">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Aperçu Document Officiel
              </span>
              <div className="flex items-center gap-2 sm:gap-3">
                <button
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>Imprimer / Exporter PDF</span>
                </button>
                <button
                  onClick={() => setSelectedQuoteForPrint(null)}
                  className="p-2 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Document Body (Printable) */}
            <div className="space-y-6 text-slate-900 text-xs">
              
              {/* Official Letterhead */}
              <div className="flex flex-col sm:flex-row justify-between items-start gap-4 border-b border-slate-200 pb-6">
                <div className="flex items-start gap-3.5 sm:gap-4">
                  <img
                    src={IMAGES.brandLogoMark}
                    alt={`Logo ${settings.companyName}`}
                    referrerPolicy="no-referrer"
                    className="w-16 h-16 sm:w-20 sm:h-20 object-contain shrink-0"
                  />
                  <div>
                    <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                      {settings.companyName}
                    </h2>
                    <p className="text-slate-600 text-xs mt-1">
                      Direction Générale : {settings.directorName}
                    </p>
                    <div className="text-[11px] text-slate-500 mt-2 space-y-0.5">
                      <div>RCCM : {settings.rccm} · NINEA : {settings.ninea}</div>
                      <div>Dakar : {settings.addressDakar}</div>
                      <div>Thiès : {settings.addressThies}</div>
                      <div>Tél : {settings.phone} · Email : {settings.email}</div>
                    </div>
                  </div>
                </div>

                <div className="sm:text-right">
                  <div className="text-xs font-bold text-teal-700 uppercase tracking-wider">
                    PROPOSITION COMMERCIALE & TECHNIQUE
                  </div>
                  <div className="text-lg sm:text-xl font-bold font-mono text-slate-900 mt-1">
                    {selectedQuoteForPrint.quoteNumber}
                  </div>
                  <div className="text-xs text-slate-500 mt-1">
                    Date : {new Date(selectedQuoteForPrint.createdAt).toLocaleDateString('fr-FR')}
                  </div>
                  <div className="text-xs text-slate-500">
                    Validité de l'offre : {selectedQuoteForPrint.validityDays} jours
                  </div>
                </div>
              </div>

              {/* Client and Project Box */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                <div>
                  <div className="text-[11px] font-bold uppercase text-slate-500">Destinataire / Client :</div>
                  <div className="font-bold text-slate-900 text-sm mt-1">{selectedQuoteForPrint.clientName}</div>
                  <div className="text-slate-600 text-xs mt-0.5">Contact : {selectedQuoteForPrint.clientPhone}</div>
                  <div className="text-slate-600 text-xs">Région : {selectedQuoteForPrint.region}</div>
                </div>
                <div>
                  <div className="text-[11px] font-bold uppercase text-slate-500">Objet des Travaux :</div>
                  <div className="font-semibold text-slate-900 text-xs mt-1">{selectedQuoteForPrint.projectTitle}</div>
                  <div className="text-slate-500 text-xs mt-1">Établi par : {selectedQuoteForPrint.createdBy}</div>
                </div>
              </div>

              {/* Line Items Table */}
              <div className="overflow-x-auto -mx-2 px-2">
                <table className="w-full min-w-[520px] text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 uppercase text-[10px] font-bold">
                      <th className="py-2.5 pr-2">Désignation des Prestations & Équipements</th>
                      <th className="py-2.5 px-2 text-center">Qté</th>
                      <th className="py-2.5 px-2 text-center">Unité</th>
                      <th className="py-2.5 px-2 text-right">Prix Unitaire HT</th>
                      <th className="py-2.5 pl-2 text-right">Total HT (FCFA)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {selectedQuoteForPrint.items.map((it, idx) => (
                      <tr key={idx}>
                        <td className="py-3 pr-2 font-medium text-slate-800">{it.description}</td>
                        <td className="py-3 px-2 text-center font-mono">{it.quantity}</td>
                        <td className="py-3 px-2 text-center text-slate-500">{it.unit}</td>
                        <td className="py-3 px-2 text-right font-mono tabular-nums">{it.unitPrice.toLocaleString('fr-FR')}</td>
                        <td className="py-3 pl-2 text-right font-mono font-semibold text-slate-900 tabular-nums">
                          {it.totalPrice.toLocaleString('fr-FR')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Totals Summary */}
              <div className="border-t border-slate-200 pt-4 flex justify-end">
                <div className="w-full sm:w-64 space-y-2 text-xs">
                  <div className="flex justify-between text-slate-600">
                    <span>Sous-total Hors Taxes :</span>
                    <span className="font-mono font-semibold text-slate-900">
                      {selectedQuoteForPrint.subtotal.toLocaleString('fr-FR')} FCFA
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>TVA ({selectedQuoteForPrint.taxRatePercent}%) :</span>
                    <span className="font-mono font-semibold text-slate-900">
                      {selectedQuoteForPrint.taxAmount.toLocaleString('fr-FR')} FCFA
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-900 font-bold border-t border-slate-200 pt-2 text-sm">
                    <span>Net à Payer TTC :</span>
                    <span className="font-mono text-teal-700">
                      {selectedQuoteForPrint.total.toLocaleString('fr-FR')} FCFA
                    </span>
                  </div>
                </div>
              </div>

              {/* Payment terms and signatures */}
              <div className="border-t border-slate-200 pt-4 space-y-4">
                <div>
                  <div className="text-[11px] font-bold uppercase text-slate-500">Conditions de règlement :</div>
                  <p className="text-slate-600 text-[11px] mt-0.5">{selectedQuoteForPrint.notes}</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-8 pt-6 sm:pt-8">
                  <div className="text-center p-4 border border-dashed border-slate-200 rounded-xl">
                    <div className="text-[11px] font-bold text-slate-700">Pour Adama Touré Forage</div>
                    <div className="text-[10px] text-slate-400 mt-1">Signature & Cachet de l'Entreprise</div>
                    <div className="h-14 flex items-end justify-center text-teal-800 font-serif italic text-xs">
                      {settings.directorName}
                    </div>
                  </div>

                  <div className="text-center p-4 border border-dashed border-slate-200 rounded-xl">
                    <div className="text-[11px] font-bold text-slate-700">Bon pour Accord Client</div>
                    <div className="text-[10px] text-slate-400 mt-1">Date et Signature précédée de "Bon pour accord"</div>
                    <div className="h-14" />
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* New Quote Builder Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/70 backdrop-blur-sm flex items-start sm:items-center justify-center p-2 sm:p-4">
          <div className="relative bg-white rounded-2xl shadow-2xl max-w-2xl w-full border border-slate-200 p-4 sm:p-8 my-2 sm:my-8 max-h-[94dvh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
              <h3 className="text-base font-bold text-slate-900">Créer une Proposition Chiffrée (Devis)</h3>
              <button onClick={() => setShowCreateModal(false)} className="text-slate-400 cursor-pointer p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateQuote} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Client Destinataire *
                  </label>
                  <select
                    value={selectedClientId}
                    onChange={(e) => setSelectedClientId(e.target.value)}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs"
                  >
                    {clients.map(c => (
                      <option key={c.id} value={c.id}>
                        {c.fullName} ({c.company || c.region})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Région d'Exécution *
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
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Intitulé du Projet *
                </label>
                <input
                  type="text"
                  required
                  value={projectTitle}
                  onChange={(e) => setProjectTitle(e.target.value)}
                  placeholder="Ex: Forage rotary 45m avec pack solaire maraîcher et raccordement bassin"
                  className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs"
                />
              </div>

              {/* Dynamic Line Items */}
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-slate-800">Lignes de prestations et fournitures :</span>
                  <button
                    type="button"
                    onClick={handleAddItem}
                    className="inline-flex items-center gap-1 text-teal-700 font-semibold hover:text-teal-800 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Ajouter une ligne</span>
                  </button>
                </div>

                <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
                  {items.map((item, idx) => (
                    <div key={idx} className="grid grid-cols-12 items-center gap-2 bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                      <input
                        type="text"
                        required
                        value={item.description}
                        onChange={(e) => handleItemChange(idx, 'description', e.target.value)}
                        placeholder="Désignation"
                        className="col-span-12 sm:col-span-5 p-2 sm:p-1.5 bg-white border border-slate-300 rounded text-xs"
                      />
                      <input
                        type="number"
                        min="1"
                        required
                        value={item.quantity}
                        onChange={(e) => handleItemChange(idx, 'quantity', e.target.value)}
                        className="col-span-3 sm:col-span-2 p-2 sm:p-1.5 bg-white border border-slate-300 rounded text-xs font-mono text-center"
                        title="Quantité"
                        aria-label="Quantité"
                      />
                      <input
                        type="text"
                        value={item.unit}
                        onChange={(e) => handleItemChange(idx, 'unit', e.target.value)}
                        className="col-span-3 sm:col-span-2 p-2 sm:p-1.5 bg-white border border-slate-300 rounded text-xs text-center"
                        title="Unité (mètre, forfait, ensemble)"
                        aria-label="Unité"
                      />
                      <input
                        type="number"
                        min="0"
                        step="1000"
                        required
                        value={item.unitPrice}
                        onChange={(e) => handleItemChange(idx, 'unitPrice', e.target.value)}
                        className="col-span-4 sm:col-span-2 p-2 sm:p-1.5 bg-white border border-slate-300 rounded text-xs font-mono text-right"
                        title="Prix Unitaire HT"
                        aria-label="Prix Unitaire HT"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveItem(idx)}
                        aria-label="Supprimer cette ligne"
                        className="col-span-2 sm:col-span-1 inline-flex items-center justify-center p-2 sm:p-1 text-red-500 hover:text-red-700 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Live Totals Preview */}
              <div className="bg-slate-900 text-white p-3 rounded-xl flex justify-between items-center text-xs">
                <span>Total Estimé TTC (TVA {taxRate}%)</span>
                <span className="font-mono font-bold text-teal-400 text-base tabular-nums">
                  {grandTotal.toLocaleString('fr-FR')} FCFA
                </span>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Conditions de règlement & Garantie
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg font-semibold cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg font-semibold cursor-pointer"
                >
                  Valider et Enregistrer Devis
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
