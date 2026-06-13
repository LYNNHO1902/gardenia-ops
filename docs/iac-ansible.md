# Infrastructure as Code - Gardenia Ops

Document pour le bloc BC01 : automatisation et reproductibilite de l infrastructure via Ansible.

## Pourquoi Ansible ?

Avant Ansible, la mise en route du VPS Hetzner reposait sur des commandes shell manuelles. Probleme : non reproductible, risque, non auditable.

Avec Ansible, tout le serveur est defini en YAML versionne, et le deploiement devient une commande idempotente.

## Decomposition en roles

| Role              | Responsabilite                                              |
|-------------------|-------------------------------------------------------------|
| common            | apt update + paquets de base + timezone + auto-updates      |
| users             | user deploy + sudoers NOPASSWD + cles SSH                   |
| ssh_hardening     | Desactive root login + password auth                        |
| firewall          | UFW default deny + SSH/HTTP/HTTPS only + rate-limit         |
| fail2ban          | Ban auto sur brute-force SSH                                |
| docker            | Docker Engine + Compose v2 depuis depot officiel            |
| gardenia_deploy   | Sync compose + nginx + genere .env + docker compose up      |

## Vault Ansible

Tous les secrets (MySQL, JWT, GHCR token, cles SSH) dans vault.yml chiffre AES-256. Le .env de production est genere depuis ce vault, donc impossible a effacer par erreur.

## Conformite BC01

| Critere                              | Reponse                              |
|--------------------------------------|--------------------------------------|
| Infrastructure en code               | YAML versionne                       |
| Reproductibilite                     | make site recree from scratch        |
| Idempotence                          | Modules natifs Ansible               |
| Secrets securises                    | Ansible Vault AES-256                |
| Modularite                           | 7 roles independants tagges          |
| Documentation                        | Ce doc + ansible/README + Makefile   |

## Validation (verifiee le 03/06/2026)

- ansible -m ping = pong (SSH OK)
- ansible-playbook --syntax-check = OK
- ansible-lint = 0 erreur
