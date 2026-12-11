import { Container, Row, Col } from 'react-bootstrap';
import { urlSegura } from '../utils/url';

export function Introduccion({ nombre, descripcion, github, foto }) {
  const enlace = urlSegura(github);
  return (
    <section id="introduccion" className="py-5 text-white bg-primary bg-gradient text-center">
      <Container>
        <Row className="justify-content-center align-items-center">
          <Col md={8}>
            <img
              src={urlSegura(foto)}
              alt={`Foto de ${nombre}`}
              className="rounded-circle img-thumbnail mb-3 shadow"
              style={{ width: '160px', height: '160px', objectFit: 'cover' }}
            />
            <h1 className="fw-bold display-5">{nombre}</h1>
            <p className="lead text-light">{descripcion}</p>
            <p className="px-md-5">
              ¡Bienvenido a mi portafolio! Aquí comparto mis proyectos y noticias. El contenido se carga
              desde una API REST hecha con Spring Boot y una base de datos MySQL.
            </p>
            <div className="d-flex justify-content-center gap-3 fs-3 mt-4">
              <a href={enlace} target={enlace ? '_blank' : undefined} rel="noopener noreferrer" className="text-white" aria-label="GitHub">
                <i className="bi bi-github" />
              </a>
              {/* Con HashRouter un href="#contacto" cambiaría la ruta, por eso se hace scroll manual */}
              <button
                type="button"
                className="btn btn-link text-white fs-3 p-0"
                aria-label="Ir a contacto"
                onClick={() => document.getElementById('contacto')?.scrollIntoView({ behavior: 'smooth' })}
              >
                <i className="bi bi-envelope" />
              </button>
            </div>
          </Col>
        </Row>
      </Container>
    </section>
  );
}
