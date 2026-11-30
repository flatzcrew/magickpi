#!/bin/bash
# Разворачивает сборку прототипа Magic KPI на сервере: файлы в /var/www/magickpi, nginx с SPA-fallback,
# Storybook на /storybook/, дашборд юзер-тестов остаётся на /dashboard/. Прошлая версия — /var/www/magickpi.old.
set -e
mkdir -p /var/www/magickpi.new
tar -xzf /tmp/magickpi-dist.tgz -C /var/www/magickpi.new
rm -rf /var/www/magickpi.old
if [ -d /var/www/magickpi ]; then mv /var/www/magickpi /var/www/magickpi.old; fi
mv /var/www/magickpi.new /var/www/magickpi
rm -f /tmp/magickpi-dist.tgz

[ -f /root/ut-dashboard.nginx.bak ] || cp /etc/nginx/sites-available/ut-dashboard /root/ut-dashboard.nginx.bak
cat > /etc/nginx/sites-available/ut-dashboard <<'EOF'
# Прототип Magic KPI (корень) + Storybook (/storybook/) + дашборд юзер-тестов (/dashboard/)
server {
  listen 80 default_server;
  listen [::]:80 default_server;
  root /var/www/magickpi;
  index index.html;

  # Дашборд юзер-тестов
  location = /dashboard { return 301 /dashboard/; }
  location /dashboard/ {
    alias /opt/ut-dashboard/app/;
    index index.html;
    add_header Cache-Control "no-store";
  }

  # Storybook — своя статика со своим index.html
  location = /storybook { return 301 /storybook/; }
  location /storybook/ {
    try_files $uri $uri/ /storybook/index.html;
  }

  # Сборка с хешами в именах — кэш надолго
  location /assets/ {
    add_header Cache-Control "public, max-age=31536000, immutable";
    try_files $uri =404;
  }

  # SPA: любой путь экрана отдаёт index.html; сам index.html не кэшируется
  location / {
    add_header Cache-Control "no-cache";
    try_files $uri /index.html;
  }
}
EOF
nginx -t
systemctl reload nginx
for p in / /login /team/sidorov "/tasks?tab=close" /storybook/ /dashboard/ /track.js /nope/deep; do
  printf "%s %s\n" "$(curl -s -o /dev/null -w '%{http_code}' "localhost$p")" "$p"
done
