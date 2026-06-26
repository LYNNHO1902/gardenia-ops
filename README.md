> Application web éditoriale de gestion de jardin, déployée en production
> sur VPS Hetzner avec une chaîne **DevOps complète** : CI/CD GitHub Actions,
> Docker Compose, Nginx + Let's Encrypt, supervision Prometheus / Grafana /
> Loki, et Infrastructure as Code Ansible.
>
> Projet de certification **ASD — Administrateur Système DevOps**.

[![CI](https://img.shields.io/badge/CI-passing-brightgreen)]()
[![Deploy](https://img.shields.io/badge/deploy-ansible-blueviolet)]()
[![HTTPS](https://img.shields.io/badge/HTTPS-Let's%20Encrypt-blue)]()
[![License](https://img.shields.io/badge/license-MIT-lightgrey)]()

---

## 📑 Table des matières

1. [Aperçu fonctionnel](#-aperçu-fonctionnel)
2. [Stack technique](#-stack-technique)
3. [Architecture](#-architecture)
4. [Structure du dépôt](#-structure-du-dépôt)
5. [Lancement local](#-lancement-local-3-commandes)
6. [Endpoints API](#-endpoints-api-principaux)
7. [Tests](#-tests)
8. [Déploiement production](#-déploiement-production-vps-hetzner)
9. [Supervision & monitoring](#-supervision--monitoring)
10. [Sauvegardes](#-sauvegardes)
11. [Sécurité](#-sécurité)
12. [Documentation détaillée](#-documentation-détaillée)

---

## 🌿 Aperçu fonctionnel

| Feature                      | Statut |
|------------------------------|:------:|
| Inscription / Connexion JWT  |   ✅   |
| Profil utilisateur           |   ✅   |
| Catalogue de plantes         |   ✅   |
| Mon jardin (plantes perso)   |   ✅   |
| Forum communautaire          |   ✅   |
| Espace admin (CRUD plantes)  |   ✅   |
| Reset mot de passe email     |   🔜   |

---

## 🛠️ Stack technique

| Couche                | Outils                                                            |
|-----------------------|-------------------------------------------------------------------|
| **Frontend**          | React 18, Vite, TailwindCSS, Axios                                |
| **Backend**           | Python 3.12, FastAPI, SQLAlchemy, Pydantic, PyJWT, bcrypt         |
| **Base de données**   | MySQL 8.0                                                         |
| **Reverse proxy**     | Nginx 1.27 (TLS 1.3, HTTP/2)                                      |
| **HTTPS**             | Let's Encrypt + Certbot (renouvellement auto)                     |
| **Conteneurisation**  | Docker Engine 24+, Docker Compose v2                              |
| **CI/CD**             | GitHub Actions (3 workflows) + GHCR                               |
| **Observabilité**     | Prometheus, Alertmanager, Grafana, Loki, Promtail, node_exporter  |
| **IaC**               | Ansible (7 rôles) + Ansible Vault                                 |
| **Sécurité système**  | UFW, fail2ban, SSH hardening, auto-updates                        |

---

## 🏗️ Architecture

\```text
┌──────────────┐  HTTPS 443  ┌─────────────────────────────────────┐
│  Utilisateur │ ──────────▶ │       Nginx (TLS, Let's Encrypt)    │
└──────────────┘             │   /api → backend  · / → frontend    │
                             │           /grafana → Grafana        │
                             └──────────┬──────────────────────────┘
                                        │ réseau Docker privé
                ┌───────────────────────┼───────────────────────┐
                ▼                       ▼                       ▼
        ┌─────────────┐         ┌──────────────┐         ┌────────────┐
        │  frontend   │         │   backend    │  ────▶  │  MySQL 8   │
        │ React/Vite  │         │   FastAPI    │         │ db_data 💾 │
        └─────────────┘         └──────┬───────┘         └────────────┘
                                       │ /metrics
                                       ▼
                  ┌──────────────────────────────────────┐
                  │  📊 Prometheus + Alertmanager        │
                  │  📈 Grafana                          │
                  │  📜 Loki + Promtail                  │
                  └──────────────────────────────────────┘
\```

➡️ **Diagramme complet (Mermaid)** : [`docs/architecture.md`](docs/architecture.md)

---

## 📂 Structure du dépôt

\```
gardenia-ops/
├── .github/workflows/         # CI/CD (ci.yml, docker-publish.yml, deploy.yml)
├── ansible/                   # Infrastructure as Code (7 rôles + Vault)
├── backend/                   # FastAPI + SQLAlchemy
├── frontend/                  # React + Vite
├── database/init.sql          # schéma + seed
├── nginx/                     # reverse proxy (dev + prod)
├── monitoring/                # Prometheus / Alertmanager / Grafana / Loki
├── docs/                      # architecture, alerting, backup, test-env
├── docker-compose.yml             # dev local
├── docker-compose.prod.yml        # production
└── docker-compose.monitoring.yml  # stack observabilité
\```

---

## 🚀 Lancement local — 3 commandes

\```bash
git clone https://github.com/<your-org>/gardenia-ops.git && cd gardenia-ops
cp .env.example .env
python3 -c "import secrets; print(secrets.token_hex(64))"   # → JWT_SECRET dans .env
docker compose up --build
\```

Ouvrir 👉 **http://localhost:8080**

| Email                       | Mot de passe          |
|-----------------------------|-----------------------|
| `admin@gardenia.local`      | `AdminStrongPass!123` |

---

## 🔌 Endpoints API principaux

| Méthode | Chemin                 | Auth   | Rôle                                |
|---------|------------------------|--------|-------------------------------------|
| GET     | `/api/health`          | —      | ping liveness                       |
| GET     | `/metrics`             | —      | Prometheus scrape                   |
| POST    | `/api/auth/register`   | —      | inscription                         |
| POST    | `/api/auth/login`      | —      | connexion (set httpOnly cookie)     |
| POST    | `/api/auth/refresh`    | —      | rotation du token                   |
| GET     | `/api/auth/me`         | user   | profil courant                      |
| GET     | `/api/plants`          | —      | catalogue public                    |
| POST    | `/api/plants`          | admin  | créer une plante                    |
| GET     | `/api/garden`          | user   | mon jardin                          |
| POST    | `/api/forum/posts`     | user   | créer un post                       |

---

## 🧪 Tests

\```bash
cd backend && pytest -v --cov=app --cov-report=term-missing
\```

Détails : [`docs/test-environment.md`](docs/test-environment.md).

---

## 📦 Déploiement production (VPS Hetzner)

\```bash
cd ansible
ansible-vault edit inventory/group_vars/production/vault.yml
make provision     # bootstrap VPS (UFW, fail2ban, SSH, Docker)
make deploy        # déployer l'app
make site          # tout d'un coup
\```

Détails : [`docs/iac-ansible.md`](docs/iac-ansible.md).

---

## 📊 Supervision & monitoring

\```bash
docker compose -f docker-compose.monitoring.yml up -d
\```

| Service       | URL (prod)                                  | Identifiants                      |
|---------------|---------------------------------------------|-----------------------------------|
| Application   | https://gardenia.fr                         | `admin@gardenia-app.fr` / vault   |
| Grafana       | https://gardenia.fr/grafana                 | `admin` / `GrafanaPass!2026`      |
| Prometheus    | `http://localhost:9090` (tunnel SSH)        | —                                 |
| Alertmanager  | `http://localhost:9093` (tunnel SSH)        | —                                 |

🚨 **Routage des alertes (email SMTP)** : [`docs/alerting.md`](docs/alerting.md)

---

## 💾 Sauvegardes

Stratégie 3-2-1, `mysqldump` + GPG + rclone, systemd timer quotidien.
Procédure complète : [`docs/backup.md`](docs/backup.md).

---

## 🔒 Sécurité

- **Système** : UFW (deny par défaut), fail2ban (ban 1h), SSH durci, unattended-upgrades.
- **Application** : JWT httpOnly (15min / 7j), bcrypt cost 12, rate-limit Nginx 5 req/s + slowapi 120 req/min, CORS strict, headers OWASP, HSTS, Pydantic validation, secrets via Ansible Vault.

---

## 📚 Documentation détaillée

| Document                                                | Sujet                            |
|---------------------------------------------------------|----------------------------------|
| [`docs/architecture.md`](docs/architecture.md)          | Diagrammes Mermaid (5 vues)      |
| [`docs/iac-ansible.md`](docs/iac-ansible.md)            | Infrastructure as Code (BC01)    |
| [`docs/alerting.md`](docs/alerting.md)                  | Routage Alertmanager SMTP        |
| [`docs/backup.md`](docs/backup.md)                      | Procédure de sauvegarde (BC06)   |
| [`docs/test-environment.md`](docs/test-environment.md)  | Environnement de test (BC07)     |

---

## 🗺️ Roadmap

- [x] Phase 1 — App + Docker Compose + Nginx
- [x] Phase 2 — CI/CD GitHub Actions + GHCR
- [x] Phase 3 — HTTPS Let's Encrypt + VPS
- [x] Phase 4 — Observabilité + Ansible IaC
- [x] Phase 5 — Alertmanager + routage email
- [ ] Phase 6 — Forum complet, reset password email, Alembic

---

## 📄 Licence

MIT — voir [`LICENSE`](LICENSE).

> 🎓 Projet de certification **ASD — Administrateur Système DevOps**.