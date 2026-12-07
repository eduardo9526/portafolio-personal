import { screen } from '@testing-library/react';
import { Proyectos } from '../components/Proyectos';
import { proyectosService } from '../services';
import { renderConAuth } from './helpers';
import { PROYECTOS } from './datos';

describe('Proyectos', () => {
  it('muestra cada proyecto con sus tecnologías como badges', async () => {
    spyOn(proyectosService, 'listar').and.resolveTo(PROYECTOS);
    renderConAuth(<Proyectos titulo="Mis Proyectos" colorBadge="dark" />);
    expect(await screen.findByText('Gestión Académica')).toBeTruthy();
    const badge = screen.getByText('React');
    expect(badge.className).toContain('bg-dark'); // la prop colorBadge cambia el color
    expect(screen.queryByText('Chart.js')).not.toBeNull();
  });

  it('solo muestra imagen y enlace si el proyecto los tiene', async () => {
    spyOn(proyectosService, 'listar').and.resolveTo(PROYECTOS);
    renderConAuth(<Proyectos />);
    await screen.findByText('Monitoreo IoT');
    expect(screen.getAllByRole('img').length).toBe(1);
    const enlaces = screen.getAllByText(/Ver repositorio/);
    expect(enlaces.length).toBe(1);
    expect(enlaces[0].closest('a').getAttribute('href')).toBe('https://github.com/x/1');
  });

  it('muestra el error si la API falla', async () => {
    spyOn(proyectosService, 'listar').and.rejectWith(new Error('Sin conexión'));
    renderConAuth(<Proyectos />);
    expect(await screen.findByText('Sin conexión')).toBeTruthy();
  });
});
