import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../App';
import Footer from '../components/Footer';
import { Introduccion } from '../components/Introduccion';
import MiCuenta from '../pages/MiCuenta';
import NoAutorizado from '../pages/NoAutorizado';
import NoEncontrado from '../pages/NoEncontrado';
import { authService, mensajesService, noticiasService, proyectosService } from '../services';
import { crearAuthFalso, renderConAuth } from './helpers';
import { MENSAJES } from './datos';

describe('Páginas y componentes simples', () => {
  it('Footer muestra el año, el nombre y el enlace a GitHub (props)', () => {
    render(<MemoryRouter><Footer nombre="Javier" descripcion="Estudiante" github="https://github.com/ejemplo" anio={2026} /></MemoryRouter>);
    expect(screen.getByText(/© 2026 Javier/)).toBeTruthy();
    expect(screen.getByRole('navigation', { name: 'Enlaces' })).toBeTruthy();
    expect(screen.getByLabelText('GitHub').getAttribute('href')).toBe('https://github.com/ejemplo');
  });

  it('Introducción muestra nombre, descripción y foto con texto alternativo', () => {
    render(<Introduccion nombre="Javier" descripcion="Estudiante" github="https://github.com/x" foto="foto.jpg" />);
    expect(screen.getByRole('heading', { name: 'Javier' })).toBeTruthy();
    expect(screen.getByAltText('Foto de Javier')).toBeTruthy();
  });

  it('NoAutorizado muestra el rol actual', () => {
    renderConAuth(<NoAutorizado />, { auth: crearAuthFalso({ rol: 'USER' }) });
    expect(screen.getByText(/403/)).toBeTruthy();
    expect(screen.getByText('USER')).toBeTruthy();
  });

  it('NoEncontrado muestra 404 y vuelve al inicio', () => {
    renderConAuth(<NoEncontrado />);
    expect(screen.getByRole('link', { name: 'Volver al inicio' }).getAttribute('href')).toBe('/');
  });

  it('MiCuenta muestra el perfil (GET /auth/me) y los mensajes propios', async () => {
    spyOn(authService, 'me').and.resolveTo({ username: 'user', rol: 'USER', fechaRegistro: '2026-11-01T10:00:00' });
    spyOn(mensajesService, 'mios').and.resolveTo(MENSAJES);
    renderConAuth(<MiCuenta />, { auth: crearAuthFalso({ rol: 'USER' }) });
    expect(await screen.findByText('Mis mensajes enviados (2)')).toBeTruthy();
    expect(screen.getByText(/Tu sesión expira a las/)).toBeTruthy();
  });

  it('MiCuenta de un ADMIN ofrece ir al panel y avisa si no hay mensajes', async () => {
    spyOn(authService, 'me').and.resolveTo({ username: 'admin', rol: 'ADMIN' });
    spyOn(mensajesService, 'mios').and.resolveTo([]);
    renderConAuth(<MiCuenta />, { auth: crearAuthFalso({ rol: 'ADMIN' }) });
    expect(await screen.findByText('Ir al Panel Admin')).toBeTruthy();
    expect(screen.getByText(/Aún no envías mensajes/)).toBeTruthy();
  });

  it('MiCuenta muestra el error si la API falla', async () => {
    spyOn(authService, 'me').and.rejectWith(new Error('Debes iniciar sesión'));
    spyOn(mensajesService, 'mios').and.resolveTo([]);
    renderConAuth(<MiCuenta />, { auth: crearAuthFalso({ rol: 'USER' }) });
    expect(await screen.findByText('Debes iniciar sesión')).toBeTruthy();
  });

  it('App completa: arma navbar, inicio y footer (con la API simulada)', async () => {
    spyOn(noticiasService, 'listar').and.resolveTo([]);
    spyOn(proyectosService, 'listar').and.resolveTo([]);
    render(<App />);
    expect(await screen.findByText('Aún no hay noticias publicadas.')).toBeTruthy();
    // Estructura semántica: <header> (banner), <nav>, <main> y <footer> (contentinfo)
    expect(screen.getByRole('banner')).toBeTruthy();
    expect(screen.getAllByRole('navigation').length).toBeGreaterThan(0);
    expect(screen.getByRole('main')).toBeTruthy();
    expect(screen.getByRole('contentinfo')).toBeTruthy();
    expect(document.querySelectorAll('main section').length).toBeGreaterThanOrEqual(4);
  });
});
