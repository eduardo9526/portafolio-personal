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
- Al iniciar se crean los usuarios de prueba:

| Usuario | Clave | Rol |
|---|---|---|
| admin | 1234 | ADMIN |
| user | 1234 | USER |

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
3. Crea las variables secretas: `sudo cp deploy/portafolio.env.example /etc/portafolio.env`, edítalo con `sudo nano` (clave de MySQL, `JWT_SECRET` con `openssl rand -base64 48`, claves de admin y user).
4. Ejecuta: `sudo bash deploy/instalar-ec2.sh`
5. Abre `http://<IP-publica>/`. Logs del backend: `journalctl -u portafolio -f`.

Para actualizar tras un cambio: `git pull && sudo bash deploy/instalar-ec2.sh`. El perfil `prod` (`application-prod.properties`) no arranca si falta algún secreto, y Swagger queda apagado salvo `SWAGGER_ENABLED=true`. Para HTTPS con dominio: `sudo apt install certbot python3-certbot-nginx && sudo certbot --nginx`.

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

❌ sin token → **401**, ❌ con token pero sin rol → **403**.

## Rutas del frontend

| Ruta | Acceso |
|---|---|
| `/`, `/categorias`, `/noticias/:id`, `/login`, `/registro` | Público |
| `/mi-cuenta` | USER y ADMIN |
| `/admin`, `/admin/noticias/*`, `/admin/proyectos/*` | Solo ADMIN |

## Origen del código

Este repositorio integra y corrige dos proyectos previos: el frontend `portafolio-personal` y el backend `ms-backend`, siguiendo la pauta de la Presentación N° 3 (integración backend + BD + API REST + JWT + roles).
