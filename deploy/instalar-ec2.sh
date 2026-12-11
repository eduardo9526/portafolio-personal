#!/usr/bin/env bash
# Instala y despliega el portafolio en una EC2 con Ubuntu 22.04/24.04.
# Uso (desde la raiz del repo, ya clonado en la EC2):  sudo bash deploy/instalar-ec2.sh
set -euo pipefail

REPO_DIR="$(cd "$(dirname "$0")/.." && pwd)"
DB_NAME=portafolio_db
DB_USER=portafolio

if [ ! -f /etc/portafolio.env ]; then
  echo "Falta /etc/portafolio.env. Copia deploy/portafolio.env.example a /etc/portafolio.env, completalo y vuelve a ejecutar."
  exit 1
fi
set -a; . /etc/portafolio.env; set +a
: "${DB_PASS:?Falta DB_PASS}" "${JWT_SECRET:?Falta JWT_SECRET}" "${ADMIN_PASSWORD:?Falta ADMIN_PASSWORD}" "${USER_PASSWORD:?Falta USER_PASSWORD}"
[ "${#JWT_SECRET}" -ge 32 ] || { echo "JWT_SECRET debe tener al menos 32 caracteres"; exit 1; }

echo ">> Instalando paquetes"
apt-get update -y
DEBIAN_FRONTEND=noninteractive apt-get install -y openjdk-17-jdk-headless maven nginx mysql-server nodejs npm

# Swap para instancias chicas (t3.micro / t3.small)
if [ ! -f /swapfile ]; then
  fallocate -l 1G /swapfile && chmod 600 /swapfile && mkswap /swapfile && swapon /swapfile
  echo '/swapfile none swap sw 0 0' >> /etc/fstab
fi

echo ">> Configurando MySQL"
mysql <<SQL
CREATE DATABASE IF NOT EXISTS ${DB_NAME} CHARACTER SET utf8mb4;
CREATE USER IF NOT EXISTS '${DB_USER}'@'localhost' IDENTIFIED BY '${DB_PASS}';
ALTER USER '${DB_USER}'@'localhost' IDENTIFIED BY '${DB_PASS}';
GRANT ALL PRIVILEGES ON ${DB_NAME}.* TO '${DB_USER}'@'localhost';
FLUSH PRIVILEGES;
SQL

echo ">> Compilando backend"
(cd "$REPO_DIR/backend" && mvn -q -B -DskipTests package)
id portafolio >/dev/null 2>&1 || useradd --system --home /opt/portafolio --shell /usr/sbin/nologin portafolio
mkdir -p /opt/portafolio
cp "$REPO_DIR"/backend/target/*.jar /opt/portafolio/app.jar
chown -R portafolio:portafolio /opt/portafolio
chmod 600 /etc/portafolio.env

echo ">> Compilando frontend"
(cd "$REPO_DIR/frontend" && npm ci && npm run build)
mkdir -p /var/www/portafolio
rm -rf /var/www/portafolio/*
cp -r "$REPO_DIR"/frontend/dist/* /var/www/portafolio/

echo ">> Configurando servicios"
cp "$REPO_DIR/deploy/portafolio.service" /etc/systemd/system/portafolio.service
cp "$REPO_DIR/deploy/nginx-portafolio.conf" /etc/nginx/sites-available/portafolio
ln -sf /etc/nginx/sites-available/portafolio /etc/nginx/sites-enabled/portafolio
rm -f /etc/nginx/sites-enabled/default
nginx -t
systemctl daemon-reload
systemctl enable --now portafolio
systemctl restart portafolio
systemctl restart nginx

echo ">> Listo. Abre http://<IP-publica-de-la-EC2>/  (logs: journalctl -u portafolio -f)"
