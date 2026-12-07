# Portafolio Personal Full Stack

Proyecto que une el **frontend React** (portafolio) con el **backend Spring Boot** (API REST), conectados a una base de datos **MySQL en Laragon**, con autenticación **JWT** y **roles** (ADMIN / USER).

**Repositorios separados (entrega EFT):**
- Frontend: https://github.com/Diego-munoz-hormazabal/portafolio-frontend
- Backend: https://github.com/Diego-munoz-hormazabal/portafolio-backend

Este repositorio integrado conserva todo el proyecto junto. Detalle en `docs/REPOSITORIOS_SEPARADOS.md`.

```
portafolio-fullstack/
├── backend/     → API REST Spring Boot 3 (Java 17) + JPA + MySQL + JWT + Swagger
├── frontend/    → React 19 + Vite + React-Bootstrap + axios (consume la API)
├── database/    → portafolio.sql (script para Laragon / HeidiSQL)
└── docs/        → ERS, manual de usuario, cobertura de testing, APIs, integración y guía de presentación
```

## Arquitectura y flujo de datos

```
[ React (5173) ] --axios + "Authorization: Bearer <JWT>"--> [ Spring Boot (8080) ]
       ^                                                         |  JwtAuthFilter → SecurityConfig (roles)
       |                     JSON                                |  Controller → Service → Repository (JPA)
       +---------------------------------------------------------+
                                                                 v
                                                     [ MySQL Laragon (3308) · portafolio_db ]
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

### Clave JWT (obligatoria, una sola vez)

El backend firma los tokens con la variable de entorno `JWT_SECRET` (mínimo 32 caracteres).
**No tiene valor por defecto**: si falta, el backend no arranca y muestra cómo configurarla.

En Windows (PowerShell o CMD), una sola vez por cuenta:

```powershell
setx JWT_SECRET "escribe-aqui-una-clave-larga-y-aleatoria-de-32-o-mas-caracteres"
```

Luego **cierra y abre** la terminal (o IntelliJ) para que tome la variable. Para generar una clave aleatoria:

```powershell
[Convert]::ToBase64String((1..48 | ForEach-Object { Get-Random -Maximum 256 }))
```

Solo para la terminal actual: `$env:JWT_SECRET = "..."` (PowerShell) o `set JWT_SECRET=...` (CMD).
En IntelliJ: *Run → Edit Configurations → Environment variables*.

### Ejecutar

```bash
cd backend
mvn spring-boot:run
```

O doble clic en `1-iniciar-backend.bat` (busca Java y Maven y verifica `JWT_SECRET`).

- API: http://localhost:8080/api
- **Swagger:** http://localhost:8080/swagger-ui.html
- Al iniciar se crean los usuarios de prueba (ya **no** se muestran en la pantalla de login):

| Usuario | Clave | Rol |
|---|---|---|
| admin | 1234 | ADMIN |
| user | 1234 | USER |

Pruebas automáticas: `mvn test` (JUnit + MockMvc). Usan H2 en memoria y una clave JWT de prueba
(`backend/src/test/resources/config/application.properties`), así que **no** requieren Laragon ni `JWT_SECRET`.

## 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

Abre http://localhost:5173 .

### Pruebas del frontend (Jasmine + Karma)

```bash
cd frontend
npm test
```

Karma abre Chrome sin ventana (ChromeHeadless), ejecuta las pruebas Jasmine de `src/tests/*.spec.js(x)`
y genera el reporte de cobertura en `frontend/coverage/html/index.html`. Requiere Google Chrome instalado
(si está en otra ruta, define `CHROME_BIN`). Detalle de cifras en `docs/COBERTURA_TESTING.md`.

### Grabar el video de demostración (automático, sin audio)

Con Laragon, backend y frontend corriendo, en otra terminal:

```bash
cd frontend
npx playwright install chromium   # solo la primera vez
npm run video
```

Se abre un navegador que recorre todo el flujo solo (Swagger, visitante, registro USER, 403, sesión persistente, login ADMIN, CRUD, mensajes y roles) con subtítulos por etapa. El video queda en `frontend/videos/*.webm`. Para ir más lento: `PAUSA_MS=3000 npm run video`.

Si el backend está en otra URL, crea `frontend/.env` con `VITE_API_URL=http://IP:8080/api`.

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
