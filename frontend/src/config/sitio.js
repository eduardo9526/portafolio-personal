// Datos personales que se muestran en el portafolio (edítalos a tu gusto)
export const SITIO = {
  nombre: 'Alex Rivera',
  descripcion: 'Estudiante de Informática Duoc UC | Desarrollo Full Stack',
  github: '', // sin enlace: el ícono de GitHub no redirige a ninguna parte
  foto: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=250',
};

// URL base de la API REST (Spring Boot). Se puede cambiar con VITE_API_URL en un archivo .env
export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';
