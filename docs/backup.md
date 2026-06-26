# Procédure de sauvegarde — Gardenia Ops

> Document de référence pour le **bloc BC06**.

## 1. Stratégie 3-2-1

| Niveau                | Emplacement                                       | Rétention |
|-----------------------|---------------------------------------------------|-----------|
| Copie n°1 — locale    | `/var/backups/gardenia/` sur le VPS               | 7 jours   |
| Copie n°2 — hors-site | S3-compatible (Backblaze B2 / Hetzner SB)         | 30 jours  |
| Copie n°3 — manuelle  | Archive mensuelle téléchargée sur poste sysadmin  | 12 mois   |

Format : `mysqldump | gzip | gpg` (AES-256).

## 2. Script `/opt/gardenia/scripts/backup.sh`

\```bash
#!/usr/bin/env bash
set -euo pipefail

source /opt/gardenia/.env

BACKUP_DIR="/var/backups/gardenia"
TIMESTAMP=$(date +"%Y-%m-%d_%H-%M-%S")
ARCHIVE="${BACKUP_DIR}/gardenia_${TIMESTAMP}.sql.gz.gpg"
RETENTION_DAYS=7

mkdir -p "${BACKUP_DIR}"

docker exec gardenia_db \
  mysqldump --single-transaction --routines --triggers \
    -u root -p"${MYSQL_ROOT_PASSWORD}" "${MYSQL_DATABASE}" \
  | gzip \
  | gpg --batch --yes --passphrase "${BACKUP_GPG_PASSPHRASE}" \
        --symmetric --cipher-algo AES256 \
        --output "${ARCHIVE}"

# Vérification d'intégrité
if ! gpg --batch --quiet --passphrase "${BACKUP_GPG_PASSPHRASE}" \
       --decrypt "${ARCHIVE}" > /dev/null 2>&1; then
  echo "[ERROR] Archive corrompue : ${ARCHIVE}" >&2
  exit 1
fi

# Upload hors-site
rclone copy "${ARCHIVE}" "b2:gardenia-backups/" --quiet

# Purge locale (rétention 7j)
find "${BACKUP_DIR}" -type f -name "*.gpg" -mtime +${RETENTION_DAYS} -delete

echo "[OK] Backup : ${ARCHIVE} ($(du -h "${ARCHIVE}" | cut -f1))"
\```

## 3. Systemd timer (déployé par Ansible)

`/etc/systemd/system/gardenia-backup.service` :
\```ini
[Unit]
Description=Gardenia daily database backup
After=docker.service

[Service]
Type=oneshot
ExecStart=/opt/gardenia/scripts/backup.sh
User=deploy
StandardOutput=journal
StandardError=journal
\```

`/etc/systemd/system/gardenia-backup.timer` :
\```ini
[Unit]
Description=Run Gardenia backup daily at 03:30

[Timer]
OnCalendar=*-*-* 03:30:00
Persistent=true

[Install]
WantedBy=timers.target
\```

Activation :
\```bash
systemctl enable --now gardenia-backup.timer
systemctl list-timers gardenia-backup.timer
\```

## 4. Procédure de restauration (testée mensuellement)

\```bash
# 1. Récupérer une archive
rclone copy "b2:gardenia-backups/gardenia_2026-02-01_03-30-00.sql.gz.gpg" .

# 2. Déchiffrer
gpg --batch --passphrase "$BACKUP_GPG_PASSPHRASE" \
    --decrypt gardenia_2026-02-01_03-30-00.sql.gz.gpg \
    > gardenia_restore.sql.gz

# 3. Stopper l'app
docker compose -f docker-compose.prod.yml stop backend

# 4. Restaurer
gunzip < gardenia_restore.sql.gz \
  | docker exec -i gardenia_db \
      mysql -u root -p"$MYSQL_ROOT_PASSWORD" "$MYSQL_DATABASE"

# 5. Relancer + smoke test
docker compose -f docker-compose.prod.yml start backend
curl -fsS https://gardenia.fr/api/health
\```

**RTO** : < 15 min (mesuré 4 min). **RPO** : 24 h.

## 5. Supervision de la sauvegarde

Métrique custom `gardenia_backup_last_success_timestamp_seconds` exposée
via *textfile collector* du node_exporter.

Règle Prometheus :
\```yaml
- alert: BackupNotRunning
  expr: time() - gardenia_backup_last_success_timestamp_seconds > 90000
  for: 10m
  labels:
    severity: critical
  annotations:
    summary: "Sauvegarde Gardenia non exécutée depuis 25h"
\```

## 6. Conformité bloc BC06

| Critère du jury                                  | Réponse                                  |
|--------------------------------------------------|------------------------------------------|
| Stratégie 3-2-1                                  | Local + S3 + archive manuelle            |
| Automatisation                                   | systemd timer quotidien                  |
| Chiffrement au repos                             | GPG AES-256                              |
| Test de restauration                             | Mensuel, RTO < 15 min                    |
| Supervision                                      | Métrique + alerte Prometheus             |