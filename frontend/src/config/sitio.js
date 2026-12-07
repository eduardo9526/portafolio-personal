// Datos personales que se muestran en el portafolio (edítalos a tu gusto)
export const SITIO = {
  nombre: 'Javier',
  // Nombre del sitio que se muestra en el menú y en la pestaña del navegador
  titulo: 'Portafolio Javier',
  descripcion: 'Estudiante de Informática Duoc UC | Desarrollo Full Stack',
  // [COMPLETAR] Enlace de ejemplo: reemplázalo por el GitHub real del dueño del portafolio
  github: 'https://github.com',
  // [COMPLETAR] foto de ejemplo (Unsplash): reemplázala por tu foto si quieres
  foto: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=250',
  // [COMPLETAR] URL del video de presentación (YouTube). Ej: 'https://www.youtube.com/watch?v=XXXXXXXXXXX'
  // Mientras esté vacía, la sección de video muestra un aviso en lugar del reproductor.
  video: '',
};

// URL base de la API REST (Spring Boot). Se puede cambiar con VITE_API_URL en un archivo .env
export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';
