import { useState } from 'react';
import { Alert, Button, Card, Form } from 'react-bootstrap';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/useAuth';
import { useFormulario } from '../hooks/useFormulario';
import { LIMITES, validarRegistro } from '../utils/validaciones';

/**
 * Registro: POST /api/auth/register (el backend siempre asigna rol USER).
 * JavaScript valida antes de enviar: formato del usuario, largo de la contraseña
 * y que ambas contraseñas coincidan. El backend repite las mismas reglas.
 */
function Registro() {
  const { register, isAuthenticated } = useAuth();
  const { valores, errores, cambiar, validarTodo } = useFormulario(
    { username: '', password: '', confirmar: '' },
    validarRegistro,
  );
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);
  const navigate = useNavigate();

  if (isAuthenticated) return <Navigate to="/mi-cuenta" replace />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!validarTodo()) return; // bloquea el envío con datos inválidos
    setEnviando(true);
    try {
      await register(valores.username.trim(), valores.password);
      navigate('/mi-cuenta', { replace: true });
    } catch (err) {
      setError(err.message);
      setEnviando(false);
    }
  };

  return (
    <section className="container py-5" aria-labelledby="titulo-registro">
      <div className="row justify-content-center">
        <div className="col-sm-10 col-md-6 col-lg-4">
          <Card className="shadow-sm">
            <Card.Body className="p-4">
              <h1 id="titulo-registro" className="h3 text-center mb-4">Crear cuenta</h1>
              {error && <Alert variant="danger">{error}</Alert>}
              <Form noValidate onSubmit={handleSubmit}>
                <Form.Group className="mb-3" controlId="reg-usuario">
                  <Form.Label>Usuario</Form.Label>
                  <Form.Control name="username" value={valores.username} onChange={cambiar}
                    minLength={LIMITES.usuario.min} maxLength={LIMITES.usuario.max}
                    autoComplete="username" placeholder="ej. javier.dev" required
                    isInvalid={Boolean(errores.username)} aria-describedby="reg-usuario-ayuda reg-usuario-error" />
                  <Form.Control.Feedback type="invalid" id="reg-usuario-error">{errores.username}</Form.Control.Feedback>
                  <Form.Text id="reg-usuario-ayuda">
                    Entre {LIMITES.usuario.min} y {LIMITES.usuario.max} caracteres: letras, números, punto, guion o guion bajo.
                  </Form.Text>
                </Form.Group>
                <Form.Group className="mb-3" controlId="reg-password">
                  <Form.Label>Contraseña</Form.Label>
                  <Form.Control type="password" name="password" value={valores.password} onChange={cambiar}
                    minLength={LIMITES.password.min} maxLength={LIMITES.password.max}
                    autoComplete="new-password" required
                    isInvalid={Boolean(errores.password)} aria-describedby="reg-password-ayuda reg-password-error" />
                  <Form.Control.Feedback type="invalid" id="reg-password-error">{errores.password}</Form.Control.Feedback>
                  <Form.Text id="reg-password-ayuda">Mínimo {LIMITES.password.min} caracteres.</Form.Text>
                </Form.Group>
                <Form.Group className="mb-3" controlId="reg-confirmar">
                  <Form.Label>Confirmar contraseña</Form.Label>
                  <Form.Control type="password" name="confirmar" value={valores.confirmar} onChange={cambiar}
                    autoComplete="new-password" required
                    isInvalid={Boolean(errores.confirmar)} aria-describedby="reg-confirmar-error" />
                  <Form.Control.Feedback type="invalid" id="reg-confirmar-error">{errores.confirmar}</Form.Control.Feedback>
                </Form.Group>
                <Button type="submit" variant="success" className="w-100" disabled={enviando}>
                  {enviando ? 'Creando...' : 'Registrarme'}
                </Button>
              </Form>
              <p className="text-center mt-3 mb-0">
                ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
              </p>
            </Card.Body>
          </Card>
        </div>
      </div>
    </section>
  );
}

export default Registro;
