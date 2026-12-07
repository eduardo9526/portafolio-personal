import { useState } from 'react';
import { Alert, Button, Card, Form } from 'react-bootstrap';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/useAuth';
import { useFormulario } from '../hooks/useFormulario';
import { validarLogin } from '../utils/validaciones';

/**
 * Login contra el backend: POST /api/auth/login
 * El backend valida usuario/contraseña en la BD y devuelve { token, username, rol }.
 * La sesión se guarda en AuthProvider (localStorage) y se redirige según el rol.
 * Antes de llamar a la API, JavaScript revisa que ambos campos estén completos.
 */
function Login() {
  const { login, isAuthenticated, rol, aviso, limpiarAviso } = useAuth();
  const { valores, errores, cambiar, validarTodo } = useFormulario({ username: '', password: '' }, validarLogin);
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  if (isAuthenticated) {
    return <Navigate to={rol === 'ADMIN' ? '/admin' : '/mi-cuenta'} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!validarTodo()) return; // datos incompletos: no se llama a la API
    setEnviando(true);
    try {
      const sesion = await login(valores.username.trim(), valores.password);
      const destinoPorRol = sesion.rol === 'ADMIN' ? '/admin' : '/mi-cuenta';
      navigate(location.state?.from || destinoPorRol, { replace: true });
    } catch (err) {
      setError(err.message);
      setEnviando(false);
    }
  };

  return (
    <section className="container py-5" aria-labelledby="titulo-login">
      <div className="row justify-content-center">
        <div className="col-sm-10 col-md-6 col-lg-4">
          <Card className="shadow-sm">
            <Card.Body className="p-4">
              <h1 id="titulo-login" className="h3 text-center mb-4">Iniciar sesión</h1>
              {aviso && <Alert variant="warning" onClose={limpiarAviso} dismissible>{aviso}</Alert>}
              {location.state?.from && !aviso && (
                <Alert variant="info" className="py-2">Debes iniciar sesión para continuar.</Alert>
              )}
              {error && <Alert variant="danger">{error}</Alert>}
              {/* noValidate: la validación la hace JavaScript (mensajes propios bajo cada campo) */}
              <Form noValidate onSubmit={handleSubmit}>
                <Form.Group className="mb-3" controlId="login-usuario">
                  <Form.Label>Usuario</Form.Label>
                  <Form.Control name="username" value={valores.username} onChange={cambiar}
                    autoComplete="username" required
                    isInvalid={Boolean(errores.username)} aria-describedby="login-usuario-error" />
                  <Form.Control.Feedback type="invalid" id="login-usuario-error">{errores.username}</Form.Control.Feedback>
                </Form.Group>
                <Form.Group className="mb-3" controlId="login-password">
                  <Form.Label>Contraseña</Form.Label>
                  <Form.Control type="password" name="password" value={valores.password} onChange={cambiar}
                    autoComplete="current-password" required
                    isInvalid={Boolean(errores.password)} aria-describedby="login-password-error" />
                  <Form.Control.Feedback type="invalid" id="login-password-error">{errores.password}</Form.Control.Feedback>
                </Form.Group>
                <Button type="submit" className="w-100" disabled={enviando}>
                  {enviando ? 'Ingresando...' : 'Ingresar'}
                </Button>
              </Form>
              <p className="text-center mt-3 mb-0">
                ¿No tienes cuenta? <Link to="/registro">Regístrate</Link>
              </p>
              {/* Las credenciales de prueba están en el README, no en la pantalla */}
            </Card.Body>
          </Card>
        </div>
      </div>
    </section>
  );
}

export default Login;
