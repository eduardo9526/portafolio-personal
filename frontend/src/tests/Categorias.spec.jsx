import { fireEvent, screen } from '@testing-library/react';
import Categorias from '../pages/Categorias';
import { noticiasService } from '../services';
import { renderConAuth, esperarHasta } from './helpers';
import { NOTICIAS } from './datos';

describe('Categorías (filtro de noticias)', () => {
  it('carga las categorías como botones y muestra todas las noticias', async () => {
    spyOn(noticiasService, 'categorias').and.resolveTo(['Tecnología', 'Cultura']);
    spyOn(noticiasService, 'listar').and.resolveTo(NOTICIAS);
    renderConAuth(<Categorias />);
    expect(await screen.findByRole('button', { name: 'Tecnología' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Todas' }).className).toContain('btn-primary');
    expect(screen.getAllByText('Leer más').length).toBe(4);
  });

  it('al hacer clic en una categoría pide solo esas noticias', async () => {
    spyOn(noticiasService, 'categorias').and.resolveTo(['Tecnología', 'Cultura']);
    const listar = spyOn(noticiasService, 'listar').and.callFake((cat) =>
      Promise.resolve(cat ? NOTICIAS.filter((n) => n.categoria === cat) : NOTICIAS));
    renderConAuth(<Categorias />);
    fireEvent.click(await screen.findByRole('button', { name: 'Cultura' }));
    await esperarHasta(() => screen.getAllByText('Leer más').length === 1);
    expect(listar).toHaveBeenCalledWith('Cultura');
    expect(screen.getByRole('button', { name: 'Cultura' }).className).toContain('btn-primary');
  });

  it('avisa si la categoría no tiene artículos', async () => {
    spyOn(noticiasService, 'categorias').and.resolveTo([]);
    spyOn(noticiasService, 'listar').and.resolveTo([]);
    renderConAuth(<Categorias />);
    expect(await screen.findByText('No hay artículos en esta categoría.')).toBeTruthy();
  });

  it('muestra el error si la API falla (y no rompe si fallan las categorías)', async () => {
    spyOn(noticiasService, 'categorias').and.rejectWith(new Error('x'));
    spyOn(noticiasService, 'listar').and.rejectWith(new Error('Error 500'));
    renderConAuth(<Categorias />);
    expect(await screen.findByText('Error 500')).toBeTruthy();
  });
});
