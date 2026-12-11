import { useState } from 'react';
import { Alert, Button, Card, Form } from 'react-bootstrap';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/useAuth';

/** Registro: POST /api/auth/register (el backend siempre asigna rol USER). */
function Registro() {
  const { register, isAuthenticated } = useAuth();
  const [form, setForm] = useState({ username: '', password: '', confirmar: '' });
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);
  const navigate = useNavigate();

  if (isAuthenticated) return <Navigate to="/mi-cuenta" replace />;

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password.length < 8) {
      setError('La contraseña debe tener al menos 8 caracteres');
      return;
    }
    if (form.password !== form.confirmar) {
      setError('Las contraseñas no coinciden');
      return;
    }
    setEnviando(true);
    try {
      await register(form.username.trim(), form.password);
      navigate('/mi-cuenta', { replace: true });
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
              <h3 className="text-center mb-4">Crear cuenta</h3>
              {error && <Alert variant="danger">{error}</Alert>}
              <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-3" controlId="reg-usuario">
                  <Form.Label>Usuario</Form.Label>
                  <Form.Control name="username" value={form.username} onChange={handleChange}
                    minLength={3} maxLength={50} pattern="[a-zA-Z0-9._\-]+" autoComplete="username" required />
                  <Form.Text>Letras, números, punto, guion o guion bajo.</Form.Text>
                </Form.Group>
                <Form.Group className="mb-3" controlId="reg-password">
                  <Form.Label>Contraseña</Form.Label>
                  <Form.Control type="password" name="password" value={form.password} onChange={handleChange}
                    minLength={8} maxLength={72} autoComplete="new-password" required />
                  <Form.Text>Mínimo 8 caracteres.</Form.Text>
                </Form.Group>
                <Form.Group className="mb-3" controlId="reg-confirmar">
                  <Form.Label>Confirmar contraseña</Form.Label>
                  <Form.Control type="password" name="confirmar" value={form.confirmar} onChange={handleChange}
                    autoComplete="new-password" required />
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
    </div>
  );
}

export default Registro;
