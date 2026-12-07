import { fireEvent, render, screen } from '@testing-library/react';
import { AuthProvider } from '../auth/AuthProvider';
import { useAuth } from '../auth/useAuth';
import { SESSION_KEY } from '../auth/session';
import { authService } from '../services';
import { crearTokenFalso, guardarSesionFalsa, esperarHasta } from './helpers';

/** Componente de prueba que muestra el estado del contexto y tiene botones para usarlo. */
function Consumidor() {
  const { usuario, rol, isAuthenticated, isAdmin, hasRole, login, register, logout, aviso } = useAuth();
  const intentar = (fn) => fn().catch(() => {});
  return (
    <div>
      <p data-testid="estado">{isAuthenticated ? `${usuario}-${rol}` : 'anonimo'}</p>
      <p data-testid="admin">{String(isAdmin)}</p>
      <p data-testid="hasRole">{String(hasRole('USER', 'ADMIN'))}</p>
      <p data-testid="aviso">{aviso}</p>
      <button onClick={() => intentar(() => login('admin', '1234'))}>login</button>
      <button onClick={() => intentar(() => register('nuevo', 'clave1'))}>registro</button>
      <button onClick={() => logout('Hasta luego')}>logout</button>
    </div>
  );
}

const renderProvider = () => render(<AuthProvider><Consumidor /></AuthProvider>);
const respuesta = (username, rol, expEnSegundos = 3600) => ({
  token: crearTokenFalso({ sub: username, rol, expEnSegundos }), username, rol,
});

describe('AuthProvider (sesión global con Context API)', () => {
  it('sin sesión guardada parte como visitante', () => {
    renderProvider();
    expect(screen.getByTestId('estado').textContent).toBe('anonimo');
    expect(screen.getByTestId('hasRole').textContent).toBe('false');
  });

  it('recupera la sesión guardada al recargar la página', () => {
    guardarSesionFalsa('USER');
    renderProvider();
    expect(screen.getByTestId('estado').textContent).toBe('user-USER');
  });

  it('login llama a la API y guarda token, usuario y rol (sin contraseña)', async () => {
    const spy = spyOn(authService, 'login').and.resolveTo(respuesta('admin', 'ADMIN'));
    renderProvider();
    fireEvent.click(screen.getByText('login'));
    await esperarHasta(() => screen.getByTestId('estado').textContent === 'admin-ADMIN');
    expect(spy).toHaveBeenCalledWith('admin', '1234');
    expect(screen.getByTestId('admin').textContent).toBe('true');
    const guardada = localStorage.getItem(SESSION_KEY);
    expect(guardada).toContain('"rol":"ADMIN"');
    expect(guardada).not.toContain('1234');
  });

  it('si el login falla sigue como visitante', async () => {
    const spy = spyOn(authService, 'login').and.rejectWith(new Error('Usuario o contraseña incorrectos'));
    renderProvider();
    fireEvent.click(screen.getByText('login'));
    await esperarHasta(() => spy.calls.any());
    expect(screen.getByTestId('estado').textContent).toBe('anonimo');
  });

  it('register crea la sesión con rol USER', async () => {
    spyOn(authService, 'register').and.resolveTo(respuesta('nuevo', 'USER'));
    renderProvider();
    fireEvent.click(screen.getByText('registro'));
    await esperarHasta(() => screen.getByTestId('estado').textContent === 'nuevo-USER');
  });

  it('logout borra la sesión y muestra el motivo', () => {
    guardarSesionFalsa('ADMIN');
    renderProvider();
    fireEvent.click(screen.getByText('logout'));
    expect(screen.getByTestId('estado').textContent).toBe('anonimo');
    expect(screen.getByTestId('aviso').textContent).toBe('Hasta luego');
    expect(localStorage.getItem(SESSION_KEY)).toBeNull();
  });

  it('renueva el token antes de que expire (POST /auth/refresh)', async () => {
    // Token que vence en 60 s: como el margen es de 2 minutos, la renovación es inmediata
    localStorage.setItem(SESSION_KEY, JSON.stringify(respuesta('user', 'USER', 60)));
    const nuevo = respuesta('user', 'USER', 3600);
    const spy = spyOn(authService, 'refresh').and.resolveTo(nuevo);
    renderProvider();
    await esperarHasta(() => spy.calls.any());
    await esperarHasta(() => (localStorage.getItem(SESSION_KEY) || '').includes(nuevo.token));
  });

  it('si la renovación falla cierra la sesión y avisa', async () => {
    localStorage.setItem(SESSION_KEY, JSON.stringify(respuesta('user', 'USER', 60)));
    spyOn(authService, 'refresh').and.rejectWith(new Error('401'));
    renderProvider();
    await esperarHasta(() => screen.getByTestId('estado').textContent === 'anonimo');
    expect(screen.getByTestId('aviso').textContent).toContain('expiró');
  });

  it('no programa la renovación inmediata si al token le queda tiempo', () => {
    jasmine.clock().install();
    try {
      guardarSesionFalsa('USER');
      const spy = spyOn(authService, 'refresh').and.resolveTo(respuesta('user', 'USER'));
      renderProvider();
      jasmine.clock().tick(60 * 1000); // pasa 1 minuto: aún falta para los 58 min
      expect(spy).not.toHaveBeenCalled();
    } finally {
      jasmine.clock().uninstall();
    }
  });

  it('useAuth fuera de AuthProvider lanza un error claro', () => {
    spyOn(console, 'error'); // React registra el error en consola; lo silenciamos
    expect(() => render(<Consumidor />)).toThrowError(/AuthProvider/);
  });
});
