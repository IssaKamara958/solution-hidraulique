/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  AlertTriangle,
  Banknote,
  Droplets,
  FileCheck,
  FolderArchive,
  Handshake,
  HardHat,
  Package,
  TrendingUp,
  Users,
  Wallet,
} from 'lucide-react';
import { AdminTabId } from '../../../services/permissions';
import { KpiCard } from '../../ui';
import {
  CommercialMetrics,
  DashboardRoleScope,
  FinancialMetrics,
  OperationalMetrics,
  PartnerDocsMetrics,
  formatFcfa,
} from './dashboardMetrics';

interface DashboardKpiGridProps {
  scope: DashboardRoleScope;
  commercial: CommercialMetrics | null;
  financial: FinancialMetrics | null;
  operational: OperationalMetrics | null;
  partnerDocs: PartnerDocsMetrics | null;
  onNavigateTab: (tab: AdminTabId) => void;
}

export const DashboardKpiGrid: React.FC<DashboardKpiGridProps> = ({
  scope,
  commercial,
  financial,
  operational,
  partnerDocs,
  onNavigateTab,
}) => {
  return (
    <div className="space-y-6">
      {/* 1. PILOTAGE OPÉRATIONNEL & TERRAIN */}
      {operational && (
        <section aria-label="Indicateurs opérationnels et logistiques" className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-sm font-bold uppercase tracking-[0.06em] text-[var(--h2-text-secondary)]">
              Opérations Hydrauliques &amp; Logistique
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {scope.canSites && (
              <>
                <KpiCard
                  title="Chantiers actifs"
                  value={operational.activeSitesCount}
                  unit={`sur ${operational.sitesTotal}`}
                  subtitle={`${operational.completedSitesCount} terminé(s) · ${operational.scheduledSitesCount} planifié(s)`}
                  icon={<HardHat className="w-5 h-5" />}
                  status={{
                    tone: operational.pausedSitesCount > 0 ? 'warning' : 'info',
                    label:
                      operational.pausedSitesCount > 0
                        ? `${operational.pausedSitesCount} en pause`
                        : 'Terrain',
                  }}
                  onClick={() => onNavigateTab('sites')}
                  actionLabel="Chantiers"
                />

                <KpiCard
                  title="Linéaire foré"
                  value={operational.totalDrilledMeters.toLocaleString('fr-FR')}
                  unit="m"
                  subtitle={
                    operational.totalTargetMeters > 0
                      ? `Objectif cumulé : ${operational.totalTargetMeters.toLocaleString('fr-FR')} m`
                      : 'Profondeur cumulée enregistrée'
                  }
                  icon={<TrendingUp className="w-5 h-5" />}
                  status={{ tone: 'nominal', label: 'Forage' }}
                  onClick={() => onNavigateTab('sites')}
                  actionLabel="Détails"
                />

                <KpiCard
                  title="Débit moyen mesuré"
                  value={
                    operational.averageFlowRateM3h !== null
                      ? operational.averageFlowRateM3h.toLocaleString('fr-FR')
                      : 'Non disponible'
                  }
                  unit={operational.averageFlowRateM3h !== null ? 'm³/h' : undefined}
                  subtitle={
                    operational.averageFlowRateM3h !== null
                      ? 'Moyenne sur forages avec essai saisi'
                      : 'Aucun débit terrain saisi sur la période'
                  }
                  icon={<Droplets className="w-5 h-5" />}
                  status={{
                    tone: operational.averageFlowRateM3h !== null ? 'nominal' : 'neutral',
                    label: operational.averageFlowRateM3h !== null ? 'Pompage' : 'En attente',
                  }}
                />
              </>
            )}

            {scope.canLogistics && (
              <KpiCard
                title="Alertes stock & achats"
                value={
                  operational.lowStockCount !== null
                    ? operational.lowStockCount
                    : 'Non disponible'
                }
                unit={operational.lowStockCount !== null ? 'article(s) sous seuil' : undefined}
                subtitle={
                  operational.pendingOrdersCount !== null
                    ? `${operational.pendingOrdersCount} commande(s) fournisseur en attente`
                    : 'Suivi inventaire matériel'
                }
                icon={
                  operational.lowStockCount && operational.lowStockCount > 0 ? (
                    <AlertTriangle className="w-5 h-5" />
                  ) : (
                    <Package className="w-5 h-5" />
                  )
                }
                status={{
                  tone:
                    operational.outOfStockCount && operational.outOfStockCount > 0
                      ? 'critical'
                      : operational.lowStockCount && operational.lowStockCount > 0
                        ? 'warning'
                        : 'nominal',
                  label:
                    operational.lowStockCount && operational.lowStockCount > 0
                      ? 'Réappro'
                      : 'Nominal',
                }}
                onClick={() => onNavigateTab('logistics')}
                actionLabel="Stocks"
              />
            )}
          </div>
        </section>
      )}

      {/* 2. PILOTAGE COMMERCIAL */}
      {commercial && (
        <section aria-label="Indicateurs commerciaux et devis" className="space-y-3">
          <h2 className="font-display text-sm font-bold uppercase tracking-[0.06em] text-[var(--h2-text-secondary)]">
            Pipeline Commercial &amp; Chiffrage
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {scope.canCrm && (
              <>
                <KpiCard
                  title="Demandes & Prospects"
                  value={commercial.leadsTotal}
                  unit="dossiers"
                  subtitle={`${commercial.newLeadsCount} nouveau(x) à qualifier · ${commercial.convertedLeadsCount} converti(s)`}
                  icon={<Users className="w-5 h-5" />}
                  status={{
                    tone: commercial.newLeadsCount > 0 ? 'info' : 'nominal',
                    label: 'CRM',
                  }}
                  onClick={() => onNavigateTab('crm')}
                  actionLabel="CRM"
                />

                <KpiCard
                  title="Taux de conversion CRM"
                  value={
                    commercial.conversionRatePercent !== null
                      ? `${commercial.conversionRatePercent} %`
                      : 'Non disponible'
                  }
                  subtitle={
                    commercial.clientsCount !== null
                      ? `${commercial.clientsCount} fiche(s) client active(s)`
                      : 'Calculé sur prospects convertis / total'
                  }
                  icon={<TrendingUp className="w-5 h-5" />}
                  status={{
                    tone: commercial.conversionRatePercent !== null ? 'nominal' : 'neutral',
                    label: commercial.conversionRatePercent !== null ? 'Mesuré' : 'Aucune donnée',
                  }}
                />
              </>
            )}

            {scope.canQuotes && (
              <>
                <KpiCard
                  title="Devis acceptés"
                  value={Math.round(commercial.acceptedQuotesValue).toLocaleString('fr-FR')}
                  unit="FCFA"
                  subtitle={`${commercial.acceptedQuotesCount} accepté(s) sur ${commercial.quotesTotal} devis`}
                  icon={<FileCheck className="w-5 h-5" />}
                  status={{ tone: 'nominal', label: 'Validé' }}
                  onClick={() => onNavigateTab('quotes')}
                  actionLabel="Devis"
                />

                <KpiCard
                  title="Pipeline devis en cours"
                  value={Math.round(commercial.pipelineQuotesValue).toLocaleString('fr-FR')}
                  unit="FCFA"
                  subtitle={
                    commercial.averageQuoteValue !== null
                      ? `Panier moyen : ${formatFcfa(commercial.averageQuoteValue)} (${commercial.pendingQuotesCount} en suivi)`
                      : 'Aucun devis émis sur la période'
                  }
                  icon={<FileCheck className="w-5 h-5" />}
                  status={{
                    tone: commercial.pendingQuotesCount > 0 ? 'warning' : 'neutral',
                    label: 'Négociation',
                  }}
                  onClick={() => onNavigateTab('quotes')}
                  actionLabel="Suivre"
                />
              </>
            )}
          </div>
        </section>
      )}

      {/* 3. PILOTAGE FINANCIER (STRICTEMENT RÉSERVÉ AUX RÔLES FINANCES) */}
      {financial && (
        <section aria-label="Indicateurs financiers et trésorerie" className="space-y-3">
          <h2 className="font-display text-sm font-bold uppercase tracking-[0.06em] text-[var(--h2-text-secondary)]">
            Trésorerie &amp; Finances (FCFA)
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <KpiCard
              title="Encaissements réels"
              value={Math.round(financial.collectedTotal).toLocaleString('fr-FR')}
              unit="FCFA"
              subtitle={`${financial.paymentsCount} règlement(s) enregistré(s)`}
              icon={<Banknote className="w-5 h-5" />}
              status={{ tone: 'nominal', label: 'Encaissé' }}
              onClick={() => onNavigateTab('finances')}
              actionLabel="Finances"
            />

            <KpiCard
              title="Dépenses enregistrées"
              value={Math.round(financial.expensesTotal).toLocaleString('fr-FR')}
              unit="FCFA"
              subtitle={`${financial.expensesCount} sortie(s) de caisse/banque`}
              icon={<Wallet className="w-5 h-5" />}
              status={{ tone: financial.expensesTotal > 0 ? 'warning' : 'neutral', label: 'Charges' }}
              onClick={() => onNavigateTab('finances')}
              actionLabel="Dépenses"
            />

            <KpiCard
              title="Trésorerie nette"
              value={Math.round(financial.netCashBalance).toLocaleString('fr-FR')}
              unit="FCFA"
              subtitle="Encaissements − Dépenses"
              icon={<Banknote className="w-5 h-5" />}
              status={{
                tone: financial.netCashBalance >= 0 ? 'nominal' : 'critical',
                label: financial.netCashBalance >= 0 ? 'Positive' : 'Déficit',
              }}
              onClick={() => onNavigateTab('finances')}
              actionLabel="OHADA"
            />

            <KpiCard
              title="Reste à encaisser sur devis"
              value={Math.round(financial.receivablesTotal).toLocaleString('fr-FR')}
              unit="FCFA"
              subtitle={
                financial.collectionRatePercent !== null
                  ? `Taux d’encaissement : ${financial.collectionRatePercent} % des engagements devis`
                  : 'Aucun devis accepté sur la période'
              }
              icon={<FileCheck className="w-5 h-5" />}
              status={{
                tone: financial.receivablesTotal > 0 ? 'warning' : 'nominal',
                label: financial.receivablesTotal > 0 ? 'À suivre' : 'Soldé',
              }}
            />
          </div>
        </section>
      )}

      {/* 4. PARTENAIRES & DOCUMENTS (AFFICHÉ SI LE RÔLE N'A PAS D'AUTRES SECTIONS OU EN COMPLÉMENT PARTENAIRE) */}
      {partnerDocs && (!scope.canSites || !scope.canFinances) && (
        <section aria-label="Partenaires et coffre documentaire" className="space-y-3">
          <h2 className="font-display text-sm font-bold uppercase tracking-[0.06em] text-[var(--h2-text-secondary)]">
            Réseau Partenaires &amp; Documentation
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {scope.canPartners && (
              <KpiCard
                title="Partenaires référencés"
                value={partnerDocs.partnersTotal}
                unit="entités"
                subtitle={`${partnerDocs.contractedPartnersCount} contractualisé(s) · ${partnerDocs.verifiedPartnersCount} vérifié(s)`}
                icon={<Handshake className="w-5 h-5" />}
                status={{
                  tone: partnerDocs.pendingPartnersCount > 0 ? 'warning' : 'nominal',
                  label:
                    partnerDocs.pendingPartnersCount > 0
                      ? `${partnerDocs.pendingPartnersCount} à valider`
                      : 'Actif',
                }}
                onClick={() => onNavigateTab('partners')}
                actionLabel="Partenaires"
              />
            )}

            {scope.canDocuments && (
              <KpiCard
                title="Coffre-fort documentaire"
                value={
                  partnerDocs.documentsTotal !== null
                    ? partnerDocs.documentsTotal
                    : 'Non disponible'
                }
                unit={partnerDocs.documentsTotal !== null ? 'fichiers' : undefined}
                subtitle="Contrats, coupes techniques & analyses d’eau"
                icon={<FolderArchive className="w-5 h-5" />}
                status={{ tone: 'info', label: 'Archives' }}
                onClick={() => onNavigateTab('documents')}
                actionLabel="Documents"
              />
            )}
          </div>
        </section>
      )}
    </div>
  );
};
