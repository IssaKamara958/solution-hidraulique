/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Droplets,
  Download,
  FileText,
  Gauge,
  HardHat,
  Layers,
  Plus,
  Printer,
  RefreshCw,
  ShieldCheck,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';
import { ActionButton } from './ActionButton';
import { ChartDatum, ChartFrame } from './ChartFrame';
import { CommandModal } from './CommandModal';
import { DataTable, DataTableColumn } from './DataTable';
import { DropdownMenu } from './DropdownMenu';
import { H2Input, H2Select, H2Textarea } from './FormControls';
import { KpiCard } from './KpiCard';
import { H2AlertBanner, H2NotificationItem, H2NotificationList } from './NotificationPrimitives';
import { StatusBadge } from './StatusBadge';
import { ThemeSwitcher } from './ThemeSwitcher';
import { TimelineEntry, TimelineList } from './TimelineList';
import { Viewer3DFrame } from './Viewer3DFrame';

interface SampleBoreholeRow {
  id: string;
  code: string;
  zone: string;
  depthM: number;
  flowM3h: number;
  statusTone: 'nominal' | 'warning' | 'info' | 'critical';
  statusLabel: string;
}

const SAMPLE_ROWS: SampleBoreholeRow[] = [
  {
    id: 'ex-1',
    code: 'EX-TH-01',
    zone: 'Thiès — Pout (Exemple)',
    depthM: 64,
    flowM3h: 11.5,
    statusTone: 'nominal',
    statusLabel: 'Opérationnel',
  },
  {
    id: 'ex-2',
    code: 'EX-DL-02',
    zone: 'Diourbel — Bambey (Exemple)',
    depthM: 48,
    flowM3h: 7.2,
    statusTone: 'info',
    statusLabel: 'Foration en cours',
  },
  {
    id: 'ex-3',
    code: 'EX-LG-03',
    zone: 'Louga — Linguère (Exemple)',
    depthM: 82,
    flowM3h: 4.8,
    statusTone: 'warning',
    statusLabel: 'Test de pompage',
  },
  {
    id: 'ex-4',
    code: 'EX-KD-04',
    zone: 'Kolda — Vélingara (Exemple)',
    depthM: 35,
    flowM3h: 0,
    statusTone: 'critical',
    statusLabel: 'Arrêt maintenance',
  },
];

const SAMPLE_CHART_DATA: ChartDatum[] = [
  { label: 'Lot A · Zone Côtière (Exemple)', value: 58, secondaryValue: 65 },
  { label: 'Lot B · Bassin Arachidier (Exemple)', value: 74, secondaryValue: 80 },
  { label: 'Lot C · Zone Sylvopastorale (Exemple)', value: 92, secondaryValue: 90 },
  { label: 'Lot D · Casamance (Exemple)', value: 46, secondaryValue: 50 },
];

const SAMPLE_TIMELINE: TimelineEntry[] = [
  {
    id: 't-1',
    title: 'Validation coupe hydrogéologique (Exemple)',
    description: 'Contrôle des strates aquifères et sélection des crépines PVC alimentaire Ø125.',
    timestamp: '14/12 · 08:30',
    actor: 'Équipe Technique',
    status: { tone: 'nominal', label: 'Validé' },
  },
  {
    id: 't-2',
    title: 'Essai de débit palier 2 (Exemple)',
    description: 'Stabilisation du niveau dynamique mesurée à 38,4 m sans rabattement critique.',
    timestamp: '14/12 · 11:15',
    actor: 'Chef de Chantier',
    status: { tone: 'info', label: 'Mesuré' },
  },
  {
    id: 't-3',
    title: 'Vérification seuil tubage en stock (Exemple)',
    description: 'Alerte de réapprovisionnement préventive sur les tubes pleins Ø125.',
    timestamp: '14/12 · 15:40',
    actor: 'Logistique',
    status: { tone: 'warning', label: 'À suivre' },
  },
];

const SAMPLE_NOTIFICATIONS: H2NotificationItem[] = [
  {
    id: 'n-1',
    title: 'Thème persistant vérifié (Exemple)',
    detail: 'Les variables NEURAL DARK et CRYSTAL LIGHT s’appliquent sans altérer les modules non migrés.',
    timestamp: 'À l’instant',
    tone: 'nominal',
    unread: true,
  },
  {
    id: 'n-2',
    title: 'Préparation F5 en attente (Exemple)',
    detail: 'Le conteneur Viewer3DFrame bascule vers une coupe 2D accessible sur appareil modeste.',
    timestamp: 'Lot F1',
    tone: 'info',
  },
];

const COLOR_TOKENS = [
  { name: 'Canvas', cssVar: '--h2-bg-canvas', role: 'Fond principal (60%)' },
  { name: 'Surface 1', cssVar: '--h2-surface-1', role: 'Cartes & modales (30%)' },
  { name: 'Surface 2', cssVar: '--h2-surface-2', role: 'En-têtes & segmented' },
  { name: 'Accent Primary', cssVar: '--h2-accent-primary', role: 'Actions principales (10%)' },
  { name: 'Turquoise', cssVar: '--h2-accent-turquoise', role: 'Hydraulique secondaire' },
  { name: 'Holographic Violet', cssVar: '--h2-accent-violet', role: 'Comparatifs & séries' },
];

export interface HydrogenPreviewPageProps {
  onExit: () => void;
}

export const HydrogenPreviewPage: React.FC<HydrogenPreviewPageProps> = ({ onExit }) => {
  const { themeMode, resolvedTheme } = useTheme();
  const [tableLoading, setTableLoading] = useState(false);
  const [showEmptyTable, setShowEmptyTable] = useState(false);
  const [selectedRow, setSelectedRow] = useState<SampleBoreholeRow | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [buttonLoading, setButtonLoading] = useState(false);
  const [lastActionFeedback, setLastActionFeedback] = useState<string | null>(null);

  // Sample form state with real validation feedback
  const [projectCode, setProjectCode] = useState('FOR-2037-EX');
  const [region, setRegion] = useState('Thiès');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState<string | undefined>(undefined);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);

  const columns: Array<DataTableColumn<SampleBoreholeRow>> = [
    {
      key: 'code',
      header: 'Code Ouvrage',
      sortable: true,
      sortValue: (r) => r.code,
      render: (r) => <span className="font-mono font-semibold">{r.code}</span>,
    },
    {
      key: 'zone',
      header: 'Localisation (Exemple)',
      sortable: true,
      sortValue: (r) => r.zone,
      render: (r) => <span>{r.zone}</span>,
    },
    {
      key: 'depth',
      header: 'Profondeur',
      align: 'right',
      sortable: true,
      sortValue: (r) => r.depthM,
      render: (r) => <span>{r.depthM} m</span>,
    },
    {
      key: 'flow',
      header: 'Débit',
      align: 'right',
      sortable: true,
      sortValue: (r) => r.flowM3h,
      render: (r) => <span>{r.flowM3h.toFixed(1)} m³/h</span>,
    },
    {
      key: 'status',
      header: 'État',
      render: (r) => <StatusBadge tone={r.statusTone} label={r.statusLabel} />,
    },
  ];

  const handleSampleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectCode.trim() || projectCode.trim().length < 4) {
      setFormError('Le code ouvrage doit contenir au moins 4 caractères.');
      setFormSuccess(null);
      return;
    }
    setFormError(undefined);
    setFormSuccess(`Validation réussie pour ${projectCode.trim()} (${region}).`);
  };

  return (
    <div className="h2-canvas min-h-dvh pb-16">
      {/* Barre supérieure de la zone de prévisualisation isolée */}
      <header className="h2-glass sticky top-0 z-30 border-x-0 border-t-0 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3 min-w-0">
            <ActionButton
              variant="secondary"
              size="sm"
              icon={<ArrowLeft className="w-4 h-4" />}
              onClick={onExit}
            >
              Retour à l’application
            </ActionButton>
            <div className="min-w-0">
              <h1 className="font-display text-base sm:text-lg font-bold tracking-tight text-[var(--h2-text-primary)] truncate">
                HYDROGEN 2037 — Laboratoire Design System
              </h1>
              <p className="text-xs text-[var(--h2-text-muted)] truncate">
                Adama Touré · Aperçu isolé des composants (Lot F1)
              </p>
            </div>
          </div>

          <ThemeSwitcher />
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-10">
        {/* Avertissement explicite sur les données illustratives de prévisualisation */}
        <H2AlertBanner
          tone="info"
          title="Zone de prévisualisation isolée — Lot F1"
          message={`Mode sélectionné : ${themeMode} (rendu actif : ${resolvedTheme === 'dark' ? 'NEURAL DARK' : 'CRYSTAL LIGHT'}). Les valeurs affichées ci-dessous sont uniquement des exemples illustratifs de composants ; aucune donnée réelle ERP ou règle Supabase n’est modifiée.`}
          action={{
            label: 'Tester la modale',
            onClick: () => setModalOpen(true),
          }}
        />

        {lastActionFeedback && (
          <H2AlertBanner
            tone="nominal"
            title="Interaction confirmée"
            message={lastActionFeedback}
            onDismiss={() => setLastActionFeedback(null)}
          />
        )}

        {/* Section 1 : Tokens & Typographie */}
        <section aria-labelledby="ds-tokens-heading" className="space-y-4">
          <div className="flex items-baseline justify-between gap-4 flex-wrap">
            <div>
              <h2 id="ds-tokens-heading" className="font-display text-xl font-bold text-[var(--h2-text-primary)]">
                01. Tokens chromatiques et surfaces multicouches
              </h2>
              <p className="text-sm text-[var(--h2-text-muted)]">
                Contraste WCAG AA vérifié sur NEURAL DARK et CRYSTAL LIGHT.
              </p>
            </div>
            <div className="text-xs font-mono text-[var(--h2-text-secondary)]">
              Outfit · Plus Jakarta Sans · JetBrains Mono
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {COLOR_TOKENS.map((tok) => (
              <div
                key={tok.cssVar}
                className="h2-surface rounded-[var(--h2-radius-lg)] p-4 flex items-center gap-4"
              >
                <div
                  className="w-12 h-12 rounded-[var(--h2-radius-md)] border border-[var(--h2-border-strong)] shrink-0"
                  style={{ backgroundColor: `var(${tok.cssVar})` }}
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-[var(--h2-text-primary)] truncate">
                    {tok.name}
                  </div>
                  <div className="text-xs font-mono text-[var(--h2-accent-primary)] truncate">
                    var({tok.cssVar})
                  </div>
                  <div className="text-xs text-[var(--h2-text-muted)] truncate">{tok.role}</div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Section 2 : Boutons, Badges de statut et Menus */}
        <section aria-labelledby="ds-controls-heading" className="space-y-4">
          <h2 id="ds-controls-heading" className="font-display text-xl font-bold text-[var(--h2-text-primary)]">
            02. Boutons d’action, statuts sémantiques et menus
          </h2>

          <div className="h2-surface rounded-[var(--h2-radius-lg)] p-6 space-y-6">
            <div className="flex items-center gap-3 flex-wrap">
              <ActionButton
                variant="primary"
                icon={<Plus className="w-4 h-4" />}
                onClick={() => setModalOpen(true)}
              >
                Action principale
              </ActionButton>
              <ActionButton
                variant="secondary"
                icon={<SlidersHorizontal className="w-4 h-4" />}
                onClick={() => setLastActionFeedback('Action secondaire déclenchée.')}
              >
                Secondaire
              </ActionButton>
              <ActionButton
                variant="outline"
                icon={<Download className="w-4 h-4" />}
                onClick={() => setLastActionFeedback('Export déclenché (simulation aperçu).')}
              >
                Contour technique
              </ActionButton>
              <ActionButton
                variant="ghost"
                loading={buttonLoading}
                icon={<RefreshCw className="w-4 h-4" />}
                onClick={() => {
                  setButtonLoading(true);
                  window.setTimeout(() => {
                    setButtonLoading(false);
                    setLastActionFeedback('État chargement testé avec succès.');
                  }, 600);
                }}
              >
                Tester chargement
              </ActionButton>
              <ActionButton
                variant="danger"
                icon={<Trash2 className="w-4 h-4" />}
                onClick={() => setLastActionFeedback('Action critique confirmée.')}
              >
                Action critique
              </ActionButton>

              <DropdownMenu
                label="Menu contextuel"
                icon={<FileText className="w-4 h-4" />}
                items={[
                  {
                    id: 'inspect',
                    label: 'Ouvrir fiche technique',
                    icon: <Layers className="w-4 h-4" />,
                    onSelect: () => setModalOpen(true),
                  },
                  {
                    id: 'print',
                    label: 'Aperçu impression blanc/noir',
                    icon: <Printer className="w-4 h-4" />,
                    onSelect: () => window.print(),
                  },
                  {
                    id: 'archive',
                    label: 'Action destructive (test)',
                    icon: <Trash2 className="w-4 h-4" />,
                    danger: true,
                    onSelect: () => setLastActionFeedback('Option destructive sélectionnée depuis le menu.'),
                  },
                ]}
              />
            </div>

            <div className="pt-4 border-t border-[var(--h2-border-subtle)] flex items-center gap-3 flex-wrap">
              <StatusBadge tone="nominal" label="Opérationnel" />
              <StatusBadge tone="info" label="En cours" />
              <StatusBadge tone="warning" label="Seuil critique" />
              <StatusBadge tone="critical" label="Incident" />
              <StatusBadge tone="neutral" label="Archivé" />
            </div>
          </div>
        </section>

        {/* Section 3 : Cartes KPI & Graphique */}
        <section aria-labelledby="ds-kpi-heading" className="space-y-4">
          <h2 id="ds-kpi-heading" className="font-display text-xl font-bold text-[var(--h2-text-primary)]">
            03. Cartes KPI et visualisation analytique (Exemples DS)
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <KpiCard
              title="Profondeur moyenne (Exemple)"
              value="64,5"
              unit="m"
              icon={<Layers className="w-5 h-5" />}
              status={{ tone: 'nominal', label: 'Nominal' }}
              subtitle="4 zones"
            />
            <KpiCard
              title="Débit cumulé (Exemple)"
              value="23,5"
              unit="m³/h"
              icon={<Droplets className="w-5 h-5" />}
              status={{ tone: 'info', label: 'Mesuré' }}
              subtitle="Pompage solaire"
            />
            <KpiCard
              title="Chantiers suivis (Exemple)"
              value="12"
              unit="sites"
              icon={<HardHat className="w-5 h-5" />}
              onClick={() => setModalOpen(true)}
              actionLabel="Détails"
              subtitle="Cliquable"
            />
            <KpiCard
              title="Conformité contrôle (Exemple)"
              value="100"
              unit="%"
              icon={<ShieldCheck className="w-5 h-5" />}
              status={{ tone: 'nominal', label: 'Vérifié' }}
              subtitle="OHADA & RLS"
            />
          </div>

          <ChartFrame
            title="Comparatif profondeur atteinte vs objectif technique (Exemple DS)"
            subtitle="Barres réactives aux deux thèmes avec alignement tabulaire"
            unit="m"
            data={SAMPLE_CHART_DATA}
            primaryLabel="Foré"
            secondaryLabel="Objectif"
          />
        </section>

        {/* Section 4 : Tableau de données triable */}
        <section aria-labelledby="ds-table-heading" className="space-y-4">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div>
              <h2 id="ds-table-heading" className="font-display text-xl font-bold text-[var(--h2-text-primary)]">
                04. Tableau de données interactif
              </h2>
              <p className="text-sm text-[var(--h2-text-muted)]">
                Tri client sur en-têtes, alignement tabulaire et états vide/chargement.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <ActionButton
                size="sm"
                variant="secondary"
                onClick={() => setTableLoading((prev) => !prev)}
              >
                {tableLoading ? 'Arrêter squelette' : 'État chargement'}
              </ActionButton>
              <ActionButton
                size="sm"
                variant="outline"
                onClick={() => setShowEmptyTable((prev) => !prev)}
              >
                {showEmptyTable ? 'Afficher lignes' : 'État vide'}
              </ActionButton>
            </div>
          </div>

          <DataTable
            rows={showEmptyTable ? [] : SAMPLE_ROWS}
            getRowId={(r) => r.id}
            columns={columns}
            loading={tableLoading}
            caption="Exemples de forages pour test du composant DataTable"
            emptyAction={{
              label: 'Restaurer les exemples',
              onClick: () => setShowEmptyTable(false),
            }}
            onRowClick={(row) => {
              setSelectedRow(row);
              setModalOpen(true);
            }}
          />
        </section>

        {/* Section 5 : Formulaires, Chronologie & Notifications */}
        <section aria-labelledby="ds-forms-heading" className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form
            onSubmit={handleSampleSubmit}
            noValidate
            className="h2-surface rounded-[var(--h2-radius-lg)] p-6 space-y-4"
          >
            <h2 id="ds-forms-heading" className="font-display text-lg font-bold text-[var(--h2-text-primary)]">
              05. Contrôles de formulaire accessibles
            </h2>

            {formSuccess && (
              <H2AlertBanner
                tone="nominal"
                title="Formulaire valide"
                message={formSuccess}
                onDismiss={() => setFormSuccess(null)}
              />
            )}

            <H2Input
              label="Code ouvrage (test validation)"
              required
              value={projectCode}
              onChange={(e) => setProjectCode(e.target.value)}
              error={formError}
              hint="Saisir moins de 4 caractères pour tester l’état d’erreur ARIA."
            />

            <H2Select
              label="Région d’intervention"
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              options={[
                { value: 'Dakar', label: 'Dakar' },
                { value: 'Thiès', label: 'Thiès' },
                { value: 'Diourbel', label: 'Diourbel' },
                { value: 'Saint-Louis', label: 'Saint-Louis' },
              ]}
            />

            <H2Textarea
              label="Observations techniques"
              placeholder="Ajouter une note géologique ou logistique..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />

            <div className="flex items-center justify-end gap-3 pt-2">
              <ActionButton
                variant="ghost"
                onClick={() => {
                  setProjectCode('');
                  setFormError(undefined);
                  setFormSuccess(null);
                }}
              >
                Vider (tester erreur)
              </ActionButton>
              <ActionButton type="submit" icon={<CheckCircle2 className="w-4 h-4" />}>
                Valider le formulaire
              </ActionButton>
            </div>
          </form>

          <div className="space-y-6">
            <div className="space-y-3">
              <h2 className="font-display text-lg font-bold text-[var(--h2-text-primary)]">
                06. Chronologie & Notifications
              </h2>
              <TimelineList entries={SAMPLE_TIMELINE} />
            </div>

            <H2NotificationList items={SAMPLE_NOTIFICATIONS} />
          </div>
        </section>

        {/* Section 6 : Visualiseur 2D/3D (Prêt pour Lot F5) */}
        <section aria-labelledby="ds-viewer-heading" className="space-y-4">
          <h2 id="ds-viewer-heading" className="font-display text-xl font-bold text-[var(--h2-text-primary)]">
            07. Conteneur de visualisation hydraulique (2D / F5 3D)
          </h2>

          <Viewer3DFrame
            title="Coupe hydrogéologique illustrative"
            subtitle="Alternative 2D vectorielle haute précision sans surcoût GPU"
            fallback2D={
              <div className="h2-surface rounded-[var(--h2-radius-lg)] p-5 grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                <svg
                  viewBox="0 0 260 220"
                  className="w-full max-w-[260px] mx-auto h-auto"
                  role="img"
                  aria-label="Schéma 2D d'un mini forage équipé d'une pompe immergée"
                >
                  <rect x="16" y="18" width="228" height="44" rx="4" fill="var(--h2-surface-2)" stroke="var(--h2-border-subtle)" />
                  <text x="26" y="44" fontSize="11" fill="var(--h2-text-secondary)">0 - 12 m · Latérite & Sable</text>

                  <rect x="16" y="68" width="228" height="52" rx="4" fill="var(--h2-surface-3)" stroke="var(--h2-border-subtle)" />
                  <text x="26" y="98" fontSize="11" fill="var(--h2-text-secondary)">12 - 36 m · Argile sableuse</text>

                  <rect x="16" y="126" width="228" height="72" rx="4" fill="var(--h2-accent-soft)" stroke="var(--h2-accent-primary)" />
                  <text x="26" y="166" fontSize="11" fontWeight="600" fill="var(--h2-text-primary)">36 - 65 m · Nappe aquifère</text>

                  <rect x="192" y="10" width="18" height="182" rx="3" fill="var(--h2-surface-1)" stroke="var(--h2-accent-primary)" strokeWidth="2" />
                  <rect x="196" y="142" width="10" height="32" rx="2" fill="var(--h2-accent-primary)" />
                </svg>

                <div className="md:col-span-2 space-y-3">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[var(--h2-text-primary)]">
                    <Gauge className="w-4 h-4 text-[var(--h2-accent-primary)]" aria-hidden="true" />
                    <span>Architecture prête pour le Lot F5</span>
                  </div>
                  <p className="text-sm text-[var(--h2-text-secondary)] leading-relaxed">
                    Ce cadre encapsule la future scène Three.js / React Three Fiber avec une alternative 2D native, zéro flou CSS par-dessus WebGL, et le respect strict de prefers-reduced-motion.
                  </p>
                  <div className="flex items-center gap-4 text-xs font-mono text-[var(--h2-text-muted)] flex-wrap">
                    <span>Tubage PVC Ø125</span>
                    <span aria-hidden="true">·</span>
                    <span>Crépine 36–62 m</span>
                    <span aria-hidden="true">·</span>
                    <span>Illustration F1</span>
                  </div>
                </div>
              </div>
            }
          />
        </section>
      </main>

      {/* Modale accessible de test */}
      <CommandModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setSelectedRow(null);
        }}
        title={selectedRow ? `Ouvrage ${selectedRow.code}` : 'Modale HYDROGEN 2037'}
        description={
          selectedRow
            ? `${selectedRow.zone} — Profondeur ${selectedRow.depthM} m`
            : 'Fenêtre modale accessible avec fermeture Escape et gestion du focus.'
        }
        footer={
          <>
            <ActionButton
              variant="secondary"
              onClick={() => {
                setModalOpen(false);
                setSelectedRow(null);
              }}
            >
              Fermer
            </ActionButton>
            <ActionButton
              onClick={() => {
                setLastActionFeedback(
                  selectedRow
                    ? `Inspection enregistrée pour ${selectedRow.code}.`
                    : 'Confirmation depuis CommandModal exécutée.'
                );
                setModalOpen(false);
                setSelectedRow(null);
              }}
            >
              Confirmer
            </ActionButton>
          </>
        }
      >
        <p className="text-sm text-[var(--h2-text-secondary)] leading-relaxed">
          Cette modale hérite automatiquement des variables CSS{' '}
          <code className="font-mono text-xs text-[var(--h2-accent-primary)]">--h2-surface-1</code>{' '}
          et s’adapte immédiatement entre <strong>NEURAL DARK</strong> et{' '}
          <strong>CRYSTAL LIGHT</strong>.
        </p>
      </CommandModal>
    </div>
  );
};
