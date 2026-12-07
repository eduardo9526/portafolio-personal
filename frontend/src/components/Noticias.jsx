import { useEffect, useState } from 'react';
import { Badge, Button, Card, Col, Container, Row } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { noticiasService } from '../services';
import Estado from './Estado';
import SoloRol from './SoloRol';

/** Últimas noticias: GET /api/noticias (público) */
export function Noticias({ titulo = 'Últimas Noticias', limite = 3 }) {
  const [noticias, setNoticias] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let activo = true;
    noticiasService
      .listar()
      .then((data) => activo && setNoticias(data.slice(0, limite)))
      .catch((e) => activo && setError(e.message))
      .finally(() => activo && setCargando(false));
    return () => {
      activo = false;
    };
  }, [limite]);

  return (
    <section id="noticias" className="py-5" aria-labelledby="titulo-noticias">
      <Container>
        <h2 id="titulo-noticias" className="text-center mb-5 fw-bold">{titulo}</h2>
        <Row className="justify-content-center">
          <Col md={10}>
            <Estado cargando={cargando} error={error}>
              {noticias.length === 0 && <p className="text-muted text-center">Aún no hay noticias publicadas.</p>}
              {noticias.map((n) => (
                <Card as="article" key={n.id} className="mb-4 shadow-sm border-0 border-start border-primary border-4 tarjeta-noticia">
                  <Card.Body>
                    <div className="d-flex justify-content-between align-items-center mb-2 flex-wrap gap-2">
                      <Card.Title as="h3" className="mb-0 fw-bold h5">{n.titulo}</Card.Title>
                      <small className="text-muted">
                        <i className="bi bi-calendar3 me-1" aria-hidden="true" />
                        <time dateTime={n.fecha}>{n.fecha}</time>
                      </small>
                    </div>
                    <Badge bg="secondary" className="mb-2">{n.categoria}</Badge>
                    <Card.Text className="text-secondary">
                      {n.contenido.length > 160 ? `${n.contenido.slice(0, 160)}...` : n.contenido}
                    </Card.Text>
                    <Button as={Link} to={`/noticias/${n.id}`} size="sm" variant="outline-primary">
                      Leer más
                    </Button>
                    <SoloRol roles={['ADMIN']}>
                      <Button as={Link} to={`/admin/noticias/${n.id}/editar`} size="sm" variant="outline-warning" className="ms-2">
                        <i className="bi bi-pencil" /> Editar
                      </Button>
                    </SoloRol>
                  </Card.Body>
                </Card>
              ))}
            </Estado>
          </Col>
        </Row>
      </Container>
    </section>
  );
}
