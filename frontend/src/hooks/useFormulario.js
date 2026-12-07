import { useState } from 'react';
import { esValido } from '../utils/validaciones';

/**
 * Hook propio para manejar un formulario con validación en JavaScript.
 *
 *  const { valores, errores, cambiar, validarTodo } = useFormulario({ correo: '' }, validarContacto);
 *
 *  - valores: lo que el usuario escribió (estado del formulario).
 *  - errores: { campo: 'mensaje' } con los campos inválidos.
 *  - cambiar: se usa en onChange de cada campo. Después del primer intento de envío,
 *    vuelve a validar mientras se escribe, así el error desaparece al corregirlo.
 *  - validarTodo(): valida todo antes de enviar y devuelve true si se puede enviar.
 *  - reiniciar(): vuelve a los valores iniciales (por ejemplo, tras enviar con éxito).
 */
export function useFormulario(inicial, validar) {
  const [valores, setValores] = useState(inicial);
  const [errores, setErrores] = useState({});
  const [intentado, setIntentado] = useState(false);

  const cambiar = (e) => {
    const nuevos = { ...valores, [e.target.name]: e.target.value };
    setValores(nuevos);
    if (intentado) setErrores(validar(nuevos));
  };

  const validarTodo = () => {
    const encontrados = validar(valores);
    setErrores(encontrados);
    setIntentado(true);
    return esValido(encontrados);
  };

  const reiniciar = (nuevos = inicial) => {
    setValores(nuevos);
    setErrores({});
    setIntentado(false);
  };

  return { valores, setValores, errores, cambiar, validarTodo, reiniciar };
}
