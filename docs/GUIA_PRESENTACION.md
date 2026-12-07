# Guía para la Evaluación Final Transversal (DSY1104)

Qué mostrar y qué decir en cada indicador de la pauta de la EFT, con los archivos exactos del proyecto.
La presentación es en modalidad **defensa**: el docente pregunta y hay que justificar con lenguaje técnico.

| Indicador (encargo / presentación) | Peso encargo | Peso presentación |
|---|:-:|:-:|
| IE1.1.1 / IE1.1.2 · HTML y CSS | 4% | 5% |
| IE1.2.1 / IE1.2.2 · Validación de formularios en JS | 4% | 5% |
| IE1.3.1 / IE1.3.2 · Repositorio colaborativo | 5% | 7% |
| IE2.1.1 / IE2.1.2 · Frontend React y responsividad | 6% | 9% |
| IE2.3.1 / IE2.3.2 · Proceso de testeo (Jasmine y Karma) | 5% | 7% |
| IE3.1.1 / IE3.1.2 · Backend con base de datos | 6% | 10% |
| IE3.2.1 / IE3.2.2 · Integración REST (CRUD) | 6% | 9% |
| IE3.3.1 / IE3.3.2 · Autenticación, roles y JWT | 4% | 8% |

Antes de empezar: Laragon iniciado, `JWT_SECRET` configurada (ver README), backend (`1-iniciar-backend.bat`)
y frontend (`2-iniciar-frontend.bat`) corriendo.

---

## IE1.1 · Contenido web con HTML5 y CSS actual

**Mostrar:** `frontend/src/App.jsx`, `frontend/src/pages/Inicio.jsx`, `frontend/src/components/Footer.jsx`,
`frontend/src/components/VideoPresentacion.jsx`, `frontend/src/index.css`. En el navegador: F12 → Elements.

**Explicar:**
- Estructura semántica: `<header>` (menú), `<nav>` (menú, filtro de categorías y enlaces del pie), `<main>` (contenido de cada página),
  `<section>` (cada bloque con su título), `<article>` (cada noticia, proyecto y mensaje), `<footer>` informativo y `<time>` en las fechas.
- Video embebido con `<video controls>` y `<track kind="captions" srclang="es">` (subtítulos WebVTT): es una grabación real de la app
  hecha con `frontend/e2e/grabar-video.mjs`, que genera el video y los subtítulos sincronizados.
- Cada página tiene un `<h1>` y las secciones usan `<h2>`/`<h3>` en orden (accesibilidad y lectores de pantalla).
- Hipervínculos funcionales entre páginas con `Link` de React Router (Inicio, Categorías, Detalle, Login, Registro, Mi cuenta, Panel).
- Imágenes con `alt` descriptivo; video embebido en `<iframe>` con `title`, dentro de `<figure>` + `<figcaption>` y contenedor `ratio-16x9`.
- **CSS externo:** `index.css` se carga después de Bootstrap. Usa variables (`:root { --color-primario }`), `:focus-visible`,
  media queries para celular y `prefers-reduced-motion`. **No hay estilos en línea** (`style=`) en los componentes.

## IE1.2 · Validación de formularios en JavaScript

**Mostrar:** `frontend/src/utils/validaciones.js`, `frontend/src/hooks/useFormulario.js`, `pages/Registro.jsx`, `components/Contacto.jsx`.

**Explicar:**
- Funciones propias (`validarRegistro`, `validarContacto`, `validarNoticia`, `validarProyecto`, `validarLogin`) que devuelven
  `{ campo: 'mensaje' }`. Si el objeto está vacío, el formulario es válido.
- `<Form noValidate>`: el navegador no muestra sus globos; JavaScript decide. Si hay errores, `handleSubmit` hace `return`
  y **no se llama a la API**.
- Mensajes claros **bajo cada campo** (`isInvalid` + `Form.Control.Feedback`), enlazados con `aria-describedby`.
  Después del primer intento se revalida mientras el usuario escribe.
- Etiquetas asociadas (`controlId` → `<label for>`), `autoComplete` (`username`, `new-password`, `email`, `name`, `url`),
  sugerencias con `<datalist>` (dominios de correo y categorías) y botones de tecnologías sugeridas.
- **Coherencia con el backend:** los mismos límites están en `@Size`, `@Pattern` y `@Email` (`RegisterRequest`, `Mensaje`, `Noticia`, `Proyecto`).
  Demo: registrarse con "mi usuario" o con contraseñas distintas.

## IE1.3 · Repositorio colaborativo

**Mostrar:** `git log --oneline --graph --all` y la pestaña *Commits* / *Insights → Contributors* de GitHub.

**Explicar:**
- Commits con mensajes descriptivos en español, uno por cambio.
- Trabajo en rama (`mejoras-eft`) y pull request hacia `main`.
- Repositorios públicos separados, con el historial y los autores originales:
  https://github.com/Diego-munoz-hormazabal/portafolio-frontend y https://github.com/Diego-munoz-hormazabal/portafolio-backend
  (ver `docs/REPOSITORIOS_SEPARADOS.md`).
- [COMPLETAR] Cómo se repartieron las tareas entre los integrantes y quién hizo qué.

## IE2.1 · Frontend con React y responsividad

**Mostrar:** `App.jsx` (rutas), `components/Noticias.jsx` (props + estado), `auth/AuthProvider.jsx` (Context API). Probar con F12 → modo dispositivo.

**Explicar:**
- Componentes con **props** (ej. `<Noticias titulo limite />`, `<Proyectos colorBadge />`, `<Footer nombre github />`) y **estado** (`useState`, `useEffect`).
- Hooks propios: `useAuth` (sesión) y `useFormulario` (formularios).
- Responsividad con la grilla de Bootstrap (`col-sm-6 col-lg-4`), `Navbar expand="lg"` (menú hamburguesa en celular),
  tablas `responsive` y media queries propias. Revisado en 375 px (celular), 768 px (tablet) y 1280 px (escritorio) sin desborde horizontal.

## IE2.3 · Proceso de testeo con Jasmine y Karma

**Mostrar:** `frontend/karma.conf.cjs`, `src/tests/index.spec.js`, un spec (ej. `Registro.spec.jsx`), ejecutar `npm test` y abrir
`frontend/coverage/html/index.html`. Documento: `docs/COBERTURA_TESTING.md`.

**Explicar:**
- **Jasmine** = framework para escribir pruebas (`describe`, `it`, `expect`, `spyOn`). **Karma** = ejecutor que las corre en Chrome real (ChromeHeadless).
- Patrón **AAA**: preparar (render + spies), actuar (escribir, hacer clic, enviar) y verificar (`expect` sobre el DOM).
- **Spies** (`spyOn(noticiasService, 'listar').and.resolveTo([...])`) y **mocks** (contexto de auth falso, adapter de axios falso)
  para no depender del backend.
- Casos de éxito, error y validación; pruebas de roles (menú, rutas protegidas, `SoloRol`) y de sesión (persistencia, renovación).
- Cobertura con **karma-coverage** + istanbul. [COMPLETAR con la cifra final del reporte] — ver `docs/COBERTURA_TESTING.md`.
- Backend: `mvn test` (JUnit + MockMvc) prueba 401, 403, roles, CRUD y validaciones.

## IE3.1 · Backend con conexión a base de datos

**Mostrar:** `backend/src/main/resources/application.properties` y HeidiSQL (Laragon) con las tablas.

**Explicar:**
- Conexión a **MySQL de Laragon** (`localhost:3308`, usuario `root`, base `portafolio_db`). Con `createDatabaseIfNotExist=true`
  la BD se crea sola y con `ddl-auto=update` Hibernate crea/actualiza las tablas desde las entidades.
- **Modelos (`model/`)**: `Usuario`, `Noticia`, `Proyecto`, `Mensaje`, enum `Rol`.
  - Relación **1 a N**: `Proyecto` → `proyecto_tecnologias` (`@ElementCollection`).
  - Relación **N a 1**: `Mensaje` → `Usuario` (`@ManyToOne`, columna `usuario_id`).
- **Capas:** `Controller` (HTTP) → `Service` (reglas de negocio) → `Repository` (JPA).
- **Reglas de negocio** (`service/`): el registro siempre da rol **USER**; fecha y autor de la noticia los pone el servidor;
  un ADMIN no puede cambiar su rol ni borrarse; siempre queda al menos un ADMIN; al borrar un usuario sus mensajes quedan anónimos;
  contraseñas con **BCrypt**.
- `spring.jpa.show-sql=true` muestra en consola el SQL ejecutado.

## IE3.2 · Integración backend–frontend por REST (CRUD) y Swagger

**Mostrar:** http://localhost:8080/swagger-ui.html, `frontend/src/services/api.js` y `services/index.js`, F12 → Network.

**Explicar:**
- Verbos HTTP: `GET` (leer), `POST` (crear → 201), `PUT` (actualizar), `DELETE` (eliminar → 204).
- CRUD completo de **noticias** y **proyectos** desde el panel admin; mensajes (crear / listar / eliminar / mis mensajes); usuarios (listar / cambiar rol / eliminar).
- Flujo: componente → servicio → **axios** (interceptor agrega `Authorization: Bearer`) → Spring Boot (CORS → `JwtAuthFilter` → `SecurityConfig`
  → Controller → Service → Repository → MySQL) → JSON → `useState` → React vuelve a dibujar.
- Errores uniformes `{ "error": "..." }` (`GlobalExceptionHandler`) que el frontend muestra en alertas.
- Documentos: `docs/DOCUMENTACION_API.md` y `docs/APIS_E_INTEGRACION.md`.

## IE3.3 · Autenticación, roles y JWT

**Mostrar:** `security/JwtService.java`, `security/JwtAuthFilter.java`, `config/SecurityConfig.java`, `auth/AuthProvider.jsx`,
`components/ProtectedRoute.jsx`. Pegar un token en https://jwt.io.

**Explicar:**
- **Generación:** `AuthService.login` compara la clave con BCrypt y firma un JWT (HS256) con `sub`, `rol`, `iat`, `exp` (1 hora).
  La clave sale de la variable de entorno `JWT_SECRET` (no está escrita en el código; mínimo 32 caracteres).
- **Verificación:** `JwtAuthFilter` valida firma y expiración y **consulta el rol actual en la BD**: si un ADMIN degrada o elimina a alguien,
  pierde los permisos en la siguiente petición (403 / 401), sin esperar a que venza el token.
- **Renovación:** `POST /api/auth/refresh`; el frontend la pide sola 2 minutos antes del vencimiento.
- **Sesión persistente:** `{ token, username, rol }` en `localStorage` (nunca la contraseña); al recargar se restaura. Un 401 con sesión la cierra.
- **Restricción en frontend:** `ProtectedRoute` (login / 403), `SoloRol` (botones) y menú según rol. La seguridad real está en el backend.
- Sin token → **401**; con token pero sin rol → **403** (probado en `SeguridadRolesTest`).

---

## Guion sugerido de la demostración (≈ 10 minutos)

| Min | Qué hacer | Indicador |
|---|---|---|
| 0:00 | Repositorio en GitHub: commits, ramas, contribuidores | IE1.3 |
| 1:00 | Inicio en escritorio y en modo celular (F12); mostrar `<header>/<main>/<section>/<footer>` y el video | IE1.1, IE2.1 |
| 2:30 | Registro con datos inválidos → mensajes bajo cada campo; luego registro correcto | IE1.2 |
| 3:30 | `npm test` → 120+ pruebas en verde y reporte de cobertura | IE2.3 |
| 4:30 | HeidiSQL: tablas y relaciones; consola del backend con SQL | IE3.1 |
| 5:30 | Swagger: login admin → Authorize → crear noticia (201); token USER → 403; sin token → 401 | IE3.2, IE3.3 |
| 7:00 | Panel admin: crear/editar/eliminar noticia y proyecto; F12 → Network | IE3.2 |
| 8:00 | Degradar a un usuario y mostrar que pierde el acceso al instante; F5 mantiene la sesión | IE3.3 |
| 9:00 | jwt.io: payload del token; explicar firma y `JWT_SECRET` | IE3.3 |
