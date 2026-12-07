import { useState } from 'react';
import { Alert, Button, Form } from 'react-bootstrap';
import { mensajesService } from '../services';
import { useAuth } from '../auth/useAuth';
import { useFormulario } from '../hooks/useFormulario';
import { LIMITES, sugerenciasCorreo, validarContacto } from '../utils/validaciones';

const VACIO = { nombre: '', correo: '', mensaje: '' };

/**
 * Formulario de contacto: POST /api/mensajes
 * Es público, pero si hay sesión el token viaja en el header y el backend asocia
 * el mensaje al usuario (luego lo ve en "Mi cuenta").
 * Validación en JS: nombre, formato de correo y largo del mensaje.
 * Sugerencias: un <datalist> propone dominios de correo comunes mientras se escribe.
 */
function Contacto({ titulo = 'Contacto', textoBoton = 'Enviar' }) {
  const { isAuthenticated, usuario } = useAuth();
  const { valores, errores, cambiar, validarTodo, reiniciar } = useFormulario(VACIO, validarContacto);
  const [estado, setEstado] = useState({ tipo: '', texto: '' });
  const [enviando, setEnviando] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setEstado({ tipo: '', texto: '' });
    if (!validarTodo()) return; // no se envía nada si hay errores
    setEnviando(true);
    try {
      await mensajesService.enviar({
        nombre: valores.nombre.trim(),
        correo: valores.correo.trim(),
        mensaje: valores.mensaje.trim(),
      });
      setEstado({ tipo: 'success', texto: '¡Mensaje enviado con éxito!' });
      reiniciar();
    } catch (err) {
      setEstado({ tipo: 'danger', texto: err.message });
    } finally {
      setEnviando(false);
    }
  };

  return (
    <section className="container py-5" id="contacto" aria-labelledby="titulo-contacto">
      <div className="row justify-content-center">
        <div className="col-md-10 col-lg-8">
          <h2 id="titulo-contacto" className="fw-bold text-center mb-4">{titulo}</h2>
          {isAuthenticated && (
            <Alert variant="info" className="py-2">
              Has iniciado sesión como <strong>{usuario}</strong>: el mensaje quedará guardado en tu cuenta.
            </Alert>
          )}
          {estado.texto && <Alert variant={estado.tipo}>{estado.texto}</Alert>}
          <Form noValidate onSubmit={handleSubmit}>
            <Form.Group className="mb-3" controlId="contacto-nombre">
              <Form.Label>Nombre</Form.Label>
              <Form.Control name="nombre" value={valores.nombre} onChange={cambiar} placeholder="Tu nombre"
                autoComplete="name" required maxLength={LIMITES.nombre.max}
                isInvalid={Boolean(errores.nombre)} aria-describedby="contacto-nombre-error" />
              <Form.Control.Feedback type="invalid" id="contacto-nombre-error">{errores.nombre}</Form.Control.Feedback>
            </Form.Group>
            <Form.Group className="mb-3" controlId="contacto-correo">
              <Form.Label>Correo</Form.Label>
              <Form.Control type="email" name="correo" value={valores.correo} onChange={cambiar}
                placeholder="tu@correo.cl" autoComplete="email" list="contacto-correo-sugerencias" required
                maxLength={LIMITES.correo.max}
                isInvalid={Boolean(errores.correo)} aria-describedby="contacto-correo-error" />
              <datalist id="contacto-correo-sugerencias">
                {sugerenciasCorreo(valores.correo).map((s) => <option key={s} value={s} />)}
              </datalist>
              <Form.Control.Feedback type="invalid" id="contacto-correo-error">{errores.correo}</Form.Control.Feedback>
            </Form.Group>
            <Form.Group className="mb-3" controlId="contacto-mensaje">
              <Form.Label>Mensaje</Form.Label>
              <Form.Control as="textarea" rows={4} name="mensaje" value={valores.mensaje} onChange={cambiar}
                placeholder="Cuéntame en qué te puedo ayudar" required maxLength={LIMITES.mensaje.max}
                isInvalid={Boolean(errores.mensaje)} aria-describedby="contacto-mensaje-ayuda contacto-mensaje-error" />
              <Form.Control.Feedback type="invalid" id="contacto-mensaje-error">{errores.mensaje}</Form.Control.Feedback>
              <Form.Text id="contacto-mensaje-ayuda">
                Mínimo {LIMITES.mensaje.min} caracteres ({valores.mensaje.length}/{LIMITES.mensaje.max}).
              </Form.Text>
            </Form.Group>
            <Button type="submit" disabled={enviando}>
              {enviando ? 'Enviando...' : textoBoton}
            </Button>
          </Form>
        </div>
      </div>
    </section>
  );
}

export default Contacto;
