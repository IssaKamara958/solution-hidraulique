# Guide de Configuration Supabase PostgreSQL & Row Level Security
**Projet : Adama Touré Mini Forage & Solutions Hydrauliques — Sénégal**

Ce document décrit comment provisionner une instance Supabase PostgreSQL et appliquer la migration SQL complète avec la sécurité Row Level Security (RLS).

---

## 1. Création du Projet Supabase

1. Rendez-vous sur [supabase.com](https://supabase.com) et créez un compte ou connectez-vous.
2. Cliquez sur **"New project"**.
3. Renseignez :
   - **Name** : `adama-toure-forage-sn`
   - **Database Password** : Définissez un mot de passe robuste et notez-le en lieu sûr.
   - **Region** : Choisissez une région proche de l'Afrique de l'Ouest (par exemple `eu-west-3 Paris` ou `eu-west-1 Ireland`).
4. Cliquez sur **"Create new project"** et patientez environ 2 minutes.

---

## 2. Exécution de la Migration SQL

1. Dans le tableau de bord de votre projet Supabase, naviguez vers **SQL Editor** dans la barre latérale gauche.
2. Cliquez sur **"+ New query"**.
3. Copiez l'intégralité du contenu du fichier `/supabase/migrations/001_initial_schema.sql` situé dans ce dépôt.
4. Collez le code dans l'éditeur SQL et cliquez sur le bouton **"Run"** (ou `Ctrl + Entrée`).
5. Les tables suivantes seront créées avec leurs contraintes, indexes et règles RLS :
   - `company_settings`
   - `profiles`
   - `leads`
   - `clients`
   - `quotes` & `quote_items`
   - `sites` & `site_logs`
   - `partners`
   - `expenses`
   - `payments`
   - `documents`
   - `audit_logs`

---

## 3. Récupération des Clés d'Accès

1. Rendez-vous dans **Project Settings** > **API**.
2. Copiez :
   - **Project URL** (ex: `https://xyzproject.supabase.co`)
   - **Project API Anon Key** (clé publique `anon` `public`)
3. Renseignez ces valeurs dans votre fichier `.env` :
   ```env
   VITE_SUPABASE_URL="https://xyzproject.supabase.co"
   VITE_SUPABASE_ANON_KEY="votre_cle_anon_ici"
   ```

---

## 4. Vérification du Row Level Security (RLS)

La migration active le RLS sur chaque table. Voici le modèle de sécurité appliqué :
- **Table `leads`** : Insertion publique autorisée (`INSERT WITH CHECK (true)`) pour permettre aux visiteurs du site de calculer et soumettre des devis.
- **Table `company_settings`** : Lecture publique autorisée (`SELECT USING (true)`).
- **Toutes les autres tables** (`quotes`, `sites`, `expenses`, `payments`, `audit_logs`) : Accès réservé aux utilisateurs authentifiés (`TO authenticated`).
