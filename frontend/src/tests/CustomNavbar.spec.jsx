import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../auth/AuthProvider';
import CustomNavbar from '../components/CustomNavbar';
import { guardarSesionFalsa } from './helpers';

const renderNavbar = () =>
  render(
    <AuthProvider>
      <MemoryRouter>
        <CustomNavbar nombreSitio="Portafolio" />
      </MemoryRouter>
    </AuthProvider>,
  );

describe('CustomNavbar (menú según rol)', () => {
  it('visitante ve Iniciar sesión y no ve Panel Admin', () => {
    renderNavbar();
    expect(screen.queryByText('Iniciar sesión')).not.toBeNull();
    expect(screen.queryByText('Panel Admin')).toBeNull();
  });

  it('USER ve Mi cuenta pero no Panel Admin', () => {
    guardarSesionFalsa('USER');
    renderNavbar();
    expect(screen.queryByText('Mi cuenta')).not.toBeNull();
    expect(screen.queryByText('Panel Admin')).toBeNull();
    expect(screen.getByTestId('badge-rol').textContent).toContain('USER');
  });

  it('ADMIN ve Panel Admin', () => {
    guardarSesionFalsa('ADMIN');
    renderNavbar();
    expect(screen.queryByText('Panel Admin')).not.toBeNull();
    expect(screen.getByTestId('badge-rol').textContent).toContain('ADMIN');
  });
});
