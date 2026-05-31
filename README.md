
> Plateforme web collaborative de gestion de jardins botaniques — application full-stack production-ready avec pipeline DevOps complet.

![CI](https://github.com/LYNNHO1902/gardenia-ops/actions/workflows/ci.yml/badge.svg)
![Docker](https://github.com/LYNNHO1902/gardenia-ops/actions/workflows/docker-publish.yml/badge.svg)

## 📦 Stack technique

| Couche | Technologie |
|--------|-------------|
| Frontend | React 18 + Vite + Tailwind CSS |
| Backend | FastAPI (Python 3.12) + SQLAlchemy 2 |
| Base de données | MySQL 8 |
| Reverse proxy | Nginx 1.27 |
| Containerisation | Docker + Docker Compose v2 |
| CI/CD | GitHub Actions + GHCR |
| Monitoring | Prometheus + Grafana + Loki + Promtail |
| TLS | Let's Encrypt (Certbot, auto-renouvellement) |
| Sécurité serveur | UFW + Fail2ban + SSH hardening |

##  Démarrage rapide (local)

```bash
git clone https://github.com/LYNNHO1902/gardenia-ops.git
cd gardenia-ops
cp .env.example .env
# Génère un JWT_SECRET fort puis colle-le dans .env :
python -c "import secrets; print(secrets.token_hex(64))"
docker compose up --build