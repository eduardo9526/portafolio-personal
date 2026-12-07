import { screen } from '@testing-library/react';
import { Noticias } from '../components/Noticias';
import { noticiasService } from '../services';
import { crearAuthFalso, promesaPendiente, renderConAuth } from './helpers';
import { NOTICIAS } from './datos';

describe('Noticias (últimas noticias en el inicio)', () => {
  it('muestra "Cargando..." mientras espera la API', () => {
    spyOn(noticiasService, 'listar').and.returnValue(promesaPendiente());
    renderConAuth(<Noticias />);
    expect(screen.queryByText('Cargando...')).not.toBeNull();
  });

  it('muestra solo la cantidad indicada en "limite" y recorta textos largos', async () => {
    spyOn(noticiasService, 'listar').and.resolveTo(NOTICIAS);
    renderConAuth(<Noticias titulo="Novedades" limite={3} />);
    expect(await screen.findByText('Certificación React')).toBeTruthy();
    expect(screen.queryByText('Novedades')).not.toBeNull();
    expect(screen.queryByText('Cuarta noticia')).toBeNull();
    expect(screen.queryByText(`${'x'.repeat(160)}...`)).not.toBeNull();
    expect(screen.getAllByText('Leer más').length).toBe(3);
  });

  it('el visitante no ve el botón Editar, el ADMIN sí', async () => {
    spyOn(noticiasService, 'listar').and.resolveTo(NOTICIAS.slice(0, 1));
    renderConAuth(<Noticias />);
    await screen.findByText('Certificación React');
    expect(screen.queryByText('Editar')).toBeNull();
  });

  it('el ADMIN ve el enlace para editar cada noticia', async () => {
    spyOn(noticiasService, 'listar').and.resolveTo(NOTICIAS.slice(0, 1));
    renderConAuth(<Noticias />, { auth: crearAuthFalso({ rol: 'ADMIN' }) });
    const editar = await screen.findByText('Editar');
    expect(editar.closest('a').getAttribute('href')).toBe('/admin/noticias/1/editar');
  });

  it('avisa cuando no hay noticias', async () => {
    spyOn(noticiasService, 'listar').and.resolveTo([]);
    renderConAuth(<Noticias />);
    expect(await screen.findByText('Aún no hay noticias publicadas.')).toBeTruthy();
  });

  it('muestra el error si la API falla', async () => {
    spyOn(noticiasService, 'listar').and.rejectWith(new Error('Servidor caído'));
    renderConAuth(<Noticias />);
    expect(await screen.findByText('Servidor caído')).toBeTruthy();
  });
});
