/**
 * Graba automáticamente un video (SIN audio) recorriendo el flujo completo de la app.
 *
 * Requisitos (con Laragon, backend y frontend corriendo):
 *   1. Backend:  cd backend && mvn spring-boot:run          (puerto 8080)
 *   2. Frontend: cd frontend && npm run dev                 (puerto 5173)
 *   3. Una sola vez: npx playwright install chromium
 *   4. Grabar:   npm run video
 *
 * El video queda en frontend/videos/  (formato .webm, 1280x720).
 * Cada etapa muestra un subtítulo arriba para que sincronices tu narración con el guion.
 */
import { chromium } from 'playwright';
import { mkdirSync, readdirSync, renameSync } from 'node:fs';

const FRONT = process.env.FRONT_URL || 'http://localhost:5173';
const BACK = process.env.BACK_URL || 'http://localhost:8080';
const PAUSA = Number(process.env.PAUSA_MS || 1800); // tiempo de lectura entre pasos
const usuarioDemo = `demo${Date.now().toString().slice(-5)}`;

const esperar = (ms = PAUSA) => new Promise((r) => setTimeout(r, ms));

/** Muestra (o actualiza) un subtítulo fijo en la parte superior de la página. */
async function subtitulo(page, texto) {
  await page.evaluate((t) => {
    let el = document.getElementById('__subtitulo');
    if (!el) {
      el = document.createElement('div');
      el.id = '__subtitulo';
      Object.assign(el.style, {
        position: 'fixed', left: '50%', bottom: '24px', transform: 'translateX(-50%)',
        background: 'rgba(0,0,0,.82)', color: '#fff', padding: '10px 22px', borderRadius: '10px',
        font: '600 20px system-ui, sans-serif', zIndex: 99999, maxWidth: '90%', textAlign: 'center',
        pointerEvents: 'none',
      });
      document.body.appendChild(el);
    }
    el.textContent = t;
  }, texto);
  await esperar(1200);
}

async function scrollSuave(page, hasta = 'bottom') {
  await page.evaluate(async (destino) => {
    const fin = destino === 'bottom' ? document.body.scrollHeight : 0;
    const pasos = 30;
    const inicio = window.scrollY;
    for (let i = 1; i <= pasos; i++) {
      window.scrollTo(0, inicio + ((fin - inicio) * i) / pasos);
      await new Promise((r) => setTimeout(r, 60));
    }
  }, hasta);
  await esperar(800);
}

async function ir(page, ruta) {
  await page.goto(`${FRONT}/#${ruta}`);
  await page.waitForLoadState('networkidle');
}

async function escribir(locator, texto) {
  await locator.click();
  await locator.pressSequentially(texto, { delay: 45 });
}

async function main() {
  mkdirSync('videos', { recursive: true });
  // PW_CHANNEL=chrome usa el Google Chrome instalado (sin descargar Chromium)
  const browser = await chromium.launch({ headless: false, slowMo: 120, channel: process.env.PW_CHANNEL });
  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    recordVideo: { dir: 'videos', size: { width: 1280, height: 720 } },
    locale: 'es-CL',
  });
  const page = await context.newPage();
  page.on('dialog', (d) => d.accept()); // confirma los "¿Eliminar...?"

  // 1. Swagger
  await page.goto(`${BACK}/swagger-ui.html`);
  await page.waitForLoadState('networkidle');
  await subtitulo(page, '1. Backend Spring Boot: API REST documentada con Swagger');
  await scrollSuave(page, 'bottom');
  await scrollSuave(page, 'top');

  // 2. Visitante
  await ir(page, '/');
  await subtitulo(page, '2. Visitante: noticias y proyectos se cargan desde la API (MySQL)');
  await scrollSuave(page, 'bottom');
  await scrollSuave(page, 'top');

  await ir(page, '/categorias');
  await subtitulo(page, '3. Filtro por categoría: GET /api/noticias?categoria=...');
  await page.getByRole('button', { name: 'Tecnología' }).click();
  await esperar();
  await page.getByRole('link', { name: 'Leer más' }).first().click();
  await subtitulo(page, 'Detalle: GET /api/noticias/{id}');
  await esperar();

  // 3. Ruta protegida sin sesión
  await ir(page, '/admin');
  await subtitulo(page, '4. Sin sesión, /admin redirige al login (ruta protegida)');
  await esperar();

  // 4. Registro USER
  await page.getByRole('link', { name: 'Regístrate' }).click();
  await subtitulo(page, `5. Registro de usuario nuevo (rol USER): ${usuarioDemo}`);
  await escribir(page.getByLabel('Usuario'), usuarioDemo);
  await escribir(page.getByLabel('Contraseña', { exact: true }), '1234');
  await escribir(page.getByLabel('Confirmar contraseña'), '1234');
  await page.getByRole('button', { name: 'Registrarme' }).click();
  await page.waitForURL(/mi-cuenta/);
  await subtitulo(page, 'El backend devuelve un JWT; el menú muestra el rol USER');
  await esperar();

  // 5. Mensaje asociado al usuario
  await ir(page, '/');
  await page.locator('#contacto').scrollIntoViewIfNeeded();
  await subtitulo(page, '6. Mensaje de contacto con sesión: se asocia al usuario en la BD');
  await escribir(page.getByLabel('Nombre'), 'Usuario Demo');
  await escribir(page.getByLabel('Correo'), 'demo@correo.cl');
  await escribir(page.getByLabel('Mensaje'), 'Hola, este mensaje se guarda en MySQL vía API REST.');
  await page.getByRole('button', { name: 'Enviar mensaje' }).click();
  await page.getByText('¡Mensaje enviado con éxito!').waitFor();
  await esperar();

  await ir(page, '/mi-cuenta');
  await subtitulo(page, 'Mi cuenta: GET /api/auth/me y GET /api/mensajes/mios');
  await esperar(2500);

  // 6. USER intenta entrar a admin
  await ir(page, '/admin');
  await subtitulo(page, '7. Rol USER intentando entrar al Panel Admin → 403 Acceso denegado');
  await esperar(2500);

  // 7. Persistencia de sesión
  await subtitulo(page, '8. Sesión persistente: se guarda token + usuario + rol (nunca la contraseña)');
  const sesion = await page.evaluate(() => localStorage.getItem('portafolio_session'));
  await subtitulo(page, `localStorage: ${sesion.slice(0, 70)}...`);
  await esperar(2500);
  await page.reload();
  await page.waitForLoadState('networkidle');
  await subtitulo(page, 'Al recargar (F5) la sesión se mantiene');
  await esperar();

  await page.getByRole('button', { name: 'Cerrar sesión' }).click();
  await subtitulo(page, 'Cerrar sesión: se elimina el token del navegador');
  await esperar();

  // 8. Login ADMIN
  await ir(page, '/login');
  await subtitulo(page, '9. Login como ADMIN');
  await escribir(page.getByLabel('Usuario'), 'admin');
  await escribir(page.getByLabel('Contraseña'), '1234');
  await page.getByRole('button', { name: 'Ingresar' }).click();
  await page.waitForURL(/admin/);
  await subtitulo(page, 'Panel Admin: consume endpoints protegidos con el JWT del ADMIN');
  await esperar(2500);

  // 9. CRUD noticia
  await page.getByRole('link', { name: '+ Nueva noticia' }).click();
  await subtitulo(page, '10. CREATE: POST /api/noticias');
  await escribir(page.getByLabel('Título'), 'Noticia creada en la demo');
  await page.getByLabel('Categoría').fill('Cultura'); // ahora es un input con sugerencias (datalist)
  await escribir(page.getByLabel('Contenido'), 'Esta noticia se creó desde el frontend y quedó guardada en MySQL (Laragon).');
  await page.getByRole('button', { name: 'Guardar noticia' }).click();
  await page.waitForURL(/#\/admin$/);
  await page.getByRole('cell', { name: 'Noticia creada en la demo' }).waitFor();
  await esperar();

  const fila = page.getByRole('row', { name: /Noticia creada en la demo/ });
  await fila.getByRole('link', { name: 'Editar' }).click();
  await subtitulo(page, '11. UPDATE: PUT /api/noticias/{id}');
  await page.getByLabel('Título').fill('');
  await escribir(page.getByLabel('Título'), 'Noticia editada en la demo');
  await page.getByRole('button', { name: 'Guardar noticia' }).click();
  await page.waitForURL(/#\/admin$/);
  await page.getByRole('cell', { name: 'Noticia editada en la demo' }).waitFor();
  await esperar();

  await ir(page, '/');
  await subtitulo(page, 'La noticia ya aparece en el sitio público (READ)');
  await esperar(2500);

  await ir(page, '/admin');
  await subtitulo(page, '12. DELETE: DELETE /api/noticias/{id}');
  await page.getByRole('row', { name: /Noticia editada en la demo/ }).getByRole('button', { name: 'Eliminar' }).click();
  await page.getByText('Noticia eliminada').waitFor();
  await esperar();

  // 10. Mensajes y usuarios
  await page.getByRole('tab', { name: /Mensajes/ }).click();
  await subtitulo(page, '13. Mensajes: se ve cuál fue enviado por un usuario y cuál anónimo');
  await esperar(2500);

  await page.getByRole('tab', { name: 'Usuarios y roles' }).click();
  await subtitulo(page, `14. Gestión de roles: ${usuarioDemo} pasa de USER a ADMIN`);
  await page.getByLabel(`Rol de ${usuarioDemo}`).selectOption('ADMIN');
  await page.getByText(`Rol de ${usuarioDemo} actualizado a ADMIN`).waitFor();
  await esperar();
  await page.getByLabel(`Rol de ${usuarioDemo}`).selectOption('USER');
  await page.getByText(`Rol de ${usuarioDemo} actualizado a USER`).waitFor();
  await subtitulo(page, 'El backend no permite cambiar tu propio rol (select deshabilitado)');
  await esperar(2500);

  await page.getByRole('button', { name: 'Cerrar sesión' }).click();
  await subtitulo(page, 'Fin del flujo: frontend ↔ API REST ↔ JWT/roles ↔ MySQL');
  await esperar(2500);

  await context.close(); // aquí se escribe el video
  await browser.close();

  const archivo = readdirSync('videos').filter((f) => f.endsWith('.webm')).sort().pop();
  if (archivo) {
    const destino = `videos/demo-portafolio-${new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-')}.webm`;
    renameSync(`videos/${archivo}`, destino);
    console.log(`\n✅ Video generado: frontend/${destino}`);
  }
}

main().catch((e) => {
  console.error('\n❌ Error durante la grabación:', e.message);
  console.error('Revisa que Laragon, el backend (8080) y el frontend (5173) estén corriendo.');
  process.exit(1);
});
