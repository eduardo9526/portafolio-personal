import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { noticiasService } from '../services';
import Estado from '../components/Estado';
import SoloRol from '../components/SoloRol';

/** Detalle: GET /api/noticias/{id} */
function DetalleNoticia() {
  const { id } = useParams();
  const [noticia, setNoticia] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let activo = true;
    noticiasService
      .obtener(id)
      .then((data) => activo && setNoticia(data))
      .catch((e) => activo && setError(e.status === 404 ? 'Artículo no encontrado.' : e.message))
      .finally(() => activo && setCargando(false));
    return () => {
      activo = false;
    };
  }, [id]);

  return (
    <section className="container py-4">
      <nav aria-label="breadcrumb">
        <ol className="breadcrumb">
          <li className="breadcrumb-item"><Link to="/">Inicio</Link></li>
          <li className="breadcrumb-item"><Link to="/categorias">Noticias</Link></li>
          {noticia && <li className="breadcrumb-item active" aria-current="page">{noticia.titulo}</li>}
        </ol>
      </nav>

      <Estado cargando={cargando} error={error}>
        {noticia && (
          <article className="card shadow-sm p-4">
            <span className="badge bg-primary mb-2 align-self-start">{noticia.categoria}</span>
            <h1 className="mb-3">{noticia.titulo}</h1>
            <p className="text-muted">
              Publicado el <time dateTime={noticia.fecha}>{noticia.fecha}</time>
              {noticia.autor && <> por <strong>{noticia.autor}</strong></>}
            </p>
            <hr />
            <p className="lead texto-multilinea">{noticia.contenido}</p>
            <div className="d-flex gap-2 mt-3">
              <Link to="/categorias" className="btn btn-secondary">Volver a noticias</Link>
              <SoloRol roles={['ADMIN']}>
                <Link to={`/admin/noticias/${noticia.id}/editar`} className="btn btn-warning">Editar</Link>
              </SoloRol>
            </div>
          </article>
        )}
      </Estado>
    </section>
  );
}

export default DetalleNoticia;
