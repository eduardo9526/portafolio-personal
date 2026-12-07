/**
 * Validaciones de formularios en JavaScript (sin librerías).
 *
 * Cada función "validarX(datos)" recibe los valores del formulario y devuelve un objeto
 * { campo: 'mensaje de error' } SOLO con los campos que tienen problemas.
 * Si el objeto está vacío, el formulario es válido y se puede enviar.
 *
 * Los límites (LIMITES) son los mismos que valida el backend con @NotBlank, @Size,
 * @Email y @Pattern, para que el usuario vea el error antes de llamar a la API.
 */

export const LIMITES = {
  usuario: { min: 3, max: 50 },
  password: { min: 4, max: 72 }, // BCrypt solo usa los primeros 72 caracteres
  nombre: { min: 2, max: 100 },
  correo: { max: 150 },
  mensaje: { min: 10, max: 4000 },
  tituloNoticia: { min: 5, max: 150 },
  contenidoNoticia: { min: 10, max: 4000 },
  categoria: { max: 50 },
  tituloProyecto: { min: 3, max: 150 },
  descripcion: { max: 2000 },
  tecnologia: { max: 50 },
  url: { max: 1000 },
};

// Expresiones regulares (las mismas que usa el backend)
export const PATRON_USUARIO = /^[a-zA-Z0-9._-]+$/;
export const PATRON_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const PATRON_URL = /^https?:\/\/\S+$/;

/** Devuelve true si el texto está vacío o solo tiene espacios. */
export const estaVacio = (valor) => !valor || String(valor).trim() === '';

/**
 * Revisa un texto obligatorio con largo mínimo y máximo.
 * Devuelve el mensaje de error o '' si está bien.
 */
export function validarTexto(valor, etiqueta, { min = 0, max = Infinity, obligatorio = true } = {}) {
  const texto = (valor || '').trim();
  if (!texto) return obligatorio ? `${etiqueta} es obligatorio.` : '';
  if (texto.length < min) return `${etiqueta} debe tener al menos ${min} caracteres.`;
  if (texto.length > max) return `${etiqueta} no puede superar los ${max} caracteres.`;
  return '';
}

/** URL opcional: si viene, debe empezar con http:// o https:// */
export function validarUrl(valor, etiqueta) {
  if (estaVacio(valor)) return '';
  if (valor.trim().length > LIMITES.url.max) return `${etiqueta} es demasiado larga.`;
  return PATRON_URL.test(valor.trim()) ? '' : `${etiqueta} debe comenzar con http:// o https://`;
}

/** Quita los campos sin error para que el objeto solo tenga errores reales. */
function soloErrores(errores) {
  return Object.fromEntries(Object.entries(errores).filter(([, msg]) => msg));
}

/** true si el objeto de errores está vacío. */
export const esValido = (errores) => Object.keys(errores).length === 0;

// ---------------------------------------------------------------------------
// Validaciones por formulario
// ---------------------------------------------------------------------------

/** Login: solo exige que ambos campos estén completos. */
export function validarLogin({ username, password }) {
  return soloErrores({
    username: estaVacio(username) ? 'Ingresa tu usuario.' : '',
    password: estaVacio(password) ? 'Ingresa tu contraseña.' : '',
  });
}

/** Registro: usuario con formato válido, contraseña con largo válido y confirmación igual. */
export function validarRegistro({ username, password, confirmar }) {
  let errorUsuario = validarTexto(username, 'El usuario', LIMITES.usuario);
  if (!errorUsuario && !PATRON_USUARIO.test(username.trim())) {
    errorUsuario = 'Usa solo letras, números, punto, guion o guion bajo (sin espacios).';
  }

  let errorPassword = '';
  if (estaVacio(password)) errorPassword = 'La contraseña es obligatoria.';
  else if (password.length < LIMITES.password.min) errorPassword = `La contraseña debe tener al menos ${LIMITES.password.min} caracteres.`;
  else if (password.length > LIMITES.password.max) errorPassword = `La contraseña no puede superar los ${LIMITES.password.max} caracteres.`;

  let errorConfirmar = '';
  if (estaVacio(confirmar)) errorConfirmar = 'Repite la contraseña.';
  else if (confirmar !== password) errorConfirmar = 'Las contraseñas no coinciden.';

  return soloErrores({ username: errorUsuario, password: errorPassword, confirmar: errorConfirmar });
}

/** Contacto: nombre, correo con formato válido y mensaje con largo mínimo. */
export function validarContacto({ nombre, correo, mensaje }) {
  let errorCorreo = '';
  if (estaVacio(correo)) errorCorreo = 'El correo es obligatorio.';
  else if (correo.trim().length > LIMITES.correo.max) errorCorreo = 'El correo es demasiado largo.';
  else if (!PATRON_CORREO.test(correo.trim())) errorCorreo = 'Escribe un correo válido, por ejemplo nombre@correo.cl';

  return soloErrores({
    nombre: validarTexto(nombre, 'El nombre', LIMITES.nombre),
    correo: errorCorreo,
    mensaje: validarTexto(mensaje, 'El mensaje', LIMITES.mensaje),
  });
}

/** Noticia (panel ADMIN). */
export function validarNoticia({ titulo, contenido, categoria }) {
  return soloErrores({
    titulo: validarTexto(titulo, 'El título', LIMITES.tituloNoticia),
    categoria: validarTexto(categoria, 'La categoría', LIMITES.categoria),
    contenido: validarTexto(contenido, 'El contenido', LIMITES.contenidoNoticia),
  });
}

/** Convierte "React, Spring Boot" en ["React", "Spring Boot"] (sin vacíos ni repetidos). */
export function separarTecnologias(texto) {
  const lista = (texto || '').split(',').map((t) => t.trim()).filter(Boolean);
  return [...new Set(lista)];
}

/** Proyecto (panel ADMIN). */
export function validarProyecto({ titulo, descripcion, tecnologias, imagen, link }) {
  const largas = separarTecnologias(tecnologias).filter((t) => t.length > LIMITES.tecnologia.max);
  return soloErrores({
    titulo: validarTexto(titulo, 'El título', LIMITES.tituloProyecto),
    descripcion: validarTexto(descripcion, 'La descripción', { ...LIMITES.descripcion, obligatorio: false }),
    tecnologias: largas.length ? `Cada tecnología puede tener máximo ${LIMITES.tecnologia.max} caracteres.` : '',
    imagen: validarUrl(imagen, 'La URL de la imagen'),
    link: validarUrl(link, 'La URL del repositorio'),
  });
}

/**
 * Sugerencias de correo para un <datalist>: si el usuario escribió "ana" o "ana@",
 * propone "ana@gmail.com", "ana@duocuc.cl", etc.
 */
export function sugerenciasCorreo(valor, dominios = ['gmail.com', 'duocuc.cl', 'outlook.com', 'hotmail.com']) {
  const usuario = (valor || '').split('@')[0].trim();
  if (!usuario || /\s/.test(usuario)) return [];
  return dominios.map((d) => `${usuario}@${d}`);
}
