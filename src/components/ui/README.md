# Design System HYDROGEN 2037 — Documentation (Lot F1)

**Identité :** HYDROGEN 2037 — *Engineering Intelligence · Water · Technology · Control*  
**Périmètre :** Socle visuel, gestionnaire de thèmes (`NEURAL DARK`, `CRYSTAL LIGHT`, `Système`) et bibliothèque de composants UI réutilisables situés dans `src/components/ui/`.

---

## 1. Architecture des Thèmes

- **Contexte global :** `src/contexts/ThemeContext.tsx` (`ThemeProvider`, `useTheme`)
- **Modes supportés :** `'dark' | 'light' | 'system'`
- **Persistance :** clé `localStorage` `at_hydrogen_theme_v1` + script anti-flash dans `index.html`.
- **Comportement non intrusif (Lot F1) :**
  - Le mode initial par défaut est `'light'`.
  - Les écrans métier non encore migrés conservent leurs classes explicites et leur lisibilité sans inversion CSS globale `!important`.
  - `@custom-variant dark (&:where(.dark, .dark *));` est déclaré dans `src/index.css` pour activer les utilitaires Tailwind CSS v4 `dark:*`.
- **Impression & Accessibilité :**
  - `@media print` restaure un fond `#ffffff` et un texte `#000000` (devis imprimables préservés).
  - `@media (prefers-reduced-motion: reduce)` neutralise les transitions et animations non essentielles.

### Tokens principaux (`src/index.css`)

| Variable CSS | CRYSTAL LIGHT (`:root`) | NEURAL DARK (`.dark`) | Rôle |
| --- | --- | --- | --- |
| `--h2-bg-canvas` | `#f4f8fc` | `#040b14` | Toile de fond (60%) |
| `--h2-surface-1` | `#ffffff` | `#0a1626` | Cartes et modales (30%) |
| `--h2-surface-2` | `#eaf1f8` | `#102036` | En-têtes et segments |
| `--h2-text-primary` | `#0a1628` | `#f0f7ff` | Titres et valeurs (WCAG AA+) |
| `--h2-text-secondary` | `#334e68` | `#bfd1e5` | Corps de texte |
| `--h2-text-muted` | `#4b6580` | `#8aa4c2` | Légendes et métadonnées |
| `--h2-accent-primary` | `#0369a1` | `#22d3ee` | Actions principales (10%) |
| `--h2-accent-turquoise` | `#0d9488` | `#2dd4bf` | Indicateurs hydrauliques |
| `--h2-accent-violet` | `#6d28d9` | `#a78bfa` | Séries comparatives |

---

## 2. Catalogue des Composants (`src/components/ui/index.ts`)

### `ThemeSwitcher`
Sélecteur à 3 états (`Sombre`, `Clair`, `Système`) accessible au clavier (`role="radiogroup"`, `role="radio"`, `aria-checked`, flèches directionnelles, `Home`/`End`) ou en cycle compact 1 bouton (`variant="cycle"`).
- `variant?: 'segmented' | 'cycle'` (défaut `'segmented'`)
- `compact?: boolean` — masque la ligne d’état active sous le sélecteur.
- `className?: string`

### `ActionButton`
Bouton accessible (`min-h >= 40px`, `focus-visible`, `whitespace-nowrap`).
- `variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger'` (défaut `'primary'`)
- `size?: 'sm' | 'md' | 'lg'` (défaut `'md'`)
- `icon?: React.ReactNode` / `iconRight?: React.ReactNode`
- `loading?: boolean` (`aria-busy` + spinner)
- `fullWidth?: boolean`

### `StatusBadge`
Badge sémantique associant systématiquement icône + texte (jamais de couleur seule).
- `tone: 'nominal' | 'warning' | 'critical' | 'info' | 'neutral'`
- `label: string`
- `icon?: React.ReactNode`

### `KpiCard`
Carte de métrique avec alignement tabulaire (`font-mono tabular-nums`) et élévation unique.
- `title: string`, `value: string | number`, `unit?: string`
- `subtitle?: string`, `icon?: React.ReactNode`
- `status?: { tone: StatusTone; label: string }`
- `onClick?: () => void`, `actionLabel?: string`

### `DataTable<T>`
Tableau générique typé avec tri client sur colonnes, alignement numérique droit, états chargement/vide et défilement horizontal responsive.
- `rows: T[]`, `getRowId: (row: T) => string`
- `columns: DataTableColumn<T>[]` (`key`, `header`, `align`, `sortable`, `sortValue`, `render`)
- `caption?: string`, `loading?: boolean`
- `emptyTitle?: string`, `emptyDescription?: string`, `emptyAction?: { label: string; onClick: () => void }`
- `onRowClick?: (row: T) => void`

### `FormControls` (`H2FieldGroup`, `H2Input`, `H2Select`, `H2Textarea`)
Champs liés par `htmlFor`, gestion des erreurs ARIA (`aria-invalid`, `aria-describedby`, `role="alert"`).
- Props standards HTML + `label: string`, `hint?: string`, `error?: string`, `required?: boolean`.
- `H2Select` prend en plus `options: Array<{ value: string; label: string; disabled?: boolean }>`.

### `CommandModal`
Fenêtre modale accessible (`role="dialog"`, `aria-modal="true"`, piège de focus `Tab` / `Shift+Tab`, fermeture `Escape` et clic arrière-plan, restauration du focus).
- `isOpen: boolean`, `onClose: () => void`, `title: string`
- `description?: string`, `size?: 'sm' | 'md' | 'lg' | 'xl'`, `footer?: React.ReactNode`

### `DropdownMenu`
Menu contextuel (`aria-haspopup="menu"`, `aria-expanded`, navigation clavier `ArrowUp`/`ArrowDown`/`Home`/`End`/`Escape`, fermeture clic extérieur).
- `label: string`, `items: DropdownMenuItem[]`, `align?: 'left' | 'right'`, `icon?: React.ReactNode`

### `NotificationPrimitives` (`H2AlertBanner`, `H2NotificationList`)
Bannières d’alerte et flux de notifications opérationnelles.
- `H2AlertBanner`: `tone`, `title`, `message`, `action?`, `onDismiss?`
- `H2NotificationList`: `items: H2NotificationItem[]`, `emptyMessage?`

### `ChartFrame`
Graphique en barres comparatives responsive (`tabular-nums`, unité explicite, zéro donnée fictive imposée).
- `title: string`, `subtitle?: string`, `unit: string`, `data: ChartDatum[]`
- `primaryLabel: string`, `secondaryLabel?: string`, `formatValue?: (v: number) => string`

### `TimelineList`
Chronologie verticale sobre pour journaux de chantier et audit.
- `entries: TimelineEntry[]` (`id`, `title`, `description`, `timestamp`, `actor?`, `status?`)
- `emptyMessage?: string`

### `Viewer3DFrame`
Cadre préparatoire pour le Lot F5 (zéro dépendance 3D installée en F1/F1.5).
- `title: string`, `subtitle: string`, `defaultMode?: '2d' | '3d'`, `webglReady?: boolean`
- `dataDisclaimer?: string`, `fallback2D: React.ReactNode`, `scene3D?: React.ReactNode`

---

## 3. Intégration Réelle (Lots F1.5 & F2) & Prévisualisation Protégée

- **Périmètre intégré :** Socle global (`html`, `body`, `App`), `AdminAuthGate`, `Navbar`, `Footer`, `LegalModal`, `InteractiveQuoteCalculator`, `WhatsAppContactModal`, l'ensemble des sections du portail public ainsi que la totalité de l'espace ERP (`AdminLayout`, `DashboardView`, `LeadsCRMView`, `QuotesView`, `SitesOperationalView`, `LogisticsView`, `FinancesView`, `PartnersAdminView`, `DocumentsVaultView`, `TeamAccessView`, `AuditLogView`, `SettingsView`).
- **Lot F2 — Navigation Intelligente ERP (`src/components/admin/navigation/`) :**
  - `ErpSidebar` : barre flottante rétractable (`w-64` ↔ `w-[76px]`) organisée par pôles métier (*Pilotage*, *Commercial & Clients*, *Opérations & Logistique*, *Finance & Gouvernance*), infobulles accessibles et persistance `localStorage` (`at_hydrogen_sidebar_collapsed_v1`).
  - `ErpTopbar` : barre supérieure glassmorphique avec contrôle sidebar, fil d'Ariane enrichi, raccourci recherche, notifications et menu profil.
  - `GlobalCommandSearch` : palette `Ctrl+K` / `⌘K` (réutilisant `CommandModal`) indexant uniquement les modules et données déjà chargées autorisés par `canAccessTab`.
  - `ErpNotificationCenter` : centre d'alertes métier RBAC (réutilisant `H2NotificationList`) avec suivi lu/non lu local (`at_hydrogen_notif_read_v1_<profileId>`).
  - `ErpProfileMenu` : menu profil interactif regroupant identité, rôle, thème et déconnexion.
  - `ErpMobileDrawer` : tiroir tactile groupé + barre d'accès rapide mobile respectant les `safe-area-inset-*`.
- **Impression devis :** Les feuilles de devis imprimables (`QuotesView`) préservent explicitement leur rendu papier blanc (`bg-white text-slate-900`) et les règles `@media print`.
- **Accès `HydrogenPreviewPage` (`?preview=hydrogen-ds`) :** Libre en développement (`DEV`), réservé en production aux profils authentifiés disposant de l’accès `'settings'` (`direction`).
