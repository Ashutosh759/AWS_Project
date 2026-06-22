#!/bin/bash
# LegalAI Linux Administration Setup Script
# Run once with sudo privileges to configure target server environment

set -e

echo "=== LegalAI Linux Infrastructure Setup ==="

# 1. Create Groups
echo "Creating user groups..."
groupadd -f legalai-admins
groupadd -f legalai-operators

# 2. Create Users and Add to Groups
echo "Configuring operational users..."
if ! id "legalai-admin" &>/dev/null; then
    useradd -m -s /bin/bash -g legalai-admins legalai-admin
    echo "User 'legalai-admin' created."
fi

if ! id "legalai-operator" &>/dev/null; then
    useradd -m -s /bin/bash -g legalai-operators legalai-operator
    echo "User 'legalai-operator' created."
fi

# 3. Setup Directory Structure & Permissions
echo "Configuring directory layouts..."
mkdir -p /var/www/legalai
mkdir -p /var/log/legalai
mkdir -p /var/backups/legalai

# Set ownership
chown -R legalai-admin:legalai-admins /var/www/legalai
chown -R legalai-admin:legalai-admins /var/backups/legalai
chown -R legalai-operator:legalai-operators /var/log/legalai

# Set SGID and permissions (group members can read/write files)
chmod -R 2775 /var/www/legalai
chmod -R 2775 /var/backups/legalai
chmod -R 2775 /var/log/legalai

# 4. Schedule Automated Cron Jobs
echo "Setting up cron jobs for logging and backups..."
CRON_TEMP=$(mktemp)

# Write core scheduled tasks
echo "0 0 * * * /Users/ashutoshjha/Desktop/Project/aws-infrastructure/scripts/db_backup.sh >> /var/log/legalai/cron_backup.log 2>&1" >> "$CRON_TEMP"
echo "*/5 * * * * /Users/ashutoshjha/Desktop/Project/aws-infrastructure/scripts/monitor.sh >> /var/log/legalai/cron_monitor.log 2>&1" >> "$CRON_TEMP"

# Install cron tab for root
crontab "$CRON_TEMP"
rm -f "$CRON_TEMP"

echo "Cron jobs configured successfully:"
crontab -l

echo "Linux administration setup completed successfully."
exit 0
