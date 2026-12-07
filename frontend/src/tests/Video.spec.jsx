import { render, screen } from '@testing-library/react';
import VideoPresentacion from '../components/VideoPresentacion';
import { urlEmbebida } from '../utils/video';

describe('Video embebido', () => {
  it('urlEmbebida convierte enlaces de YouTube al formato embed sin cookies', () => {
    const esperado = 'https://www.youtube-nocookie.com/embed/abc123XYZ_-';
    expect(urlEmbebida('https://www.youtube.com/watch?v=abc123XYZ_-')).toBe(esperado);
    expect(urlEmbebida('https://youtu.be/abc123XYZ_-')).toBe(esperado);
    expect(urlEmbebida('https://www.youtube.com/embed/abc123XYZ_-')).toBe(esperado);
    expect(urlEmbebida('https://www.youtube.com/watch?list=x&v=abc123XYZ_-')).toBe(esperado);
    expect(urlEmbebida('')).toBe('');
    expect(urlEmbebida('https://vimeo.com/1')).toBe('');
  });

  it('muestra un iframe accesible (con title) dentro de un contenedor responsivo', () => {
    render(<VideoPresentacion url="https://youtu.be/abc123XYZ_-" titulo="Demo del proyecto" />);
    const iframe = screen.getByTitle('Demo del proyecto');
    expect(iframe.tagName).toBe('IFRAME');
    expect(iframe.getAttribute('src')).toContain('/embed/abc123XYZ_-');
    expect(iframe.parentElement.className).toContain('ratio-16x9');
    expect(screen.getByText('Ver el video en una pestaña nueva').getAttribute('href')).toBe('https://youtu.be/abc123XYZ_-');
  });

  it('sin URL muestra un aviso en lugar del reproductor', () => {
    render(<VideoPresentacion url="" />);
    expect(document.querySelector('iframe')).toBeNull();
    expect(screen.getByText(/estará disponible pronto/)).toBeTruthy();
  });
});
