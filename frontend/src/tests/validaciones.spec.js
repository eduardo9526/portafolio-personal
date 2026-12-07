import {
  esValido, separarTecnologias, sugerenciasCorreo, validarContacto, validarLogin,
  validarNoticia, validarProyecto, validarRegistro, validarTexto, validarUrl,
} from '../utils/validaciones';

describe('validaciones.js (funciones puras de validación)', () => {
  describe('validarTexto', () => {
    it('exige el campo obligatorio y revisa largo mínimo y máximo', () => {
      expect(validarTexto('   ', 'El título')).toBe('El título es obligatorio.');
      expect(validarTexto('ab', 'El título', { min: 5 })).toContain('al menos 5');
      expect(validarTexto('abcdef', 'El título', { max: 3 })).toContain('superar los 3');
      expect(validarTexto('Correcto', 'El título', { min: 5, max: 20 })).toBe('');
    });

    it('un campo opcional vacío es válido', () => {
      expect(validarTexto('', 'La descripción', { obligatorio: false })).toBe('');
    });
  });

  it('validarUrl acepta vacío o http(s):// y rechaza otras', () => {
    expect(validarUrl('', 'La URL')).toBe('');
    expect(validarUrl('https://github.com/x', 'La URL')).toBe('');
    expect(validarUrl('github.com/x', 'La URL')).toContain('http://');
    expect(validarUrl(`https://${'a'.repeat(1000)}`, 'La URL')).toContain('demasiado larga');
  });

  it('validarLogin exige usuario y contraseña', () => {
    expect(validarLogin({ username: '', password: '' })).toEqual({
      username: 'Ingresa tu usuario.', password: 'Ingresa tu contraseña.',
    });
    expect(esValido(validarLogin({ username: 'admin', password: '1234' }))).toBeTrue();
  });

  describe('validarRegistro', () => {
    const valido = { username: 'javier.dev', password: 'clave1', confirmar: 'clave1' };

    it('acepta datos correctos', () => {
      expect(validarRegistro(valido)).toEqual({});
    });

    it('detecta contraseñas distintas', () => {
      expect(validarRegistro({ ...valido, confirmar: 'otra' }).confirmar).toBe('Las contraseñas no coinciden.');
    });

    it('rechaza usuarios con espacios o símbolos y muy cortos', () => {
      expect(validarRegistro({ ...valido, username: 'mi usuario' }).username).toContain('Usa solo letras');
      expect(validarRegistro({ ...valido, username: 'ab' }).username).toContain('al menos 3');
    });

    it('revisa el largo de la contraseña y que se repita', () => {
      expect(validarRegistro({ ...valido, password: '123', confirmar: '123' }).password).toContain('al menos 4');
      const larga = 'x'.repeat(73);
      expect(validarRegistro({ ...valido, password: larga, confirmar: larga }).password).toContain('72');
      expect(validarRegistro({ ...valido, password: '' }).password).toBe('La contraseña es obligatoria.');
      expect(validarRegistro({ ...valido, confirmar: '' }).confirmar).toBe('Repite la contraseña.');
    });
  });

  describe('validarContacto', () => {
    it('valida formato de correo y largo del mensaje', () => {
      const errores = validarContacto({ nombre: 'A', correo: 'ana@', mensaje: 'Hola' });
      expect(errores.nombre).toContain('al menos 2');
      expect(errores.correo).toContain('correo válido');
      expect(errores.mensaje).toContain('al menos 10');
    });

    it('exige el correo y limita su largo', () => {
      expect(validarContacto({ nombre: 'Ana', correo: '', mensaje: 'x'.repeat(20) }).correo).toBe('El correo es obligatorio.');
      expect(validarContacto({ nombre: 'Ana', correo: `${'a'.repeat(150)}@x.cl`, mensaje: 'x'.repeat(20) }).correo)
        .toContain('demasiado largo');
    });

    it('acepta un mensaje correcto', () => {
      expect(validarContacto({ nombre: 'Ana', correo: 'ana@correo.cl', mensaje: 'Hola, quiero contactarte.' })).toEqual({});
    });
  });

  it('validarNoticia exige título, categoría y contenido', () => {
    const errores = validarNoticia({ titulo: 'Hola', categoria: '', contenido: 'corto' });
    expect(Object.keys(errores)).toEqual(['titulo', 'categoria', 'contenido']);
  });

  it('validarProyecto revisa título, URLs y tecnologías', () => {
    const errores = validarProyecto({
      titulo: '', descripcion: '', tecnologias: `React, ${'x'.repeat(51)}`, imagen: 'foto.jpg', link: 'https://github.com/x',
    });
    expect(Object.keys(errores)).toEqual(['titulo', 'tecnologias', 'imagen']);
  });

  it('separarTecnologias limpia espacios, vacíos y repetidos', () => {
    expect(separarTecnologias(' React, ,Java, React ')).toEqual(['React', 'Java']);
    expect(separarTecnologias(undefined)).toEqual([]);
  });

  it('sugerenciasCorreo propone dominios comunes con lo que se escribió', () => {
    expect(sugerenciasCorreo('ana@gm')).toContain('ana@gmail.com');
    expect(sugerenciasCorreo('')).toEqual([]);
    expect(sugerenciasCorreo('mi nombre')).toEqual([]);
  });
});
