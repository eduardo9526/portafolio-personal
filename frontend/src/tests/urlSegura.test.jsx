import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { urlSegura } from '../utils/url';
import { Proyectos } from '../components/Proyectos';
import { proyectosService } from '../services';

describe('urlSegura (enlaces e imágenes dinámicas)', () => {
  it('acepta http y https', () => {
    expect(urlSegura('https://images.unsplash.com/foto.jpg')).toBe('https://images.unsplash.com/foto.jpg');
    expect(urlSegura('http://ejemplo.cl/')).toBe('http://ejemplo.cl/');
  });

  it('rechaza javascript:, data: y valores vacíos o relativos', () => {
    expect(urlSegura('javascript:alert(1)')).toBeUndefined();
    expect(urlSegura(' JaVaScRiPt:alert(1)')).toBeUndefined();
    expect(urlSegura('data:text/html;base64,PHNjcmlwdD4=')).toBeUndefined();
    expect(urlSegura('/ruta/relativa')).toBeUndefined();
    expect(urlSegura('')).toBeUndefined();
    expect(urlSegura(null)).toBeUndefined();
  });

  it('Proyectos no pone en href/src una URL peligrosa y usa rel="noopener noreferrer"', async () => {
    vi.spyOn(proyectosService, 'listar').mockResolvedValue([
      { id: 1, titulo: 'Malo', descripcion: '', tecnologias: [], imagen: 'data:image/svg+xml,<svg/>', link: 'javascript:alert(1)' },
      { id: 2, titulo: 'Bueno', descripcion: '', tecnologias: [], imagen: 'https://images.unsplash.com/a.jpg', link: 'https://github.com/x' },
    ]);
    render(<Proyectos />);
    await screen.findByText('Bueno');
    // react-bootstrap renderiza el botón con href como <a>; sin URL válida no lleva href
    const enlaces = [...document.querySelectorAll('a[href]')].filter((a) => a.textContent.includes('Ver repositorio'));
    expect(enlaces).toHaveLength(1);
    expect(enlaces[0]).toHaveAttribute('href', 'https://github.com/x');
    expect(enlaces[0]).toHaveAttribute('rel', 'noopener noreferrer');
    expect(document.querySelector('[href^="javascript"]')).toBeNull();
    expect(document.querySelector('img[src^="data:"]')).toBeNull();
    vi.restoreAllMocks();
  });
});
