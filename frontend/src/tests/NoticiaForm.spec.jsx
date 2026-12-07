import { fireEvent, screen } from '@testing-library/react';
import NoticiaForm from '../pages/admin/NoticiaForm';
import { noticiasService } from '../services';
import { crearAuthFalso, renderConAuth } from './helpers';
import { NOTICIAS } from './datos';

const ADMIN = crearAuthFalso({ rol: 'ADMIN' });
const renderNueva = () =>
  renderConAuth(<NoticiaForm />, { auth: ADMIN, ruta: '/admin/noticias/nueva', patron: '/admin/noticias/nueva', otrasRutas: { '/admin': 'Panel' } });
const renderEditar = () =>
  renderConAuth(<NoticiaForm />, { auth: ADMIN, ruta: '/admin/noticias/1/editar', patron: '/admin/noticias/:id/editar', otrasRutas: { '/admin': 'Panel' } });

const enviar = () => fireEvent.submit(screen.getByRole('button', { name: 'Guardar noticia' }).closest('form'));

describe('NoticiaForm (crear / editar noticia)', () => {
  it('crea una noticia con POST y vuelve al panel', async () => {
    const crear = spyOn(noticiasService, 'crear').and.resolveTo({ id: 9 });
    renderNueva();
    expect(screen.queryByText('Crear nueva noticia')).not.toBeNull();
    fireEvent.change(screen.getByLabelText('Título'), { target: { value: 'Nueva noticia de prueba' } });
    fireEvent.change(screen.getByLabelText('Categoría'), { target: { value: 'Deportes' } });
    fireEvent.change(screen.getByLabelText('Contenido'), { target: { value: 'Contenido suficientemente largo.' } });
    enviar();
    expect(await screen.findByText('Panel')).toBeTruthy();
    expect(crear).toHaveBeenCalledWith(jasmine.objectContaining({ titulo: 'Nueva noticia de prueba', categoria: 'Deportes' }));
  });

  it('en modo edición carga la noticia y la actualiza con PUT', async () => {
    spyOn(noticiasService, 'obtener').and.resolveTo(NOTICIAS[0]);
    const actualizar = spyOn(noticiasService, 'actualizar').and.resolveTo({});
    renderEditar();
    expect(await screen.findByDisplayValue('Certificación React')).toBeTruthy();
    expect(screen.queryByText('Editar noticia')).not.toBeNull();
    enviar();
    expect(await screen.findByText('Panel')).toBeTruthy();
    expect(actualizar).toHaveBeenCalledWith('1', jasmine.objectContaining({ titulo: 'Certificación React' }));
  });

  it('validación: no envía si el título y el contenido son muy cortos', () => {
    const crear = spyOn(noticiasService, 'crear');
    renderNueva();
    fireEvent.change(screen.getByLabelText('Título'), { target: { value: 'Hola' } });
    enviar();
    expect(screen.queryByText(/El título debe tener al menos 5/)).not.toBeNull();
    expect(screen.queryByText('El contenido es obligatorio.')).not.toBeNull();
    expect(crear).not.toHaveBeenCalled();
  });

  it('sugiere categorías con un datalist', () => {
    renderNueva();
    const lista = document.getElementById(screen.getByLabelText('Categoría').getAttribute('list'));
    expect([...lista.options].map((o) => o.value)).toEqual(['Tecnología', 'Deportes', 'Cultura', 'General']);
  });

  it('muestra el error del backend y no sale del formulario', async () => {
    spyOn(noticiasService, 'crear').and.rejectWith(new Error('titulo: el título es obligatorio'));
    renderNueva();
    fireEvent.change(screen.getByLabelText('Título'), { target: { value: 'Título válido' } });
    fireEvent.change(screen.getByLabelText('Contenido'), { target: { value: 'Contenido suficientemente largo.' } });
    enviar();
    expect(await screen.findByText('titulo: el título es obligatorio')).toBeTruthy();
    expect(screen.queryByText('Panel')).toBeNull();
  });

  it('muestra el error si no se puede cargar la noticia a editar', async () => {
    spyOn(noticiasService, 'obtener').and.rejectWith(new Error('Noticia no encontrada'));
    renderEditar();
    expect(await screen.findByText('Noticia no encontrada')).toBeTruthy();
  });
});
