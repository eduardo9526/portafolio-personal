import { render, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AuthContext } from '../auth/AuthContext';
import { SESSION_KEY } from '../auth/session';

/** Crea un JWT falso (sin firma real) con el payload indicado, para pruebas del frontend. */
export function crearTokenFalso({ sub = 'admin', rol = 'ADMIN', expEnSegundos = 3600 } = {}) {
  const b64url = (obj) =>
    btoa(JSON.stringify(obj)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const exp = Math.floor(Date.now() / 1000) + expEnSegundos;
  return `${b64url({ alg: 'HS256' })}.${b64url({ sub, rol, exp })}.firma`;
}

/** Guarda en localStorage una sesión falsa (como si el usuario ya hubiera iniciado sesión). */
export function guardarSesionFalsa(rol = 'ADMIN', username = rol === 'ADMIN' ? 'admin' : 'user') {
  const token = crearTokenFalso({ sub: username, rol });
  localStorage.setItem(SESSION_KEY, JSON.stringify({ token, username, rol }));
  return token;
}

/**
 * MOCK del contexto de autenticación: un objeto falso con la misma forma que entrega
 * <AuthProvider>, pero sin llamar a la API. login/register/logout son spies de Jasmine
 * para poder comprobar si se llamaron y con qué argumentos.
 *   crearAuthFalso()                -> visitante
 *   crearAuthFalso({ rol: 'USER' }) -> usuario con sesión
 */
export function crearAuthFalso({ rol = null, usuario = rol ? rol.toLowerCase() : undefined, ...extra } = {}) {
  const session = rol ? { token: crearTokenFalso({ sub: usuario, rol }), username: usuario, rol } : null;
  return {
    session,
    usuario,
    rol: rol || undefined,
    isAuthenticated: Boolean(rol),
    isAdmin: rol === 'ADMIN',
    hasRole: (...roles) => Boolean(rol) && roles.includes(rol),
    login: jasmine.createSpy('login'),
    register: jasmine.createSpy('register'),
    logout: jasmine.createSpy('logout'),
    aviso: '',
    limpiarAviso: jasmine.createSpy('limpiarAviso'),
    ...extra,
  };
}

/**
 * Renderiza un componente dentro de un router en memoria y con el contexto de auth falso.
 *  - ruta: URL inicial (ej. '/noticias/1')
 *  - patron: patrón de la ruta para leer parámetros (ej. '/noticias/:id')
 *  - estado: "location.state" inicial (ej. { from: '/admin' })
 *  - otrasRutas: rutas extra para comprobar redirecciones (ej. { '/admin': 'Página admin' })
 */
export function renderConAuth(ui, { auth = crearAuthFalso(), ruta = '/', patron = '*', estado, otrasRutas = {} } = {}) {
  const entrada = estado ? { pathname: ruta, state: estado } : ruta;
  return render(
    <AuthContext.Provider value={auth}>
      <MemoryRouter initialEntries={[entrada]}>
        <Routes>
          <Route path={patron} element={ui} />
          {Object.entries(otrasRutas).map(([path, texto]) => (
            <Route key={path} path={path} element={<p>{texto}</p>} />
          ))}
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>,
  );
}

/** Promesa que nunca termina: sirve para probar el estado "Cargando...". */
export const promesaPendiente = () => new Promise(() => {});

/**
 * Espera (reintentando) hasta que la condición sea verdadera, por ejemplo cuando el
 * componente se actualiza después de una respuesta asíncrona de la API.
 * Ojo: en Jasmine, expect() NO lanza error al fallar, por eso waitFor necesita
 * una condición que lance (throw) mientras no se cumple.
 */
export function esperarHasta(condicion, mensaje = 'la condición no se cumplió a tiempo') {
  return waitFor(() => {
    if (!condicion()) throw new Error(mensaje);
  });
}
