import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../auth/AuthProvider';
import Login from '../pages/Login';

const renderLogin = () =>
  render(
    <AuthProvider>
      <MemoryRouter>
        <Login />
      </MemoryRouter>
    </AuthProvider>,
  );

describe('Login (credenciales de demo)', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('en producción NO muestra el cartel con las credenciales de demo', () => {
    vi.stubEnv('DEV', false);
    vi.stubEnv('PROD', true);
    renderLogin();
    expect(screen.getByRole('heading', { name: 'Iniciar sesión' })).toBeInTheDocument();
    expect(screen.queryByText(/Demo:/)).not.toBeInTheDocument();
    expect(screen.queryByText(/1234/)).not.toBeInTheDocument();
  });

  it('en desarrollo local sí muestra las credenciales de demo', () => {
    vi.stubEnv('DEV', true);
    vi.stubEnv('PROD', false);
    renderLogin();
    expect(screen.getByText(/Demo:/)).toBeInTheDocument();
  });
});
