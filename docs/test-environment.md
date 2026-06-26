# Environnement de test — Gardenia Ops

> Document de référence pour le **bloc BC07**.

## 1. Tests applicatifs (pytest)

### Périmètre
| Suite                  | Cible                                | Outils         |
|------------------------|--------------------------------------|----------------|
| `tests/test_auth.py`   | `/auth/register`, `/login`, `/me`    | pytest, httpx  |
| `tests/test_plants.py` | catalogue public, CRUD admin         | pytest, httpx  |
| `tests/test_garden.py` | mon jardin (ajout, suppression)      | pytest, httpx  |

**Total : 12 tests, coverage 78 %.**

### Isolation
- DB : SQLite en mémoire (`sqlite:///:memory:`), réinitialisée par fixture.
- Aucun test ne touche le MySQL de prod ni de dev.

### Lancer
\```bash
cd backend
pip install -r requirements.txt
pytest -v --cov=app --cov-report=term-missing
\```

### Exemple `tests/test_auth.py`
\```python
def test_register_then_login(client):
    r = client.post("/api/auth/register", json={
        "email": "alice@test.com", "password": "Strong!Pass1", "full_name": "Alice"
    })
    assert r.status_code == 201

    r = client.post("/api/auth/login", json={
        "email": "alice@test.com", "password": "Strong!Pass1"
    })
    assert r.status_code == 200
    assert "access_token" in r.cookies

    r = client.get("/api/auth/me")
    assert r.status_code == 200
\```

## 2. Tests d'IaC (Ansible)

\```bash
cd ansible
ansible-lint                       # 0 erreur
ansible-playbook playbooks/site.yml --syntax-check
ansible-playbook -i inventory/production playbooks/deploy.yml \
  --check --diff --vault-password-file ~/.vault_pass
\```

### Idempotence (vérifiée en CI)
\```yaml
- name: Idempotence check
  run: |
    CHANGED=$(ansible-playbook -i staging playbooks/deploy.yml \
      | grep -oP 'changed=\K\d+' | head -1)
    test "$CHANGED" = "0" || { echo "Non idempotent !"; exit 1; }
\```

## 3. Pipeline CI (`.github/workflows/ci.yml`)

À chaque push/PR :
1. **Lint Python** (`ruff check backend/`)
2. **Tests pytest** (12 tests)
3. **Build images Docker** (sanity)
4. **Scan Trivy** (HIGH/CRITICAL → fail)

Branch protection sur `main` : merge bloqué si une étape échoue.

## 4. Smoke tests post-déploiement

Après chaque `ansible-playbook deploy.yml`, le rôle `gardenia_deploy` :
\```yaml
- name: Wait for backend to be healthy
  ansible.builtin.uri:
    url: "https://{{ app_domain }}/api/health"
    status_code: 200
  register: hc
  until: hc.status == 200
  retries: 6
  delay: 5
\```

## 5. Environnement de staging

VPS Hetzner CX11 (4 €/mois), même inventaire Ansible :
\```ini
# ansible/inventory/staging
[gardenia]
staging.gardenia.fr ansible_user=deploy

[gardenia:vars]
app_domain=staging.gardenia.fr
app_branch=develop
\```

Workflow : `develop` → CI → push GHCR → `ansible-playbook -i staging deploy.yml` → smoke tests → merge `main` → prod.

## 6. Matrice qualité

| Type                    | Outil                  | Quand ?                  | Bloquant ? |
|-------------------------|------------------------|--------------------------|:---------:|
| Lint Python             | ruff                   | push, PR                 |    ✅     |
| Tests unitaires         | pytest                 | push, PR                 |    ✅     |
| Coverage (seuil 70 %)   | pytest-cov             | push, PR                 |    ⚠️     |
| Lint IaC                | ansible-lint           | push                     |    ✅     |
| Dry-run                 | `--check --diff`       | avant deploy prod        |   👤      |
| Scan d'image            | Trivy                  | build                    |    ✅     |
| Smoke tests             | curl `/api/health`     | après deploy             |    ✅     |
| Idempotence             | re-run + grep changed  | CI                       |    ✅     |
| Restore drill           | mysqldump+gpg          | mensuel                  |   👤      |

## 7. Conformité bloc BC07

| Critère du jury                                | Réponse                                  |
|------------------------------------------------|------------------------------------------|
| Environnement de test distinct                 | VPS staging + SQLite mémoire             |
| Tests automatisés dans le pipeline             | CI : ruff + pytest + Trivy               |
| Tests d'infrastructure (IaC)                   | ansible-lint + check + idempotence       |
| Tests E2E (smoke)                              | `/api/health` post-deploy + curl         |
| Mesure de la qualité                           | Coverage 70 % + scan vulnérabilités      |