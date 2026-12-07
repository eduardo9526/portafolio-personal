/**
 * Punto de entrada de las pruebas para Karma.
 * esbuild empaqueta este archivo junto con todo lo que importa.
 * Al crear una prueba nueva, agrégala a esta lista.
 */
import './setup';

// Se importa App para que TODOS los archivos de src/ entren al reporte de cobertura,
// incluso los que aún no tienen pruebas (así el porcentaje es honesto).
import '../App';

// Pruebas migradas desde Vitest (13)
import './session.spec';
import './ProtectedRoute.spec';
import './CustomNavbar.spec';

// Lógica y servicios
import './api.spec';
import './AuthProvider.spec';
import './SoloRol.spec';

// Formularios y validaciones
import './validaciones.spec';
import './Login.spec';
import './Registro.spec';
import './Contacto.spec';
import './NoticiaForm.spec';
import './ProyectoForm.spec';

// Páginas que consumen la API
import './Noticias.spec';
import './Proyectos.spec';
import './Categorias.spec';
import './DetalleNoticia.spec';
import './DashboardAdmin.spec';
import './Paginas.spec';
import './Video.spec';
