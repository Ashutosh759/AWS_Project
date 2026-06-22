#!/bin/bash
# LegalAI Infrastructure & Application Monitoring Script
# Schedule: Run every 5 minutes via Cron

# Configuration
CPU_THRESHOLD=85
MEM_THRESHOLD=85
DISK_THRESHOLD=85
LOG_FILE="/var/log/legalai/monitor.log"
APP_ERR_LOG="/var/log/nginx/error.log"
WEBHOOK_URL="https://discord.com/api/webhooks/dummy-id" # Placeholder webhook

mkdir -p "$(dirname "$LOG_FILE")"

log_msg() {
    echo "$(date +'%Y-%m-%d %H:%M:%S') - $1" >> "$LOG_FILE"
}

# 1. CPU Usage Calculation
CPU_LOAD=$(top -l 1 | grep "CPU usage" | awk '{print $3}' | cut -d'.' -f1 | tr -d '%')
if [ -z "$CPU_LOAD" ]; then
    # Fallback for standard Linux systems if top format differs
    CPU_LOAD=$(vmstat 1 2 | tail -1 | awk '{print 100 - $15}')
fi

# 2. Memory Usage Calculation
if [[ "$OSTYPE" == "darwin"* ]]; then
    # Mac OS memory calculation
    MEM_USED=$(vm_stat | awk '/Pages active/ {active=$3} /Pages free/ {free=$3} END {total=active+free; print int(active/total * 100)}')
else
    # Linux memory calculation
    MEM_USED=$(free | grep Mem | awk '{print int($3/$2 * 100)}')
fi

# 3. Disk Usage Calculation
DISK_USED=$(df -h / | tail -1 | awk '{print $5}' | tr -d '%')

log_msg "System Metrics - CPU: ${CPU_LOAD}%, Memory: ${MEM_USED}%, Disk: ${DISK_USED}%"

# 4. Error Webhook Trigger Function
send_alert() {
    local metric_name="$1"
    local value="$2"
    local msg="ALERT: LegalAI Contract Cloud - High ${metric_name} usage detected: ${value}%!"
    
    log_msg "TRIGGERING ALERT: ${msg}"
    
    # Simulate API call to Slack/Discord Webhook
    if [[ "$WEBHOOK_URL" != *"dummy-id"* ]]; then
        curl -H "Content-Type: application/json" -d "{\"content\": \"$msg\"}" "$WEBHOOK_URL" &>/dev/null
    fi
}

# 5. Threshold Checks
if [ "$CPU_LOAD" -gt "$CPU_THRESHOLD" ]; then
    send_alert "CPU" "$CPU_LOAD"
fi

if [ "$MEM_USED" -gt "$MEM_THRESHOLD" ]; then
    send_alert "Memory" "$MEM_USED"
fi

if [ "$DISK_USED" -gt "$DISK_THRESHOLD" ]; then
    send_alert "Disk Space" "$DISK_USED"
fi

# 6. Nginx Application Log Monitoring
if [ -f "$APP_ERR_LOG" ]; then
    ERR_COUNT=$(tail -n 100 "$APP_ERR_LOG" | grep -i -c -E "error|critical|fatal|502|504|500")
    if [ "$ERR_COUNT" -gt 5 ]; then
        send_alert "App Errors (Nginx logs)" "$ERR_COUNT"
    fi
fi

exit 0
