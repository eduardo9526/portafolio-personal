/** Datos de ejemplo que devuelven los spies en lugar de la API real. */
export const NOTICIAS = [
  { id: 1, titulo: 'Certificación React', categoria: 'Tecnología', fecha: '2026-10-15', autor: 'admin', contenido: 'Terminé el módulo de React.' },
  { id: 2, titulo: 'Hackathon Duoc', categoria: 'Cultura', fecha: '2026-10-02', autor: 'admin', contenido: 'x'.repeat(200) },
  { id: 3, titulo: 'Spring Boot y JWT', categoria: 'Tecnología', fecha: '2026-11-20', autor: null, contenido: 'API REST con roles.' },
  { id: 4, titulo: 'Cuarta noticia', categoria: 'General', fecha: '2026-11-21', autor: 'admin', contenido: 'No debería verse con límite 3.' },
];

export const PROYECTOS = [
  { id: 1, titulo: 'Gestión Académica', descripcion: 'Notas y alumnos.', tecnologias: ['React', 'Node.js'], imagen: 'https://img/1.jpg', link: 'https://github.com/x/1' },
  { id: 2, titulo: 'Monitoreo IoT', descripcion: 'Dashboard.', tecnologias: ['Chart.js'], imagen: '', link: '' },
];

export const MENSAJES = [
  { id: 7, nombre: 'Ana', correo: 'ana@correo.cl', mensaje: 'Hola', fecha: '2026-11-30', autor: 'user' },
  { id: 8, nombre: 'Luis', correo: 'luis@correo.cl', mensaje: 'Consulta', fecha: '2026-12-01', autor: null },
];

export const USUARIOS = [
  { id: 1, username: 'admin', rol: 'ADMIN', fechaRegistro: '2026-11-01T10:00:00' },
  { id: 2, username: 'user', rol: 'USER', fechaRegistro: null },
];
