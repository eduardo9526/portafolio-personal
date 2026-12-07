import { SESSION_KEY, decodeJwt, isTokenExpired, loadSession, saveSession } from '../auth/session';
import { crearTokenFalso } from './helpers';

describe('session (gestión de sesión en el navegador)', () => {
  it('decodifica el payload del JWT', () => {
    const token = crearTokenFalso({ sub: 'user', rol: 'USER' });
    expect(decodeJwt(token)).toEqual(jasmine.objectContaining({ sub: 'user', rol: 'USER' }));
  });

  it('devuelve null con un token mal formado', () => {
    expect(decodeJwt('basura')).toBeNull();
  });

  it('detecta un token expirado', () => {
    expect(isTokenExpired(crearTokenFalso({ expEnSegundos: -10 }))).toBe(true);
    expect(isTokenExpired(crearTokenFalso({ expEnSegundos: 600 }))).toBe(false);
  });

  it('persiste la sesión y la recupera', () => {
    const token = crearTokenFalso();
    saveSession({ token, username: 'admin', rol: 'ADMIN' });
    expect(loadSession()).toEqual({ token, username: 'admin', rol: 'ADMIN' });
  });

  it('no guarda la contraseña aunque venga en el objeto', () => {
    saveSession({ token: crearTokenFalso(), username: 'admin', rol: 'ADMIN', password: '1234' });
    expect(localStorage.getItem(SESSION_KEY)).not.toContain('1234');
  });

  it('borra automáticamente una sesión expirada', () => {
    saveSession({ token: crearTokenFalso({ expEnSegundos: -1 }), username: 'admin', rol: 'ADMIN' });
    expect(loadSession()).toBeNull();
    expect(localStorage.getItem(SESSION_KEY)).toBeNull();
  });
});
