import { afterEach, expect } from 'vitest';
import { cleanup } from '@testing-library/react';
import * as matchers from '@testing-library/jest-dom/matchers';

expect.extend(matchers);

/*
 * Node 25+ trae su propio localStorage global (Web Storage) que, sin --localstorage-file,
 * no funciona y tapa al de jsdom. Si eso pasa, se usa un Storage en memoria equivalente
 * para que las pruebas funcionen igual en cualquier versión de Node.
 */
function storageFunciona() {
  try {
    globalThis.localStorage.setItem('__prueba__', '1');
    globalThis.localStorage.removeItem('__prueba__');
    return true;
  } catch {
    return false;
  }
}

if (!storageFunciona()) {
  const datos = new Map();
  const memoria = {
    getItem: (k) => (datos.has(String(k)) ? datos.get(String(k)) : null),
    setItem: (k, v) => datos.set(String(k), String(v)),
    removeItem: (k) => datos.delete(String(k)),
    clear: () => datos.clear(),
    key: (i) => [...datos.keys()][i] ?? null,
    get length() {
      return datos.size;
    },
  };
  Object.defineProperty(globalThis, 'localStorage', { value: memoria, configurable: true, writable: true });
}

afterEach(() => {
  cleanup();
  localStorage.clear();
});
