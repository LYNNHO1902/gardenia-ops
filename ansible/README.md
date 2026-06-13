# Ansible - Gardenia Ops

Infrastructure as Code complète pour le déploiement de Gardenia Ops sur VPS Hetzner.

## Prérequis (machine de contrôle)

```bash
pip install ansible ansible-lint
cd ansible
ansible-galaxy collection install -r requirements.yml