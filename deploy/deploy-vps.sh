#!/usr/bin/env bash
set -euo pipefail

# ==============================================================================
# IELTS HUST AI — One-Command Ubuntu 24.04 VPS Production Deploy Script (HTTPS)
# Dùng cho máy ảo Microsoft Azure for Students (Ubuntu 24.04 LTS, >= 8GB RAM)
# Cách chạy trên VPS:
#   chmod +x deploy/deploy-vps.sh
#   ./deploy/deploy-vps.sh <ten-mien-cua-ban> <gemini-api-key>
# Ví dụ:
#   ./deploy/deploy-vps.sh ieltshust.app AIzaSyXXXXXXXX
# ==============================================================================

DOMAIN="${1:-}"
GEMINI_KEY="${2:-}"

if [[ -z "$DOMAIN" ]]; then
  echo "Cách dùng: $0 <ten-mien> [GEMINI_API_KEY]"
  echo "Ví dụ:     $0 ieltshust.app AIzaSyXXXX"
  exit 1
fi

echo "==> [1/5] Kiểm tra Docker & Docker Compose..."
if ! command -v docker >/dev/null 2>&1; then
  curl -fsSL https://get.docker.com | sudo sh
  sudo usermod -aG docker "$USER" || true
fi

if ! docker compose version >/dev/null 2>&1; then
  sudo apt-get update -y
  sudo apt-get install -y docker-compose-plugin
fi

echo "==> [2/5] Tạo 4GB Swap nếu máy chủ chưa có (giúp Whisper ASR + Java ổn định)..."
if [[ ! -f /swapfile ]] && ! swapon --show | grep -q '/swapfile'; then
  sudo fallocate -l 4G /swapfile || sudo dd if=/dev/zero of=/swapfile bs=1M count=4096
  sudo chmod 600 /swapfile
  sudo mkswap /swapfile
  sudo swapon /swapfile
  echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab >/dev/null
fi

echo "==> [3/5] Mở tường lửa UFW (nếu UFW đang bật) cho SSH 22, HTTP 80, HTTPS 443..."
if command -v ufw >/dev/null 2>&1 && sudo ufw status | grep -q "Status: active"; then
  sudo ufw allow 22/tcp
  sudo ufw allow 80/tcp
  sudo ufw allow 443/tcp
fi

echo "==> [4/5] Tạo file .env.prod với các khóa bảo mật ngẫu nhiên cho $DOMAIN..."
if [[ ! -f .env.prod ]]; then
  cp .env.prod.example .env.prod
  DB_PASS="$(openssl rand -hex 20)"
  JWT_SEC="$(openssl rand -hex 32)"
  ADMIN_PASS="$(openssl rand -hex 12)"
  WEBHOOK_KEY="$(openssl rand -hex 24)"
  AI_KEY="$(openssl rand -hex 24)"
  ENG_KEY="$(openssl rand -hex 24)"

  sed -i "s|^APP_DOMAIN=.*|APP_DOMAIN=${DOMAIN}|" .env.prod
  sed -i "s|^CORS_ALLOWED_ORIGINS=.*|CORS_ALLOWED_ORIGINS=https://${DOMAIN},https://www.${DOMAIN}|" .env.prod
  sed -i "s|^OAUTH_PUBLIC_BASE_URL=.*|OAUTH_PUBLIC_BASE_URL=https://${DOMAIN}|" .env.prod
  sed -i "s|^OAUTH_FRONTEND_CALLBACK_URL=.*|OAUTH_FRONTEND_CALLBACK_URL=https://${DOMAIN}/oauth/callback|" .env.prod
  sed -i "s|^POSTGRES_PASSWORD=.*|POSTGRES_PASSWORD=${DB_PASS}|" .env.prod
  sed -i "s|^JWT_SECRET=.*|JWT_SECRET=${JWT_SEC}|" .env.prod
  sed -i "s|^ADMIN_INIT_EMAIL=.*|ADMIN_INIT_EMAIL=admin@${DOMAIN}|" .env.prod
  sed -i "s|^ADMIN_INIT_PASSWORD=.*|ADMIN_INIT_PASSWORD=${ADMIN_PASS}|" .env.prod
  sed -i "s|^COMMERCE_WEBHOOK_API_KEY=.*|COMMERCE_WEBHOOK_API_KEY=${WEBHOOK_KEY}|" .env.prod
  sed -i "s|^AI_WEBHOOK_API_KEY=.*|AI_WEBHOOK_API_KEY=${AI_KEY}|" .env.prod
  sed -i "s|^ENGAGEMENT_AI_API_KEY=.*|ENGAGEMENT_AI_API_KEY=${ENG_KEY}|" .env.prod
  if [[ -n "$GEMINI_KEY" ]]; then
    sed -i "s|^GEMINI_API_KEY=.*|GEMINI_API_KEY=${GEMINI_KEY}|" .env.prod
  fi
  chmod 600 .env.prod
  echo "Đã tạo .env.prod (Tài khoản Admin khởi tạo: admin@${DOMAIN} / mật khẩu đã lưu trong .env.prod)."
else
  echo "Phát hiện .env.prod đã tồn tại — giữ nguyên cấu hình hiện tại."
fi

echo "==> [5/5] Build và khởi chạy trọn bộ 5 dịch vụ + Caddy Auto-HTTPS..."
sudo docker compose -f docker-compose.prod.yml --env-file .env.prod --profile https up -d --build

echo ""
echo "=================================================================="
echo "HOÀN TẤT DEPLOY IELTS HUST AI!"
echo "Truy cập: https://${DOMAIN}"
echo "Kiểm tra container: sudo docker compose -f docker-compose.prod.yml --profile https ps"
echo "Xem log Caddy SSL:  sudo docker logs ielts-prod-caddy --tail 50"
echo "=================================================================="
