# Manual de usuario — Portafolio Javier

Guía para usar el sitio como **visitante**, **usuario registrado (USER)** y **administrador (ADMIN)**.

> Las capturas se generaron automáticamente con `frontend/e2e/capturas-manual.mjs` el 06-12-2026,
> con el backend en perfil H2 (datos de ejemplo). Con MySQL de Laragon el sitio se ve igual.

## 1. Requisitos para abrir el sitio

1. Laragon iniciado (MySQL en el puerto 3308).
2. Variable `JWT_SECRET` configurada una vez (ver README).
3. Doble clic en `1-iniciar-backend.bat` y luego en `2-iniciar-frontend.bat`.
4. Abrir http://localhost:5173 en el navegador.

El sitio se adapta a celular, tablet y computador. En pantallas pequeñas el menú se abre con el botón ☰.

## 2. Visitante (sin iniciar sesión)

### 2.1 Inicio
Muestra la presentación, las últimas 3 noticias, los proyectos, el video de presentación y el formulario de contacto.

![Inicio](capturas/01-inicio.png)
![Noticias en el inicio](capturas/02-inicio-noticias.png)
![Proyectos](capturas/03-inicio-proyectos.png)

### 2.2 Ver noticias por categoría
Menú **Categorías** → botones con cada categoría. "Todas" muestra todas las noticias.

![Categorías](capturas/05-categorias.png)
![Filtro aplicado](capturas/06-categorias-filtro.png)

### 2.3 Leer una noticia
Botón **Leer más** en cualquier noticia.

![Detalle de noticia](capturas/07-detalle-noticia.png)

### 2.4 Enviar un mensaje de contacto
Al final del inicio: completar **Nombre**, **Correo** y **Mensaje** y pulsar **Enviar mensaje**.
- Si algún dato no es válido, aparece un mensaje en rojo bajo el campo y no se envía nada.
- Al escribir el correo, el navegador sugiere dominios comunes (gmail.com, duocuc.cl...).
- El mensaje debe tener al menos 10 caracteres.

![Contacto](capturas/04-inicio-contacto.png)

### 2.5 Páginas protegidas
Si un visitante intenta entrar a una página que requiere sesión (por ejemplo `#/admin`), el sitio lo lleva al login.

![Redirección al login](capturas/08-ruta-protegida-redirige-login.png)

## 3. Crear una cuenta e iniciar sesión

### 3.1 Registrarse
Botón **Registrarse** (arriba a la derecha).
- **Usuario:** de 3 a 50 caracteres; solo letras, números, punto, guion o guion bajo (sin espacios).
- **Contraseña:** mínimo 4 caracteres. **Confirmar contraseña:** debe ser igual.
- Toda cuenta nueva tiene rol **USER**.

![Registro](capturas/10-registro.png)

### 3.2 Iniciar sesión
Botón **Iniciar sesión** → usuario y contraseña → **Ingresar**. Si los datos son incorrectos aparece un aviso.
Un USER llega a **Mi cuenta** y un ADMIN al **Panel Admin**.

![Error de login](capturas/09-login-error.png)
![Login](capturas/15-login-admin.png)

La sesión se mantiene al recargar la página y se renueva sola mientras se usa el sitio.
Para salir: botón **Cerrar sesión**.

![Sesión guardada en el navegador](capturas/14-sesion-localstorage.png)

## 4. Usuario registrado (USER)

### 4.1 Mi cuenta
Muestra el usuario, el rol, la fecha de registro, la hora en que vence la sesión y los mensajes enviados con sesión iniciada.

![Mensaje enviado con sesión](capturas/11-contacto-enviado-con-sesion.png)
![Mi cuenta](capturas/12-mi-cuenta-user.png)

### 4.2 Acceso denegado
Un USER no puede entrar al Panel Admin: el sitio muestra la página **403 · Acceso denegado**.

![403](capturas/13-user-acceso-denegado-403.png)

## 5. Administrador (ADMIN)

### 5.1 Panel de administración
Menú **Panel Admin**. Muestra el total de noticias, proyectos, mensajes y usuarios, y una pestaña para cada uno.

![Panel](capturas/16-admin-panel-noticias.png)

### 5.2 Noticias
- **+ Nueva noticia:** título (5 a 150 caracteres), categoría (elige una sugerida o escribe una nueva) y contenido (mínimo 10).
  La fecha y el autor se asignan solos.
- **Editar:** cambia los datos y pulsa **Guardar noticia**.
- **Eliminar:** pide confirmación antes de borrar.

![Crear noticia](capturas/17-admin-crear-noticia.png)
![Noticia creada](capturas/18-admin-noticia-creada.png)
![Editar noticia](capturas/19-admin-editar-noticia.png)
![Noticia eliminada](capturas/24-admin-noticia-eliminada.png)

### 5.3 Proyectos
**+ Nuevo proyecto:** título, descripción, tecnologías separadas por coma (o con los botones de sugerencias),
URL de imagen y URL del repositorio (deben comenzar con `https://`).

![Proyectos](capturas/20-admin-proyectos.png)
![Nuevo proyecto](capturas/21-admin-crear-proyecto.png)

### 5.4 Mensajes
Lista los mensajes de contacto, indicando si los envió un usuario registrado o un visitante anónimo. Se pueden eliminar.

![Mensajes](capturas/22-admin-mensajes.png)

### 5.5 Usuarios y roles
Permite cambiar el rol (USER ↔ ADMIN) o eliminar usuarios.
- No puedes cambiar tu propio rol ni eliminarte.
- Siempre debe quedar al menos un ADMIN.
- El cambio surte efecto de inmediato: un usuario degradado o eliminado pierde sus permisos en su siguiente acción.

![Usuarios y roles](capturas/23-admin-usuarios-roles.png)

## 6. Mensajes de error frecuentes

| Mensaje | Qué significa | Qué hacer |
|---|---|---|
| "No se pudo conectar con el servidor..." | El backend no está corriendo | Ejecutar `1-iniciar-backend.bat` |
| "Usuario o contraseña incorrectos" | Credenciales inválidas | Revisar los datos |
| "El usuario ya existe" | Nombre de usuario ocupado | Elegir otro |
| "Tu sesión expiró. Vuelve a iniciar sesión." | El token venció o la cuenta fue eliminada | Iniciar sesión otra vez |
| "No tienes permisos para realizar esta acción" | El rol no lo permite | Pedir acceso a un ADMIN |

## 7. Pendiente

- [COMPLETAR] Captura del video de presentación cuando exista la URL (`SITIO.video` en `frontend/src/config/sitio.js`).
- [COMPLETAR] Capturas en celular, si el docente las pide (en el navegador: F12 → modo dispositivo).
