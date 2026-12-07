import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Las pruebas ya no usan Vite/Vitest: se ejecutan con Karma + Jasmine (ver karma.conf.cjs)
export default defineConfig({
  plugins: [react()],
  server: { port: 5173 },
});
