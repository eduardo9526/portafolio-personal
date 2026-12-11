#!/usr/bin/env bash
# Instala, endurece y despliega el portafolio en una EC2 con Ubuntu 22.04/24.04.
# Uso (desde la raiz del repo, ya clonado en la EC2):  sudo bash deploy/instalar-ec2.sh
#
# Ademas de desplegar, el script:
#  - valida que los secretos de /etc/portafolio.env sean fuertes (y deja el archivo en chmod 600),
#  - configura firewall (ufw), fail2ban y actualizaciones automaticas de seguridad,
#  - desactiva el login SSH con contrasena y el login de root,
#  - deja MySQL escuchando solo en 127.0.0.1 y aplica lo mismo que mysql_secure_installation.
set -euo pipefail

REPO_DIR="$(cd "$(dirname "$0")/.." && pwd)"
DB_NAME=portafolio_db
DB_USER=portafolio
ENV_FILE=/etc/portafolio.env

[ "$(id -u)" -eq 0 ] || { echo "Ejecuta el script con sudo"; exit 1; }

# ===================== 1. Secretos =====================
if [ ! -f "$ENV_FILE" ]; then
  echo "Falta $ENV_FILE. Copia deploy/portafolio.env.example a $ENV_FILE, completalo y vuelve a ejecutar."
  exit 1
fi
# El archivo tiene claves: solo root puede leerlo (systemd lo lee como root antes de bajar a 'portafolio')
chown root:root "$ENV_FILE"
chmod 600 "$ENV_FILE"
[ "$(stat -c '%a' "$ENV_FILE")" = "600" ] || { echo "$ENV_FILE debe tener permisos 600"; exit 1; }

set -a; . "$ENV_FILE"; set +a
: "${DB_PASS:?Falta DB_PASS}" "${JWT_SECRET:?Falta JWT_SECRET}" "${ADMIN_PASSWORD:?Falta ADMIN_PASSWORD}" "${USER_PASSWORD:?Falta USER_PASSWORD}"

# Rechaza claves cortas, triviales o copiadas tal cual del ejemplo
validar_secreto() {
  local nombre="$1" valor="$2" minimo="$3" min_valor
  min_valor="$(printf '%s' "$valor" | tr '[:upper:]' '[:lower:]')"
  if [ "${#valor}" -lt "$minimo" ]; then
    echo "ERROR: $nombre debe tener al menos $minimo caracteres"; exit 1
  fi
  case "$min_valor" in
    1234|admin|password|123456*|qwerty*|*cambia*|*genera-uno*|*clave-fuerte-para*|*clave-para-user*|*tu-clave*)
      echo "ERROR: $nombre es una clave trivial o la del ejemplo. Usa una clave nueva."; exit 1 ;;
  esac
}
validar_secreto DB_PASS "$DB_PASS" 12
validar_secreto ADMIN_PASSWORD "$ADMIN_PASSWORD" 12
validar_secreto USER_PASSWORD "$USER_PASSWORD" 8
validar_secreto JWT_SECRET "$JWT_SECRET" 32
# BCrypt solo admite claves de hasta 72 bytes: mas largas, la app no arranca al crear los usuarios iniciales
for var in ADMIN_PASSWORD USER_PASSWORD; do
  [ "$(printf '%s' "${!var}" | wc -c)" -le 72 ] || { echo "ERROR: $var no puede superar 72 bytes"; exit 1; }
done
# El secreto JWT antiguo quedo publicado en el historial de git: no debe usarse nunca
case "$JWT_SECRET" in
  *portafolio-duoc-clave-secreta*) echo "ERROR: JWT_SECRET es el secreto antiguo publicado en el repositorio"; exit 1 ;;
esac

echo ">> Instalando paquetes"
apt-get update -y
DEBIAN_FRONTEND=noninteractive apt-get install -y openjdk-17-jdk-headless maven nginx mysql-server nodejs npm \
  ufw fail2ban unattended-upgrades

# Swap para instancias chicas (t3.micro / t3.small)
if [ ! -f /swapfile ]; then
  fallocate -l 1G /swapfile && chmod 600 /swapfile && mkswap /swapfile && swapon /swapfile
  echo '/swapfile none swap sw 0 0' >> /etc/fstab
fi

# ===================== 2. Endurecimiento del servidor =====================
echo ">> Actualizaciones automaticas de seguridad (unattended-upgrades)"
cat > /etc/apt/apt.conf.d/20auto-upgrades <<'CONF'
APT::Periodic::Update-Package-Lists "1";
APT::Periodic::Unattended-Upgrade "1";
APT::Periodic::AutocleanInterval "7";
CONF
systemctl enable --now unattended-upgrades

echo ">> SSH: sin contrasenas y sin login de root"
# Solo si el usuario que ejecuta el script ya entra con llave (evita quedarse fuera de la EC2)
USUARIO_SSH="${SUDO_USER:-ubuntu}"
HOME_SSH="$(getent passwd "$USUARIO_SSH" | cut -d: -f6)"
if [ -s "$HOME_SSH/.ssh/authorized_keys" ]; then
  # El nombre empieza con 00- para leerse antes que 50-cloud-init.conf (en sshd gana el primer valor)
  cat > /etc/ssh/sshd_config.d/00-portafolio-hardening.conf <<'CONF'
PasswordAuthentication no
KbdInteractiveAuthentication no
PermitRootLogin no
PermitEmptyPasswords no
MaxAuthTries 3
X11Forwarding no
CONF
  sshd -t
  # Ubuntu 24.04 usa ssh.socket: si el servicio no esta activo, la configuracion aplica en la proxima conexion
  systemctl try-reload-or-restart ssh.service 2>/dev/null || true
else
  echo "AVISO: $USUARIO_SSH no tiene llaves en $HOME_SSH/.ssh/authorized_keys; no se cambia la configuracion de SSH."
fi

echo ">> Firewall (ufw): solo 22, 80 y 443"
ufw default deny incoming
ufw default allow outgoing
ufw allow 22/tcp
ufw allow 80/tcp
ufw allow 443/tcp
ufw --force enable

echo ">> fail2ban (SSH y abusos al rate limit de Nginx)"
cat > /etc/fail2ban/jail.d/portafolio.local <<'CONF'
[DEFAULT]
bantime = 1h
findtime = 10m
maxretry = 5

[sshd]
enabled = true

[nginx-limit-req]
enabled = true
port = http,https
logpath = /var/log/nginx/error.log
maxretry = 10
CONF
systemctl enable fail2ban
systemctl restart fail2ban

# ===================== 3. MySQL =====================
echo ">> Configurando MySQL (solo localhost)"
cat > /etc/mysql/mysql.conf.d/zz-portafolio.cnf <<'CONF'
[mysqld]
bind-address = 127.0.0.1
mysqlx-bind-address = 127.0.0.1
local_infile = 0
CONF
systemctl restart mysql

# Comillas simples escapadas para usar la clave dentro de SQL
DB_PASS_SQL="${DB_PASS//\'/\'\'}"
mysql <<SQL
-- Equivalente a mysql_secure_installation (root sigue entrando solo por socket local con sudo)
DELETE FROM mysql.user WHERE User='';
DELETE FROM mysql.user WHERE User='root' AND Host NOT IN ('localhost', '127.0.0.1', '::1');
DROP DATABASE IF EXISTS test;
DELETE FROM mysql.db WHERE Db='test' OR Db='test\\_%';
-- Base y usuario de la app con los permisos minimos que necesita Hibernate (ddl-auto=update)
CREATE DATABASE IF NOT EXISTS ${DB_NAME} CHARACTER SET utf8mb4;
CREATE USER IF NOT EXISTS '${DB_USER}'@'localhost' IDENTIFIED BY '${DB_PASS_SQL}';
ALTER USER '${DB_USER}'@'localhost' IDENTIFIED BY '${DB_PASS_SQL}';
REVOKE ALL PRIVILEGES, GRANT OPTION FROM '${DB_USER}'@'localhost';
GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, ALTER, INDEX, REFERENCES ON ${DB_NAME}.* TO '${DB_USER}'@'localhost';
FLUSH PRIVILEGES;
SQL

# ===================== 4. Aplicacion =====================
echo ">> Compilando backend"
(cd "$REPO_DIR/backend" && mvn -q -B -DskipTests package)
id portafolio >/dev/null 2>&1 || useradd --system --home /opt/portafolio --shell /usr/sbin/nologin portafolio
mkdir -p /opt/portafolio/data
cp "$REPO_DIR"/backend/target/*.jar /opt/portafolio/app.jar
# El jar es de root (el servicio solo lo lee); solo /opt/portafolio/data es escribible por la app
chown root:portafolio /opt/portafolio /opt/portafolio/app.jar
chmod 750 /opt/portafolio
chmod 640 /opt/portafolio/app.jar
chown portafolio:portafolio /opt/portafolio/data
chmod 700 /opt/portafolio/data

echo ">> Compilando frontend"
(cd "$REPO_DIR/frontend" && npm ci && npm run build)
mkdir -p /var/www/portafolio
rm -rf /var/www/portafolio/*
cp -r "$REPO_DIR"/frontend/dist/* /var/www/portafolio/

echo ">> Configurando servicios"
cp "$REPO_DIR/deploy/portafolio.service" /etc/systemd/system/portafolio.service
cp "$REPO_DIR/deploy/nginx-portafolio.conf" /etc/nginx/sites-available/portafolio
mkdir -p /etc/nginx/snippets
cp "$REPO_DIR/deploy/nginx-seguridad.conf" /etc/nginx/snippets/portafolio-seguridad.conf

# Swagger: bloqueado en Nginx salvo SWAGGER_ENABLED=true en /etc/portafolio.env
if [ "${SWAGGER_ENABLED:-false}" = "true" ]; then
  echo ">> Swagger HABILITADO (SWAGGER_ENABLED=true)"
  cat > /etc/nginx/snippets/portafolio-swagger.conf <<'CONF'
# Generado por instalar-ec2.sh: Swagger habilitado (SWAGGER_ENABLED=true)
proxy_pass http://127.0.0.1:8080;
proxy_set_header Host $host;
proxy_set_header X-Forwarded-For $remote_addr;
proxy_set_header X-Forwarded-Proto $scheme;
proxy_hide_header X-Frame-Options;
proxy_hide_header X-Content-Type-Options;
proxy_hide_header Referrer-Policy;
# Swagger UI necesita estilos inline: CSP propia (al tener add_header, se repiten las demas)
add_header X-Content-Type-Options "nosniff" always;
add_header X-Frame-Options "DENY" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
add_header Content-Security-Policy "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'" always;
CONF
else
  cat > /etc/nginx/snippets/portafolio-swagger.conf <<'CONF'
# Generado por instalar-ec2.sh: Swagger bloqueado (para abrirlo: SWAGGER_ENABLED=true y volver a ejecutar el script)
return 404;
CONF
fi

ln -sf /etc/nginx/sites-available/portafolio /etc/nginx/sites-enabled/portafolio
rm -f /etc/nginx/sites-enabled/default
nginx -t
systemctl daemon-reload
systemctl enable --now portafolio
systemctl restart portafolio
systemctl restart nginx

echo ">> Listo. Abre http://<IP-publica-de-la-EC2>/  (logs: journalctl -u portafolio -f)"
echo "   Recuerda: en el Security Group de AWS abre solo 22 (idealmente solo tu IP), 80 y 443."
