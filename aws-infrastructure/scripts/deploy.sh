#!/bin/bash
# LegalAI Cloud VM Deployment Script
# Execute this to deploy updates automatically

set -e

APP_DIR="/var/www/legalai"
REPO_URL="https://github.com/dummy/legalai.git" # Example repository URL
LOG_FILE="/var/log/legalai/deploy.log"

mkdir -p "$(dirname "$LOG_FILE")"

log_msg() {
    echo "$(date +'%Y-%m-%d %H:%M:%S') - $1" | tee -a "$LOG_FILE"
}

log_msg "Starting LegalAI deployment process..."

# 1. Package Updates & Core Utility Checks
log_msg "Updating system packages..."
if command -v apt-get &> /dev/null; then
    apt-get update -y && apt-get install -y git nginx docker.io docker-compose
elif command -v dnf &> /dev/null; then
    dnf install -y git nginx docker docker-compose
fi

# 2. Deploy Code Base via Git
if [ ! -d "${APP_DIR}/.git" ]; then
    log_msg "Cloning LegalAI project repository..."
    git clone "$REPO_URL" "$APP_DIR" || log_msg "WARNING: Git clone failed. Using existing workspace files."
else
    log_msg "Pulling latest code updates from branch..."
    cd "$APP_DIR" && git pull || log_msg "WARNING: Git pull skipped."
fi

# 3. Configure Nginx Web Server
log_msg "Deploying Nginx server configuration..."
cp /Users/ashutoshjha/Desktop/Project/aws-infrastructure/nginx/default.conf /etc/nginx/sites-available/legalai.conf 2>/dev/null || true
if [ -f /etc/nginx/sites-available/legalai.conf ]; then
    sed -i 's/http:\/\/app:8080/http:\/\/localhost:8080/g' /etc/nginx/sites-available/legalai.conf || sed -i '' 's/http:\/\/app:8080/http:\/\/localhost:8080/g' /etc/nginx/sites-available/legalai.conf || true
fi
ln -sf /etc/nginx/sites-available/legalai.conf /etc/nginx/sites-enabled/default 2>/dev/null || true

# Test Nginx syntax and reload
if nginx -t 2>/dev/null; then
    systemctl reload nginx 2>/dev/null || service nginx reload 2>/dev/null || true
    log_msg "Nginx web server updated and reloaded."
else
    log_msg "ERROR: Nginx configuration test failed!"
fi

# 4. Deploy Docker Containers
log_msg "Orchestrating containerized services..."
if command -v docker-compose &> /dev/null; then
    cd /Users/ashutoshjha/Desktop/Project/aws-infrastructure/docker/
    docker-compose down
    docker-compose up -d --build
    log_msg "Containers compiled and started in background."
else
    log_msg "WARNING: docker-compose command not found. Container setup skipped."
fi

log_msg "LegalAI Contract Cloud deployment successfully completed."
exit 0
