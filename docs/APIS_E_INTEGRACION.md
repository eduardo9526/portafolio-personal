# Documento de APIs e integración

Cómo se comunican el frontend (React) y el backend (Spring Boot) del Portafolio Javier.
El detalle de cada endpoint está en [DOCUMENTACION_API.md](DOCUMENTACION_API.md).

## 1. Arquitectura

```
┌──────────────────────────┐   HTTP + JSON (axios)          ┌───────────────────────────────────┐
│ Frontend React 19 + Vite │ ─────────────────────────────▶ │ Backend Spring Boot 3 (puerto 8080)│
│ puerto 5173              │  Authorization: Bearer <JWT>   │                                    │
│  componentes → services  │ ◀───────────────────────────── │ CORS → JwtAuthFilter →             │
│  → api.js (axios)        │        JSON / { error }        │ SecurityConfig → Controller →      │
└──────────────────────────┘                                │ Service → Repository (JPA)         │
                                                            └──────────────┬────────────────────┘
                                                                           │ JDBC
                                                            ┌──────────────▼────────────────────┐
                                                            │ MySQL (Laragon) localhost:3308     │
                                                            │ base portafolio_db                 │
                                                            └───────────────────────────────────┘
```

| Capa | Archivos | Responsabilidad |
|---|---|---|
| Vista (React) | `frontend/src/pages`, `frontend/src/components` | Mostrar datos, formularios y validación en JS |
| Servicios (frontend) | `frontend/src/services/index.js` | Una función por endpoint (`noticiasService.crear`, etc.) |
| Cliente HTTP | `frontend/src/services/api.js` | Instancia de axios, token, manejo de errores |
| Sesión | `frontend/src/auth/*` | Guarda el JWT, lo renueva y comparte el rol con Context API |
| Seguridad (backend) | `security/JwtAuthFilter.java`, `config/SecurityConfig.java` | Validar el token y aplicar permisos por URL |
| Controladores | `controller/*Controller.java` | Endpoints REST y códigos HTTP |
| Servicios (backend) | `service/*Service.java` | Reglas de negocio |
| Repositorios | `repository/*Repository.java` | Consultas a MySQL con Spring Data JPA |

## 2. Configuración de la conexión

| Dónde | Clave | Valor por defecto |
|---|---|---|
| Frontend | `VITE_API_URL` (archivo `frontend/.env`) | `http://localhost:8080/api` |
| Backend | `app.cors.origins` / `CORS_ORIGINS` | `http://localhost:5173,http://127.0.0.1:5173` |
| Backend | `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASS` | `localhost`, `3308`, `portafolio_db`, `root`, vacío |
| Backend | `JWT_SECRET` | **sin valor por defecto** (obligatoria, mínimo 32 caracteres) |
| Backend | `JWT_EXPIRATION_MS` | `3600000` (1 hora) |

**CORS:** el frontend (puerto 5173) y el backend (8080) son orígenes distintos. `SecurityConfig.corsConfigurationSource`
autoriza solo los orígenes de `app.cors.origins` y los métodos GET, POST, PUT, DELETE y OPTIONS.

## 3. Flujo de una petición (ejemplo: crear una noticia)

1. El ADMIN completa `NoticiaForm`. `validarNoticia()` revisa los datos; si hay errores, **no se llama a la API**.
2. `noticiasService.crear(datos)` llama a `apiFetch('/noticias', { method: 'POST', body })`.
3. El **interceptor de request** de axios lee la sesión (`loadSession`) y agrega `Authorization: Bearer <token>`.
4. Spring Boot: CORS permite el origen → `JwtAuthFilter` valida firma y expiración, busca al usuario en la BD y registra su rol
   **actual** → `SecurityConfig` exige `ROLE_ADMIN` para `POST /api/noticias`.
5. `NoticiaController.crear` valida el cuerpo con `@Valid` (400 si falla) → `NoticiaService.crear` pone la fecha y el autor
   (tomado del token) → `NoticiaRepository.save` hace el `INSERT` en MySQL.
6. Respuesta **201** con la noticia en JSON. El formulario navega a `/admin` y el panel vuelve a pedir la lista (`GET`).
7. Si algo falla, el backend responde `{ "error": "..." }`; el **interceptor de response** lo convierte en `ApiError`
   y el componente lo muestra en una alerta.

## 4. Operaciones CRUD integradas

| Recurso | Create | Read | Update | Delete | Pantalla |
|---|---|---|---|---|---|
| Noticias | POST /noticias | GET /noticias, /noticias/{id}, /noticias/categorias | PUT /noticias/{id} | DELETE /noticias/{id} | Inicio, Categorías, Detalle, Panel → Noticias, NoticiaForm |
| Proyectos | POST /proyectos | GET /proyectos, /proyectos/{id} | PUT /proyectos/{id} | DELETE /proyectos/{id} | Inicio, Panel → Proyectos, ProyectoForm |
| Mensajes | POST /mensajes | GET /mensajes, /mensajes/mios | – | DELETE /mensajes/{id} | Contacto, Mi cuenta, Panel → Mensajes |
| Usuarios | POST /auth/register | GET /usuarios, /auth/me | PUT /usuarios/{id}/rol | DELETE /usuarios/{id} | Registro, Mi cuenta, Panel → Usuarios y roles |

## 5. Autenticación entre frontend y backend

```
Login ──POST /auth/login──▶ AuthService: BCrypt + JwtService.generarToken
   ◀── { token, username, rol, expiraEnMs }
AuthProvider guarda { token, username, rol } en localStorage (nunca la contraseña)
Cada petición ── Authorization: Bearer <token> ──▶ JwtAuthFilter (firma + expiración + rol actual en BD)
2 min antes de vencer ──POST /auth/refresh──▶ token nuevo con el rol actual
401 con sesión ──▶ interceptor de axios ──▶ AuthProvider cierra la sesión y muestra "Tu sesión expiró"
```

- **Persistencia:** al recargar la página `loadSession()` recupera la sesión si el token no venció.
- **Restricción en el frontend:** `ProtectedRoute` (sin sesión → `/login`; sin rol → `/no-autorizado`), `SoloRol` y el menú.
  Es solo para la experiencia del usuario: la protección real la hace el backend.
- **Cambio de rol o eliminación:** el backend lo aplica en la siguiente petición (403 o 401).
  En la interfaz del usuario afectado, el menú se actualiza cuando se renueva el token (`/auth/refresh` devuelve el rol actual)
  o cuando recibe un 401 (la sesión se cierra). "Mi cuenta" siempre muestra el rol actual porque lo pide a `/auth/me`.

## 6. Manejo de errores en la integración

| Situación | Backend | Frontend |
|---|---|---|
| Datos inválidos | 400 `{ error: "campo: motivo" }` | Normalmente no ocurre: la validación JS lo bloquea antes. Si ocurre, alerta roja |
| Sin sesión / token vencido | 401 | Cierra la sesión y avisa en el login |
| Rol insuficiente | 403 | Alerta con "No tienes permisos..."; las rutas ya están protegidas por `ProtectedRoute` |
| No existe | 404 | "Artículo no encontrado." u otro mensaje |
| Backend apagado | – | `ApiError(0)`: "No se pudo conectar con el servidor..." |

## 7. Evidencia de la integración

- **Pruebas del backend** (`mvn test`, 30 pruebas): CRUD, 401/403 y validaciones con MockMvc (ver [COBERTURA_TESTING.md](COBERTURA_TESTING.md)).
- **Pruebas del frontend** (`npm test`, 120 pruebas): cada servicio llama al endpoint y método correctos (`api.spec.js`)
  y cada pantalla reacciona a respuestas exitosas y con error (API simulada).
- **Recorrido real** frontend + backend: `frontend/e2e/capturas-manual.mjs` (Playwright) registra un usuario, envía un mensaje,
  inicia sesión como ADMIN y crea, edita y elimina una noticia. Capturas en [capturas/](capturas/).
  Se ejecutó el 06-12-2026 con el backend en perfil H2 (base en memoria).
- [COMPLETAR] Evidencia con MySQL de Laragon: captura de HeidiSQL con las tablas y los datos creados desde el frontend.
