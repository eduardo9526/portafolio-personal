import { cleanup } from '@testing-library/react';

/**
 * Configuración común para TODAS las pruebas (Karma la carga antes que los .spec).
 * Después de cada prueba:
 *  - cleanup(): desmonta los componentes renderizados para que no se mezclen entre pruebas.
 *  - localStorage.clear(): borra la sesión guardada para que cada prueba parta "limpia".
 */
afterEach(() => {
  cleanup();
  localStorage.clear();
});
