import { fireEvent, screen } from '@testing-library/react';
import Login from '../pages/Login';
import { crearAuthFalso, renderConAuth } from './helpers';

const RUTAS = { '/admin': 'Página admin', '/mi-cuenta': 'Página mi cuenta', '/noticias/5': 'Página noticia 5' };

function renderLogin({ auth = crearAuthFalso(), estado } = {}) {
  renderConAuth(<Login />, { auth, ruta: '/login', patron: '/login', estado, otrasRutas: RUTAS });
  return auth;
}

/** Escribe usuario y contraseña y envía el formulario. */
function ingresar(usuario, clave) {
  fireEvent.change(screen.getByLabelText('Usuario'), { target: { value: usuario } });
  fireEvent.change(screen.getByLabelText('Contraseña'), { target: { value: clave } });
  fireEvent.submit(screen.getByRole('button', { name: 'Ingresar' }).closest('form'));
}

describe('Login', () => {
  it('muestra los campos con etiquetas asociadas y autocompletado', () => {
    renderLogin();
    expect(screen.getByLabelText('Usuario').getAttribute('autocomplete')).toBe('username');
    expect(screen.getByLabelText('Contraseña').getAttribute('type')).toBe('password');
  });

  it('un ADMIN que inicia sesión va al panel /admin', async () => {
    const auth = crearAuthFalso();
    auth.login.and.resolveTo({ rol: 'ADMIN' });
    renderLogin({ auth });
    ingresar('  admin ', '1234');
    expect(await screen.findByText('Página admin')).toBeTruthy();
    expect(auth.login).toHaveBeenCalledWith('admin', '1234'); // el usuario se envía sin espacios
  });

  it('un USER va a /mi-cuenta', async () => {
    const auth = crearAuthFalso();
    auth.login.and.resolveTo({ rol: 'USER' });
    renderLogin({ auth });
    ingresar('user', '1234');
    expect(await screen.findByText('Página mi cuenta')).toBeTruthy();
  });

  it('vuelve a la página que pedía antes de iniciar sesión', async () => {
    const auth = crearAuthFalso();
    auth.login.and.resolveTo({ rol: 'USER' });
    renderLogin({ auth, estado: { from: '/noticias/5' } });
    expect(screen.queryByText('Debes iniciar sesión para continuar.')).not.toBeNull();
    ingresar('user', '1234');
    expect(await screen.findByText('Página noticia 5')).toBeTruthy();
  });

  it('muestra el error del backend si las credenciales son incorrectas', async () => {
    const auth = crearAuthFalso();
    auth.login.and.rejectWith(new Error('Usuario o contraseña incorrectos'));
    renderLogin({ auth });
    ingresar('admin', 'mala');
    expect(await screen.findByText('Usuario o contraseña incorrectos')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Ingresar' }).disabled).toBeFalse();
  });

  it('muestra el aviso de sesión expirada y permite cerrarlo', () => {
    const auth = crearAuthFalso({ aviso: 'Tu sesión expiró. Vuelve a iniciar sesión.' });
    renderLogin({ auth });
    expect(screen.queryByText('Tu sesión expiró. Vuelve a iniciar sesión.')).not.toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /close/i }));
    expect(auth.limpiarAviso).toHaveBeenCalled();
  });

  it('validación: con campos vacíos muestra errores y NO llama a la API', () => {
    const auth = renderLogin();
    ingresar('', '');
    expect(screen.queryByText('Ingresa tu usuario.')).not.toBeNull();
    expect(screen.queryByText('Ingresa tu contraseña.')).not.toBeNull();
    expect(screen.getByLabelText('Usuario').className).toContain('is-invalid');
    expect(auth.login).not.toHaveBeenCalled();
  });

  it('el error desaparece al corregir el campo', () => {
    renderLogin();
    ingresar('', '1234');
    expect(screen.queryByText('Ingresa tu usuario.')).not.toBeNull();
    fireEvent.change(screen.getByLabelText('Usuario'), { target: { value: 'admin' } });
    expect(screen.queryByText('Ingresa tu usuario.')).toBeNull();
  });

  it('no muestra credenciales de prueba en pantalla', () => {
    renderLogin();
    expect(document.body.textContent).not.toContain('1234');
  });

  it('si ya hay sesión redirige según el rol', () => {
    renderLogin({ auth: crearAuthFalso({ rol: 'ADMIN' }) });
    expect(screen.queryByText('Página admin')).not.toBeNull();
  });
});
