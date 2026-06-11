#!/bin/bash

# AURAS Pay Alert Notification Script
# Sends alerts via multiple channels (email, Slack, SMS, etc.)

MESSAGE="$1"
PRIORITY="${2:-normal}"  # normal, high, critical

if [ -z "$MESSAGE" ]; then
    echo "Usage: $0 <message> [priority]"
    exit 1
fi

# ====== CONFIGURATION ======
# Email Configuration
ALERT_EMAIL="${ALERT_EMAIL:-admin@auraspay.com}"
FROM_EMAIL="noreply@auraspay.com"

# Slack Configuration (optional)
SLACK_WEBHOOK_URL="${SLACK_WEBHOOK_URL:-}"

# Telegram Configuration (optional)
TELEGRAM_BOT_TOKEN="${TELEGRAM_BOT_TOKEN:-}"
TELEGRAM_CHAT_ID="${TELEGRAM_CHAT_ID:-}"

# SMS via Twilio (optional)
TWILIO_ACCOUNT_SID="${TWILIO_ACCOUNT_SID:-}"
TWILIO_AUTH_TOKEN="${TWILIO_AUTH_TOKEN:-}"
TWILIO_FROM_NUMBER="${TWILIO_FROM_NUMBER:-}"
TWILIO_TO_NUMBER="${TWILIO_TO_NUMBER:-}"

# Log file
LOG_FILE="/var/log/auraspay-alerts.log"

# ====== FUNCTIONS ======

log_alert() {
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] [$PRIORITY] $MESSAGE" >> "$LOG_FILE"
}

send_email() {
    if command -v mail &> /dev/null; then
        echo "$MESSAGE" | mail -s "[AURAS Pay Alert - $PRIORITY] Failover Notification" "$ALERT_EMAIL"
        echo "✅ Email sent to $ALERT_EMAIL"
    else
        echo "⚠️  'mail' command not found, skipping email"
    fi
}

send_slack() {
    if [ -n "$SLACK_WEBHOOK_URL" ]; then
        # Set emoji based on priority
        local EMOJI="ℹ️"
        case "$PRIORITY" in
            high) EMOJI="⚠️" ;;
            critical) EMOJI="🚨" ;;
        esac

        curl -X POST "$SLACK_WEBHOOK_URL" \
            -H 'Content-Type: application/json' \
            -d "{
                \"text\": \"$EMOJI *AURAS Pay Alert - $PRIORITY*\",
                \"blocks\": [
                    {
                        \"type\": \"section\",
                        \"text\": {
                            \"type\": \"mrkdwn\",
                            \"text\": \"$EMOJI *AURAS Pay Alert*\n*Priority:* $PRIORITY\n*Time:* $(date '+%Y-%m-%d %H:%M:%S')\n*Message:* $MESSAGE\"
                        }
                    }
                ]
            }" \
            --silent --output /dev/null
        echo "✅ Slack notification sent"
    fi
}

send_telegram() {
    if [ -n "$TELEGRAM_BOT_TOKEN" ] && [ -n "$TELEGRAM_CHAT_ID" ]; then
        local EMOJI="ℹ️"
        case "$PRIORITY" in
            high) EMOJI="⚠️" ;;
            critical) EMOJI="🚨" ;;
        esac

        curl -X POST "https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage" \
            -d "chat_id=${TELEGRAM_CHAT_ID}" \
            -d "text=${EMOJI} AURAS Pay Alert - ${PRIORITY}%0A%0A${MESSAGE}%0A%0ATime: $(date '+%Y-%m-%d %H:%M:%S')" \
            -d "parse_mode=HTML" \
            --silent --output /dev/null
        echo "✅ Telegram notification sent"
    fi
}

send_sms() {
    if [ -n "$TWILIO_ACCOUNT_SID" ] && [ -n "$TWILIO_AUTH_TOKEN" ] && [ -n "$TWILIO_FROM_NUMBER" ] && [ -n "$TWILIO_TO_NUMBER" ]; then
        # Only send SMS for high/critical priority
        if [ "$PRIORITY" = "high" ] || [ "$PRIORITY" = "critical" ]; then
            curl -X POST "https://api.twilio.com/2010-04-01/Accounts/${TWILIO_ACCOUNT_SID}/Messages.json" \
                --data-urlencode "From=${TWILIO_FROM_NUMBER}" \
                --data-urlencode "To=${TWILIO_TO_NUMBER}" \
                --data-urlencode "Body=AURAS Pay Alert ($PRIORITY): $MESSAGE" \
                -u "${TWILIO_ACCOUNT_SID}:${TWILIO_AUTH_TOKEN}" \
                --silent --output /dev/null
            echo "✅ SMS sent to $TWILIO_TO_NUMBER"
        fi
    fi
}

# ====== MAIN ======

log_alert

echo "📨 Sending alert notifications..."
echo "Priority: $PRIORITY"
echo "Message: $MESSAGE"
echo ""

# Send via all configured channels
send_email
send_slack
send_telegram
send_sms

echo ""
echo "✅ Alert notification complete"
