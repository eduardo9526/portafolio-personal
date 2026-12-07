# Documentación de la API REST

API del Portafolio Javier. Backend: Spring Boot 3.3 (Java 17) · Base de datos: MySQL (Laragon, puerto 3308).

- URL base: `http://localhost:8080/api`
- Documentación interactiva (Swagger UI): `http://localhost:8080/swagger-ui.html`
- Especificación OpenAPI en JSON: `http://localhost:8080/v3/api-docs`
- Formato: JSON (`Content-Type: application/json`), codificación UTF-8.

## 1. Autenticación

1. `POST /api/auth/login` con usuario y contraseña → devuelve un **JWT**.
2. En cada petición protegida enviar el header: `Authorization: Bearer <token>`.
3. El token dura 1 hora (`app.jwt.expiration-ms`). Se renueva con `POST /api/auth/refresh` antes de que venza.
4. El token está firmado con HS256 y la clave de la variable de entorno `JWT_SECRET`.
5. En cada petición el servidor consulta el **rol actual** del usuario en la base de datos.

En Swagger: hacer login, copiar el `token`, pulsar **Authorize** y pegarlo.

## 2. Formato de errores

Todos los errores responden con el mismo formato:

```json
{ "error": "mensaje legible" }
```

| Código | Cuándo |
|---|---|
| 400 Bad Request | Datos inválidos. El mensaje indica campo y motivo, ej: `"titulo: debe tener entre 5 y 150 caracteres"` |
| 401 Unauthorized | Sin token, token inválido o expirado, usuario eliminado o credenciales incorrectas |
| 403 Forbidden | Token válido pero el rol no tiene permiso |
| 404 Not Found | El recurso no existe |
| 409 Conflict | El nombre de usuario ya existe |

## 3. Permisos

| Método | Endpoint | Público | USER | ADMIN |
|---|---|:-:|:-:|:-:|
| POST | /auth/login, /auth/register | ✅ | ✅ | ✅ |
| GET | /auth/me | ❌ 401 | ✅ | ✅ |
| POST | /auth/refresh | ❌ 401 | ✅ | ✅ |
| GET | /noticias, /noticias/{id}, /noticias/categorias | ✅ | ✅ | ✅ |
| POST / PUT / DELETE | /noticias, /noticias/{id} | ❌ 401 | ❌ 403 | ✅ |
| GET | /proyectos, /proyectos/{id} | ✅ | ✅ | ✅ |
| POST / PUT / DELETE | /proyectos, /proyectos/{id} | ❌ 401 | ❌ 403 | ✅ |
| POST | /mensajes | ✅ | ✅ (queda asociado) | ✅ |
| GET | /mensajes/mios | ❌ 401 | ✅ | ✅ |
| GET / DELETE | /mensajes, /mensajes/{id} | ❌ 401 | ❌ 403 | ✅ |
| GET / PUT / DELETE | /usuarios, /usuarios/{id}/rol, /usuarios/{id} | ❌ 401 | ❌ 403 | ✅ |

## 4. Endpoints

### 4.1 Autenticación (`/api/auth`)

#### `POST /api/auth/login`
Cuerpo:
```json
{ "username": "admin", "password": "1234" }
```
Respuesta 200:
```json
{ "token": "eyJhbGciOi...", "username": "admin", "rol": "ADMIN", "expiraEnMs": 3600000 }
```
Errores: 400 (campos vacíos), 401 `"Usuario o contraseña incorrectos"`.

#### `POST /api/auth/register`
Cuerpo:
```json
{ "username": "javier.dev", "password": "clave1" }
```
Reglas: usuario de 3 a 50 caracteres (letras, números, `.`, `-`, `_`); contraseña de 4 a 72.
El rol siempre es **USER** (aunque se envíe otro). Respuesta **201** con el mismo formato del login.
Errores: 400, 409 `"El usuario ya existe"`.

#### `POST /api/auth/refresh` 🔒
Sin cuerpo. Devuelve un token nuevo (formato del login) con el rol actual del usuario. Error: 401.

#### `GET /api/auth/me` 🔒
Respuesta 200:
```json
{ "id": 2, "username": "user", "rol": "USER", "fechaRegistro": "2026-12-06T22:17:10" }
```

### 4.2 Noticias (`/api/noticias`)

Objeto noticia:
```json
{ "id": 1, "titulo": "Certificación en Frontend JS Completada", "contenido": "...",
  "categoria": "Tecnología", "fecha": "2026-10-15", "autor": "admin" }
```
`fecha` y `autor` son de **solo lectura**: los pone el servidor (fecha actual y usuario del token).

| Método | Ruta | Descripción | Respuesta |
|---|---|---|---|
| GET | `/noticias?categoria=Tecnología` | Lista (más recientes primero). `categoria` es opcional | 200 `[noticia]` |
| GET | `/noticias/categorias` | Categorías existentes, ordenadas | 200 `["Cultura","Tecnología"]` |
| GET | `/noticias/{id}` | Una noticia | 200 / 404 |
| POST 🔒ADMIN | `/noticias` | Crear | 201 noticia / 400 / 401 / 403 |
| PUT 🔒ADMIN | `/noticias/{id}` | Actualizar título, contenido y categoría | 200 / 400 / 404 |
| DELETE 🔒ADMIN | `/noticias/{id}` | Eliminar | 204 / 404 |

Cuerpo para crear/actualizar: `{ "titulo": "...", "contenido": "...", "categoria": "Cultura" }`.
Reglas: título de 5 a 150, contenido de 10 a 4000, categoría de máximo 50 (si viene vacía se guarda "General").

### 4.3 Proyectos (`/api/proyectos`)

Objeto proyecto:
```json
{ "id": 1, "titulo": "Sistema de Gestión Académica", "descripcion": "...",
  "tecnologias": ["React", "Bootstrap"], "imagen": "https://...", "link": "https://github.com/..." }
```

| Método | Ruta | Descripción | Respuesta |
|---|---|---|---|
| GET | `/proyectos` | Lista | 200 |
| GET | `/proyectos/{id}` | Uno | 200 / 404 |
| POST 🔒ADMIN | `/proyectos` | Crear | 201 / 400 / 401 / 403 |
| PUT 🔒ADMIN | `/proyectos/{id}` | Actualizar | 200 / 400 / 404 |
| DELETE 🔒ADMIN | `/proyectos/{id}` | Eliminar | 204 / 404 |

Reglas: título de 3 a 150, descripción de máximo 2000, cada tecnología de máximo 50,
`imagen` y `link` opcionales que deben empezar con `http://` o `https://`.

### 4.4 Mensajes de contacto (`/api/mensajes`)

Objeto mensaje:
```json
{ "id": 7, "nombre": "Ana", "correo": "ana@correo.cl", "mensaje": "...", "fecha": "2026-12-06", "autor": "user" }
```
`autor` es el usuario que lo envió con sesión, o `null` si fue anónimo.

| Método | Ruta | Descripción | Respuesta |
|---|---|---|---|
| POST | `/mensajes` | Enviar (público; si hay token se asocia al usuario) | 201 / 400 |
| GET 🔒USER/ADMIN | `/mensajes/mios` | Mensajes enviados por el usuario del token | 200 |
| GET 🔒ADMIN | `/mensajes` | Todos los mensajes | 200 |
| DELETE 🔒ADMIN | `/mensajes/{id}` | Eliminar | 204 / 404 |

Reglas: nombre de 2 a 100, correo válido con dominio (máximo 150), mensaje de 10 a 4000.

### 4.5 Usuarios (`/api/usuarios`) — solo ADMIN

| Método | Ruta | Descripción | Respuesta |
|---|---|---|---|
| GET | `/usuarios` | Lista sin contraseñas `[{ id, username, rol, fechaRegistro }]` | 200 |
| PUT | `/usuarios/{id}/rol` | Cambia el rol. Cuerpo `{ "rol": "ADMIN" }` o `{ "rol": "USER" }` | 200 / 400 / 404 |
| DELETE | `/usuarios/{id}` | Elimina el usuario (sus mensajes quedan anónimos) | 204 / 400 / 404 |

Reglas de negocio (400): un ADMIN no puede cambiar su propio rol ni eliminarse, y siempre debe quedar al menos un ADMIN.
El cambio surte efecto **de inmediato**: con el mismo token, un usuario degradado recibe 403 y uno eliminado recibe 401.

## 5. Ejemplo con curl

```bash
TOKEN=$(curl -s -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" -d '{"username":"admin","password":"1234"}' | jq -r .token)

curl -X POST http://localhost:8080/api/noticias \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"titulo":"Nueva noticia","contenido":"Contenido de ejemplo","categoria":"Cultura"}'
```

Captura de Swagger UI: [capturas/25-swagger.png](capturas/25-swagger.png).
