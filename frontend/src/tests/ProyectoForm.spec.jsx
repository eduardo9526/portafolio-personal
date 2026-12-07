import { fireEvent, screen } from '@testing-library/react';
import ProyectoForm from '../pages/admin/ProyectoForm';
import { proyectosService } from '../services';
import { crearAuthFalso, renderConAuth } from './helpers';
import { PROYECTOS } from './datos';

const ADMIN = crearAuthFalso({ rol: 'ADMIN' });
const renderNuevo = () =>
  renderConAuth(<ProyectoForm />, { auth: ADMIN, ruta: '/admin/proyectos/nuevo', patron: '/admin/proyectos/nuevo', otrasRutas: { '/admin': 'Panel' } });
const enviar = () => fireEvent.submit(screen.getByRole('button', { name: 'Guardar proyecto' }).closest('form'));

describe('ProyectoForm (crear / editar proyecto)', () => {
  it('convierte "React, Spring Boot" en una lista de tecnologías al crear', async () => {
    const crear = spyOn(proyectosService, 'crear').and.resolveTo({ id: 5 });
    renderNuevo();
    fireEvent.change(screen.getByLabelText('Título'), { target: { value: 'Mi API' } });
    fireEvent.change(screen.getByLabelText(/Tecnologías/), { target: { value: 'React,  Spring Boot , ,MySQL' } });
    enviar();
    expect(await screen.findByText('Panel')).toBeTruthy();
    expect(crear).toHaveBeenCalledWith(jasmine.objectContaining({ titulo: 'Mi API', tecnologias: ['React', 'Spring Boot', 'MySQL'] }));
  });

  it('en modo edición carga el proyecto y lo actualiza', async () => {
    spyOn(proyectosService, 'obtener').and.resolveTo(PROYECTOS[0]);
    const actualizar = spyOn(proyectosService, 'actualizar').and.resolveTo({});
    renderConAuth(<ProyectoForm />, { auth: ADMIN, ruta: '/admin/proyectos/1/editar', patron: '/admin/proyectos/:id/editar', otrasRutas: { '/admin': 'Panel' } });
    expect(await screen.findByDisplayValue('React, Node.js')).toBeTruthy();
    enviar();
    expect(await screen.findByText('Panel')).toBeTruthy();
    expect(actualizar).toHaveBeenCalledWith('1', jasmine.objectContaining({ tecnologias: ['React', 'Node.js'] }));
  });

  it('validación: rechaza URLs que no empiezan con http(s) y título vacío', () => {
    const crear = spyOn(proyectosService, 'crear');
    renderNuevo();
    fireEvent.change(screen.getByLabelText('URL de imagen'), { target: { value: 'foto.jpg' } });
    enviar();
    expect(screen.queryByText('El título es obligatorio.')).not.toBeNull();
    expect(screen.queryByText(/La URL de la imagen debe comenzar/)).not.toBeNull();
    expect(crear).not.toHaveBeenCalled();
  });

  it('al hacer clic en una sugerencia agrega la tecnología', () => {
    renderNuevo();
    fireEvent.change(screen.getByLabelText(/Tecnologías/), { target: { value: 'React' } });
    fireEvent.click(screen.getByRole('button', { name: '+ MySQL' }));
    expect(screen.getByLabelText(/Tecnologías/).value).toBe('React, MySQL');
    expect(screen.queryByRole('button', { name: '+ React' })).toBeNull();
  });

  it('muestra el error del backend', async () => {
    spyOn(proyectosService, 'crear').and.rejectWith(new Error('No tienes permisos para realizar esta acción'));
    renderNuevo();
    fireEvent.change(screen.getByLabelText('Título'), { target: { value: 'Mi API' } });
    enviar();
    expect(await screen.findByText('No tienes permisos para realizar esta acción')).toBeTruthy();
  });

  it('muestra el error si no se puede cargar el proyecto', async () => {
    spyOn(proyectosService, 'obtener').and.rejectWith(new Error('Proyecto no encontrado'));
    renderConAuth(<ProyectoForm />, { auth: ADMIN, ruta: '/admin/proyectos/9/editar', patron: '/admin/proyectos/:id/editar' });
    expect(await screen.findByText('Proyecto no encontrado')).toBeTruthy();
  });
});
