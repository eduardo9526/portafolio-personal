import { screen } from '@testing-library/react';
import DetalleNoticia from '../pages/DetalleNoticia';
import { noticiasService } from '../services';
import { ApiError } from '../services/api';
import { crearAuthFalso, renderConAuth } from './helpers';
import { NOTICIAS } from './datos';

const renderDetalle = (auth) =>
  renderConAuth(<DetalleNoticia />, { auth, ruta: '/noticias/1', patron: '/noticias/:id' });

describe('DetalleNoticia', () => {
  it('pide la noticia según el :id de la URL y la muestra', async () => {
    const spy = spyOn(noticiasService, 'obtener').and.resolveTo(NOTICIAS[0]);
    renderDetalle();
    expect(await screen.findByRole('heading', { name: 'Certificación React' })).toBeTruthy();
    expect(spy).toHaveBeenCalledWith('1');
    const publicado = screen.getByText(/Publicado el/);
    expect(publicado.textContent).toContain('2026-10-15');
    expect(publicado.textContent).toContain('admin');
    expect(publicado.querySelector('time').getAttribute('datetime')).toBe('2026-10-15');
    expect(screen.queryByText('Editar')).toBeNull();
  });

  it('el ADMIN ve el botón Editar', async () => {
    spyOn(noticiasService, 'obtener').and.resolveTo(NOTICIAS[0]);
    renderDetalle(crearAuthFalso({ rol: 'ADMIN' }));
    expect(await screen.findByText('Editar')).toBeTruthy();
  });

  it('si la API responde 404 muestra "Artículo no encontrado."', async () => {
    spyOn(noticiasService, 'obtener').and.rejectWith(new ApiError(404, 'Noticia no encontrada'));
    renderDetalle();
    expect(await screen.findByText('Artículo no encontrado.')).toBeTruthy();
  });

  it('otros errores muestran el mensaje del backend', async () => {
    spyOn(noticiasService, 'obtener').and.rejectWith(new ApiError(500, 'Error 500'));
    renderDetalle();
    expect(await screen.findByText('Error 500')).toBeTruthy();
  });
});
