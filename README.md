# Portafolio Personal Full Stack

Proyecto que une el **frontend React** (portafolio) con el **backend Spring Boot** (API REST), conectados a una base de datos **MySQL en Laragon**, con autenticación **JWT** y **roles** (ADMIN / USER).

```
portafolio-fullstack/
├── backend/     → API REST Spring Boot 3 (Java 17) + JPA + MySQL + JWT + Swagger
├── frontend/    → React 19 + Vite + React-Bootstrap + axios (consume la API)
├── database/    → portafolio.sql (script para Laragon / HeidiSQL)
└── docs/        → GUIA_PRESENTACION.md (qué explicar por cada indicador + guion del video)
```

## Arquitectura y flujo de datos

```
[ React (5173) ] --axios + "Authorization: Bearer <JWT>"--> [ Spring Boot (8080) ]
       ^                                                         |  JwtAuthFilter → SecurityConfig (roles)
       |                     JSON                                |  Controller → Service → Repository (JPA)
       +---------------------------------------------------------+
                                                                 v
                                                     [ MySQL Laragon (3306) · portafolio_db ]
```

## Requisitos

| Herramienta | Versión |
|---|---|
| Laragon (MySQL) | cualquier versión reciente |
| Java JDK | 17 o superior |
| Maven | 3.9+ (o el que trae IntelliJ / VS Code) |
| Node.js | 18 o superior |

## 1. Base de datos (Laragon)

1. Abre **Laragon** → **Iniciar todo**. MySQL queda en `localhost:3308` (puerto configurado en este Laragon), usuario `root`, **sin contraseña**. Si tu Laragon usa otro puerto, cámbialo en `backend/src/main/resources/application.properties` (`DB_PORT`).
2. (Opcional) Botón **Base de datos** → HeidiSQL → *Archivo → Ejecutar archivo SQL* → `database/portafolio.sql`.
   Si no lo ejecutas, el backend crea la base `portafolio_db` y las tablas solo (`createDatabaseIfNotExist` + `ddl-auto=update`).

> Si tu MySQL de Laragon tiene contraseña, ejecuta el backend con `DB_PASS=tu_clave`.

## 2. Backend

```bash
cd backend
mvn spring-boot:run
```

- API: http://localhost:8080/api
- **Swagger:** http://localhost:8080/swagger-ui.html
- Al iniciar se crean los usuarios de desarrollo `admin` / `1234` y `user` / `1234` (ver [Credenciales y configuración](#credenciales-y-configuración)).
- **Secreto JWT en local:** ya no hay un valor por defecto en `application.properties`. Si no defines `JWT_SECRET`, el backend genera uno aleatorio al arrancar y lo avisa en el log (`JWT_SECRET no definido...`). El flujo local sigue siendo solo `mvn spring-boot:run`; lo único que cambia es que al reiniciar el backend las sesiones abiertas se cierran y hay que volver a iniciar sesión. Si quieres que sobrevivan a los reinicios, define tu propio secreto local (mínimo 32 caracteres), por ejemplo en PowerShell: `$env:JWT_SECRET = "un-secreto-local-de-al-menos-32-caracteres"; mvn spring-boot:run`.

Pruebas automáticas (usan H2 en memoria, no requieren Laragon): `mvn test`

## 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

Abre http://localhost:5173 . Pruebas: `npm test`.

### Grabar el video de demostración (automático, sin audio)

Con Laragon, backend y frontend corriendo, en otra terminal:

```bash
cd frontend
npx playwright install chromium   # solo la primera vez
npm run video
```

Se abre un navegador que recorre todo el flujo solo (Swagger, visitante, registro USER, 403, sesión persistente, login ADMIN, CRUD, mensajes y roles) con subtítulos por etapa. El video queda en `frontend/videos/*.webm`. Para ir más lento: `PAUSA_MS=3000 npm run video`.

Si el backend está en otra URL, crea `frontend/.env` con `VITE_API_URL=http://IP:8080/api`.

## Despliegue en AWS EC2 (Ubuntu)

Una sola instancia (`t3.small` recomendada) con MySQL, Spring Boot (servicio `systemd`) y Nginx sirviendo el front y redirigiendo `/api` al backend. Los archivos están en `deploy/`.

1. Crea la EC2 (Ubuntu 22.04/24.04). En el **Security Group** abre solo: 22 (tu IP), 80 y 443. **No** abras 3306 ni 8080.
2. Conéctate por SSH y clona el repo: `git clone https://github.com/eduardo9526/portafolio-personal && cd portafolio-personal`
3. Crea las variables secretas: `sudo cp deploy/portafolio.env.example /etc/portafolio.env` y edítalo con `sudo nano /etc/portafolio.env` (ver la tabla de [variables de entorno](#variables-de-entorno-de-producción)). Usa valores **nuevos**: el script rechaza claves cortas, `1234`, `admin` y los valores del ejemplo.
4. Antes de ejecutar el script, comprueba que entras a la EC2 con tu llave `.pem` (el script desactiva el login SSH con contraseña).
5. Ejecuta: `sudo bash deploy/instalar-ec2.sh`
6. Abre `http://<IP-publica>/`. Logs del backend: `journalctl -u portafolio -f`.

Para actualizar tras un cambio: `git pull && sudo bash deploy/instalar-ec2.sh`. El perfil `prod` (`application-prod.properties`) no arranca si falta algún secreto.

**Swagger en la EC2:** está bloqueado por defecto (Nginx responde 404 en `/swagger-ui` y `/v3/api-docs`, y Spring lo tiene apagado). Para abrirlo, por ejemplo durante una demo:

```bash
echo "SWAGGER_ENABLED=true" | sudo tee -a /etc/portafolio.env
sudo bash deploy/instalar-ec2.sh      # regenera la configuración de Nginx y reinicia la API
```

Para cerrarlo de nuevo, cambia la línea a `SWAGGER_ENABLED=false` y vuelve a ejecutar el script.

**HTTPS (opcional, requiere dominio):** en `deploy/nginx-portafolio.conf` hay un bloque `listen 443 ssl` comentado con la redirección 80 → 443, y en `deploy/nginx-seguridad.conf` la cabecera HSTS comentada. Los pasos están en los comentarios del propio archivo (certbot + descomentar). Sin dominio el sitio funciona solo por HTTP.

## Endpoints y permisos

| Método | Endpoint | Público | USER | ADMIN |
|---|---|:-:|:-:|:-:|
| POST | /api/auth/login, /api/auth/register | ✅ | ✅ | ✅ |
| GET | /api/auth/me | ❌ | ✅ | ✅ |
| POST | /api/auth/refresh (renueva el JWT) | ❌ | ✅ | ✅ |
| GET | /api/noticias, /api/noticias/{id}, /api/noticias/categorias | ✅ | ✅ | ✅ |
| POST/PUT/DELETE | /api/noticias/** | ❌ | ❌ 403 | ✅ |
| GET | /api/proyectos, /api/proyectos/{id} | ✅ | ✅ | ✅ |
| POST/PUT/DELETE | /api/proyectos/** | ❌ | ❌ 403 | ✅ |
| POST | /api/mensajes | ✅ | ✅ (queda asociado) | ✅ |
| GET | /api/mensajes/mios | ❌ | ✅ | ✅ |
| GET/DELETE | /api/mensajes, /api/mensajes/{id} | ❌ | ❌ 403 | ✅ |
| GET/PUT/DELETE | /api/usuarios, /api/usuarios/{id}/rol, /api/usuarios/{id} | ❌ | ❌ 403 | ✅ |

❌ sin token → **401**, ❌ con token pero sin rol → **403**. Demasiados intentos en login, registro o mensajes → **429**.

## Credenciales y configuración

### Usuarios de desarrollo local

| Usuario | Clave | Rol |
|---|---|---|
| admin | 1234 | ADMIN |
| user | 1234 | USER |

Estas claves **solo valen en local** (perfil por defecto, con Laragon) y en las pruebas automáticas. Los crea `DataLoader` al arrancar si la tabla de usuarios está vacía; no pasan por la validación de largo mínimo del registro. En el perfil `prod` las claves de `admin` y `user` salen de las variables `ADMIN_PASSWORD` y `USER_PASSWORD`, y el cartel de credenciales de demo del login no aparece en el build de producción.

Las cuentas nuevas creadas desde `/registro` necesitan una clave de **8 a 72 caracteres**.

### Variables de entorno de producción

Van en `/etc/portafolio.env` en la EC2 (permisos `600`, solo root). Los valores de ejemplo son **ficticios**: no los uses.

| Variable | Obligatoria | Qué hace | Ejemplo (ficticio) |
|---|:-:|---|---|
| `DB_PASS` | Sí | Clave del usuario `portafolio` de MySQL (mín. 12 caracteres) | `cambia-esto-mysql` |
| `JWT_SECRET` | Sí | Secreto para firmar los JWT (mín. 32 caracteres; generar con `openssl`) | `cambia-esto-por-openssl-rand-base64-48` |
| `ADMIN_PASSWORD` | Sí | Clave inicial del usuario `admin` (mín. 12, máx. 72 bytes) | `cambia-esto-admin` |
| `USER_PASSWORD` | Sí | Clave inicial del usuario `user` (mín. 8, máx. 72 bytes) | `cambia-esto-user` |
| `DB_HOST` | No | Host de MySQL (por defecto `localhost`) | `localhost` |
| `DB_PORT` | No | Puerto de MySQL (por defecto `3306` en prod) | `3306` |
| `DB_NAME` | No | Nombre de la base (por defecto `portafolio_db`) | `portafolio_db` |
| `DB_USER` | No | Usuario de MySQL (por defecto `portafolio`) | `portafolio` |
| `CORS_ORIGINS` | No | Orígenes que pueden llamar a la API, separados por coma. Con Nginx el front y la API comparten dominio, así que casi nunca hace falta | `https://tu-dominio.cl` |
| `SWAGGER_ENABLED` | No | `true` abre Swagger en Spring y en Nginx (por defecto `false`) | `false` |

Ejemplo de `/etc/portafolio.env` (valores ficticios):

```bash
DB_PASS=cambia-esto-mysql
JWT_SECRET=cambia-esto-por-openssl-rand-base64-48
ADMIN_PASSWORD=cambia-esto-admin
USER_PASSWORD=cambia-esto-user
# SWAGGER_ENABLED=false
```

### Generar el JWT_SECRET

```bash
openssl rand -base64 48
```

Copia la salida en `JWT_SECRET=` y no la compartas. Cambiarlo cierra todas las sesiones abiertas.

> **Importante:** versiones antiguas de este repositorio tenían un secreto JWT por defecto escrito en `application.properties`. Ese valor quedó en el historial público de git, así que **nunca debe usarse en la EC2**: cualquiera podría firmar tokens de ADMIN con él. El backend y `instalar-ec2.sh` lo rechazan si alguien lo configura.

### Cambiar la clave de un usuario después del primer arranque

`ADMIN_PASSWORD` y `USER_PASSWORD` solo se usan la **primera vez**, cuando la tabla de usuarios está vacía. Cambiarlas después en `/etc/portafolio.env` no modifica las cuentas existentes. Para cambiar la clave de `admin` (o de cualquier usuario) en la EC2:

```bash
sudo apt install -y apache2-utils                         # trae htpasswd (genera hashes BCrypt)
read -rsp "Nueva clave: " NUEVA; echo                    # no queda en el historial
HASH=$(htpasswd -nbBC 12 "" "$NUEVA" | tr -d ':\n'); unset NUEVA
sudo mysql portafolio_db -e "UPDATE usuarios SET password='$HASH' WHERE username='admin';"
```

Los tokens ya emitidos siguen valiendo hasta que expiren (1 hora como máximo). Para cerrar todas las sesiones de inmediato, cambia `JWT_SECRET` y reinicia: `sudo systemctl restart portafolio`.

## Seguridad aplicada

**Backend (Spring Boot)**
- Protección contra fuerza bruta: 5 logins fallidos por usuario (o 20 por IP) → bloqueo de 15 minutos con respuesta `429` y cabecera `Retry-After`. Registro: máx. 10 por IP por hora. Mensajes de contacto: máx. 5 por IP cada 10 minutos. Todo en memoria y configurable en `application.properties` (`app.seguridad.*`).
- JWT: el rol se lee de la base de datos en cada petición (si a un ADMIN se le quita el rol, su token deja de dar permisos de ADMIN) y el token se invalida si el usuario se elimina. Un token expirado, manipulado o firmado con otra clave responde `401` sin detalles. `/api/auth/refresh` no renueva sesiones de más de 8 horas desde el login original.
- Validación de entrada: los endpoints de escritura usan DTOs (no la entidad JPA), así el cliente no puede fijar `id`, `rol`, `autor` ni `fecha`. Límites de largo en todos los campos, y `imagen`/`link` de los proyectos deben ser URLs `http`/`https` (se rechazan `javascript:` y `data:`).
- Errores siempre con el formato `{ "error": "..." }`, sin trazas, SQL ni nombres de clases.
- CORS solo con los métodos de la API y las cabeceras `Authorization` y `Content-Type`.
- Cabeceras: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy` y `Cache-Control: no-store`.
- Contraseñas con BCrypt; mínimo 8 caracteres al registrarse. Sin secretos con valor por defecto en el repositorio.

**Frontend**
- Sin `dangerouslySetInnerHTML` ni `innerHTML`. Las URLs de proyectos (link e imagen) se validan antes de usarlas en `href`/`src`, y los enlaces externos llevan `rel="noopener noreferrer"`.
- No se escriben en consola tokens, contraseñas ni datos de usuario.

**Nginx**
- `server_tokens off`, `client_max_body_size 1m`, cabeceras de seguridad, `Permissions-Policy` y una `Content-Security-Policy` restrictiva compatible con el build de Vite y las imágenes de Unsplash (si usas imágenes de otro dominio, agrégalo en `img-src` de `deploy/nginx-seguridad.conf`).
- Rate limit por IP en los POST de `/api/auth/` (10/min) y `/api/mensajes` (6/min).
- Swagger bloqueado salvo `SWAGGER_ENABLED=true`. Bloque HTTPS + HSTS listo pero comentado.

**Servidor (EC2)**
- Servicio `systemd` aislado: `NoNewPrivileges`, `ProtectSystem=strict`, `ProtectHome`, `PrivateTmp`, sin capabilities, una sola ruta escribible y `MemoryMax=640M`. La API escucha solo en `127.0.0.1:8080`.
- Firewall `ufw` (solo 22, 80 y 443), `fail2ban` (SSH y abusos al rate limit de Nginx) y actualizaciones automáticas de seguridad (`unattended-upgrades`).
- SSH sin contraseñas ni login de root (solo si ya entras con llave). MySQL solo en `127.0.0.1`, sin usuarios anónimos ni base `test`, y el usuario de la app solo con permisos sobre su base.
- `/etc/portafolio.env` con permisos `600`; el script no despliega si los secretos son débiles.

## Rutas del frontend

| Ruta | Acceso |
|---|---|
| `/`, `/categorias`, `/noticias/:id`, `/login`, `/registro` | Público |
| `/mi-cuenta` | USER y ADMIN |
| `/admin`, `/admin/noticias/*`, `/admin/proyectos/*` | Solo ADMIN |

## Origen del código

Este repositorio integra y corrige dos proyectos previos: el frontend `portafolio-personal` y el backend `ms-backend`, siguiendo la pauta de la Presentación N° 3 (integración backend + BD + API REST + JWT + roles).
