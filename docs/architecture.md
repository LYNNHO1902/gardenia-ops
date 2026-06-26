# Architecture — Gardenia Ops

> Diagramme d'architecture technique de la plateforme **Gardenia Ops**.
> Format : [Mermaid.js](https://mermaid.live).

---

## 1. Vue d'ensemble

\```mermaid
flowchart TB
    User([👤 Utilisateur<br/>Navigateur HTTPS])
    DNS[/"DNS — gardenia.fr<br/>(A record → IP VPS Hetzner)"/]

    subgraph EDGE["🛡️ Edge — VPS Hetzner (Debian 12)"]
        direction TB

        subgraph SEC["Sécurité système (Ansible)"]
            UFW["🔥 UFW<br/>22 / 80 / 443 only"]
            F2B["🚓 fail2ban<br/>5 essais SSH = ban 1h"]
            SSH["🔐 SSH durci<br/>no root · no password"]
        end

        subgraph PROXY["Reverse Proxy"]
            NGINX["🌐 Nginx 1.27<br/>TLS 1.3 · HTTP/2<br/>Let's Encrypt (Certbot)<br/>Rate-limit /api/auth"]
        end

        subgraph APP["Application — docker-compose.prod.yml"]
            FE["⚛️ frontend<br/>React + Vite<br/>(Nginx interne)"]
            BE["🐍 backend<br/>FastAPI · Uvicorn<br/>JWT httpOnly · bcrypt"]
            DB[("🗄️ MySQL 8.0<br/>volume db_data<br/>réseau privé")]
        end

        subgraph OBS["📊 Observabilité — docker-compose.monitoring.yml"]
            PROM["Prometheus<br/>scrape /metrics<br/>règles d'alerte"]
            AM["Alertmanager<br/>routage SMTP"]
            GRAF["Grafana<br/>dashboards"]
            LOKI["Loki<br/>stockage logs"]
            PROMT["Promtail<br/>collecte logs containers"]
        end
    end

    SMTP[/"📧 SMTP relay<br/>(Gmail / Mailgun)"/]
    LE[/"🔒 Let's Encrypt<br/>(ACME HTTP-01)"/]

    subgraph CICD["🔁 CI/CD — GitHub"]
        GH["GitHub Repo<br/>main branch"]
        ACT["GitHub Actions<br/>ci.yml · docker-publish.yml · deploy.yml"]
        GHCR[("GHCR<br/>images Docker")]
    end

    subgraph IAC["📦 Infrastructure as Code"]
        ANS["Ansible<br/>7 rôles idempotents<br/>+ Ansible Vault (AES-256)"]
    end

    User -->|HTTPS 443| DNS
    DNS --> NGINX
    NGINX -->|/ → :80| FE
    NGINX -->|/api → :8000| BE
    NGINX -->|/grafana → :3000| GRAF
    BE -->|"mysql+pymysql<br/>(réseau interne)"| DB

    BE -.->|/metrics| PROM
    NGINX -.->|stub_status| PROM
    PROMT -.->|docker logs| LOKI
    GRAF -->|datasource| PROM
    GRAF -->|datasource| LOKI
    PROM -->|alertes| AM
    AM -->|email| SMTP

    NGINX <-->|"ACME challenge<br/>renouvellement auto"| LE

    UFW -.protège.-> NGINX
    F2B -.protège.-> SSH
    SSH -.accès admin.-> EDGE

    GH --> ACT
    ACT -->|build & push| GHCR
    ACT -->|ssh + ansible-playbook| EDGE
    GHCR -->|docker pull| APP

    ANS -.->|provision + deploy| EDGE

    classDef edge fill:#1e3a5f,stroke:#4a90e2,color:#fff
    classDef app fill:#2d5016,stroke:#52a832,color:#fff
    classDef obs fill:#5c2e7e,stroke:#a855f7,color:#fff
    classDef sec fill:#7c2d12,stroke:#ea580c,color:#fff
    classDef ci fill:#1f2937,stroke:#6b7280,color:#fff

    class NGINX,FE,BE,DB app
    class PROM,AM,GRAF,LOKI,PROMT obs
    class UFW,F2B,SSH sec
    class GH,ACT,GHCR,ANS ci
\```

---

## 2. Flux d'une requête utilisateur (POST /api/auth/login)

\```mermaid
sequenceDiagram
    autonumber
    participant U as 👤 User
    participant N as 🌐 Nginx (TLS)
    participant B as 🐍 FastAPI
    participant D as 🗄️ MySQL
    participant P as 📊 Prometheus

    U->>N: POST /api/auth/login (HTTPS)
    N->>N: rate-limit 5 req/s
    N->>B: forward HTTP interne
    B->>B: validate Pydantic schema
    B->>D: SELECT user WHERE email=...
    D-->>B: row
    B->>B: bcrypt.checkpw(password)
    B->>B: sign JWT (HS256)
    B-->>N: 200 + Set-Cookie (httpOnly, Secure)
    N-->>U: 200 (TLS terminated)

    Note over B,P: requête loggée et exposée en /metrics
    P-->>B: GET /metrics (15s scrape)
\```

---

## 3. Cycle de déploiement (CI/CD + IaC)

\```mermaid
flowchart LR
    DEV([👨‍💻 Dev]) -->|git push main| GH[GitHub Repo]
    GH --> CI{CI checks}
    CI -->|❌ lint/tests KO| FAIL([🚫 build stopped])
    CI -->|✅ green| BUILD[docker buildx<br/>multi-arch]
    BUILD --> GHCR[(GHCR<br/>ghcr.io/.../gardenia-*)]
    GHCR --> DEPLOY[deploy.yml<br/>SSH + ansible-playbook]
    DEPLOY -->|"gardenia_deploy role"| VPS[🖥️ VPS Hetzner]
    VPS -->|docker compose up -d| APP[✅ App running]
    APP -->|/api/health = 200| HC{Healthcheck}
    HC -->|✅| NOTIF([📣 GitHub status: success])
    HC -->|❌| ROLLBACK([🔄 image précédente conservée])
\```

---

## 4. Schéma de données

\```mermaid
erDiagram
    USERS ||--o{ USER_PLANTS : possède
    USERS ||--o{ FORUM_POSTS : écrit
    PLANTS ||--o{ USER_PLANTS : référencé_par

    USERS {
        int id PK
        string email UK
        string password_hash
        string full_name
        enum role "user|admin"
        datetime created_at
    }
    PLANTS {
        int id PK
        string common_name
        string scientific_name
        enum difficulty
        enum light
        enum watering
        bool indoor
    }
    USER_PLANTS {
        int id PK
        int user_id FK
        int plant_id FK
        string nickname
        text notes
    }
    FORUM_POSTS {
        int id PK
        int user_id FK
        string title
        text body
        string category
    }
\```

---

## 5. Conformité avec les blocs ASD

| Bloc | Critère                                  | Couvert par                                |
|------|------------------------------------------|--------------------------------------------|
| BC01 | Infrastructure as Code                   | `ansible/` + `docs/iac-ansible.md`         |
| BC02 | Sécurité système et applicative          | UFW, fail2ban, SSH hardening, JWT, bcrypt  |
| BC03 | Conteneurisation et orchestration        | `docker-compose.prod.yml` + Nginx reverse  |
| BC04 | Intégration et déploiement continus      | `.github/workflows/` (3 pipelines)         |
| BC05 | Supervision et observabilité             | Prometheus + Alertmanager + Grafana + Loki |
| BC06 | Gestion des sauvegardes                  | `docs/backup.md` + cron `mysqldump`        |
| BC07 | Environnement de test                    | `docs/test-environment.md` + pytest CI     |