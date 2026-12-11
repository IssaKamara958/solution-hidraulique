# Guide d'Installation & d'Exécution sous Windows
**Projet : Adama Touré Mini Forage & Solutions Hydrauliques — Sénégal**

Ce guide détaille pas à pas l'installation, la configuration et l'exécution locale de la plateforme sous environnement Windows 10 et Windows 11.

---

## 1. Prérequis Système

1. **Node.js (version 20 LTS ou supérieure)** :
   - Télécharger l'installateur officiel Windows (`.msi`) depuis [nodejs.org](https://nodejs.org).
   - Cocher l'option *"Automatically install the necessary tools"*.
   - Vérifier l'installation dans PowerShell ou l'Invite de Commandes :
     ```powershell
     node -v
     npm -v
     ```

2. **Git pour Windows** :
   - Télécharger depuis [git-scm.com](https://git-scm.com).
   - Vérifier :
     ```powershell
     git --version
     ```

---

## 2. Cloner et Installer les Dépendances

1. Ouvrez un terminal **PowerShell** en mode standard et placez-vous dans votre dossier de travail :
   ```powershell
   cd C:\Projets
   git clone https://github.com/votre-compte/adama-toure-forage.git
   cd adama-toure-forage
   ```

2. Installer les packages npm :
   ```powershell
   npm install
   ```

---

## 3. Configuration des Variables d'Environnement

1. Dupliquez le fichier d'exemple `.env.example` en `.env` :
   ```powershell
   Copy-Item .env.example .env
   ```

2. Ouvrez `.env` dans votre éditeur (VS Code, Notepad++, etc.) et renseignez les valeurs :
   ```env
   # Optionnel : Clés Supabase distantes (si vous connectez une base cloud)
   VITE_SUPABASE_URL="https://votre-projet.supabase.co"
   VITE_SUPABASE_ANON_KEY="votre-cle-anon"

   # Coordonnées officielles configurables
   VITE_COMPANY_NAME="Adama Touré Mini Forage & Solutions Hydrauliques"
   VITE_COMPANY_PHONE="+221 77 345 67 89"
   VITE_COMPANY_WHATSAPP="+221774709718"
   VITE_COMPANY_EMAIL="contact@adamatoure-forage.sn"
   ```

   *Remarque : Si les variables Supabase restent vides, l'application fonctionne immédiatement en mode local persistant sans aucune régression fonctionnelle.*

---

## 4. Démarrage du Serveur de Développement

Lancez le serveur Vite :
```powershell
npm run dev
```

L'application s'ouvre à l'adresse locale :
👉 `http://localhost:3000` ou `http://localhost:5173` (selon port disponible).

---

## 5. Construction pour la Production (Build)

Pour vérifier la compilation TypeScript et générer les fichiers de production :
```powershell
npm run build
```
Les fichiers statiques optimisés seront générés dans le dossier `/dist`.
