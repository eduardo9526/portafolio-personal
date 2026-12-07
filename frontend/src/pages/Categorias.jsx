import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { noticiasService } from '../services';
import Estado from '../components/Estado';

/** Filtra noticias por categoría: GET /api/noticias/categorias y GET /api/noticias?categoria=X */
function Categorias({ titulo = 'Categorías de artículos' }) {
  const [categorias, setCategorias] = useState([]);
  const [categoriaSel, setCategoriaSel] = useState('');
  const [noticias, setNoticias] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    noticiasService.categorias().then(setCategorias).catch(() => setCategorias([]));
  }, []);

  useEffect(() => {
    let activo = true;
    noticiasService
      .listar(categoriaSel)
      .then((data) => {
        if (!activo) return;
        setNoticias(data);
        setError('');
      })
      .catch((e) => activo && setError(e.message))
      .finally(() => activo && setCargando(false));
    return () => {
      activo = false;
    };
  }, [categoriaSel]);

  const seleccionar = (cat) => {
    setCargando(true);
    setCategoriaSel(cat);
  };

  return (
    <section className="container py-4" aria-labelledby="titulo-categorias">
      <h1 id="titulo-categorias" className="h2">{titulo}</h1>
      <p className="text-muted">Filtra las publicaciones según tu área de interés.</p>

      <nav className="d-flex flex-wrap gap-2 my-3" aria-label="Filtrar por categoría">
        {['', ...categorias].map((cat) => (
          <button
            type="button"
            aria-pressed={categoriaSel === cat}
            key={cat || 'todas'}
            className={`btn ${categoriaSel === cat ? 'btn-primary' : 'btn-outline-primary'}`}
            onClick={() => seleccionar(cat)}
          >
            {cat || 'Todas'}
          </button>
        ))}
      </nav>

      <Estado cargando={cargando} error={error}>
        <div className="row mt-3">
          {noticias.length === 0 ? (
            <p className="text-muted">No hay artículos en esta categoría.</p>
          ) : (
            noticias.map((n) => (
              <div key={n.id} className="col-sm-6 col-lg-4 mb-3">
                <article className="card h-100 shadow-sm">
                  <div className="card-body d-flex flex-column">
                    <span className="badge bg-secondary mb-2 align-self-start">{n.categoria}</span>
                    <h2 className="card-title h5">{n.titulo}</h2>
                    <p className="card-text flex-grow-1">
                      {n.contenido.length > 90 ? `${n.contenido.slice(0, 90)}...` : n.contenido}
                    </p>
                    <Link to={`/noticias/${n.id}`} className="btn btn-sm btn-outline-primary align-self-start">
                      Leer más
                    </Link>
                  </div>
                </article>
              </div>
            ))
          )}
        </div>
      </Estado>
    </section>
  );
}

export default Categorias;
