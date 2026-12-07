# Documento de cobertura del testing

Proyecto: Portafolio Javier (frontend React + backend Spring Boot)
Fecha de la medición: 06-12-2026 · Rama: `mejoras-eft`

> Las cifras de este documento salen del reporte generado por `npm test` (karma-coverage) y de los
> reportes de Surefire de `mvn test`. Para actualizarlas, vuelve a ejecutar ambos comandos.

## 1. Herramientas

| Herramienta | Para qué se usa |
|---|---|
| **Jasmine 5** | Framework de pruebas: `describe`, `it`, `expect`, `spyOn`, `jasmine.createSpy`, `jasmine.clock` |
| **Karma 6** | Ejecutor: abre Chrome sin ventana (ChromeHeadless), carga las pruebas y muestra el resultado |
| **karma-esbuild** | Compila JSX y une cada prueba con sus imports en un bundle |
| **karma-coverage + babel-plugin-istanbul** | Mide qué líneas del código de `src/` se ejecutaron durante las pruebas |
| **@testing-library/react** | Renderiza componentes y busca elementos como lo haría un usuario (por etiqueta, rol o texto) |
| **JUnit 5 + MockMvc** (backend) | Pruebas de la API con Spring Boot y base H2 en memoria |

Configuración: `frontend/karma.conf.cjs`. Punto de entrada: `frontend/src/tests/index.spec.js`.

## 2. Cómo ejecutar

```bash
cd frontend
npm test                      # 120 pruebas + reporte de cobertura
# reporte HTML: frontend/coverage/html/index.html

cd backend
mvn test                      # 30 pruebas (no necesita Laragon ni JWT_SECRET)
```

## 3. Resultado del frontend

**120 pruebas ejecutadas, 120 exitosas, 0 fallidas** (Chrome Headless 158).

| Métrica | Cubierto / Total | Porcentaje |
|---|---|---|
| Líneas | 417 / 438 | **95,20 %** |
| Sentencias | 469 / 493 | 95,13 % |
| Ramas (if / ternarios) | 282 / 297 | 94,94 % |
| Funciones | 157 / 173 | 90,75 % |

Antes de este trabajo, con Vitest, había 13 pruebas y la cobertura de líneas medida con Karma era de **16 %**
(incluyendo todos los archivos de `src/`).

Para que la cifra sea honesta, `index.spec.js` importa `App.jsx`: así **todos** los archivos de `src/` entran
al reporte, aunque no tengan pruebas propias. Solo se excluyen `main.jsx` (arranque) y las propias pruebas.

### Cobertura por archivo (líneas)

| Archivo | Líneas | Líneas sin cubrir |
|---|---|---|
| App.jsx | 100 % | – |
| auth/AuthContext.js | 100 % | – |
| auth/AuthProvider.jsx | 89,47 % | 62-64 (cierre de sesión ante un 401 global), 80 (`limpiarAviso`) |
| auth/session.js | 88,23 % | 45-46 (JSON corrupto en localStorage) |
| auth/useAuth.js | 100 % | – |
| components/Contacto.jsx | 100 % | – |
| components/CustomNavbar.jsx | 66,66 % | 16-17 (clic en "Cerrar sesión") |
| components/Estado.jsx | 100 % | – |
| components/Footer.jsx | 100 % | – |
| components/Introduccion.jsx | 50 % | 29 (clic en el ícono de contacto) |
| components/Noticias.jsx | 100 % | – |
| components/ProtectedRoute.jsx | 100 % | – |
| components/Proyectos.jsx | 100 % | – |
| components/SoloRol.jsx | 100 % | – |
| components/VideoPresentacion.jsx | 100 % | – |
| config/sitio.js | 100 % | – |
| hooks/useFormulario.js | 100 % | – |
| pages/Categorias.jsx | 100 % | – |
| pages/DetalleNoticia.jsx | 100 % | – |
| pages/Inicio.jsx | 100 % | – |
| pages/Login.jsx | 100 % | – |
| pages/MiCuenta.jsx | 100 % | – |
| pages/NoAutorizado.jsx | 100 % | – |
| pages/NoEncontrado.jsx | 100 % | – |
| pages/Registro.jsx | 100 % | – |
| pages/admin/DashboardAdmin.jsx | 97,5 % | 74 (cerrar la alerta de aviso) |
| pages/admin/NoticiaForm.jsx | 100 % | – |
| pages/admin/ProyectoForm.jsx | 100 % | – |
| services/api.js | 100 % | – |
| services/index.js | 59,25 % | algunos atajos de servicio no se llaman directamente |
| utils/validaciones.js | 100 % | – |
| utils/video.js | 100 % | – |

## 4. Qué se prueba (frontend)

| Archivo de prueba | N° | Qué verifica |
|---|:-:|---|
| `session.spec.js` | 6 | Decodificar JWT, token expirado, guardar y recuperar sesión, no guardar contraseña |
| `ProtectedRoute.spec.jsx` | 4 | Sin sesión → login; USER → 403 en /admin; USER entra a Mi cuenta; ADMIN entra al panel |
| `CustomNavbar.spec.jsx` | 3 | Menú según rol (visitante, USER, ADMIN) |
| `api.spec.js` | 10 | Token en el header, errores → `ApiError`, sin conexión, 401 cierra sesión, endpoints y métodos de cada servicio |
| `AuthProvider.spec.jsx` | 10 | Login, registro, logout, persistencia al recargar, renovación del token (éxito y fallo), `jasmine.clock` |
| `SoloRol.spec.jsx` | 3 | Mostrar/ocultar contenido según rol y `fallback` |
| `validaciones.spec.js` | 15 | Cada regla de validación (funciones puras) |
| `Login.spec.jsx` | 10 | Etiquetas y autocompletar, redirección por rol y a la página pedida, error del backend, validación, sin credenciales en pantalla |
| `Registro.spec.jsx` | 5 | **Contraseñas distintas**, usuario inválido, éxito, usuario existente (409) |
| `Contacto.spec.jsx` | 6 | **Éxito, error y validación**, botón deshabilitado al enviar, sugerencias de correo |
| `NoticiaForm.spec.jsx` | 6 | Crear (POST), editar (PUT), validación, datalist de categorías, errores |
| `ProyectoForm.spec.jsx` | 6 | Tecnologías separadas por coma, editar, URL inválida, sugerencias, errores |
| `Noticias.spec.jsx` | 6 | Cargando, límite de noticias, recorte de texto, botón Editar solo ADMIN, vacío, error |
| `Proyectos.spec.jsx` | 3 | Badges con la prop `colorBadge`, imagen/enlace opcionales, error |
| `Categorias.spec.jsx` | 4 | Botones de categoría, filtro por clic, vacío, error |
| `DetalleNoticia.spec.jsx` | 4 | Lee `:id` de la URL, `<time>`, botón Editar (ADMIN), 404 y otros errores |
| `DashboardAdmin.spec.jsx` | 8 | Totales, eliminar con confirmación, cancelar, error 403, mensajes, cambio de rol, eliminar usuario, error de carga |
| `Paginas.spec.jsx` | 8 | Footer, Introducción, 403, 404, Mi cuenta y estructura semántica de `App` (header, nav, main, footer) |
| `Video.spec.jsx` | 3 | Conversión de URL de YouTube, iframe accesible y aviso sin URL |
| **Total** | **120** | |

### Técnicas usadas

- **Spy** (`spyOn(noticiasService, 'listar').and.resolveTo([...])`): reemplaza un método real por uno controlado
  y permite verificar si se llamó y con qué argumentos.
- **Mock**: objetos falsos que imitan una dependencia completa. Por ejemplo `crearAuthFalso()` (contexto de sesión)
  y un *adapter* falso de axios en `api.spec.js`. Ninguna prueba necesita el backend.
- **Eventos del DOM** con `fireEvent.change`, `fireEvent.click` y `fireEvent.submit`; verificación sobre el DOM
  (textos, clases `is-invalid`, atributos `href`, `autocomplete`, `datetime`).
- **Asincronía**: `findBy...` y el helper `esperarHasta()` (en Jasmine, `expect` no lanza un error, por eso `waitFor` necesita una condición que lance).
- **Reloj simulado** con `jasmine.clock()` para la renovación del token.

## 5. Resultado del backend (`mvn test`)

**30 pruebas, 0 fallas, 0 errores** (JUnit 5, H2 en memoria).

| Clase | N° | Qué verifica |
|---|:-:|---|
| `SeguridadApiTest` | 5 | Listado público, login correcto, renovación con y sin token, crear sin token (401) |
| `SeguridadRolesTest` | 11 | 401 (sin token, token alterado, clave incorrecta, usuario eliminado), 403 (USER en rutas ADMIN), registro siempre USER, 409, ADMIN no cambia su rol, **degradado pierde permisos al instante** |
| `CrudApiTest` | 3 | CRUD completo de noticias y proyectos (201/200/204/404) y mensajes anónimos y de usuario |
| `ValidacionApiTest` | 6 | 400 con usuario con espacios, contraseña corta, correo sin dominio, título corto, URL inválida; 201 con datos válidos |
| `JwtServiceTest` | 5 | Secreto vacío o corto, token válido, firma de otra clave, token expirado |

La cobertura de líneas del backend **no se mide** (no hay JaCoCo configurado). [COMPLETAR si el docente lo exige]

## 6. Limitaciones conocidas

- Las pruebas del frontend no hacen llamadas reales a la API (están simuladas a propósito). La integración real
  se comprobó con el script `frontend/e2e/capturas-manual.mjs` (Playwright), que recorre el sitio contra el backend.
- Las líneas sin cubrir de la tabla anterior son clics secundarios (cerrar sesión desde el menú, ícono de contacto)
  y casos poco frecuentes (localStorage corrupto).
