# =============================================================================
# Makefile - raccourcis Ansible Gardenia
# =============================================================================

ANSIBLE_PLAYBOOK = ansible-playbook
INVENTORY        = inventory/production.ini
VAULT_OPT        = --ask-vault-pass

.PHONY: help ping provision deploy site vault-edit vault-encrypt syntax lint check

help:
	@echo "Cibles disponibles :"
	@echo "  ping           - Test de connexion SSH au VPS"
	@echo "  provision      - Bootstrap d'un VPS neuf"
	@echo "  deploy         - Deploiement applicatif"
	@echo "  site           - provision + deploy"
	@echo "  vault-edit     - Edite les secrets chiffres"
	@echo "  vault-encrypt  - Chiffre vault.yml (1ere fois)"
	@echo "  syntax         - Verifie la syntaxe des playbooks"
	@echo "  lint           - Lance ansible-lint"
	@echo "  check          - Dry-run du playbook deploy.yml"

ping:
	ansible -i $(INVENTORY) production -m ping

provision:
	$(ANSIBLE_PLAYBOOK) -i $(INVENTORY) playbooks/provision.yml $(VAULT_OPT)

deploy:
	$(ANSIBLE_PLAYBOOK) -i $(INVENTORY) playbooks/deploy.yml $(VAULT_OPT)

site:
	$(ANSIBLE_PLAYBOOK) -i $(INVENTORY) playbooks/site.yml $(VAULT_OPT)

vault-edit:
	ansible-vault edit inventory/group_vars/production/vault.yml

vault-encrypt:
	ansible-vault encrypt inventory/group_vars/production/vault.yml

syntax:
	$(ANSIBLE_PLAYBOOK) -i $(INVENTORY) playbooks/site.yml --syntax-check

lint:
	ansible-lint playbooks/ roles/

check:
	$(ANSIBLE_PLAYBOOK) -i $(INVENTORY) playbooks/deploy.yml --check --diff $(VAULT_OPT)s