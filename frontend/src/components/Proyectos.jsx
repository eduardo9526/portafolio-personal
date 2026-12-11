import { useEffect, useState } from 'react';
import { Badge, Button, Card, Col, Container, Row } from 'react-bootstrap';
import { proyectosService } from '../services';
import Estado from './Estado';
import { urlSegura } from '../utils/url';

/** Proyectos: GET /api/proyectos (público) */
export function Proyectos({ titulo = 'Mis Proyectos', colorBadge = 'secondary' }) {
  const [proyectos, setProyectos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let activo = true;
    proyectosService
      .listar()
      .then((data) => activo && setProyectos(data))
      .catch((e) => activo && setError(e.message))
      .finally(() => activo && setCargando(false));
    return () => {
      activo = false;
    };
  }, []);

  return (
    <section id="proyectos" className="py-5 bg-light">
      <Container>
        <h2 className="text-center mb-5 fw-bold">{titulo}</h2>
        <Estado cargando={cargando} error={error}>
          <Row className="g-4">
            {proyectos.map((p) => {
              // Solo se usan URLs http/https (nunca javascript: ni data:)
              const imagen = urlSegura(p.imagen);
              const link = urlSegura(p.link);
              return (
                <Col key={p.id} md={4}>
                  <Card className="h-100 shadow-sm border-0">
                    {imagen && (
                      <Card.Img
                        variant="top"
                        src={imagen}
                        alt={`Imagen del proyecto ${p.titulo}`}
                        style={{ height: '200px', objectFit: 'cover' }}
                      />
                    )}
                    <Card.Body className="d-flex flex-column">
                      <Card.Title className="fw-bold">{p.titulo}</Card.Title>
                      <Card.Text className="text-secondary flex-grow-1">{p.descripcion}</Card.Text>
                      <div className="mb-3">
                        {p.tecnologias.map((tech) => (
                          <Badge bg={colorBadge} className="me-1 mb-1" key={tech}>{tech}</Badge>
                        ))}
                      </div>
                      {/* Sin link el botón se muestra pero no redirige a ninguna parte */}
                      <Button variant="outline-primary" href={link} target={link ? '_blank' : undefined} rel="noopener noreferrer" className="w-100">
                        Ver repositorio <i className="bi bi-box-arrow-up-right ms-1" />
                      </Button>
                    </Card.Body>
                  </Card>
                </Col>
              );
            })}
          </Row>
        </Estado>
      </Container>
    </section>
  );
}
