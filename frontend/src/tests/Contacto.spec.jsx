import { fireEvent, screen } from '@testing-library/react';
import Contacto from '../components/Contacto';
import { mensajesService } from '../services';
import { crearAuthFalso, renderConAuth, esperarHasta } from './helpers';

function completar({ nombre = 'Ana', correo = 'ana@correo.cl', mensaje = 'Hola, me interesa tu proyecto.' } = {}) {
  fireEvent.change(screen.getByLabelText('Nombre'), { target: { value: nombre } });
  fireEvent.change(screen.getByLabelText('Correo'), { target: { value: correo } });
  fireEvent.change(screen.getByLabelText('Mensaje'), { target: { value: mensaje } });
  fireEvent.submit(screen.getByRole('button', { name: 'Enviar mensaje' }).closest('form'));
}

describe('Contacto', () => {
  it('éxito: envía el mensaje a la API, avisa y limpia el formulario', async () => {
    const spy = spyOn(mensajesService, 'enviar').and.resolveTo({ id: 1 });
    renderConAuth(<Contacto textoBoton="Enviar mensaje" />);
    completar();
    expect(await screen.findByText('¡Mensaje enviado con éxito!')).toBeTruthy();
    expect(spy).toHaveBeenCalledWith({ nombre: 'Ana', correo: 'ana@correo.cl', mensaje: 'Hola, me interesa tu proyecto.' });
    expect(screen.getByLabelText('Nombre').value).toBe('');
  });

  it('error: muestra el mensaje del backend y conserva lo escrito', async () => {
    spyOn(mensajesService, 'enviar').and.rejectWith(new Error('No se pudo conectar con el servidor'));
    renderConAuth(<Contacto textoBoton="Enviar mensaje" />);
    completar();
    expect(await screen.findByText('No se pudo conectar con el servidor')).toBeTruthy();
    expect(screen.getByLabelText('Nombre').value).toBe('Ana');
  });

  it('validación: correo inválido y mensaje corto bloquean el envío', () => {
    const spy = spyOn(mensajesService, 'enviar');
    renderConAuth(<Contacto textoBoton="Enviar mensaje" />);
    completar({ nombre: '', correo: 'ana@correo', mensaje: 'Hola' });
    expect(screen.queryByText('El nombre es obligatorio.')).not.toBeNull();
    expect(screen.queryByText(/Escribe un correo válido/)).not.toBeNull();
    expect(screen.queryByText(/al menos 10 caracteres/)).not.toBeNull();
    expect(spy).not.toHaveBeenCalled();
  });

  it('sugiere dominios de correo en un datalist', () => {
    renderConAuth(<Contacto />);
    const correo = screen.getByLabelText('Correo');
    fireEvent.change(correo, { target: { value: 'ana' } });
    const opciones = [...document.getElementById(correo.getAttribute('list')).options].map((o) => o.value);
    expect(opciones).toContain('ana@duocuc.cl');
    expect(correo.getAttribute('autocomplete')).toBe('email');
  });

  it('deshabilita el botón mientras envía', async () => {
    let terminar;
    spyOn(mensajesService, 'enviar').and.returnValue(new Promise((r) => { terminar = r; }));
    renderConAuth(<Contacto textoBoton="Enviar mensaje" />);
    completar();
    expect(screen.getByRole('button', { name: 'Enviando...' }).disabled).toBeTrue();
    terminar({});
    await esperarHasta(() => screen.queryByText('¡Mensaje enviado con éxito!') !== null);
  });

  it('con sesión avisa que el mensaje quedará en la cuenta', () => {
    renderConAuth(<Contacto />, { auth: crearAuthFalso({ rol: 'USER' }) });
    expect(screen.getByText(/Has iniciado sesión como/).textContent).toContain('user');
  });
});
