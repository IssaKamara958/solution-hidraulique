# Documentation des Rôles & Permissions (RBAC & RLS)
**Projet : Adama Touré Mini Forage & Solutions Hydrauliques — Sénégal**

La plateforme intègre un contrôle d'accès basé sur les rôles (Role-Based Access Control - RBAC) synchronisé avec les politiques Row Level Security (RLS) de la base de données PostgreSQL / Supabase.

---

## 1. Matrice des Rôles et Droits d'Accès

| Module / Entité | Directeur Général (`director`) | Chef Chantiers (`tech_manager`) | Commercial (`sales`) | Comptable (`accountant`) | Partenaire Invité (`partner`) |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Tableau de Bord** | Lecture complète | Métriques chantiers | Métriques ventes | Métriques financières | Vue synthétique |
| **CRM Prospects** | Lecture / Écriture | - | Lecture / Écriture | - | - |
| **Devis & BPU** | Création / Validation | Consultation technique | Création / Envoi | Consultation / Facture | - |
| **Chantiers & Journal** | Supervision totale | Création / Saisie quotidienne | Suivi d'avancement | Suivi des coûts | - |
| **Dépenses & Achats** | Approbation | Déclaration frais chantier | - | Saisie / Rapprochement | - |
| **Encaissements Clients** | Consultation | - | - | Enregistrement Wave / OM | - |
| **Registre Partenaires** | Décision / Contrat | Consultation technique | Prospection | Facturation partenaire | Consultation propre profil |
| **Coffre Documents** | Accès complet | Rapports géologiques | Contrats clients | Factures / Reçus | Documents partagés |
| **Journal d'Audit** | Consultation totale | - | - | - | - |
| **Paramètres Entreprise**| Modification intégrale | - | - | - | - |

---

## 2. Utilisateurs Pré-configurés dans la Démonstration

L'interface ERP dispose d'un sélecteur de rôle en en-tête permettant de basculer instantanément entre ces profils :
1. **Adama Touré** (`director`) : Accès intégral à tous les modules opérationnels et stratégiques.
2. **Moussa Diouf** (`tech_manager`) : Focus sur la gestion des chantiers, les mètres forés et les journaux journaliers.
3. **Awa Ndiaye** (`sales`) : Focus sur l'acquisition de prospects, la qualification et la création de devis.
4. **Babacar Sarr** (`accountant`) : Focus sur la trésorerie nette, les dépenses carburant/fournisseurs et les encaissements.
5. **Abdoulaye Diallo** (`partner`) : Profil représentant d'une coopérative maraîchère partenaire.
