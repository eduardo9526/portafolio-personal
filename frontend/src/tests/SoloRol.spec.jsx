import { screen } from '@testing-library/react';
import SoloRol from '../components/SoloRol';
import { crearAuthFalso, renderConAuth } from './helpers';

describe('SoloRol (mostrar u ocultar según el rol)', () => {
  const boton = <SoloRol roles={['ADMIN']} fallback={<span>Sin permiso</span>}><button>Eliminar</button></SoloRol>;

  it('muestra el contenido a un ADMIN', () => {
    renderConAuth(boton, { auth: crearAuthFalso({ rol: 'ADMIN' }) });
    expect(screen.queryByText('Eliminar')).not.toBeNull();
  });

  it('a un USER le muestra el fallback y no el botón', () => {
    renderConAuth(boton, { auth: crearAuthFalso({ rol: 'USER' }) });
    expect(screen.queryByText('Eliminar')).toBeNull();
    expect(screen.queryByText('Sin permiso')).not.toBeNull();
  });

  it('a un visitante no le muestra nada si no hay fallback', () => {
    renderConAuth(<SoloRol roles={['USER', 'ADMIN']}><p>Solo socios</p></SoloRol>);
    expect(screen.queryByText('Solo socios')).toBeNull();
  });
});
