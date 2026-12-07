import { fireEvent, screen } from '@testing-library/react';
import Registro from '../pages/Registro';
import { crearAuthFalso, renderConAuth } from './helpers';

function renderRegistro(auth = crearAuthFalso()) {
  renderConAuth(<Registro />, { auth, ruta: '/registro', patron: '/registro', otrasRutas: { '/mi-cuenta': 'Página mi cuenta' } });
  return auth;
}

function completar({ usuario = 'nuevo', clave = 'clave1', confirmar = 'clave1' } = {}) {
  fireEvent.change(screen.getByLabelText('Usuario'), { target: { value: usuario } });
  fireEvent.change(screen.getByLabelText('Contraseña'), { target: { value: clave } });
  fireEvent.change(screen.getByLabelText('Confirmar contraseña'), { target: { value: confirmar } });
  fireEvent.submit(screen.getByRole('button', { name: 'Registrarme' }).closest('form'));
}

describe('Registro', () => {
  it('con contraseñas distintas muestra error y NO llama a la API', () => {
    const auth = renderRegistro();
    completar({ clave: 'clave1', confirmar: 'otra99' });
    expect(screen.queryByText('Las contraseñas no coinciden.')).not.toBeNull();
    expect(auth.register).not.toHaveBeenCalled();
  });

  it('rechaza un usuario con espacios y una contraseña corta', () => {
    const auth = renderRegistro();
    completar({ usuario: 'mi usuario', clave: '12', confirmar: '12' });
    expect(screen.queryByText(/Usa solo letras/)).not.toBeNull();
    expect(screen.queryByText(/al menos 4 caracteres/)).not.toBeNull();
    expect(auth.register).not.toHaveBeenCalled();
  });

  it('con datos válidos registra y lleva a Mi cuenta', async () => {
    const auth = crearAuthFalso();
    auth.register.and.resolveTo({ rol: 'USER' });
    renderRegistro(auth);
    completar({ usuario: ' nuevo ' });
    expect(await screen.findByText('Página mi cuenta')).toBeTruthy();
    expect(auth.register).toHaveBeenCalledWith('nuevo', 'clave1');
  });

  it('muestra el error del backend si el usuario ya existe', async () => {
    const auth = crearAuthFalso();
    auth.register.and.rejectWith(new Error('El usuario ya existe'));
    renderRegistro(auth);
    completar({ usuario: 'admin' });
    expect(await screen.findByText('El usuario ya existe')).toBeTruthy();
  });

  it('si ya hay sesión redirige a Mi cuenta', () => {
    renderRegistro(crearAuthFalso({ rol: 'USER' }));
    expect(screen.queryByText('Página mi cuenta')).not.toBeNull();
  });
});
