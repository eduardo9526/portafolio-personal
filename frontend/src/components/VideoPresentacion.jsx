import { Container } from 'react-bootstrap';
import { urlEmbebida } from '../utils/video';

/**
 * Video embebido y accesible.
 *  - <iframe> con "title" (lo lee el lector de pantalla) y permiso de pantalla completa.
 *  - Contenedor "ratio ratio-16x9" de Bootstrap: el video se adapta al ancho (responsivo).
 *  - <figcaption> describe el contenido y ofrece un enlace directo por si el iframe no carga.
 *  - loading="lazy": el video solo se carga cuando el usuario llega a esa parte de la página.
 * Si todavía no hay URL configurada, muestra un aviso en lugar del reproductor.
 */
function VideoPresentacion({ url, titulo = 'Video de presentación', descripcion = 'Recorrido por las funciones del portafolio.' }) {
  const embebida = urlEmbebida(url);

  return (
    <section id="video" className="py-5" aria-labelledby="titulo-video">
      <Container className="contenedor-video">
        <h2 id="titulo-video" className="text-center mb-4 fw-bold">{titulo}</h2>
        {embebida ? (
          <figure className="mb-0">
            <div className="ratio ratio-16x9 shadow rounded overflow-hidden">
              <iframe
                src={embebida}
                title={titulo}
                loading="lazy"
                allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
            <figcaption className="text-muted text-center mt-2">
              {descripcion}{' '}
              <a href={url} target="_blank" rel="noreferrer">Ver el video en una pestaña nueva</a>
            </figcaption>
          </figure>
        ) : (
          <p className="text-muted text-center mb-0">El video de presentación estará disponible pronto.</p>
        )}
      </Container>
    </section>
  );
}

export default VideoPresentacion;
