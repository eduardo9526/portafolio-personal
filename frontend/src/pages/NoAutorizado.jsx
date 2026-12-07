import { Link } from 'react-router-dom';
import { useAuth } from '../auth/useAuth';

function NoAutorizado() {
  const { rol } = useAuth();
  return (
    <section className="container py-5 text-center">
      <i className="bi bi-shield-lock text-danger icono-grande" aria-hidden="true" />
      <h1 className="h2 mt-3">403 · Acceso denegado</h1>
      <p className="text-muted">
        Tu rol actual{rol ? <> (<strong>{rol}</strong>)</> : ''} no tiene permiso para ver esta página.
      </p>
      <Link to="/" className="btn btn-primary">Volver al inicio</Link>
    </section>
  );
}

export default NoAutorizado;
