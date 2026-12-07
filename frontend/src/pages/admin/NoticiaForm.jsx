import { useEffect, useState } from 'react';
import { Alert, Button, Form } from 'react-bootstrap';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { noticiasService } from '../../services';
import Estado from '../../components/Estado';
import { useFormulario } from '../../hooks/useFormulario';
import { LIMITES, validarNoticia } from '../../utils/validaciones';

// Categorías sugeridas en el <datalist> (el ADMIN también puede escribir una nueva)
const CATEGORIAS_SUGERIDAS = ['Tecnología', 'Deportes', 'Cultura', 'General'];

/**
 * Crear (POST /api/noticias) o editar (PUT /api/noticias/{id}) una noticia. Solo ADMIN.
 * La fecha y el autor NO se envían: los asigna el backend.
 * Validación en JS: título, categoría y contenido con largo mínimo y máximo.
 */
function NoticiaForm() {
  const { id } = useParams();
  const editando = Boolean(id);
  const navigate = useNavigate();
  const { valores, setValores, errores, cambiar, validarTodo } = useFormulario(
    { titulo: '', contenido: '', categoria: 'Tecnología' },
    validarNoticia,
  );
  const [cargando, setCargando] = useState(editando);
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    if (!editando) return;
    noticiasService
      .obtener(id)
      .then((n) => setValores({ titulo: n.titulo, contenido: n.contenido, categoria: n.categoria || 'General' }))
      .catch((e) => setError(e.message))
      .finally(() => setCargando(false));
  }, [id, editando, setValores]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!validarTodo()) return;
    setEnviando(true);
    const datos = { titulo: valores.titulo.trim(), contenido: valores.contenido.trim(), categoria: valores.categoria.trim() };
    try {
      if (editando) await noticiasService.actualizar(id, datos);
      else await noticiasService.crear(datos);
      navigate('/admin');
    } catch (err) {
      setError(err.message);
      setEnviando(false);
    }
  };

  return (
    <section className="container py-4 contenedor-formulario" aria-labelledby="titulo-noticia-form">
      <h1 id="titulo-noticia-form" className="h2">{editando ? 'Editar noticia' : 'Crear nueva noticia'}</h1>
      <Estado cargando={cargando}>
        {error && <Alert variant="danger">{error}</Alert>}
        <Form noValidate onSubmit={handleSubmit}>
          <Form.Group className="mb-3" controlId="noticia-titulo">
            <Form.Label>Título</Form.Label>
            <Form.Control name="titulo" value={valores.titulo} onChange={cambiar} maxLength={LIMITES.tituloNoticia.max}
              required autoComplete="off" placeholder="Ej: Terminé mi certificación en React"
              isInvalid={Boolean(errores.titulo)} aria-describedby="noticia-titulo-error" />
            <Form.Control.Feedback type="invalid" id="noticia-titulo-error">{errores.titulo}</Form.Control.Feedback>
          </Form.Group>
          <Form.Group className="mb-3" controlId="noticia-categoria">
            <Form.Label>Categoría</Form.Label>
            <Form.Control name="categoria" value={valores.categoria} onChange={cambiar} list="noticia-categorias"
              maxLength={LIMITES.categoria.max} required autoComplete="off"
              isInvalid={Boolean(errores.categoria)} aria-describedby="noticia-categoria-ayuda noticia-categoria-error" />
            <datalist id="noticia-categorias">
              {CATEGORIAS_SUGERIDAS.map((c) => <option key={c} value={c} />)}
            </datalist>
            <Form.Control.Feedback type="invalid" id="noticia-categoria-error">{errores.categoria}</Form.Control.Feedback>
            <Form.Text id="noticia-categoria-ayuda">Elige una sugerida o escribe una nueva.</Form.Text>
          </Form.Group>
          <Form.Group className="mb-3" controlId="noticia-contenido">
            <Form.Label>Contenido</Form.Label>
            <Form.Control as="textarea" rows={6} name="contenido" value={valores.contenido} onChange={cambiar}
              maxLength={LIMITES.contenidoNoticia.max} required
              isInvalid={Boolean(errores.contenido)} aria-describedby="noticia-contenido-ayuda noticia-contenido-error" />
            <Form.Control.Feedback type="invalid" id="noticia-contenido-error">{errores.contenido}</Form.Control.Feedback>
            <Form.Text id="noticia-contenido-ayuda">
              Mínimo {LIMITES.contenidoNoticia.min} caracteres ({valores.contenido.length}/{LIMITES.contenidoNoticia.max}).
            </Form.Text>
          </Form.Group>
          <div className="d-flex gap-2">
            <Button type="submit" variant="success" disabled={enviando}>
              {enviando ? 'Guardando...' : 'Guardar noticia'}
            </Button>
            <Link to="/admin" className="btn btn-secondary">Cancelar</Link>
          </div>
        </Form>
      </Estado>
    </section>
  );
}

export default NoticiaForm;
