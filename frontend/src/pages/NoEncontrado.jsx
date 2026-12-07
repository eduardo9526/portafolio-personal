import { Link } from 'react-router-dom';

function NoEncontrado() {
  return (
    <section className="container py-5 text-center">
      <h1 className="h2">404 · Página no encontrada</h1>
      <Link to="/" className="btn btn-primary mt-3">Volver al inicio</Link>
    </section>
  );
}

export default NoEncontrado;
