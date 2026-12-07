# Especificación de Requisitos de Software (ERS)

**Proyecto:** Portafolio Javier — portafolio personal con noticias
**Asignatura:** DSY1104 Desarrollo Fullstack II — Evaluación Final Transversal
**Integrantes:** [COMPLETAR nombres y RUT]
**Docente:** [COMPLETAR]
**Versión:** 1.0 · **Fecha:** [COMPLETAR fecha de entrega]

> Este documento describe lo que el sistema **hace hoy** según el código del repositorio.
> Lo marcado con [COMPLETAR] debe llenarlo el equipo (datos del caso, del cliente o de la entrega).

## 1. Introducción

### 1.1 Propósito
Definir los requisitos funcionales y no funcionales del sitio web Portafolio Javier, una aplicación Full Stack
que muestra los proyectos y noticias de su autor, recibe mensajes de contacto y permite administrar el contenido.

### 1.2 Alcance
El sistema permite:
- A cualquier visitante: ver la presentación, noticias, proyectos y video, filtrar noticias por categoría y enviar mensajes.
- A usuarios registrados (rol USER): iniciar sesión y revisar los mensajes que enviaron.
- Al administrador (rol ADMIN): crear, editar y eliminar noticias y proyectos, gestionar mensajes y cambiar roles o eliminar usuarios.

Queda fuera del alcance: pagos, carga de archivos al servidor (las imágenes se indican por URL), recuperación de contraseña por correo.

### 1.3 Definiciones
| Término | Significado |
|---|---|
| JWT | JSON Web Token: credencial firmada que identifica al usuario en cada petición |
| ADMIN / USER | Roles del sistema |
| CRUD | Crear, leer, actualizar y eliminar registros |
| API REST | Interfaz HTTP con JSON que expone el backend |

### 1.4 Contexto del cliente
[COMPLETAR: descripción del caso aprobado por el docente — portafolio personal con noticias — y del "cliente" (autor del portafolio).]

## 2. Descripción general

### 2.1 Perspectiva del producto
Aplicación web de tres capas: frontend React 19 (Vite, React-Bootstrap), backend Spring Boot 3 (Java 17) con API REST,
y base de datos MySQL (Laragon). Arquitectura detallada en [APIS_E_INTEGRACION.md](APIS_E_INTEGRACION.md).

### 2.2 Usuarios
| Tipo | Descripción | Acceso |
|---|---|---|
| Visitante | Persona sin cuenta | Contenido público y contacto |
| USER | Persona registrada | Lo anterior + Mi cuenta (perfil e historial de mensajes) |
| ADMIN | Autor del portafolio | Todo, incluido el Panel de administración |

### 2.3 Restricciones
- Frontend en React con Bootstrap (diseño responsivo). Backend en Spring Boot con conexión a base de datos.
- Comunicación REST con JSON; endpoints documentados en Swagger.
- Pruebas unitarias del frontend con Jasmine y Karma.
- Autenticación con JWT y autorización por roles.

## 3. Requisitos funcionales

| ID | Requisito | Rol | Prioridad | Implementación |
|---|---|---|---|---|
| RF-01 | Mostrar la presentación del autor (foto, nombre, descripción, GitHub) | Todos | Alta | `Introduccion.jsx` |
| RF-02 | Listar las 3 noticias más recientes en el inicio | Todos | Alta | `Noticias.jsx`, `GET /api/noticias` |
| RF-03 | Filtrar noticias por categoría | Todos | Media | `Categorias.jsx`, `GET /api/noticias?categoria=` |
| RF-04 | Ver el detalle de una noticia | Todos | Alta | `DetalleNoticia.jsx`, `GET /api/noticias/{id}` |
| RF-05 | Listar proyectos con tecnologías, imagen y enlace | Todos | Alta | `Proyectos.jsx`, `GET /api/proyectos` |
| RF-06 | Mostrar un video de presentación embebido | Todos | Media | `VideoPresentacion.jsx` ([COMPLETAR] URL del video) |
| RF-07 | Enviar un mensaje de contacto validado | Todos | Alta | `Contacto.jsx`, `POST /api/mensajes` |
| RF-08 | Registrarse (siempre con rol USER) | Visitante | Alta | `Registro.jsx`, `POST /api/auth/register` |
| RF-09 | Iniciar y cerrar sesión | Todos | Alta | `Login.jsx`, `POST /api/auth/login` |
| RF-10 | Mantener la sesión al recargar y renovar el token antes de que venza | USER/ADMIN | Alta | `AuthProvider.jsx`, `POST /api/auth/refresh` |
| RF-11 | Ver el perfil y los mensajes propios | USER/ADMIN | Media | `MiCuenta.jsx`, `GET /api/auth/me`, `GET /api/mensajes/mios` |
| RF-12 | Crear, editar y eliminar noticias | ADMIN | Alta | `NoticiaForm.jsx`, `DashboardAdmin.jsx` |
| RF-13 | Crear, editar y eliminar proyectos | ADMIN | Alta | `ProyectoForm.jsx`, `DashboardAdmin.jsx` |
| RF-14 | Ver y eliminar mensajes de contacto | ADMIN | Media | `DashboardAdmin.jsx`, `/api/mensajes` |
| RF-15 | Listar usuarios, cambiar su rol y eliminarlos | ADMIN | Media | `DashboardAdmin.jsx`, `/api/usuarios` |
| RF-16 | Restringir páginas y botones según el rol | Todos | Alta | `ProtectedRoute.jsx`, `SoloRol.jsx`, `CustomNavbar.jsx` |

## 4. Reglas de negocio

| ID | Regla | Dónde se aplica |
|---|---|---|
| RN-01 | Todo usuario registrado desde la web recibe el rol USER | `AuthService.registrar` |
| RN-02 | La fecha y el autor de una noticia los asigna el servidor (autor = usuario del token) | `NoticiaService.crear` |
| RN-03 | Una noticia sin categoría queda como "General" | `NoticiaService` |
| RN-04 | Un ADMIN no puede cambiar su propio rol ni eliminar su cuenta | `UsuarioService` |
| RN-05 | Siempre debe existir al menos un ADMIN | `UsuarioService` |
| RN-06 | Al eliminar un usuario, sus mensajes se conservan como anónimos | `UsuarioService.eliminar` |
| RN-07 | Un mensaje enviado con sesión queda asociado al usuario | `MensajeService` |
| RN-08 | Los permisos se basan en el rol actual guardado en la BD (un cambio de rol surte efecto de inmediato) | `JwtAuthFilter` |

## 5. Validaciones de datos (frontend y backend)

| Campo | Regla |
|---|---|
| Usuario | Obligatorio, 3 a 50 caracteres, solo letras, números, `.`, `-`, `_` |
| Contraseña | Obligatoria, 4 a 72 caracteres; confirmación igual |
| Nombre (contacto) | Obligatorio, 2 a 100 caracteres |
| Correo | Obligatorio, formato `nombre@dominio.ext`, máximo 150 |
| Mensaje | Obligatorio, 10 a 4000 caracteres |
| Título de noticia | Obligatorio, 5 a 150 · Contenido: 10 a 4000 · Categoría: máximo 50 |
| Título de proyecto | Obligatorio, 3 a 150 · Descripción: máximo 2000 · Tecnología: máximo 50 c/u |
| URL de imagen / repositorio | Opcional; si se indica, debe comenzar con `http://` o `https://` |

Frontend: `frontend/src/utils/validaciones.js`. Backend: anotaciones `@NotBlank`, `@Size`, `@Email`, `@Pattern`.

## 6. Requisitos no funcionales

| ID | Tipo | Requisito | Cómo se cumple |
|---|---|---|---|
| RNF-01 | Seguridad | Contraseñas guardadas con hash | BCrypt (`SecurityConfig.passwordEncoder`) |
| RNF-02 | Seguridad | Autenticación sin estado con JWT firmado (HS256), duración de 1 hora | `JwtService`; clave en `JWT_SECRET` (sin valor por defecto) |
| RNF-03 | Seguridad | 401 sin autenticación, 403 sin permiso | `SecurityConfig` |
| RNF-04 | Seguridad | El navegador no guarda la contraseña | `session.js` guarda solo token, usuario y rol |
| RNF-05 | Usabilidad | Mensajes de error claros bajo cada campo | `useFormulario` + `Form.Control.Feedback` |
| RNF-06 | Responsividad | Uso correcto en celular (375 px), tablet (768 px) y escritorio (1280 px) | Grilla de Bootstrap y `index.css`; revisado sin desborde horizontal |
| RNF-07 | Accesibilidad | HTML semántico, etiquetas asociadas, `alt` en imágenes, `title` en el video, foco visible | Componentes y `index.css` |
| RNF-08 | Mantenibilidad | Pruebas automáticas del frontend con cobertura ≥ 70 % de líneas | 120 pruebas, 95,2 % ([COBERTURA_TESTING.md](COBERTURA_TESTING.md)) |
| RNF-09 | Interoperabilidad | API REST documentada | Swagger UI y [DOCUMENTACION_API.md](DOCUMENTACION_API.md) |
| RNF-10 | Portabilidad | Configuración por variables de entorno | `VITE_API_URL`, `DB_*`, `JWT_SECRET`, `CORS_ORIGINS` |

## 7. Modelo de datos

| Tabla | Campos principales | Relaciones |
|---|---|---|
| `usuarios` | id, username (único), password (BCrypt), rol (ADMIN/USER), fecha_registro | 1 usuario → N mensajes |
| `noticias` | id, titulo, contenido, categoria, fecha, autor | – |
| `proyectos` | id, titulo, descripcion, imagen, link | 1 proyecto → N tecnologías |
| `proyecto_tecnologias` | proyecto_id, tecnologia | N a 1 con `proyectos` |
| `mensajes` | id, nombre, correo, mensaje, fecha, usuario_id (nullable) | N a 1 con `usuarios` |

Script de creación: `database/portafolio.sql`. Hibernate también crea las tablas (`ddl-auto=update`).

## 8. Criterios de aceptación (resumen)

- Un visitante puede navegar todas las páginas públicas y enviar un mensaje válido; con datos inválidos el envío se bloquea.
- Un USER no puede entrar al Panel Admin (403 en el frontend y en la API).
- Un ADMIN puede completar el CRUD de noticias y proyectos y verlo reflejado en el sitio público.
- Al recargar la página la sesión se mantiene; al vencer el token se cierra con un aviso.
- `npm test` y `mvn test` terminan sin fallas.
