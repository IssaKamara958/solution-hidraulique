# Adama Touré — Mini Forage & Solutions Hydrauliques

Plateforme web progressive (**PWA**), responsive et évolutive pour **Adama Touré Mini Forage & Solutions Hydrauliques** au Sénégal. Elle réunit un site vitrine commercial, un calculateur de devis interactif, un CRM d'acquisition client et une suite opérationnelle interne (devis imprimables, suivi des chantiers, finances, partenaires, documents et journal d'audit).

---

## Sommaire

1. [Fonctionnalités principales](#fonctionnalités-principales)
2. [Application Web Progressive (PWA)](#application-web-progressive-pwa)
3. [Stack technique](#stack-technique)
4. [Arborescence du projet](#arborescence-du-projet)
5. [Prérequis et installation rapide](#prérequis-et-installation-rapide)
6. [Variables d'environnement](#variables-denvironnement)
7. [Base de données et persistance](#base-de-données-et-persistance)
8. [Rôles et permissions (RBAC)](#rôles-et-permissions-rbac)
9. [Scripts disponibles](#scripts-disponibles)
10. [Documentation complémentaire](#documentation-complémentaire)
11. [Coordonnées par défaut configurables](#coordonnées-par-défaut-configurables)

---

## Fonctionnalités principales

### Site vitrine public
- **Navigation responsive** : barre d'en-tête fixe sur grand écran et menu tiroir tactile adapté aux smartphones et tablettes.
- **Présentation & Services** : mini forage rotary (15 à 120 m, Ø125 / Ø160 mm), pompage solaire photovoltaïque MPPT, châteaux d'eau métalliques galvanisés, études hydrogéologiques, potabilisation et réhabilitation *air-lift*.
- **Grille tarifaire indicative (FCFA / XOF)** : packs résidentiels, maraîchers solaires, forage + château d'eau et bordereau des prix unitaires moyens (BPU).
- **Références types illustratives** : galerie filtrable par secteur avec mention explicite de transparence technique.
- **Calculateur de devis multi-étapes** : estimation instantanée selon la région au Sénégal, la profondeur, le diamètre, l'énergie et les options, avec enregistrement automatique du prospect dans le CRM et raccourci WhatsApp pré-rempli.
- **Programme partenaires** : présentation des 4 catégories de partenaires et formulaire de candidature.
- **Guides techniques & conseils** : articles pratiques avec fenêtre de lecture intégrée.
- **Contact & conformité légale** : coordonnées des bases de Dakar et Thiès, formulaire de contact, bouton flottant WhatsApp, Mentions Légales et Politique de Confidentialité conformes à la loi sénégalaise (CDP n° 2008-12).
- **SEO & partage social** : balises OpenGraph / Twitter Card avec image d'aperçu (`/og-image.jpg`), `robots.txt` et `sitemap.xml`.

### Espace privé Opérations, CRM & ERP
- **Tableau de bord dynamique** : indicateurs calculés en direct depuis les données (CA des devis acceptés, trésorerie nette, chantiers actifs, mètres forés, taux de conversion CRM, répartition géographique).
- **CRM & Prospects** : recherche, filtrage par statut, suivi des sources d'acquisition, ajout manuel et conversion en client.
- **Devis & facturation** : éditeur multi-lignes avec calcul automatique de la TVA (18 %), changement de statut et aperçu officiel imprimable / exportable en PDF.
- **Chantiers & journal quotidien** : suivi métrique d'avancement, débits mesurés (`m³/h`) et comptes-rendus journaliers horodatés.
- **Finances & trésorerie** : suivi des encaissements (Wave, Orange Money, virement bancaire, chèque, espèces) et des dépenses opérationnelles de chantier.
- **Registre des partenaires** : cycle de qualification en 4 étapes (`prospect`, `en cours de vérification`, `vérifié`, `contractualisé`).
- **Coffre-fort documents** : classement des coupes de forage, analyses d'eau, études hydrogéologiques et contrats.
- **Journal d'audit** : traçabilité horodatée des opérations sensibles.
- **Paramètres configurables** : édition de la raison sociale, RCCM, NINEA, téléphone, WhatsApp, email, adresses, TVA et test de connexion Supabase.

---

## Application Web Progressive (PWA)

L'application est installable comme une application native sur **Android (Chrome/Edge)**, **iOS / iPadOS (Safari)** et **ordinateur (Chrome/Edge)** :
- **Manifeste Web** généré via `vite-plugin-pwa` (`display: standalone`, `id`, `start_url`, `scope`, `theme_color`, icônes `192×192`, `512×512` et version `maskable` avec zone de sécurité).
- **Compatibilité iOS Safari** : icône PNG `apple-touch-icon.png` (`180×180`) et fenêtre guidée d'installation (« Partager » → « Sur l'écran d'accueil »).
- **Mode hors ligne** : Service Worker Workbox avec mise en cache des ressources statiques (JS, CSS, HTML, polices et images) et indicateur visuel discret en cas de coupure réseau.
- **Bouton d'installation intégré** : accessible dans le pied de page public, le menu mobile et la barre latérale de l'espace ERP (masqué automatiquement une fois l'application lancée en mode installé).

---

## Stack technique

- **Interface** : React 19, TypeScript, Tailwind CSS v4, Lucide React, Motion
- **Bundler & PWA** : Vite 8, `@vitejs/plugin-react`, `@tailwindcss/vite`, `vite-plugin-pwa` (Workbox)
- **Backend / Base de données (optionnel)** : Supabase PostgreSQL (`@supabase/supabase-js`) avec schéma SQL et politiques Row Level Security (RLS)
- **Persistance autonome** : stockage local persistant (`localStorage`) lorsque Supabase n'est pas configuré

---

## Arborescence du projet

```text
.
├── docs/                                # Guides opérationnels et techniques
│   ├── BACKUP_PROCEDURES.md
│   ├── DEPLOYMENT_GUIDE.md
│   ├── OPERATIONS_GUIDE.md
│   ├── PROJECT_STATUS.md
│   ├── ROLES_PERMISSIONS.md
│   ├── SUPABASE_SETUP.md
│   └── WINDOWS_SETUP.md
├── public/                              # Ressources statiques publiques
│   ├── apple-touch-icon.png             # Icône iOS Safari (180x180)
│   ├── favicon.ico
│   ├── icon.svg                         # Icône vectorielle de marque
│   ├── og-image.jpg                     # Image d'aperçu réseaux sociaux / WhatsApp
│   ├── pwa-192x192.png                  # Icône PWA standard (192x192)
│   ├── pwa-512x512.png                  # Icône PWA standard (512x512)
│   ├── pwa-maskable-512x512.png         # Icône PWA maskable Android avec marges
│   ├── robots.txt
│   └── sitemap.xml
├── src/
│   ├── assets/images/                   # Photographies bundlées par Vite
│   ├── components/
│   │   ├── admin/                       # Modules ERP/CRM privés
│   │   ├── public/                      # Sections et modales du site public
│   │   └── pwa/                         # Bouton d'installation et état hors ligne
│   ├── hooks/                           # Hooks React (installation PWA, état réseau)
│   ├── services/                        # Store local et connecteur Supabase
│   ├── types/                           # Définitions TypeScript du domaine
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── supabase/
│   └── migrations/
│       └── 001_initial_schema.sql       # Schéma PostgreSQL complet + index + RLS
├── .env.example                         # Modèle de variables d'environnement (sans secret)
├── .gitignore
├── index.html
├── metadata.json
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## Prérequis et installation rapide

- **Node.js** 20.11+ (ou 22 LTS recommandé)
- **npm** 10+
- **Git**

```bash
# 1. Cloner le dépôt
git clone <url-du-depot>
cd adama-toure-forage

# 2. Installer les dépendances
npm install

# 3. Copier le modèle de configuration
cp .env.example .env

# 4. Lancer le serveur de développement (port 3000)
npm run dev
```

Sous Windows PowerShell, remplacez `cp` par `Copy-Item .env.example .env`. Consultez également [`docs/WINDOWS_SETUP.md`](docs/WINDOWS_SETUP.md).

---

## Variables d'environnement

Le fichier `.env` est ignoré par Git. Référez-vous à [`.env.example`](.env.example) :

| Variable | Description | Obligatoire |
| :--- | :--- | :---: |
| `VITE_SUPABASE_URL` | URL de votre projet Supabase (`https://...supabase.co`) | Non |
| `VITE_SUPABASE_ANON_KEY` | Clé publique `anon` Supabase | Non |
| `VITE_COMPANY_NAME` | Nom commercial affiché par défaut | Non |
| `VITE_COMPANY_PHONE` | Téléphone d'appel direct | Non |
| `VITE_COMPANY_WHATSAPP` | Numéro WhatsApp technique (format international) | Non |
| `VITE_COMPANY_EMAIL` | Adresse email officielle | Non |
| `VITE_COMPANY_LOCATION` | Zones d'intervention principales | Non |

> **Sécurité** : ne commitez jamais de fichier `.env` ni de clé privée (`service_role`).

---

## Base de données et persistance

- **Mode local autonome** : par défaut, si les clés Supabase ne sont pas définies, l'application persiste toutes les saisies dans le navigateur (`localStorage`) afin de rester immédiatement utilisable et testable hors ligne.
- **Mode Supabase PostgreSQL** : appliquez [`supabase/migrations/001_initial_schema.sql`](supabase/migrations/001_initial_schema.sql) dans l'éditeur SQL Supabase pour créer l'ensemble des tables, types `ENUM`, clés étrangères, index et politiques **RLS**. Voir [`docs/SUPABASE_SETUP.md`](docs/SUPABASE_SETUP.md).

---

## Rôles et permissions (RBAC)

Un sélecteur de profil intégré dans l'en-tête de l'espace ERP permet de tester la visibilité de chaque rôle :

- `director` — **Directeur Général** : accès complet, journal d'audit et paramètres entreprise.
- `tech_manager` — **Chef des Chantiers** : suivi technique, forages, journaux quotidiens et documents.
- `sales` — **Commercial** : CRM prospects/clients, devis, partenaires et documents.
- `accountant` — **Comptable & Trésorier** : devis/facturation, encaissements, dépenses et documents.
- `partner` — **Partenaire Invité** : vue restreinte (tableau de bord, partenaires et documents).

Détails complets dans [`docs/ROLES_PERMISSIONS.md`](docs/ROLES_PERMISSIONS.md).

---

## Scripts disponibles

| Commande | Action |
| :--- | :--- |
| `npm run dev` | Démarre le serveur de développement Vite sur le port `3000` |
| `npm run build` | Compile l'application et le Service Worker PWA dans `dist/` |
| `npm run preview` | Prévisualise localement le build de production |
| `npm run lint` | Vérifie le typage TypeScript (`tsc --noEmit`) |
| `npm run clean` | Supprime les dossiers générés (`dist/`, `server.js`) |

---

## Documentation complémentaire

- [Installation Windows](docs/WINDOWS_SETUP.md)
- [Configuration Supabase & RLS](docs/SUPABASE_SETUP.md)
- [Guide de déploiement](docs/DEPLOYMENT_GUIDE.md)
- [Guide d'exploitation quotidienne](docs/OPERATIONS_GUIDE.md)
- [Rôles et permissions](docs/ROLES_PERMISSIONS.md)
- [Sauvegardes et restauration](docs/BACKUP_PROCEDURES.md)
- [État du projet](docs/PROJECT_STATUS.md)

---

## Coordonnées par défaut configurables

Les valeurs initiales sont modifiables à tout moment dans **Espace Opérations & CRM → Paramètres Entreprise** :

- **Entreprise** : Adama Touré Mini Forage & Solutions Hydrauliques
- **Dirigeant** : Adama Touré
- **RCCM** : `SN.THS.2023.A.7050`
- **NINEA** : `010841022`
- **Téléphone** : `+221 77 345 67 89`
- **WhatsApp** : `+221774709718`
- **Email** : `contact@adamatoure-forage.sn`
- **Base Dakar** : Route des Almadies / Yoff, Dakar, Sénégal
- **Base Thiès** : Quartier Som, Route de Dakar, Thiès, Sénégal

*Note : les prospects, devis, chantiers, paiements et références affichés à l'initialisation sont des données de démonstration modifiables.*
