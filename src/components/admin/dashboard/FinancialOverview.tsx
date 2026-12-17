/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Banknote, Info, Receipt, TrendingUp, Wallet } from 'lucide-react';
import { AdminTabId } from '../../../services/permissions';
import { ActionButton, StatusBadge } from '../../ui';
import { FinancialMetrics, formatFcfa } from './dashboardMetrics';

interface FinancialOverviewProps {
  financial: FinancialMetrics;
  onNavigateTab: (tab: AdminTabId) => void;
}

export const FinancialOverview: React.FC<FinancialOverviewProps> = ({
  financial,
  onNavigateTab,
}) => {
  return (
    <section
      aria-label="Synthèse financière et trésorerie"
      className="h2-surface rounded-[var(--h2-radius-xl)] p-5 sm:p-6 space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-base sm:text-lg font-bold text-[var(--h2-text-primary)] flex items-center gap-2">
            <Banknote className="w-5 h-5 text-[var(--h2-accent-primary)]" aria-hidden="true" />
            <span>Synthèse Financière &amp; Trésorerie</span>
          </h2>
          <p className="text-xs text-[var(--h2-text-muted)] mt-0.5">
            Distinction stricte entre engagements sur devis validés, encaissements réels, reste à encaisser sur devis et charges enregistrées.
          </p>
        </div>

        <ActionButton variant="secondary" size="sm" onClick={() => onNavigateTab('finances')}>
          Ouvrir Finances &amp; OHADA
        </ActionButton>
      </div>

      {/* Ligne des soldes financiers distincts */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5 tabular-nums">
        <div className="p-3.5 rounded-[var(--h2-radius-lg)] bg-[var(--h2-surface-2)] border border-[var(--h2-border-subtle)] space-y-1">
          <div className="text-[11px] font-semibold text-[var(--h2-text-muted)]">
            Engagements sur devis validés
          </div>
          <div className="font-display text-base font-extrabold text-[var(--h2-text-primary)]">
            {formatFcfa(financial.billedAcceptedTotal)}
          </div>
          <div className="text-[11px] text-[var(--h2-text-muted)]">Somme des devis acceptés</div>
        </div>

        <div className="p-3.5 rounded-[var(--h2-radius-lg)] bg-[var(--h2-surface-2)] border border-[var(--h2-border-subtle)] space-y-1">
          <div className="text-[11px] font-semibold text-[var(--h2-text-muted)]">
            Encaissements réels
          </div>
          <div className="font-display text-base font-extrabold text-[var(--h2-status-nominal)]">
            {formatFcfa(financial.collectedTotal)}
          </div>
          <div className="text-[11px] text-[var(--h2-text-muted)]">
            {financial.paymentsCount} paiement(s) saisi(s)
          </div>
        </div>

        <div className="p-3.5 rounded-[var(--h2-radius-lg)] bg-[var(--h2-surface-2)] border border-[var(--h2-border-subtle)] space-y-1">
          <div className="text-[11px] font-semibold text-[var(--h2-text-muted)]">
            Reste à encaisser sur devis
          </div>
          <div className="font-display text-base font-extrabold text-[var(--h2-status-warning)]">
            {formatFcfa(financial.receivablesTotal)}
          </div>
          <div className="text-[11px] text-[var(--h2-text-muted)]">
            Devis validés − Encaissements
          </div>
        </div>

        <div className="p-3.5 rounded-[var(--h2-radius-lg)] bg-[var(--h2-surface-2)] border border-[var(--h2-border-subtle)] space-y-1">
          <div className="text-[11px] font-semibold text-[var(--h2-text-muted)]">
            Dépenses enregistrées
          </div>
          <div className="font-display text-base font-extrabold text-[var(--h2-text-primary)]">
            {formatFcfa(financial.expensesTotal)}
          </div>
          <div className="text-[11px] text-[var(--h2-text-muted)]">
            {financial.expensesCount} dépense(s) saisie(s)
          </div>
        </div>

        <div className="p-3.5 rounded-[var(--h2-radius-lg)] bg-[var(--h2-surface-2)] border border-[var(--h2-border-strong)] space-y-1">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold text-[var(--h2-text-muted)]">
              Trésorerie nette
            </span>
            <StatusBadge
              tone={financial.netCashBalance >= 0 ? 'nominal' : 'critical'}
              label={financial.netCashBalance >= 0 ? 'Excédent' : 'Déficit'}
            />
          </div>
          <div className="font-display text-base font-extrabold text-[var(--h2-text-primary)]">
            {formatFcfa(financial.netCashBalance)}
          </div>
          <div className="text-[11px] text-[var(--h2-text-muted)]">
            Encaissements − Dépenses
          </div>
        </div>
      </div>

      {/* Ventilation des charges et encaissements + mention explicite sur la marge */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="p-4 rounded-[var(--h2-radius-lg)] bg-[var(--h2-surface-2)] border border-[var(--h2-border-subtle)] space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-xs font-bold uppercase tracking-[0.06em] text-[var(--h2-text-secondary)] flex items-center gap-1.5">
              <Wallet className="w-3.5 h-3.5 text-[var(--h2-accent-primary)]" aria-hidden="true" />
              Ventilation des dépenses par poste
            </h3>
          </div>

          {financial.expensesByCategory.length === 0 ? (
            <p className="text-xs text-[var(--h2-text-muted)]">
              Aucune dépense enregistrée sur la période sélectionnée.
            </p>
          ) : (
            <ul className="space-y-2.5">
              {financial.expensesByCategory.slice(0, 5).map((cat) => (
                <li key={cat.category} className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs tabular-nums">
                    <span className="text-[var(--h2-text-primary)] font-medium truncate">
                      {cat.label}
                    </span>
                    <span className="font-mono text-[11px] text-[var(--h2-text-secondary)] shrink-0">
                      {formatFcfa(cat.amount)} ({cat.sharePercent} %)
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-[var(--h2-surface-3)] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[var(--h2-status-warning)]"
                      style={{ width: `${Math.max(4, cat.sharePercent)}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="p-4 rounded-[var(--h2-radius-lg)] bg-[var(--h2-surface-2)] border border-[var(--h2-border-subtle)] space-y-3 flex flex-col justify-between">
          <div className="space-y-3">
            <h3 className="font-display text-xs font-bold uppercase tracking-[0.06em] text-[var(--h2-text-secondary)] flex items-center gap-1.5">
              <Receipt className="w-3.5 h-3.5 text-[var(--h2-accent-primary)]" aria-hidden="true" />
              Canaux d’encaissement &amp; Marge comptable
            </h3>

            {financial.paymentsByMethod.length === 0 ? (
              <p className="text-xs text-[var(--h2-text-muted)]">
                Aucun règlement client enregistré sur la période sélectionnée.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {financial.paymentsByMethod.map((item) => (
                  <div
                    key={item.method}
                    className="px-3 py-2 rounded-[var(--h2-radius-md)] bg-[var(--h2-surface-1)] border border-[var(--h2-border-subtle)] text-xs tabular-nums"
                  >
                    <div className="text-[var(--h2-text-muted)] text-[11px]">{item.label}</div>
                    <div className="font-mono font-bold text-[var(--h2-text-primary)]">
                      {formatFcfa(item.amount)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="p-3 rounded-[var(--h2-radius-md)] bg-[var(--h2-surface-1)] border border-[var(--h2-border-subtle)] flex items-start gap-2 text-[11px] text-[var(--h2-text-muted)]">
            <Info className="w-4 h-4 text-[var(--h2-accent-primary)] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <span className="font-semibold text-[var(--h2-text-primary)] inline-flex items-center gap-1">
                <TrendingUp className="w-3 h-3" aria-hidden="true" />
                Marge nette comptable : Non disponible
              </span>
              <p className="mt-0.5">
                L’application suit la trésorerie et les dépenses directes saisies ; le calcul de marge comptable certifiée nécessite l’imputation complète des coûts de revient et amortissements en comptabilité OHADA.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
