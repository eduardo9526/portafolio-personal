import { useEffect, useState } from 'react';
import { Alert, Button, Form } from 'react-bootstrap';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { proyectosService } from '../../services';
import Estado from '../../components/Estado';
import { useFormulario } from '../../hooks/useFormulario';
import { LIMITES, separarTecnologias, validarProyecto } from '../../utils/validaciones';

// Sugerencias: al hacer clic se agregan a la lista de tecnologías
const TECNOLOGIAS_SUGERIDAS = ['React', 'Bootstrap', 'JavaScript', 'Spring Boot', 'Java', 'MySQL', 'JWT', 'Node.js'];

/**
 * Crear (POST) o editar (PUT) un proyecto. Solo ADMIN.
 * Validación en JS: título obligatorio, largo de la descripción, tecnologías y URLs
 * que deben comenzar con http:// o https://
 */
function ProyectoForm() {
  const { id } = useParams();
  const editando = Boolean(id);
  const navigate = useNavigate();
  const { valores, setValores, errores, cambiar, validarTodo } = useFormulario(
    { titulo: '', descripcion: '', tecnologias: '', imagen: '', link: '' },
    validarProyecto,
  );
  const [cargando, setCargando] = useState(editando);
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    if (!editando) return;
    proyectosService
      .obtener(id)
      .then((p) => setValores({
        titulo: p.titulo,
        descripcion: p.descripcion || '',
        tecnologias: p.tecnologias.join(', '),
        imagen: p.imagen || '',
        link: p.link || '',
      }))
      .catch((e) => setError(e.message))
      .finally(() => setCargando(false));
  }, [id, editando, setValores]);

  const actuales = separarTecnologias(valores.tecnologias);

  /** Agrega una tecnología sugerida al campo (si no estaba). */
  const agregarTecnologia = (tech) => {
    cambiar({ target: { name: 'tecnologias', value: [...actuales, tech].join(', ') } });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!validarTodo()) return;
    setEnviando(true);
    // "React, Spring Boot" -> ["React", "Spring Boot"]
    const datos = {
      titulo: valores.titulo.trim(),
      descripcion: valores.descripcion.trim(),
      tecnologias: actuales,
      imagen: valores.imagen.trim(),
      link: valores.link.trim(),
    };
    try {
      if (editando) await proyectosService.actualizar(id, datos);
      else await proyectosService.crear(datos);
      navigate('/admin');
    } catch (err) {
      setError(err.message);
      setEnviando(false);
    }
  };

  return (
    <section className="container py-4 contenedor-formulario" aria-labelledby="titulo-proyecto-form">
      <h1 id="titulo-proyecto-form" className="h2">{editando ? 'Editar proyecto' : 'Nuevo proyecto'}</h1>
      <Estado cargando={cargando}>
        {error && <Alert variant="danger">{error}</Alert>}
        <Form noValidate onSubmit={handleSubmit}>
          <Form.Group className="mb-3" controlId="proyecto-titulo">
            <Form.Label>Título</Form.Label>
            <Form.Control name="titulo" value={valores.titulo} onChange={cambiar} maxLength={LIMITES.tituloProyecto.max}
              required autoComplete="off" isInvalid={Boolean(errores.titulo)} aria-describedby="proyecto-titulo-error" />
            <Form.Control.Feedback type="invalid" id="proyecto-titulo-error">{errores.titulo}</Form.Control.Feedback>
          </Form.Group>
          <Form.Group className="mb-3" controlId="proyecto-descripcion">
            <Form.Label>Descripción</Form.Label>
            <Form.Control as="textarea" rows={3} name="descripcion" value={valores.descripcion} onChange={cambiar}
              maxLength={LIMITES.descripcion.max}
              isInvalid={Boolean(errores.descripcion)} aria-describedby="proyecto-descripcion-error" />
            <Form.Control.Feedback type="invalid" id="proyecto-descripcion-error">{errores.descripcion}</Form.Control.Feedback>
          </Form.Group>
          <Form.Group className="mb-3" controlId="proyecto-tecnologias">
            <Form.Label>Tecnologías (separadas por coma)</Form.Label>
            <Form.Control name="tecnologias" value={valores.tecnologias} onChange={cambiar} autoComplete="off"
              placeholder="React, Spring Boot, MySQL"
              isInvalid={Boolean(errores.tecnologias)} aria-describedby="proyecto-tecnologias-error" />
            <Form.Control.Feedback type="invalid" id="proyecto-tecnologias-error">{errores.tecnologias}</Form.Control.Feedback>
            <div className="d-flex flex-wrap gap-1 mt-2" aria-label="Sugerencias de tecnologías">
              <small className="text-muted me-1">Sugerencias:</small>
              {TECNOLOGIAS_SUGERIDAS.filter((t) => !actuales.includes(t)).map((t) => (
                <Button key={t} size="sm" variant="outline-secondary" className="py-0" onClick={() => agregarTecnologia(t)}>
                  + {t}
                </Button>
              ))}
            </div>
          </Form.Group>
          <Form.Group className="mb-3" controlId="proyecto-imagen">
            <Form.Label>URL de imagen</Form.Label>
            <Form.Control type="url" name="imagen" value={valores.imagen} onChange={cambiar} autoComplete="url"
              placeholder="https://..." isInvalid={Boolean(errores.imagen)} aria-describedby="proyecto-imagen-error" />
            <Form.Control.Feedback type="invalid" id="proyecto-imagen-error">{errores.imagen}</Form.Control.Feedback>
          </Form.Group>
          <Form.Group className="mb-3" controlId="proyecto-link">
            <Form.Label>URL del repositorio</Form.Label>
            <Form.Control type="url" name="link" value={valores.link} onChange={cambiar} autoComplete="url"
              placeholder="https://github.com/..." isInvalid={Boolean(errores.link)} aria-describedby="proyecto-link-error" />
            <Form.Control.Feedback type="invalid" id="proyecto-link-error">{errores.link}</Form.Control.Feedback>
          </Form.Group>
          <div className="d-flex gap-2">
            <Button type="submit" variant="success" disabled={enviando}>
              {enviando ? 'Guardando...' : 'Guardar proyecto'}
            </Button>
            <Link to="/admin" className="btn btn-secondary">Cancelar</Link>
          </div>
        </Form>
      </Estado>
    </section>
  );
}

export default ProyectoForm;
