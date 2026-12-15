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
import { Plus, ArrowDownLeft, ArrowUpRight, Wallet, BookOpen, Trash2 } from 'lucide-react';
import { hasPermission } from '../../services/permissions';
import {
  expenseCreateSchema,
  paymentCreateSchema,
  ohadaDoubleEntrySchema,
} from '../../services/validation';
import {
  ActionButton,
  CommandModal,
  H2AlertBanner,
  H2Input,
  H2Select,
  KpiCard,
  StatusBadge,
} from '../ui';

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
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--h2-text-primary)] tracking-tight">
            Finances, Trésorerie &amp; Comptabilité OHADA
          </h1>
          <p className="text-xs sm:text-sm text-[var(--h2-text-secondary)] mt-1">
            Suivi des flux de trésorerie, écritures comptables en partie double et balance générale SYSCOHADA.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          {canWriteExpense && (
            <ActionButton
              variant="danger"
              size="sm"
              icon={<Plus className="w-4 h-4" />}
              onClick={() => {
                setFormError(null);
                setShowAddExpenseModal(true);
              }}
            >
              Enregistrer Dépense
            </ActionButton>
          )}

          {canWritePayment && (
            <ActionButton
              variant="primary"
              size="sm"
              icon={<Plus className="w-4 h-4" />}
              onClick={() => {
                setFormError(null);
                setShowAddPaymentModal(true);
              }}
            >
              Encaisser Paiement
            </ActionButton>
          )}

          {canWriteAccounting && (
            <ActionButton
              variant="secondary"
              size="sm"
              icon={<BookOpen className="w-4 h-4 text-[var(--h2-accent-primary)]" />}
              onClick={() => {
                setFormError(null);
                setShowAddOhadaModal(true);
              }}
            >
              Écriture OHADA
            </ActionButton>
          )}
        </div>
      </div>

      {/* Financial Health Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <KpiCard
          title="Total Encaissements Reçus"
          value={totalIn.toLocaleString('fr-FR')}
          unit="FCFA"
          subtitle={`${payments.length} règlements Wave / OM / Banque`}
          icon={<ArrowDownLeft className="w-5 h-5" />}
          status={{ tone: 'nominal', label: 'Entrées' }}
        />

        <KpiCard
          title="Total Dépenses Chantiers"
          value={totalOut.toLocaleString('fr-FR')}
          unit="FCFA"
          subtitle={`${expenses.length} dépenses carburant / matériel`}
          icon={<ArrowUpRight className="w-5 h-5" />}
          status={{ tone: 'critical', label: 'Sorties' }}
        />

        <KpiCard
          title="Solde Trésorerie Disponible"
          value={netCash.toLocaleString('fr-FR')}
          unit="FCFA"
          subtitle="Trésorerie nette opérationnelle"
          icon={<Wallet className="w-5 h-5" />}
          status={{
            tone: netCash >= 0 ? 'nominal' : 'warning',
            label: netCash >= 0 ? 'Excédentaire' : 'Déficitaire',
          }}
        />
      </div>

      {/* Tabs */}
      <div className="h2-surface flex items-center gap-1.5 sm:gap-2 p-1.5 rounded-[var(--h2-radius-lg)] text-xs max-w-full overflow-x-auto sm:w-fit">
        {(
          [
            { id: 'all', label: `Tous les flux (${payments.length + expenses.length})` },
            { id: 'payments', label: `Encaissements (${payments.length})` },
            { id: 'expenses', label: `Dépenses (${expenses.length})` },
            { id: 'ohada', label: `Journal OHADA (${accountingEntries.length})` },
            { id: 'balance', label: `Balance OHADA (${accountingAccounts.length})` },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`h2-focus-ring px-3 min-h-[36px] py-1.5 rounded-[var(--h2-radius-sm)] font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
              activeTab === tab.id
                ? 'bg-[var(--h2-accent-primary)] text-[var(--h2-accent-ink)]'
                : 'text-[var(--h2-text-secondary)] hover:bg-[var(--h2-surface-2)] hover:text-[var(--h2-text-primary)]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Transactions List */}
      {(activeTab === 'all' || activeTab === 'payments' || activeTab === 'expenses') && (
        <div className="h2-surface rounded-[var(--h2-radius-xl)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[var(--h2-surface-2)] border-b border-[var(--h2-border-subtle)] text-[var(--h2-text-muted)] uppercase tracking-wider text-[11px] font-semibold">
                <tr>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Type de flux</th>
                  <th className="py-3 px-4">Description / Tiers</th>
                  <th className="py-3 px-4">Moyen de paiement</th>
                  <th className="py-3 px-4 text-right">Montant (FCFA)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--h2-border-subtle)]">
                {visibleCount === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-[var(--h2-text-muted)] text-xs">
                      Aucun mouvement financier enregistré pour le moment.
                    </td>
                  </tr>
                ) : (
                  <>
                    {showPaymentsRows &&
                      payments.map((p) => (
                        <tr key={p.id} className="hover:bg-[var(--h2-surface-2)] transition-colors">
                          <td className="py-3 px-4 font-mono tabular-nums text-[var(--h2-text-muted)]">{p.date}</td>
                          <td className="py-3 px-4">
                            <StatusBadge tone="nominal" label="Encaissement" />
                          </td>
                          <td className="py-3 px-4">
                            <div className="font-semibold text-[var(--h2-text-primary)]">{p.clientName}</div>
                            <div className="text-[11px] text-[var(--h2-text-muted)]">
                              Réf. {p.referenceNumber} {p.quoteNumber && `· Devis ${p.quoteNumber}`}
                            </div>
                          </td>
                          <td className="py-3 px-4 font-medium uppercase text-[var(--h2-text-secondary)]">
                            {p.paymentMethod.replace('_', ' ')}
                          </td>
                          <td className="py-3 px-4 text-right font-mono font-bold text-[var(--h2-status-nominal)] tabular-nums">
                            +{p.amount.toLocaleString('fr-FR')}
                          </td>
                        </tr>
                      ))}

                    {showExpensesRows &&
                      expenses.map((e) => (
                        <tr key={e.id} className="hover:bg-[var(--h2-surface-2)] transition-colors">
                          <td className="py-3 px-4 font-mono tabular-nums text-[var(--h2-text-muted)]">{e.date}</td>
                          <td className="py-3 px-4">
                            <StatusBadge tone="critical" label="Dépense Chantier" />
                          </td>
                          <td className="py-3 px-4">
                            <div className="font-semibold text-[var(--h2-text-primary)]">{e.description}</div>
                            <div className="text-[11px] text-[var(--h2-text-muted)]">
                              Payé à : {e.paidTo} {e.siteName && `· ${e.siteName}`}
                            </div>
                          </td>
                          <td className="py-3 px-4 font-medium uppercase text-[var(--h2-text-secondary)]">
                            {e.paymentMethod.replace('_', ' ')}
                          </td>
                          <td className="py-3 px-4 text-right font-mono font-bold text-[var(--h2-status-critical)] tabular-nums">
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
        <div className="h2-surface rounded-[var(--h2-radius-xl)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[var(--h2-surface-2)] border-b border-[var(--h2-border-subtle)] text-[var(--h2-text-muted)] uppercase tracking-wider text-[11px] font-semibold">
                <tr>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Journal</th>
                  <th className="py-3 px-4">Compte OHADA</th>
                  <th className="py-3 px-4">Libellé de l&apos;écriture</th>
                  <th className="py-3 px-4 text-right">Débit (FCFA)</th>
                  <th className="py-3 px-4 text-right">Crédit (FCFA)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--h2-border-subtle)]">
                {accountingEntries.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-[var(--h2-text-muted)]">
                      Aucune écriture comptable OHADA enregistrée pour le moment.
                    </td>
                  </tr>
                ) : (
                  accountingEntries.map((entry) => (
                    <tr key={entry.id} className="hover:bg-[var(--h2-surface-2)] transition-colors">
                      <td className="py-3 px-4 font-mono tabular-nums text-[var(--h2-text-muted)]">{entry.entryDate}</td>
                      <td className="py-3 px-4 font-mono font-bold text-[var(--h2-accent-primary)]">
                        {entry.journalCode}
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-mono font-bold text-[var(--h2-text-primary)]">{entry.accountCode}</span>
                        {entry.accountLabel && (
                          <span className="text-[var(--h2-text-muted)] ml-1.5">· {entry.accountLabel}</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-[var(--h2-text-secondary)]">{entry.label}</td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-[var(--h2-text-primary)]">
                        {entry.debit > 0 ? entry.debit.toLocaleString('fr-FR') : '—'}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-[var(--h2-status-nominal)]">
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
        <div className="h2-surface rounded-[var(--h2-radius-xl)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[var(--h2-surface-2)] border-b border-[var(--h2-border-subtle)] text-[var(--h2-text-muted)] uppercase tracking-wider text-[11px] font-semibold">
                <tr>
                  <th className="py-3 px-4">Compte</th>
                  <th className="py-3 px-4">Intitulé SYSCOHADA</th>
                  <th className="py-3 px-4 text-right">Mouvements Débit</th>
                  <th className="py-3 px-4 text-right">Mouvements Crédit</th>
                  <th className="py-3 px-4 text-right">Solde Débiteur</th>
                  <th className="py-3 px-4 text-right">Solde Créditeur</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--h2-border-subtle)]">
                {accountBalances.map((row) => (
                  <tr key={row.code} className="hover:bg-[var(--h2-surface-2)] transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-[var(--h2-text-primary)]">{row.code}</td>
                    <td className="py-3 px-4 text-[var(--h2-text-secondary)]">{row.label}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-[var(--h2-text-secondary)]">
                      {row.totalDebit.toLocaleString('fr-FR')}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-[var(--h2-text-secondary)]">
                      {row.totalCredit.toLocaleString('fr-FR')}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-[var(--h2-text-primary)]">
                      {row.soldeDebiteur > 0 ? row.soldeDebiteur.toLocaleString('fr-FR') : '—'}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-[var(--h2-status-nominal)]">
                      {row.soldeCrediteur > 0 ? row.soldeCrediteur.toLocaleString('fr-FR') : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-[var(--h2-surface-2)] border-t border-[var(--h2-border-strong)] font-bold text-[var(--h2-text-primary)]">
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
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-[var(--h2-status-nominal)]">
                    {accountBalances.reduce((s, r) => s + r.soldeCrediteur, 0).toLocaleString('fr-FR')}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      )}

      {/* Add Expense Modal */}
      <CommandModal
        isOpen={showAddExpenseModal}
        onClose={() => setShowAddExpenseModal(false)}
        size="sm"
        title="Enregistrer une Dépense Chantier"
        description="Imputation carburant, tubage, main d'œuvre ou frais terrain"
      >
        <form onSubmit={handleCreateExpense} className="space-y-4">
          {formError && <H2AlertBanner tone="critical" title="Validation impossible" message={formError} />}

          <H2Input
            label="Description de la dépense"
            type="text"
            required
            value={expDesc}
            onChange={(e) => setExpDesc(e.target.value)}
            placeholder="Ex: Gasoil compresseur, achat tubage PVC, indemnités équipe..."
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <H2Input
              label="Montant (FCFA)"
              type="number"
              min={1}
              required
              value={expAmount}
              onChange={(e) => setExpAmount(Number(e.target.value))}
              className="font-mono"
            />
            <H2Select
              label="Catégorie"
              value={expCategory}
              onChange={(e) => setExpCategory(e.target.value as Expense['category'])}
              options={[
                { value: 'fuel', label: 'Carburant' },
                { value: 'casing_pipes', label: 'Tubages & Matériel' },
                { value: 'equipment_parts', label: 'Pièces & Équipements' },
                { value: 'labor', label: "Main d'œuvre" },
                { value: 'transport', label: 'Transport' },
                { value: 'analysis_lab', label: 'Laboratoire Analyse' },
                { value: 'general', label: 'Frais Généraux' },
              ]}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <H2Select
              label="Chantier Lié"
              value={expSiteId}
              onChange={(e) => setExpSiteId(e.target.value)}
              options={[
                { value: '', label: 'Aucun chantier spécifique' },
                ...sites.map((s) => ({ value: s.id, label: `${s.code} - ${s.locality}` })),
              ]}
            />
            <H2Select
              label="Moyen de Paiement"
              value={expMethod}
              onChange={(e) => setExpMethod(e.target.value as Expense['paymentMethod'])}
              options={[
                { value: 'wave', label: 'Wave' },
                { value: 'orange_money', label: 'Orange Money' },
                { value: 'cash', label: 'Espèces' },
                { value: 'bank_transfer', label: 'Virement Bancaire' },
                { value: 'check', label: 'Chèque' },
              ]}
            />
          </div>

          <H2Input
            label="Payé à (Fournisseur ou Technicien)"
            type="text"
            required
            value={expPaidTo}
            onChange={(e) => setExpPaidTo(e.target.value)}
            placeholder="Ex: Station TotalEnergies, Plastique Moderne Sénégal..."
          />

          <div className="flex justify-end gap-2 pt-2">
            <ActionButton
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setShowAddExpenseModal(false)}
            >
              Annuler
            </ActionButton>
            <ActionButton type="submit" variant="danger" size="sm" loading={submitting}>
              Enregistrer Dépense
            </ActionButton>
          </div>
        </form>
      </CommandModal>

      {/* Add Payment Modal */}
      <CommandModal
        isOpen={showAddPaymentModal}
        onClose={() => setShowAddPaymentModal(false)}
        size="sm"
        title="Encaisser un Règlement Client"
        description="Enregistrement Wave, Orange Money, virement ou espèces"
      >
        {clients.length === 0 ? (
          <div className="p-4 text-center space-y-4 text-xs text-[var(--h2-text-secondary)]">
            <p>
              Aucun client enregistré. Convertissez d&apos;abord un prospect en client dans{' '}
              <strong>CRM &amp; Prospects</strong> pour enregistrer un encaissement.
            </p>
            <ActionButton variant="secondary" size="sm" onClick={() => setShowAddPaymentModal(false)}>
              Compris
            </ActionButton>
          </div>
        ) : (
          <form onSubmit={handleCreatePayment} className="space-y-4">
            {formError && <H2AlertBanner tone="critical" title="Validation impossible" message={formError} />}

            <H2Select
              label="Devis Associé (Optionnel)"
              value={payQuoteId}
              onChange={(e) => handleQuoteChange(e.target.value)}
              options={[
                { value: '', label: 'Règlement direct sans devis' },
                ...quotes.map((q) => ({
                  value: q.id,
                  label: `${q.quoteNumber} - ${q.clientName} (${q.total.toLocaleString('fr-FR')} FCFA)`,
                })),
              ]}
            />

            <H2Select
              label="Client Payeur"
              required
              value={payClientId}
              onChange={(e) => setPayClientId(e.target.value)}
              disabled={Boolean(payQuoteId)}
              options={clients.map((c) => ({
                value: c.id,
                label: `${c.fullName} (${c.company || c.region})`,
              }))}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <H2Input
                label="Montant Encaissé (FCFA)"
                type="number"
                min={1}
                required
                value={payAmount}
                onChange={(e) => setPayAmount(Number(e.target.value))}
                className="font-mono"
              />
              <H2Select
                label="Canal de Paiement"
                value={payMethod}
                onChange={(e) => setPayMethod(e.target.value as Payment['paymentMethod'])}
                options={[
                  { value: 'wave', label: 'Wave' },
                  { value: 'orange_money', label: 'Orange Money' },
                  { value: 'bank_transfer', label: 'Virement Bancaire' },
                  { value: 'check', label: 'Chèque' },
                  { value: 'cash', label: 'Espèces' },
                ]}
              />
            </div>

            <H2Input
              label="Numéro de Référence Transaction"
              type="text"
              required
              value={payRef}
              onChange={(e) => setPayRef(e.target.value)}
              placeholder="Ex: WAVE-SN-928491, VIR-CBAO-0192..."
              className="font-mono"
            />

            <H2Input
              label="Notes (Tranche 1, Acompte 50%, Solde final...)"
              type="text"
              value={payNotes}
              onChange={(e) => setPayNotes(e.target.value)}
              placeholder="Ex: Acompte 50% au démarrage..."
            />

            <div className="flex justify-end gap-2 pt-2">
              <ActionButton
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setShowAddPaymentModal(false)}
              >
                Annuler
              </ActionButton>
              <ActionButton type="submit" variant="primary" size="sm" loading={submitting}>
                Valider Encaissement
              </ActionButton>
            </div>
          </form>
        )}
      </CommandModal>

      {/* Add OHADA Double-Entry Modal */}
      <CommandModal
        isOpen={showAddOhadaModal}
        onClose={() => setShowAddOhadaModal(false)}
        size="lg"
        title="Saisir une Écriture Comptable OHADA (Partie Double)"
        description="Équilibre strict Débit = Crédit conforme SYSCOHADA"
      >
        <form onSubmit={handleCreateOhadaEntry} className="space-y-4">
          {formError && <H2AlertBanner tone="critical" title="Écriture refusée" message={formError} />}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <H2Input
              label="Date comptable"
              type="date"
              required
              value={entryDate}
              onChange={(e) => setEntryDate(e.target.value)}
              className="font-mono"
            />
            <H2Select
              label="Journal"
              required
              value={journalCode}
              onChange={(e) => setJournalCode(e.target.value as JournalCode)}
              options={[
                { value: 'BQ', label: 'BQ — Banque' },
                { value: 'CA', label: 'CA — Caisse / Mobile Money' },
                { value: 'VE', label: 'VE — Ventes' },
                { value: 'AC', label: 'AC — Achats' },
                { value: 'OD', label: 'OD — Opérations Diverses' },
              ]}
            />
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[var(--h2-text-primary)]">
                Lignes d&apos;écriture (Débit / Crédit)
              </span>
              <ActionButton
                type="button"
                variant="ghost"
                size="sm"
                icon={<Plus className="w-3.5 h-3.5" />}
                onClick={() =>
                  setEntryLines([
                    ...entryLines,
                    { accountCode: accountingAccounts[0]?.code || '601', label: '', debit: 0, credit: 0 },
                  ])
                }
              >
                Ajouter ligne
              </ActionButton>
            </div>

            {entryLines.map((line, idx) => (
              <div
                key={idx}
                className="grid grid-cols-12 gap-2 items-center bg-[var(--h2-surface-2)] p-2.5 rounded-[var(--h2-radius-md)] border border-[var(--h2-border-subtle)]"
              >
                <select
                  value={line.accountCode}
                  aria-label={`Compte OHADA ligne ${idx + 1}`}
                  onChange={(e) => {
                    const next = [...entryLines];
                    next[idx] = { ...next[idx], accountCode: e.target.value };
                    setEntryLines(next);
                  }}
                  className="h2-focus-ring col-span-12 sm:col-span-4 min-h-[36px] px-2 py-1.5 bg-[var(--h2-surface-1)] text-[var(--h2-text-primary)] border border-[var(--h2-border-subtle)] rounded-[var(--h2-radius-sm)] text-xs"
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
                  aria-label={`Libellé ligne ${idx + 1}`}
                  onChange={(e) => {
                    const next = [...entryLines];
                    next[idx] = { ...next[idx], label: e.target.value };
                    setEntryLines(next);
                  }}
                  placeholder="Libellé"
                  className="h2-focus-ring col-span-12 sm:col-span-3 min-h-[36px] px-2 py-1.5 bg-[var(--h2-surface-1)] text-[var(--h2-text-primary)] placeholder:text-[var(--h2-text-muted)] border border-[var(--h2-border-subtle)] rounded-[var(--h2-radius-sm)] text-xs"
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
                  aria-label={`Débit ligne ${idx + 1}`}
                  className="h2-focus-ring col-span-5 sm:col-span-2 min-h-[36px] px-2 py-1.5 bg-[var(--h2-surface-1)] text-[var(--h2-text-primary)] border border-[var(--h2-border-subtle)] rounded-[var(--h2-radius-sm)] text-xs font-mono tabular-nums text-right"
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
                  aria-label={`Crédit ligne ${idx + 1}`}
                  className="h2-focus-ring col-span-5 sm:col-span-2 min-h-[36px] px-2 py-1.5 bg-[var(--h2-surface-1)] text-[var(--h2-text-primary)] border border-[var(--h2-border-subtle)] rounded-[var(--h2-radius-sm)] text-xs font-mono tabular-nums text-right"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (entryLines.length <= 2) return;
                    setEntryLines(entryLines.filter((_, i) => i !== idx));
                  }}
                  aria-label="Supprimer ligne"
                  className="h2-focus-ring col-span-2 sm:col-span-1 inline-flex items-center justify-center min-h-[36px] text-[var(--h2-status-critical)] hover:bg-[var(--h2-status-critical-bg)] rounded-[var(--h2-radius-sm)] cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>

          <div className="p-3.5 rounded-[var(--h2-radius-lg)] bg-[var(--h2-surface-2)] border border-[var(--h2-border-strong)] flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="font-mono tabular-nums text-[var(--h2-text-primary)]">
              Débit : <strong>{ohadaTotalDebit.toLocaleString('fr-FR')}</strong> · Crédit :{' '}
              <strong>{ohadaTotalCredit.toLocaleString('fr-FR')}</strong> FCFA
            </div>
            <StatusBadge
              tone={isOhadaBalanced ? 'nominal' : 'warning'}
              label={isOhadaBalanced ? 'Écriture équilibrée' : 'Écart à équilibrer'}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <ActionButton
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setShowAddOhadaModal(false)}
            >
              Annuler
            </ActionButton>
            <ActionButton
              type="submit"
              variant="primary"
              size="sm"
              disabled={!isOhadaBalanced}
              loading={submitting}
            >
              Comptabiliser
            </ActionButton>
          </div>
        </form>
      </CommandModal>
    </div>
  );
};
