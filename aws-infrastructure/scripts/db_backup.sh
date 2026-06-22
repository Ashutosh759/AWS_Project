#!/bin/bash
# LegalAI Database Backup Script
# Schedule: Run daily at midnight via Cron

# Configuration
DB_USER=${DB_USER:-"root"}
DB_PASSWORD=${DB_PASSWORD:-"LegalAIPass123"}
DB_NAME=${DB_NAME:-"legalai_db"}
DB_HOST=${DB_HOST:-"localhost"}
BACKUP_DIR="/var/backups/legalai"
S3_BUCKET="s3://legalai-contract-vault-mumbai/backups"
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
BACKUP_FILE="${BACKUP_DIR}/${DB_NAME}_backup_${TIMESTAMP}.sql"
GZIP_FILE="${BACKUP_FILE}.gz"
LOG_FILE="/var/log/legalai/backup.log"

# Create directories if they do not exist
mkdir -p "$BACKUP_DIR"
mkdir -p "$(dirname "$LOG_FILE")"

log_msg() {
    echo "$(date +'%Y-%m-%d %H:%M:%S') - $1" >> "$LOG_FILE"
}

log_msg "Starting database backup for ${DB_NAME}..."

# Perform mysqldump
if mysqldump -h "$DB_HOST" -u "$DB_USER" -p"$DB_PASSWORD" "$DB_NAME" > "$BACKUP_FILE" 2>/dev/null; then
    log_msg "Database dump successful."
else
    log_msg "ERROR: Database dump failed!"
    exit 1
fi

# Compress the backup file
if gzip -f "$BACKUP_FILE"; then
    log_msg "Compression complete: ${GZIP_FILE}"
else
    log_msg "ERROR: Backup compression failed!"
    exit 1
fi

# Upload to AWS S3 (if AWS CLI is configured)
if command -v aws &> /dev/null; then
    log_msg "AWS CLI detected. Uploading backup to S3..."
    if aws s3 cp "$GZIP_FILE" "${S3_BUCKET}/$(basename "$GZIP_FILE")" >> "$LOG_FILE" 2>&1; then
        log_msg "Successfully uploaded backup to AWS S3: ${S3_BUCKET}"
    else
        log_msg "WARNING: AWS S3 upload failed. Backup retained locally."
    fi
else
    log_msg "WARNING: AWS CLI not installed. Skipping S3 upload."
fi

# Rotate backups (delete backups older than 7 days local retention)
log_msg "Cleaning up old local backups..."
find "$BACKUP_DIR" -name "*.sql.gz" -mtime +7 -exec rm -f {} \;
log_msg "Backup process finished."
exit 0
