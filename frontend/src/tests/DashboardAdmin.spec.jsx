import { fireEvent, screen, within } from '@testing-library/react';
import DashboardAdmin from '../pages/admin/DashboardAdmin';
import { mensajesService, noticiasService, proyectosService, usuariosService } from '../services';
import { crearAuthFalso, renderConAuth, esperarHasta } from './helpers';
import { MENSAJES, NOTICIAS, PROYECTOS, USUARIOS } from './datos';

/** Spies para las 4 llamadas que hace el panel al cargar. */
function simularApi() {
  return {
    noticias: spyOn(noticiasService, 'listar').and.resolveTo(NOTICIAS),
    proyectos: spyOn(proyectosService, 'listar').and.resolveTo(PROYECTOS),
    mensajes: spyOn(mensajesService, 'listar').and.resolveTo(MENSAJES),
    usuarios: spyOn(usuariosService, 'listar').and.resolveTo(USUARIOS),
  };
}

const renderPanel = () => renderConAuth(<DashboardAdmin />, { auth: crearAuthFalso({ rol: 'ADMIN', usuario: 'admin' }) });

/** Abre una pestaña del panel. */
const abrirPestana = (nombre) => fireEvent.click(screen.getByRole('tab', { name: nombre }));

describe('DashboardAdmin (panel solo ADMIN)', () => {
  it('carga los 4 recursos y muestra los totales', async () => {
    const api = simularApi();
    renderPanel();
    expect(await screen.findByText('Noticias', { selector: 'p' })).toBeTruthy();
    const totales = screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent);
    expect(totales).toEqual(['4', '2', '2', '2']);
    expect(api.usuarios).toHaveBeenCalledTimes(1);
  });

  it('eliminar una noticia pide confirmación, llama a la API y recarga', async () => {
    const api = simularApi();
    spyOn(window, 'confirm').and.returnValue(true);
    const eliminar = spyOn(noticiasService, 'eliminar').and.resolveTo(null);
    renderPanel();
    const fila = (await screen.findByText('Hackathon Duoc')).closest('tr');
    fireEvent.click(within(fila).getByText('Eliminar'));
    expect(await screen.findByText('Noticia eliminada')).toBeTruthy();
    expect(window.confirm).toHaveBeenCalledWith('¿Eliminar "Hackathon Duoc"?');
    expect(eliminar).toHaveBeenCalledWith(2);
    expect(api.noticias).toHaveBeenCalledTimes(2); // carga inicial + recarga
  });

  it('si se cancela la confirmación no elimina nada', async () => {
    simularApi();
    spyOn(window, 'confirm').and.returnValue(false);
    const eliminar = spyOn(noticiasService, 'eliminar');
    renderPanel();
    const fila = (await screen.findByText('Hackathon Duoc')).closest('tr');
    fireEvent.click(within(fila).getByText('Eliminar'));
    expect(eliminar).not.toHaveBeenCalled();
  });

  it('muestra el error si una acción falla (ej. 403)', async () => {
    simularApi();
    spyOn(window, 'confirm').and.returnValue(true);
    spyOn(proyectosService, 'eliminar').and.rejectWith(new Error('No tienes permisos para realizar esta acción'));
    renderPanel();
    await screen.findByText('Hackathon Duoc');
    abrirPestana('Proyectos');
    const fila = screen.getByText('Monitoreo IoT').closest('tr');
    fireEvent.click(within(fila).getByText('Eliminar'));
    expect(await screen.findByText('No tienes permisos para realizar esta acción')).toBeTruthy();
  });

  it('lista mensajes indicando si son de un usuario o anónimos y permite borrarlos', async () => {
    simularApi();
    spyOn(window, 'confirm').and.returnValue(true);
    const eliminar = spyOn(mensajesService, 'eliminar').and.resolveTo(null);
    renderPanel();
    await screen.findByText('Hackathon Duoc');
    abrirPestana('Mensajes (2)');
    expect(screen.queryByText('usuario: user')).not.toBeNull();
    expect(screen.queryByText('anónimo')).not.toBeNull();
    fireEvent.click(screen.getAllByRole('button', { name: 'Eliminar' }).find((b) => b.className.includes('outline-danger')));
    await esperarHasta(() => eliminar.calls.any());
    expect(eliminar).toHaveBeenCalledWith(7);
  });

  it('cambia el rol de otro usuario y no permite cambiar el propio', async () => {
    simularApi();
    const cambiarRol = spyOn(usuariosService, 'cambiarRol').and.resolveTo({});
    renderPanel();
    await screen.findByText('Hackathon Duoc');
    abrirPestana('Usuarios y roles');
    expect(screen.getByLabelText('Rol de admin').disabled).toBeTrue();
    fireEvent.change(screen.getByLabelText('Rol de user'), { target: { value: 'ADMIN' } });
    expect(await screen.findByText('Rol de user actualizado a ADMIN')).toBeTruthy();
    expect(cambiarRol).toHaveBeenCalledWith(2, 'ADMIN');
  });

  it('elimina un usuario', async () => {
    simularApi();
    spyOn(window, 'confirm').and.returnValue(true);
    const eliminar = spyOn(usuariosService, 'eliminar').and.resolveTo(null);
    renderPanel();
    await screen.findByText('Hackathon Duoc');
    abrirPestana('Usuarios y roles');
    const fila = screen.getByText('user', { selector: 'td' }).closest('tr');
    fireEvent.click(within(fila).getByText('Eliminar'));
    expect(await screen.findByText('Usuario eliminado')).toBeTruthy();
    expect(eliminar).toHaveBeenCalledWith(2);
  });

  it('muestra el error si no se pueden cargar los datos', async () => {
    simularApi().usuarios.and.rejectWith(new Error('Debes iniciar sesión'));
    renderPanel();
    expect(await screen.findByText('Debes iniciar sesión')).toBeTruthy();
  });
});
