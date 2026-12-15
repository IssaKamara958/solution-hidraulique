/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  Expense,
  Payment,
  Site,
  Quote,
  Client,
  UserRole,
  AccountingAccount,
  AccountingEntry,
  JournalCode,
} from '../../types';
import { Plus, ArrowDownLeft, ArrowUpRight, Wallet, X, BookOpen, Trash2 } from 'lucide-react';
import { hasPermission } from '../../services/permissions';
import {
  expenseCreateSchema,
  paymentCreateSchema,
  ohadaDoubleEntrySchema,
} from '../../services/validation';

interface FinancesViewProps {
  expenses: Expense[];
  payments: Payment[];
  sites: Site[];
  quotes: Quote[];
  clients: Client[];
  accountingAccounts: AccountingAccount[];
  accountingEntries: AccountingEntry[];
  onAddExpense: (input: {
    category: Expense['category'];
    description: string;
    amount: number;
    siteId?: string;
    paidTo: string;
    paymentMethod: Expense['paymentMethod'];
  }) => Promise<void> | void;
  onAddPayment: (input: {
    quoteId?: string;
    clientId: string;
    amount: number;
    paymentMethod: Payment['paymentMethod'];
    referenceNumber: string;
    notes?: string;
  }) => Promise<void> | void;
  onAddOhadaEntry: (input: {
    entryDate: string;
    journalCode: JournalCode;
    lines: Array<{ accountCode: string; label: string; debit: number; credit: number }>;
  }) => Promise<void>;
  currentRole: UserRole;
}

export const FinancesView: React.FC<FinancesViewProps> = ({
  expenses,
  payments,
  sites,
  quotes,
  clients,
  accountingAccounts,
  accountingEntries,
  onAddExpense,
  onAddPayment,
  onAddOhadaEntry,
  currentRole,
}) => {
  const [activeTab, setActiveTab] = useState<'all' | 'payments' | 'expenses' | 'ohada' | 'balance'>('all');
  const [showAddExpenseModal, setShowAddExpenseModal] = useState(false);
  const [showAddPaymentModal, setShowAddPaymentModal] = useState(false);
  const [showAddOhadaModal, setShowAddOhadaModal] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const canWriteExpense = hasPermission(currentRole, 'expenses:write');
  const canWritePayment = hasPermission(currentRole, 'payments:write');
  const canWriteAccounting = hasPermission(currentRole, 'accounting:write');

  // New OHADA entry state
  const [entryDate, setEntryDate] = useState(new Date().toISOString().split('T')[0]);
  const [journalCode, setJournalCode] = useState<JournalCode>('BQ');
  const [entryLines, setEntryLines] = useState<
    Array<{ accountCode: string; label: string; debit: number; credit: number }>
  >([
    { accountCode: '571', label: 'Encaissement client', debit: 0, credit: 0 },
    { accountCode: '411', label: 'Règlement facture client', debit: 0, credit: 0 },
  ]);

  // New expense form
  const [expDesc, setExpDesc] = useState('');
  const [expAmount, setExpAmount] = useState<number>(150000);
  const [expCategory, setExpCategory] = useState<Expense['category']>('fuel');
  const [expSiteId, setExpSiteId] = useState<string>('');
  const [expPaidTo, setExpPaidTo] = useState('');
  const [expMethod, setExpMethod] = useState<Expense['paymentMethod']>('wave');

  // New payment form
  const [payQuoteId, setPayQuoteId] = useState<string>(quotes[0]?.id || '');
  const [payClientId, setPayClientId] = useState<string>(quotes[0]?.clientId || clients[0]?.id || '');
  const [payAmount, setPayAmount] = useState<number>(1000000);
  const [payMethod, setPayMethod] = useState<Payment['paymentMethod']>('wave');
  const [payRef, setPayRef] = useState('');
  const [payNotes, setPayNotes] = useState('');

  useEffect(() => {
    if (!payQuoteId && quotes[0]?.id) {
      setPayQuoteId(quotes[0].id);
      setPayClientId(quotes[0].clientId);
    } else if (!payClientId && clients[0]?.id) {
      setPayClientId(clients[0].id);
    }
  }, [quotes, clients, payQuoteId, payClientId]);

  const handleQuoteChange = (nextQuoteId: string) => {
    setPayQuoteId(nextQuoteId);
    const linkedQuote = quotes.find((q) => q.id === nextQuoteId);
    if (linkedQuote) {
      setPayClientId(linkedQuote.clientId);
    }
  };

  const totalIn = payments.reduce((acc, p) => acc + p.amount, 0);
  const totalOut = expenses.reduce((acc, e) => acc + e.amount, 0);
  const netCash = totalIn - totalOut;

  const handleCreateExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canWriteExpense) return;
    setFormError(null);

    const parsed = expenseCreateSchema.safeParse({
      category: expCategory,
      description: expDesc,
      amount: Number(expAmount),
      siteId: expSiteId || undefined,
      paidTo: expPaidTo,
      paymentMethod: expMethod,
    });

    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message || 'Veuillez vérifier les informations saisies.');
      return;
    }

    try {
      setSubmitting(true);
      await onAddExpense(parsed.data);
      setShowAddExpenseModal(false);
      setExpDesc('');
      setExpPaidTo('');
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : "Erreur lors de l'enregistrement de la dépense.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreatePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canWritePayment) return;
    setFormError(null);

    const linkedQuote = quotes.find((q) => q.id === payQuoteId);
    const effectiveClientId = linkedQuote?.clientId || payClientId;

    const parsed = paymentCreateSchema.safeParse({
      quoteId: linkedQuote?.id || undefined,
      clientId: effectiveClientId,
      amount: Number(payAmount),
      paymentMethod: payMethod,
      referenceNumber: payRef,
      notes: payNotes.trim() || undefined,
    });

    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message || 'Veuillez vérifier les informations saisies.');
      return;
    }

    try {
      setSubmitting(true);
      await onAddPayment(parsed.data);
      setShowAddPaymentModal(false);
      setPayRef('');
      setPayNotes('');
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : "Erreur lors de l'enregistrement du paiement.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateOhadaEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canWriteAccounting) return;
    setFormError(null);

    const parsed = ohadaDoubleEntrySchema.safeParse({
      entryDate,
      journalCode,
      lines: entryLines.map((l) => ({
        accountCode: l.accountCode,
        label: l.label,
        debit: Number(l.debit) || 0,
        credit: Number(l.credit) || 0,
      })),
    });

    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message || "Écriture comptable OHADA invalide.");
      return;
    }

    try {
      setSubmitting(true);
      await onAddOhadaEntry(parsed.data);
      setShowAddOhadaModal(false);
      setEntryLines([
        { accountCode: accountingAccounts[0]?.code || '571', label: '', debit: 0, credit: 0 },
        { accountCode: accountingAccounts[1]?.code || '411', label: '', debit: 0, credit: 0 },
      ]);
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : "Erreur lors de l'enregistrement comptable.");
    } finally {
      setSubmitting(false);
    }
  };

  const ohadaTotalDebit = entryLines.reduce((sum, l) => sum + (Number(l.debit) || 0), 0);
  const ohadaTotalCredit = entryLines.reduce((sum, l) => sum + (Number(l.credit) || 0), 0);
  const isOhadaBalanced = ohadaTotalDebit > 0 && Math.abs(ohadaTotalDebit - ohadaTotalCredit) < 0.01;

  const accountBalances = accountingAccounts.map((acc) => {
    const matching = accountingEntries.filter((e) => e.accountCode === acc.code);
    const totalDebit = matching.reduce((sum, e) => sum + e.debit, 0);
    const totalCredit = matching.reduce((sum, e) => sum + e.credit, 0);
    const net = totalDebit - totalCredit;
    return {
      ...acc,
      totalDebit,
      totalCredit,
      soldeDebiteur: net > 0 ? net : 0,
      soldeCrediteur: net < 0 ? Math.abs(net) : 0,
    };
  });

  const showPaymentsRows = activeTab === 'all' || activeTab === 'payments';
  const showExpensesRows = activeTab === 'all' || activeTab === 'expenses';
  const visibleCount = (showPaymentsRows ? payments.length : 0) + (showExpensesRows ? expenses.length : 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Finances, Trésorerie &amp; Comptabilité OHADA
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Suivi des flux de trésorerie, écritures comptables en partie double et balance générale SYSCOHADA.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          {canWriteExpense && (
            <button
              type="button"
              onClick={() => {
                setFormError(null);
                setShowAddExpenseModal(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-semibold cursor-pointer shadow-xs whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Enregistrer Dépense</span>
            </button>
          )}

          {canWritePayment && (
            <button
              type="button"
              onClick={() => {
                setFormError(null);
                setShowAddPaymentModal(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-xs font-semibold cursor-pointer shadow-xs whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Encaisser Paiement</span>
            </button>
          )}

          {canWriteAccounting && (
            <button
              type="button"
              onClick={() => {
                setFormError(null);
                setShowAddOhadaModal(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold cursor-pointer shadow-xs whitespace-nowrap"
            >
              <BookOpen className="w-4 h-4 text-teal-400" />
              <span>Écriture OHADA</span>
            </button>
          )}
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
          type="button"
          onClick={() => setActiveTab('all')}
          className={`px-3 py-1.5 rounded-lg font-medium cursor-pointer whitespace-nowrap shrink-0 ${
            activeTab === 'all' ? 'bg-slate-900 text-white font-semibold' : 'text-slate-600'
          }`}
        >
          Tous les flux ({payments.length + expenses.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('payments')}
          className={`px-3 py-1.5 rounded-lg font-medium cursor-pointer whitespace-nowrap shrink-0 ${
            activeTab === 'payments' ? 'bg-teal-600 text-white font-semibold' : 'text-slate-600'
          }`}
        >
          Encaissements ({payments.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('expenses')}
          className={`px-3 py-1.5 rounded-lg font-medium cursor-pointer whitespace-nowrap shrink-0 ${
            activeTab === 'expenses' ? 'bg-red-600 text-white font-semibold' : 'text-slate-600'
          }`}
        >
          Dépenses ({expenses.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('ohada')}
          className={`px-3 py-1.5 rounded-lg font-medium cursor-pointer whitespace-nowrap shrink-0 ${
            activeTab === 'ohada' ? 'bg-slate-900 text-white font-semibold' : 'text-slate-600'
          }`}
        >
          Journal OHADA ({accountingEntries.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('balance')}
          className={`px-3 py-1.5 rounded-lg font-medium cursor-pointer whitespace-nowrap shrink-0 ${
            activeTab === 'balance' ? 'bg-slate-900 text-white font-semibold' : 'text-slate-600'
          }`}
        >
          Balance OHADA ({accountingAccounts.length})
        </button>
      </div>

      {/* Transactions List */}
      {(activeTab === 'all' || activeTab === 'payments' || activeTab === 'expenses') && (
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
                {visibleCount === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-400 text-xs">
                      Aucun mouvement financier enregistré pour le moment.
                    </td>
                  </tr>
                ) : (
                  <>
                    {showPaymentsRows &&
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

                    {showExpensesRows &&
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
                  </>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Journal Comptable OHADA */}
      {activeTab === 'ohada' && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider text-[11px] font-semibold">
                <tr>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Journal</th>
                  <th className="py-3 px-4">Compte OHADA</th>
                  <th className="py-3 px-4">Libellé de l&apos;écriture</th>
                  <th className="py-3 px-4 text-right">Débit (FCFA)</th>
                  <th className="py-3 px-4 text-right">Crédit (FCFA)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {accountingEntries.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-slate-400">
                      Aucune écriture comptable OHADA enregistrée pour le moment.
                    </td>
                  </tr>
                ) : (
                  accountingEntries.map((entry) => (
                    <tr key={entry.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-4 font-mono text-slate-500">{entry.entryDate}</td>
                      <td className="py-3 px-4 font-mono font-bold text-slate-700">{entry.journalCode}</td>
                      <td className="py-3 px-4">
                        <span className="font-mono font-bold text-slate-900">{entry.accountCode}</span>
                        {entry.accountLabel && (
                          <span className="text-slate-500 ml-1.5">· {entry.accountLabel}</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-slate-800">{entry.label}</td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-slate-900">
                        {entry.debit > 0 ? entry.debit.toLocaleString('fr-FR') : '—'}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-teal-700">
                        {entry.credit > 0 ? entry.credit.toLocaleString('fr-FR') : '—'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Balance des Comptes OHADA */}
      {activeTab === 'balance' && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider text-[11px] font-semibold">
                <tr>
                  <th className="py-3 px-4">Compte</th>
                  <th className="py-3 px-4">Intitulé SYSCOHADA</th>
                  <th className="py-3 px-4 text-right">Mouvements Débit</th>
                  <th className="py-3 px-4 text-right">Mouvements Crédit</th>
                  <th className="py-3 px-4 text-right">Solde Débiteur</th>
                  <th className="py-3 px-4 text-right">Solde Créditeur</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {accountBalances.map((row) => (
                  <tr key={row.code} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-slate-900">{row.code}</td>
                    <td className="py-3 px-4 text-slate-800">{row.label}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700">
                      {row.totalDebit.toLocaleString('fr-FR')}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700">
                      {row.totalCredit.toLocaleString('fr-FR')}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-slate-900">
                      {row.soldeDebiteur > 0 ? row.soldeDebiteur.toLocaleString('fr-FR') : '—'}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-teal-700">
                      {row.soldeCrediteur > 0 ? row.soldeCrediteur.toLocaleString('fr-FR') : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-slate-50 border-t border-slate-200 font-bold text-slate-900">
                <tr>
                  <td colSpan={2} className="py-3 px-4">
                    TOTAUX BALANCE GÉNÉRALE (FCFA)
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums">
                    {accountBalances.reduce((s, r) => s + r.totalDebit, 0).toLocaleString('fr-FR')}
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums">
                    {accountBalances.reduce((s, r) => s + r.totalCredit, 0).toLocaleString('fr-FR')}
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums">
                    {accountBalances.reduce((s, r) => s + r.soldeDebiteur, 0).toLocaleString('fr-FR')}
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-teal-700">
                    {accountBalances.reduce((s, r) => s + r.soldeCrediteur, 0).toLocaleString('fr-FR')}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      )}

      {/* Add Expense Modal */}
      {showAddExpenseModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="relative bg-white rounded-2xl shadow-2xl max-w-md w-full border border-slate-200 p-6 my-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h3 className="text-base font-bold text-slate-900">Enregistrer une Dépense Chantier</h3>
              <button
                type="button"
                onClick={() => setShowAddExpenseModal(false)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateExpense} className="space-y-3.5 text-xs">
              {formError && (
                <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-red-700 font-medium">
                  {formError}
                </div>
              )}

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
                    min={1}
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
                    onChange={(e) => setExpCategory(e.target.value as Expense['category'])}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs"
                  >
                    <option value="fuel">Carburant</option>
                    <option value="casing_pipes">Tubages &amp; Matériel</option>
                    <option value="equipment_parts">Pièces &amp; Équipements</option>
                    <option value="labor">Main d&apos;œuvre</option>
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
                    <option value="">Aucun chantier spécifique</option>
                    {sites.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.code} - {s.locality}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Moyen de Paiement
                  </label>
                  <select
                    value={expMethod}
                    onChange={(e) => setExpMethod(e.target.value as Expense['paymentMethod'])}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs"
                  >
                    <option value="wave">Wave</option>
                    <option value="orange_money">Orange Money</option>
                    <option value="cash">Espèces</option>
                    <option value="bank_transfer">Virement Bancaire</option>
                    <option value="check">Chèque</option>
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
                  disabled={submitting}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white rounded-lg font-semibold cursor-pointer"
                >
                  {submitting ? 'Enregistrement...' : 'Enregistrer Dépense'}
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
              <button
                type="button"
                onClick={() => setShowAddPaymentModal(false)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {clients.length === 0 ? (
              <div className="p-4 text-center space-y-3 text-xs text-slate-600">
                <p>
                  Aucun client enregistré. Convertissez d&apos;abord un prospect en client dans{' '}
                  <strong>CRM &amp; Prospects</strong> pour enregistrer un encaissement.
                </p>
                <button
                  type="button"
                  onClick={() => setShowAddPaymentModal(false)}
                  className="px-4 py-2 bg-slate-900 text-white rounded-lg font-semibold cursor-pointer"
                >
                  Compris
                </button>
              </div>
            ) : (
              <form onSubmit={handleCreatePayment} className="space-y-3.5 text-xs">
                {formError && (
                  <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-red-700 font-medium">
                    {formError}
                  </div>
                )}

                <div>
                  <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Devis Associé (Optionnel)
                  </label>
                  <select
                    value={payQuoteId}
                    onChange={(e) => handleQuoteChange(e.target.value)}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs"
                  >
                    <option value="">Règlement direct sans devis</option>
                    {quotes.map((q) => (
                      <option key={q.id} value={q.id}>
                        {q.quoteNumber} - {q.clientName} ({q.total.toLocaleString('fr-FR')} FCFA)
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Client Payeur *
                  </label>
                  <select
                    value={payClientId}
                    onChange={(e) => setPayClientId(e.target.value)}
                    disabled={Boolean(payQuoteId)}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs disabled:bg-slate-50"
                  >
                    {clients.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.fullName} ({c.company || c.region})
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
                      min={1}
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
                      onChange={(e) => setPayMethod(e.target.value as Payment['paymentMethod'])}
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
                    disabled={submitting}
                    className="px-4 py-2 bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white rounded-lg font-semibold cursor-pointer"
                  >
                    {submitting ? 'Validation...' : 'Valider Encaissement'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Add OHADA Double-Entry Modal */}
      {showAddOhadaModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="relative bg-white rounded-2xl shadow-2xl max-w-2xl w-full border border-slate-200 p-6 my-8 max-h-[92dvh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h3 className="text-base font-bold text-slate-900">
                Saisir une Écriture Comptable OHADA (Partie Double)
              </h3>
              <button
                type="button"
                onClick={() => setShowAddOhadaModal(false)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateOhadaEntry} className="space-y-4 text-xs">
              {formError && (
                <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-red-700 font-medium">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Date comptable *
                  </label>
                  <input
                    type="date"
                    required
                    value={entryDate}
                    onChange={(e) => setEntryDate(e.target.value)}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Journal *
                  </label>
                  <select
                    value={journalCode}
                    onChange={(e) => setJournalCode(e.target.value as JournalCode)}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs"
                  >
                    <option value="BQ">BQ — Banque</option>
                    <option value="CA">CA — Caisse / Mobile Money</option>
                    <option value="VE">VE — Ventes</option>
                    <option value="AC">AC — Achats</option>
                    <option value="OD">OD — Opérations Diverses</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-800">Lignes d&apos;écriture (Débit / Crédit)</span>
                  <button
                    type="button"
                    onClick={() =>
                      setEntryLines([
                        ...entryLines,
                        { accountCode: accountingAccounts[0]?.code || '601', label: '', debit: 0, credit: 0 },
                      ])
                    }
                    className="inline-flex items-center gap-1 text-teal-700 font-semibold hover:text-teal-800 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Ajouter ligne</span>
                  </button>
                </div>

                {entryLines.map((line, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-12 gap-2 items-center bg-slate-50 p-2.5 rounded-lg border border-slate-200"
                  >
                    <select
                      value={line.accountCode}
                      onChange={(e) => {
                        const next = [...entryLines];
                        next[idx] = { ...next[idx], accountCode: e.target.value };
                        setEntryLines(next);
                      }}
                      className="col-span-12 sm:col-span-4 p-1.5 bg-white border border-slate-300 rounded text-xs"
                    >
                      {accountingAccounts.map((acc) => (
                        <option key={acc.code} value={acc.code}>
                          {acc.code} · {acc.label}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      required
                      value={line.label}
                      onChange={(e) => {
                        const next = [...entryLines];
                        next[idx] = { ...next[idx], label: e.target.value };
                        setEntryLines(next);
                      }}
                      placeholder="Libellé"
                      className="col-span-12 sm:col-span-3 p-1.5 bg-white border border-slate-300 rounded text-xs"
                    />
                    <input
                      type="number"
                      min={0}
                      value={line.debit}
                      onChange={(e) => {
                        const val = Number(e.target.value) || 0;
                        const next = [...entryLines];
                        next[idx] = {
                          ...next[idx],
                          debit: val,
                          credit: val > 0 ? 0 : next[idx].credit,
                        };
                        setEntryLines(next);
                      }}
                      placeholder="Débit"
                      aria-label="Débit"
                      className="col-span-5 sm:col-span-2 p-1.5 bg-white border border-slate-300 rounded text-xs font-mono text-right"
                    />
                    <input
                      type="number"
                      min={0}
                      value={line.credit}
                      onChange={(e) => {
                        const val = Number(e.target.value) || 0;
                        const next = [...entryLines];
                        next[idx] = {
                          ...next[idx],
                          credit: val,
                          debit: val > 0 ? 0 : next[idx].debit,
                        };
                        setEntryLines(next);
                      }}
                      placeholder="Crédit"
                      aria-label="Crédit"
                      className="col-span-5 sm:col-span-2 p-1.5 bg-white border border-slate-300 rounded text-xs font-mono text-right"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (entryLines.length <= 2) return;
                        setEntryLines(entryLines.filter((_, i) => i !== idx));
                      }}
                      aria-label="Supprimer ligne"
                      className="col-span-2 sm:col-span-1 inline-flex items-center justify-center p-1.5 text-red-500 hover:text-red-700 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="p-3 rounded-xl bg-slate-900 text-white flex flex-wrap items-center justify-between gap-2">
                <div className="font-mono tabular-nums">
                  Débit : <strong>{ohadaTotalDebit.toLocaleString('fr-FR')}</strong> · Crédit :{' '}
                  <strong>{ohadaTotalCredit.toLocaleString('fr-FR')}</strong> FCFA
                </div>
                <span
                  className={`font-semibold ${isOhadaBalanced ? 'text-teal-400' : 'text-amber-400'}`}
                >
                  {isOhadaBalanced ? 'Écriture équilibrée' : 'Écart à équilibrer'}
                </span>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddOhadaModal(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg font-semibold cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={submitting || !isOhadaBalanced}
                  className="px-4 py-2 bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white rounded-lg font-semibold cursor-pointer"
                >
                  {submitting ? 'Comptabilisation...' : 'Comptabiliser'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
