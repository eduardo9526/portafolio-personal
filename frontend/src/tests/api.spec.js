import { ApiError, apiFetch, http, setUnauthorizedHandler } from '../services/api';
import { authService, mensajesService, noticiasService, proyectosService, usuariosService } from '../services';
import { guardarSesionFalsa } from './helpers';

/**
 * Pruebas del cliente HTTP (axios) SIN backend real.
 * MOCK: se reemplaza el "adapter" de axios (la pieza que hace la petición de red)
 * por una función falsa que responde lo que nosotros decidimos.
 */
describe('api.js y servicios (cliente HTTP con axios)', () => {
  let adapterOriginal;
  let peticiones; // aquí se guardan las peticiones que "salieron"

  /** Configura qué responde la API falsa: status + body (o null = sin conexión). */
  function responder(status, data) {
    http.defaults.adapter = (config) => {
      peticiones.push(config);
      if (status === null) return Promise.reject(Object.assign(new Error('Network Error'), { config }));
      if (status >= 400) {
        return Promise.reject(Object.assign(new Error('HTTP error'), { config, response: { status, data } }));
      }
      return Promise.resolve({ data, status, statusText: 'OK', headers: {}, config });
    };
  }

  beforeEach(() => {
    adapterOriginal = http.defaults.adapter;
    peticiones = [];
  });

  afterEach(() => {
    http.defaults.adapter = adapterOriginal;
    setUnauthorizedHandler(null);
  });

  it('devuelve el JSON de la respuesta', async () => {
    responder(200, [{ id: 1 }]);
    expect(await apiFetch('/noticias')).toEqual([{ id: 1 }]);
  });

  it('devuelve null cuando la respuesta es 204 No Content', async () => {
    responder(204, '');
    expect(await apiFetch('/noticias/1', { method: 'DELETE' })).toBeNull();
  });

  it('agrega el header Authorization cuando hay sesión', async () => {
    const token = guardarSesionFalsa('ADMIN');
    responder(200, {});
    await apiFetch('/auth/me');
    expect(peticiones[0].headers.Authorization).toBe(`Bearer ${token}`);
  });

  it('NO envía el token en login (auth: false)', async () => {
    guardarSesionFalsa('ADMIN');
    responder(200, {});
    await authService.login('admin', '1234');
    expect(peticiones[0].headers.Authorization).toBeUndefined();
  });

  it('convierte el error del backend en ApiError con su mensaje', async () => {
    responder(409, { error: 'El usuario ya existe' });
    await expectAsync(apiFetch('/auth/register', { method: 'POST' }))
      .toBeRejectedWith(jasmine.objectContaining({ status: 409, message: 'El usuario ya existe' }));
  });

  it('usa "Error <status>" si el backend no envía mensaje', async () => {
    responder(500, null);
    await expectAsync(apiFetch('/x')).toBeRejectedWith(jasmine.objectContaining({ message: 'Error 500' }));
  });

  it('informa cuando no hay conexión con el servidor (status 0)', async () => {
    responder(null);
    try {
      await apiFetch('/noticias');
      fail('debía fallar');
    } catch (e) {
      expect(e instanceof ApiError).toBeTrue();
      expect(e.status).toBe(0);
      expect(e.message).toContain('No se pudo conectar');
    }
  });

  it('un 401 teniendo sesión avisa al AuthProvider (token expirado)', async () => {
    guardarSesionFalsa('USER');
    const alExpirar = jasmine.createSpy('alExpirar');
    setUnauthorizedHandler(alExpirar);
    responder(401, { error: 'Token expirado' });
    await expectAsync(apiFetch('/auth/me')).toBeRejected();
    expect(alExpirar).toHaveBeenCalledWith('Token expirado');
  });

  it('un 401 SIN sesión (login fallido) no cierra ninguna sesión', async () => {
    const alExpirar = jasmine.createSpy('alExpirar');
    setUnauthorizedHandler(alExpirar);
    responder(401, { error: 'Usuario o contraseña incorrectos' });
    await expectAsync(authService.login('x', 'y')).toBeRejected();
    expect(alExpirar).not.toHaveBeenCalled();
  });

  it('cada servicio llama al endpoint y método correctos', async () => {
    responder(200, {});
    await noticiasService.listar('Tecnología');
    await noticiasService.categorias();
    await noticiasService.crear({ titulo: 't' });
    await noticiasService.actualizar(3, {});
    await proyectosService.eliminar(4);
    await proyectosService.obtener(4);
    await mensajesService.enviar({});
    await mensajesService.mios();
    await usuariosService.cambiarRol(2, 'ADMIN');
    await authService.refresh();
    const resumen = peticiones.map((p) => `${p.method.toUpperCase()} ${p.url}`);
    expect(resumen).toEqual([
      'GET /noticias?categoria=Tecnolog%C3%ADa',
      'GET /noticias/categorias',
      'POST /noticias',
      'PUT /noticias/3',
      'DELETE /proyectos/4',
      'GET /proyectos/4',
      'POST /mensajes',
      'GET /mensajes/mios',
      'PUT /usuarios/2/rol',
      'POST /auth/refresh',
    ]);
    expect(JSON.parse(peticiones[8].data)).toEqual({ rol: 'ADMIN' });
  });
});
