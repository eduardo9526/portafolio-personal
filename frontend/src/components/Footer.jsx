import { Link } from 'react-router-dom';

/**
 * Pie de página informativo: quién es el autor, enlaces del sitio, contacto y tecnologías.
 * Recibe los datos por props (nombre, descripcion, github, anio).
 */
function Footer({ nombre, descripcion, github, anio = new Date().getFullYear() }) {
  return (
    <footer className="pie-pagina text-white pt-5 pb-3 mt-auto">
      <div className="container">
        <div className="row g-4">
          <section className="col-md-5" aria-labelledby="pie-autor">
            <h2 id="pie-autor" className="h6 text-uppercase">Sobre el sitio</h2>
            <p className="mb-0 text-white-50">
              {descripcion || 'Portafolio personal'}. Proyecto Full Stack con React, Spring Boot y MySQL.
            </p>
          </section>
          <nav className="col-6 col-md-3" aria-labelledby="pie-enlaces">
            <h2 id="pie-enlaces" className="h6 text-uppercase">Enlaces</h2>
            <ul className="list-unstyled mb-0">
              <li><Link to="/" className="enlace-pie">Inicio</Link></li>
              <li><Link to="/categorias" className="enlace-pie">Noticias por categoría</Link></li>
              <li><Link to="/registro" className="enlace-pie">Crear cuenta</Link></li>
            </ul>
          </nav>
          <section className="col-6 col-md-4" aria-labelledby="pie-contacto">
            <h2 id="pie-contacto" className="h6 text-uppercase">Contacto</h2>
            <a href={github} target="_blank" rel="noreferrer" className="enlace-pie" aria-label="GitHub">
              <i className="bi bi-github me-2" aria-hidden="true" />{github?.replace('https://', '')}
            </a>
            <p className="small text-white-50 mt-2 mb-0">Usa el formulario de contacto del inicio para escribirme.</p>
          </section>
        </div>
        <hr className="border-secondary" />
        <p className="small text-center text-white-50 mb-0">© {anio} {nombre}. Todos los derechos reservados.</p>
      </div>
    </footer>
  );
}

export default Footer;
