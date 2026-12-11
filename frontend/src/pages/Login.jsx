import { useState } from 'react';
import { Alert, Button, Card, Form } from 'react-bootstrap';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/useAuth';

/**
 * Login contra el backend: POST /api/auth/login
 * El backend valida usuario/contraseña en la BD y devuelve { token, username, rol }.
 * La sesión se guarda en AuthProvider (localStorage) y se redirige según el rol.
 */
function Login() {
  const { login, isAuthenticated, rol, aviso, limpiarAviso } = useAuth();
  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  if (isAuthenticated) {
    return <Navigate to={rol === 'ADMIN' ? '/admin' : '/mi-cuenta'} replace />;
  }

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setEnviando(true);
    try {
      const sesion = await login(form.username.trim(), form.password);
      const destinoPorRol = sesion.rol === 'ADMIN' ? '/admin' : '/mi-cuenta';
      navigate(location.state?.from || destinoPorRol, { replace: true });
    } catch (err) {
      setError(err.message);
      setEnviando(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-5 col-lg-4">
          <Card className="shadow-sm">
            <Card.Body className="p-4">
              <h3 className="text-center mb-4">Iniciar sesión</h3>
              {aviso && <Alert variant="warning" onClose={limpiarAviso} dismissible>{aviso}</Alert>}
              {location.state?.from && !aviso && (
                <Alert variant="info" className="py-2">Debes iniciar sesión para continuar.</Alert>
              )}
              {error && <Alert variant="danger">{error}</Alert>}
              <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-3" controlId="login-usuario">
                  <Form.Label>Usuario</Form.Label>
                  <Form.Control name="username" value={form.username} onChange={handleChange} autoComplete="username" required />
                </Form.Group>
                <Form.Group className="mb-3" controlId="login-password">
                  <Form.Label>Contraseña</Form.Label>
                  <Form.Control type="password" name="password" value={form.password} onChange={handleChange} autoComplete="current-password" required />
                </Form.Group>
                <Button type="submit" className="w-100" disabled={enviando}>
                  {enviando ? 'Ingresando...' : 'Ingresar'}
                </Button>
              </Form>
              <p className="text-center mt-3 mb-0">
                ¿No tienes cuenta? <Link to="/registro">Regístrate</Link>
              </p>
              {/* Las credenciales de demo solo se muestran en desarrollo local, nunca en el build de produccion */}
              {import.meta.env.DEV && (
                <>
                  <hr />
                  <small className="text-muted d-block text-center">
                    Demo: <code>admin / 1234</code> (ADMIN) · <code>user / 1234</code> (USER)
                  </small>
                </>
              )}
            </Card.Body>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default Login;
