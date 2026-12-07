import { useEffect, useState } from 'react';
import { Badge, Card, Col, ListGroup, Row } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { authService, mensajesService } from '../services';
import { useAuth } from '../auth/useAuth';
import { getExpiration } from '../auth/session';
import Estado from '../components/Estado';

/**
 * Página para cualquier usuario autenticado (USER o ADMIN).
 * GET /api/auth/me        → datos del usuario según el token
 * GET /api/mensajes/mios  → historial de mensajes enviados con sesión
 */
function MiCuenta() {
  const { session, isAdmin } = useAuth();
  const [perfil, setPerfil] = useState(null);
  const [mensajes, setMensajes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let activo = true;
    Promise.all([authService.me(), mensajesService.mios()])
      .then(([p, m]) => {
        if (!activo) return;
        setPerfil(p);
        setMensajes(m);
      })
      .catch((e) => activo && setError(e.message))
      .finally(() => activo && setCargando(false));
    return () => {
      activo = false;
    };
  }, []);

  const expira = session ? new Date(getExpiration(session.token)).toLocaleTimeString('es-CL') : '';

  return (
    <section className="container py-4" aria-labelledby="titulo-mi-cuenta">
      <h1 id="titulo-mi-cuenta" className="h2 mb-4"><i className="bi bi-person-badge me-2" aria-hidden="true" />Mi cuenta</h1>
      <Estado cargando={cargando} error={error}>
        <Row className="g-4">
          <Col md={4}>
            <Card className="shadow-sm">
              <Card.Body>
                <Card.Title>{perfil?.username}</Card.Title>
                <p className="mb-1">
                  Rol: <Badge bg={perfil?.rol === 'ADMIN' ? 'warning' : 'info'} text="dark">{perfil?.rol}</Badge>
                </p>
                {perfil?.fechaRegistro && (
                  <p className="mb-1 text-muted small">
                    Registrado: {new Date(perfil.fechaRegistro).toLocaleDateString('es-CL')}
                  </p>
                )}
                <p className="mb-0 text-muted small">Tu sesión expira a las {expira}</p>
                {isAdmin && <Link to="/admin" className="btn btn-warning btn-sm mt-3">Ir al Panel Admin</Link>}
              </Card.Body>
            </Card>
          </Col>
          <Col md={8}>
            <Card className="shadow-sm">
              <Card.Header className="d-flex flex-wrap gap-2 justify-content-between align-items-center">
                <span>Mis mensajes enviados ({mensajes.length})</span>
                <Link to="/" className="btn btn-sm btn-primary">Ir al formulario de contacto</Link>
              </Card.Header>
              {mensajes.length === 0 ? (
                <Card.Body className="text-muted">
                  Aún no envías mensajes con tu sesión iniciada. Usa el formulario de contacto del inicio.
                </Card.Body>
              ) : (
                <ListGroup variant="flush">
                  {mensajes.map((m) => (
                    <ListGroup.Item key={m.id}>
                      <div className="d-flex justify-content-between">
                        <strong>{m.nombre}</strong>
                        <small className="text-muted">{m.fecha}</small>
                      </div>
                      <p className="mb-0 texto-multilinea">{m.mensaje}</p>
                    </ListGroup.Item>
                  ))}
                </ListGroup>
              )}
            </Card>
          </Col>
        </Row>
      </Estado>
    </section>
  );
}

export default MiCuenta;
