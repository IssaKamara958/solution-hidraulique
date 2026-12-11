/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Expense, Payment, Site, Quote } from '../../types';
import { 
  Banknote, 
  Plus, 
  ArrowDownLeft, 
  ArrowUpRight, 
  Wallet, 
  Calendar, 
  CreditCard, 
  X 
} from 'lucide-react';
import { addAuditLog } from '../../services/store';

interface FinancesViewProps {
  expenses: Expense[];
  payments: Payment[];
  sites: Site[];
  quotes: Quote[];
  onAddExpense: (expense: Expense) => void;
  onAddPayment: (payment: Payment) => void;
  currentRole: string;
}

export const FinancesView: React.FC<FinancesViewProps> = ({
  expenses,
  payments,
  sites,
  quotes,
  onAddExpense,
  onAddPayment,
  currentRole,
}) => {
  const [activeTab, setActiveTab] = useState<'all' | 'payments' | 'expenses'>('all');
  const [showAddExpenseModal, setShowAddExpenseModal] = useState(false);
  const [showAddPaymentModal, setShowAddPaymentModal] = useState(false);

  // New expense form
  const [expDesc, setExpDesc] = useState('');
  const [expAmount, setExpAmount] = useState<number>(150000);
  const [expCategory, setExpCategory] = useState<Expense['category']>('fuel');
  const [expSiteId, setExpSiteId] = useState<string>(sites[0]?.id || '');
  const [expPaidTo, setExpPaidTo] = useState('');
  const [expMethod, setExpMethod] = useState<Expense['paymentMethod']>('wave');

  // New payment form
  const [payQuoteId, setPayQuoteId] = useState<string>(quotes[0]?.id || '');
  const [payAmount, setPayAmount] = useState<number>(1000000);
  const [payMethod, setPayMethod] = useState<Payment['paymentMethod']>('wave');
  const [payRef, setPayRef] = useState('');
  const [payNotes, setPayNotes] = useState('');

  // Strict calculation from actual arrays
  const totalIn = payments.reduce((acc, p) => acc + p.amount, 0);
  const totalOut = expenses.reduce((acc, e) => acc + e.amount, 0);
  const netCash = totalIn - totalOut;

  const handleCreateExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!expDesc.trim() || !expPaidTo.trim()) return;

    const site = sites.find(s => s.id === expSiteId);
    const newExpense: Expense = {
      id: `exp-${Date.now()}`,
      category: expCategory,
      description: expDesc.trim(),
      amount: Number(expAmount),
      siteId: site?.id,
      siteName: site ? site.name : undefined,
      paidTo: expPaidTo.trim(),
      paymentMethod: expMethod,
      date: new Date().toISOString().split('T')[0],
      createdAt: new Date().toISOString(),
    };

    onAddExpense(newExpense);
    addAuditLog(
      currentRole as any,
      'comptable@adamatoure-forage.sn',
      'EXPENSE_REGISTERED',
      'Expense',
      newExpense.id,
      `Dépense enregistrée : ${newExpense.amount.toLocaleString('fr-FR')} FCFA (${newExpense.description}) payé à ${newExpense.paidTo}.`
    );

    setShowAddExpenseModal(false);
    setExpDesc('');
    setExpPaidTo('');
  };

  const handleCreatePayment = (e: React.FormEvent) => {
    e.preventDefault();
    const quote = quotes.find(q => q.id === payQuoteId);
    if (!payRef.trim()) return;

    const newPayment: Payment = {
      id: `pay-${Date.now()}`,
      quoteId: quote?.id,
      quoteNumber: quote?.quoteNumber,
      clientName: quote ? quote.clientName : 'Client Direct',
      amount: Number(payAmount),
      paymentMethod: payMethod,
      referenceNumber: payRef.trim(),
      date: new Date().toISOString().split('T')[0],
      notes: payNotes.trim() || undefined,
    };

    onAddPayment(newPayment);
    addAuditLog(
      currentRole as any,
      'comptable@adamatoure-forage.sn',
      'PAYMENT_RECEIVED',
      'Payment',
      newPayment.id,
      `Encaissement reçu de ${newPayment.clientName} (${newPayment.amount.toLocaleString('fr-FR')} FCFA via ${newPayment.paymentMethod}, réf : ${newPayment.referenceNumber}).`
    );

    setShowAddPaymentModal(false);
    setPayRef('');
    setPayNotes('');
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Finances, Dépenses & Encaissements
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Suivi des flux de trésorerie en temps réel pour l'approvisionnement des chantiers et les règlements clients.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <button
            onClick={() => setShowAddExpenseModal(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-semibold cursor-pointer shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Enregistrer Dépense</span>
          </button>

          <button
            onClick={() => setShowAddPaymentModal(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-xs font-semibold cursor-pointer shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Encaisser Paiement</span>
          </button>
        </div>
      </div>

      {/* Financial Health Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Encaissements Reçus</span>
            <ArrowDownLeft className="w-4 h-4 text-teal-600" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900 font-mono tabular-nums">
            {totalIn.toLocaleString('fr-FR')} <span className="text-xs font-sans text-slate-500">FCFA</span>
          </div>
          <div className="text-[11px] text-slate-500 mt-1">{payments.length} règlements Wave / OM / Banque</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Dépenses Chantiers</span>
            <ArrowUpRight className="w-4 h-4 text-red-500" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900 font-mono tabular-nums">
            {totalOut.toLocaleString('fr-FR')} <span className="text-xs font-sans text-slate-500">FCFA</span>
          </div>
          <div className="text-[11px] text-slate-500 mt-1">{expenses.length} dépenses carburant / matériel</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Solde Trésorerie Disponible</span>
            <Wallet className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900 font-mono tabular-nums">
            {netCash.toLocaleString('fr-FR')} <span className="text-xs font-sans text-slate-500">FCFA</span>
          </div>
          <div className="text-[11px] text-slate-500 mt-1">Trésorerie nette opérationnelle</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1.5 sm:gap-2 bg-white p-1.5 rounded-xl border border-slate-200 text-xs max-w-full overflow-x-auto sm:w-fit">
        <button
          onClick={() => setActiveTab('all')}
          className={`px-3 py-1.5 rounded-lg font-medium cursor-pointer whitespace-nowrap shrink-0 ${
            activeTab === 'all' ? 'bg-slate-900 text-white font-semibold' : 'text-slate-600'
          }`}
        >
          Tous les flux ({payments.length + expenses.length})
        </button>
        <button
          onClick={() => setActiveTab('payments')}
          className={`px-3 py-1.5 rounded-lg font-medium cursor-pointer whitespace-nowrap shrink-0 ${
            activeTab === 'payments' ? 'bg-teal-600 text-white font-semibold' : 'text-slate-600'
          }`}
        >
          Encaissements ({payments.length})
        </button>
        <button
          onClick={() => setActiveTab('expenses')}
          className={`px-3 py-1.5 rounded-lg font-medium cursor-pointer whitespace-nowrap shrink-0 ${
            activeTab === 'expenses' ? 'bg-red-600 text-white font-semibold' : 'text-slate-600'
          }`}
        >
          Dépenses ({expenses.length})
        </button>
      </div>

      {/* Transactions List */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider text-[11px] font-semibold">
              <tr>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Type de flux</th>
                <th className="py-3 px-4">Description / Tiers</th>
                <th className="py-3 px-4">Moyen de paiement</th>
                <th className="py-3 px-4 text-right">Montant (FCFA)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {/* Render Payments */}
              {(activeTab === 'all' || activeTab === 'payments') &&
                payments.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-4 font-mono text-slate-500">{p.date}</td>
                    <td className="py-3 px-4">
                      <span className="font-semibold text-teal-700 bg-teal-50 px-2 py-0.5 rounded text-[11px]">
                        Encaissement
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-900">{p.clientName}</div>
                      <div className="text-[11px] text-slate-500">
                        Réf. {p.referenceNumber} {p.quoteNumber && `· Devis ${p.quoteNumber}`}
                      </div>
                    </td>
                    <td className="py-3 px-4 font-medium uppercase text-slate-600">
                      {p.paymentMethod.replace('_', ' ')}
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-teal-700 tabular-nums">
                      +{p.amount.toLocaleString('fr-FR')}
                    </td>
                  </tr>
                ))}

              {/* Render Expenses */}
              {(activeTab === 'all' || activeTab === 'expenses') &&
                expenses.map((e) => (
                  <tr key={e.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-4 font-mono text-slate-500">{e.date}</td>
                    <td className="py-3 px-4">
                      <span className="font-semibold text-red-700 bg-red-50 px-2 py-0.5 rounded text-[11px]">
                        Dépense Chantier
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-900">{e.description}</div>
                      <div className="text-[11px] text-slate-500">
                        Payé à : {e.paidTo} {e.siteName && `· ${e.siteName}`}
                      </div>
                    </td>
                    <td className="py-3 px-4 font-medium uppercase text-slate-600">
                      {e.paymentMethod.replace('_', ' ')}
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-red-600 tabular-nums">
                      -{e.amount.toLocaleString('fr-FR')}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Expense Modal */}
      {showAddExpenseModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="relative bg-white rounded-2xl shadow-2xl max-w-md w-full border border-slate-200 p-6 my-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h3 className="text-base font-bold text-slate-900">Enregistrer une Dépense Chantier</h3>
              <button onClick={() => setShowAddExpenseModal(false)} className="text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateExpense} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Description de la dépense *
                </label>
                <input
                  type="text"
                  required
                  value={expDesc}
                  onChange={(e) => setExpDesc(e.target.value)}
                  placeholder="Ex: Gasoil compresseur, achat tubage PVC, indemnités équipe..."
                  className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Montant (FCFA) *
                  </label>
                  <input
                    type="number"
                    required
                    value={expAmount}
                    onChange={(e) => setExpAmount(Number(e.target.value))}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs font-mono"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Catégorie
                  </label>
                  <select
                    value={expCategory}
                    onChange={(e) => setExpCategory(e.target.value as any)}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs"
                  >
                    <option value="fuel">Carburant</option>
                    <option value="casing_pipes">Tubages & Matériel</option>
                    <option value="labor">Main d'œuvre</option>
                    <option value="transport">Transport</option>
                    <option value="analysis_lab">Laboratoire Analyse</option>
                    <option value="general">Frais Généraux</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Chantier Lié
                  </label>
                  <select
                    value={expSiteId}
                    onChange={(e) => setExpSiteId(e.target.value)}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs"
                  >
                    {sites.map(s => (
                      <option key={s.id} value={s.id}>{s.code} - {s.locality}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Moyen de Paiement
                  </label>
                  <select
                    value={expMethod}
                    onChange={(e) => setExpMethod(e.target.value as any)}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs"
                  >
                    <option value="wave">Wave</option>
                    <option value="orange_money">Orange Money</option>
                    <option value="cash">Espèces</option>
                    <option value="bank_transfer">Virement Bancaire</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Payé à (Fournisseur ou Technicien) *
                </label>
                <input
                  type="text"
                  required
                  value={expPaidTo}
                  onChange={(e) => setExpPaidTo(e.target.value)}
                  placeholder="Ex: Station TotalEnergies, Plastique Moderne Sénégal..."
                  className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddExpenseModal(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg font-semibold cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold cursor-pointer"
                >
                  Enregistrer Dépense
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Payment Modal */}
      {showAddPaymentModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="relative bg-white rounded-2xl shadow-2xl max-w-md w-full border border-slate-200 p-6 my-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h3 className="text-base font-bold text-slate-900">Encaisser un Règlement Client</h3>
              <button onClick={() => setShowAddPaymentModal(false)} className="text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreatePayment} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Devis ou Dossier Lié *
                </label>
                <select
                  value={payQuoteId}
                  onChange={(e) => setPayQuoteId(e.target.value)}
                  className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs"
                >
                  {quotes.map(q => (
                    <option key={q.id} value={q.id}>
                      {q.quoteNumber} - {q.clientName} ({q.total.toLocaleString('fr-FR')} FCFA)
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Montant Encaissé (FCFA) *
                  </label>
                  <input
                    type="number"
                    required
                    value={payAmount}
                    onChange={(e) => setPayAmount(Number(e.target.value))}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs font-mono"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Canal de Paiement
                  </label>
                  <select
                    value={payMethod}
                    onChange={(e) => setPayMethod(e.target.value as any)}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs"
                  >
                    <option value="wave">Wave</option>
                    <option value="orange_money">Orange Money</option>
                    <option value="bank_transfer">Virement Bancaire</option>
                    <option value="check">Chèque</option>
                    <option value="cash">Espèces</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Numéro de Référence Transaction *
                </label>
                <input
                  type="text"
                  required
                  value={payRef}
                  onChange={(e) => setPayRef(e.target.value)}
                  placeholder="Ex: WAVE-SN-928491, VIR-CBAO-0192..."
                  className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Notes (Tranche 1, Acompte 50%, Solde final...)
                </label>
                <input
                  type="text"
                  value={payNotes}
                  onChange={(e) => setPayNotes(e.target.value)}
                  placeholder="Ex: Acompte 50% au démarrage..."
                  className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddPaymentModal(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg font-semibold cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg font-semibold cursor-pointer"
                >
                  Valider Encaissement
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
