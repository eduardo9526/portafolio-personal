/**
 * Toma pantallazos reales de la aplicación para el Manual de Usuario.
 * Requiere backend (8080) y frontend (5173) corriendo.
 *   node e2e/capturas-manual.mjs "C:\ruta\de\salida"
 */
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const FRONT = process.env.FRONT_URL || 'http://localhost:5173';
const BACK = process.env.BACK_URL || 'http://localhost:8080';
const SALIDA = process.argv[2] || 'capturas';
const usuarioDemo = `alumno${Date.now().toString().slice(-4)}`;
mkdirSync(SALIDA, { recursive: true });

let n = 0;
async function foto(page, nombre, opciones = {}) {
  n += 1;
  const archivo = join(SALIDA, `${String(n).padStart(2, '0')}-${nombre}.png`);
  await page.waitForTimeout(600);
  await page.screenshot({ path: archivo, ...opciones });
  console.log('📸', archivo);
}

async function ir(page, ruta) {
  // Carga completa de la página (no solo cambio de hash) para que React Router renderice desde cero
  await page.goto('about:blank');
  await page.goto(`${FRONT}/#${ruta}`);
  await page.waitForLoadState('networkidle');
}

async function main() {
  // PW_CHANNEL=chrome usa el Google Chrome instalado (sin descargar Chromium)
  const browser = await chromium.launch({ channel: process.env.PW_CHANNEL });
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, locale: 'es-CL' });
  page.on('dialog', (d) => d.accept());
  paginaActual = page;
  page.on('pageerror', (err) => console.error('Error en la página:', err.message));

  // ---------- Visitante ----------
  await ir(page, '/');
  await foto(page, 'inicio');
  await page.locator('#noticias').scrollIntoViewIfNeeded();
  await foto(page, 'inicio-noticias');
  await page.locator('#proyectos').scrollIntoViewIfNeeded();
  await foto(page, 'inicio-proyectos');
  await page.locator('#contacto').scrollIntoViewIfNeeded();
  await foto(page, 'inicio-contacto');

  await ir(page, '/categorias');
  await foto(page, 'categorias');
  await page.getByRole('button', { name: 'Tecnología' }).click();
  await page.waitForLoadState('networkidle');
  await foto(page, 'categorias-filtro');
  await page.getByRole('link', { name: 'Leer más' }).first().click();
  await page.waitForLoadState('networkidle');
  await foto(page, 'detalle-noticia');

  await ir(page, '/admin');
  await foto(page, 'ruta-protegida-redirige-login');

  // ---------- Login con error ----------
  await page.getByLabel('Usuario').fill('admin');
  await page.getByLabel('Contraseña').fill('clave-incorrecta');
  await page.getByRole('button', { name: 'Ingresar' }).click();
  await page.getByText('Usuario o contraseña incorrectos').waitFor();
  await foto(page, 'login-error');

  // ---------- Registro (USER) ----------
  await ir(page, '/registro');
  await page.getByLabel('Usuario').fill(usuarioDemo);
  await page.getByLabel('Contraseña', { exact: true }).fill('1234');
  await page.getByLabel('Confirmar contraseña').fill('1234');
  await foto(page, 'registro');
  await page.getByRole('button', { name: 'Registrarme' }).click();
  await page.waitForURL(/mi-cuenta/);
  await page.waitForLoadState('networkidle');

  // Mensaje de contacto con sesión
  await ir(page, '/');
  await page.locator('#contacto').scrollIntoViewIfNeeded();
  await page.getByLabel('Nombre').fill('Alumno de prueba');
  await page.getByLabel('Correo').fill('alumno@duocuc.cl');
  await page.getByLabel('Mensaje').fill('Hola, quisiera más información sobre tus proyectos.');
  await page.getByRole('button', { name: 'Enviar mensaje' }).click();
  await page.getByText('¡Mensaje enviado con éxito!').waitFor();
  await page.locator('#contacto').scrollIntoViewIfNeeded();
  await foto(page, 'contacto-enviado-con-sesion');

  await ir(page, '/mi-cuenta');
  await foto(page, 'mi-cuenta-user');

  await ir(page, '/admin');
  await foto(page, 'user-acceso-denegado-403');

  // Sesión guardada en localStorage
  await ir(page, '/mi-cuenta');
  await page.evaluate(() => {
    const s = localStorage.getItem('portafolio_session');
    const div = document.createElement('div');
    div.id = '__ls';
    Object.assign(div.style, {
      position: 'fixed', left: '20px', right: '20px', bottom: '20px', zIndex: 99999,
      background: '#212529', color: '#0f0', font: '13px monospace', padding: '12px',
      borderRadius: '8px', wordBreak: 'break-all',
    });
    div.textContent = `localStorage["portafolio_session"] = ${s}`;
    document.body.appendChild(div);
  });
  await foto(page, 'sesion-localstorage');
  await page.evaluate(() => document.getElementById('__ls')?.remove());

  await page.getByRole('button', { name: 'Cerrar sesión' }).click();
  await page.waitForTimeout(500);

  // ---------- ADMIN ----------
  await ir(page, '/login');
  await page.getByLabel('Usuario').fill('admin');
  await page.getByLabel('Contraseña').fill('1234');
  await foto(page, 'login-admin');
  await page.getByRole('button', { name: 'Ingresar' }).click();
  await page.waitForURL(/admin/);
  await page.waitForLoadState('networkidle');
  await foto(page, 'admin-panel-noticias');

  await page.getByRole('link', { name: '+ Nueva noticia' }).click();
  await page.getByLabel('Título').fill('Noticia de ejemplo del manual');
  await page.getByLabel('Categoría').fill('Cultura'); // ahora es un input con sugerencias (datalist)
  await page.getByLabel('Contenido').fill('Esta noticia se creó desde el Panel de Administración y se guardó en MySQL.');
  await foto(page, 'admin-crear-noticia');
  await page.getByRole('button', { name: 'Guardar noticia' }).click();
  await page.getByRole('cell', { name: 'Noticia de ejemplo del manual' }).waitFor();
  await foto(page, 'admin-noticia-creada');

  await page.getByRole('row', { name: /Noticia de ejemplo del manual/ }).getByRole('link', { name: 'Editar' }).click();
  await page.waitForLoadState('networkidle');
  await foto(page, 'admin-editar-noticia');
  await page.getByRole('link', { name: 'Cancelar' }).click();

  await page.getByRole('tab', { name: 'Proyectos' }).click();
  await foto(page, 'admin-proyectos');
  await page.getByRole('link', { name: '+ Nuevo proyecto' }).click();
  await page.waitForLoadState('networkidle');
  await foto(page, 'admin-crear-proyecto');
  await page.getByRole('link', { name: 'Cancelar' }).click();

  await page.getByRole('tab', { name: /Mensajes/ }).click();
  await foto(page, 'admin-mensajes');
  await page.getByRole('tab', { name: 'Usuarios y roles' }).click();
  await foto(page, 'admin-usuarios-roles');

  // Eliminar la noticia de ejemplo (DELETE)
  await page.getByRole('tab', { name: 'Noticias' }).click();
  await page.getByRole('row', { name: /Noticia de ejemplo del manual/ }).getByRole('button', { name: 'Eliminar' }).click();
  await page.getByText('Noticia eliminada').waitFor();
  await foto(page, 'admin-noticia-eliminada');

  // ---------- Swagger ----------
  await page.goto(`${BACK}/swagger-ui.html`);
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(1500);
  await foto(page, 'swagger', { fullPage: true });

  // Limpieza: borrar usuario y mensaje de prueba usando la API
  const login = await page.request.post(`${BACK}/api/auth/login`, { data: { username: 'admin', password: '1234' } });
  const { token } = await login.json();
  const h = { Authorization: `Bearer ${token}` };
  const usuarios = await (await page.request.get(`${BACK}/api/usuarios`, { headers: h })).json();
  const demo = usuarios.find((u) => u.username === usuarioDemo);
  const mensajes = await (await page.request.get(`${BACK}/api/mensajes`, { headers: h })).json();
  for (const m of mensajes.filter((x) => x.autor === usuarioDemo)) {
    await page.request.delete(`${BACK}/api/mensajes/${m.id}`, { headers: h });
  }
  if (demo) await page.request.delete(`${BACK}/api/usuarios/${demo.id}`, { headers: h });

  await browser.close();
  console.log(`\n✅ ${n} pantallazos guardados en ${SALIDA}`);
}

let paginaActual = null;
main().catch(async (e) => {
  console.error('\n❌ Error tomando pantallazos:', e.message);
  if (paginaActual) {
    console.error('URL al fallar:', paginaActual.url());
    await paginaActual.screenshot({ path: join(SALIDA, '99-error.png') }).catch(() => {});
  }
  process.exit(1);
});
