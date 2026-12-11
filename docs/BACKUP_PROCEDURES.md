# Procédures de Sauvegarde & Restauration
**Projet : Adama Touré Mini Forage & Solutions Hydrauliques — Sénégal**

Ce document spécifie les stratégies de sauvegarde pour garantir la pérennité des données chantiers, devis et historiques clients.

---

## 1. Sauvegardes Automatiques Cloud (Supabase)

Lorsque Supabase PostgreSQL est activé :
- **Point-in-Time Recovery (PITR)** : Permet de restaurer la base de données à n'importe quelle seconde des 7 derniers jours (sur plan Pro).
- **Daily Backups automatiques** : Effectués chaque nuit à 02:00 UTC et conservés pendant 30 jours.

---

## 2. Sauvegarde Manuelle par `pg_dump`

Pour réaliser un instantané complet de la base de données PostgreSQL :

```bash
pg_dump -h db.votre-projet.supabase.co -U postgres -d postgres -F c -b -v -f "adama_toure_backup_$(date +%Y%m%d).dump"
```

### Script de sauvegarde planifié sous Linux / Cron :
```bash
#!/bin/bash
BACKUP_DIR="/var/backups/adama_toure"
DATE=$(date +"%Y%m%d_%H%M%S")
mkdir -p $BACKUP_DIR

export PGPASSWORD="votre_mot_de_passe_db"
pg_dump -h db.votre-projet.supabase.co -U postgres -d postgres -F c > "$BACKUP_DIR/db_$DATE.dump"

# Conserver seulement les 30 derniers jours
find $BACKUP_DIR -type f -name "*.dump" -mtime +30 -exec rm {} \;
```

---

## 3. Procédure de Restauration

Pour restaurer une sauvegarde vers une nouvelle base de données ou après incident :

```bash
pg_restore -h db.votre-projet.supabase.co -U postgres -d postgres -v "adama_toure_backup_20260419.dump"
```

---

## 4. Sauvegarde des Données en Mode Local Autonome

En mode local (navigateur client) :
- Les données sont stockées dans le stockage persistant `localStorage` sous les préfixes `at_*_v1`.
- Une réinitialisation du cache ou un changement de navigateur peut être exporté via la console :
  ```javascript
  const exportData = {};
  for (let key in localStorage) {
    if (key.startsWith('at_')) exportData[key] = JSON.parse(localStorage.getItem(key));
  }
  console.log(JSON.stringify(exportData));
  ```
