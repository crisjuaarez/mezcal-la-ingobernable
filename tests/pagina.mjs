/* Recorrido de la página en un navegador real: npm run test:pagina
   Portada, pasos, pausa, pedido, recarga, proceso dentro del chat y mensaje de WhatsApp, en seis tamaños. */
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = process.env.PUBLICO || fileURLToPath(new URL('../public/', import.meta.url));
const TIPO = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.mp4': 'video/mp4' };
const servidor = createServer(async (pide, da) => {
  const ruta = normalize(new URL(pide.url, 'http://x').pathname);
  try {
    const archivo = join(RAIZ, ruta == '/' ? 'index.html' : ruta);
    const cuerpo = await readFile(archivo);
    da.writeHead(200, { 'content-type': TIPO[extname(archivo)] || 'application/octet-stream' }).end(cuerpo);
  } catch {
    da.writeHead(404).end();
  }
}).listen(0);
await new Promise((ya) => servidor.once('listening', ya));
const URL_ = `http://127.0.0.1:${servidor.address().port}/`;

const navegador = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-angle=swiftshader'] });
let fallas = 0;
const revisa = (nombre, bien, dato = '') => {
  if (!bien) fallas++;
  console.log(bien ? 'ok ' : 'MAL', nombre, bien ? '' : dato);
};
const TAMANOS = [[390, 844], [320, 568], [844, 390], [768, 1024], [1440, 900], [390, 844, 'reduce']];
for (const [ancho, alto, movimiento] of TAMANOS) {
  const t = `${ancho}×${alto}${movimiento ? ' sin movimiento' : ''}`;
  const contexto = await navegador.newContext({ viewport: { width: ancho, height: alto }, hasTouch: ancho < 900, reducedMotion: movimiento || 'no-preference', locale: 'es-MX' });
  const p = await contexto.newPage();
  const errores = [];
  p.on('pageerror', (e) => errores.push(e.message));
  p.on('response', (r) => r.status() >= 400 && errores.push(`${r.status()} ${r.url()}`));
  const di = async (m) => {
    await p.fill('#msg', m);
    await p.press('#msg', 'Enter');
    await p.waitForTimeout(1600);
  };
  const cabe = () => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
  const paso = () => p.evaluate(() => __escena().paso);
  await p.goto(URL_);
  await p.waitForTimeout(500);
  revisa(`${t}: la portada cabe`, await cabe());
  revisa(`${t}: cuatro opciones`, (await p.locator('#opciones button').count()) == 4);
  revisa(`${t}: ${movimiento ? 'arranca en pausa' : 'arranca sola'}`, (await p.evaluate(() => __escena().anda)) == !movimiento);
  for (let k = 0; k < 7; k++) await p.click('.ctrl button[aria-label="Paso siguiente"]');
  revisa(`${t}: recorre los seis pasos y vuelve`, (await paso()) == 0, await paso());
  await p.click('.ctrl .play');
  revisa(`${t}: pausa y reanuda`, (await p.evaluate(() => __escena().anda)) == !!movimiento);
  await di('2 oro y una caja personalizada con plata a Monterrey');
  revisa(`${t}: la portada se va`, !(await p.evaluate(() => !!document.querySelector('.inicio'))));
  revisa(`${t}: cobra bien`, (await p.innerText('body')).includes('$4,100'));
  revisa(`${t}: el chat cabe`, await cabe());
  await di('¿cómo lo hacen?');
  revisa(`${t}: el proceso vuelve dentro del chat`, (await p.locator('#log .lienzo').count()) > 0);
  await p.reload();
  await p.waitForTimeout(700);
  revisa(`${t}: el pedido sobrevive a la recarga`, (await p.innerText('body')).includes('$4,100'));
  revisa(`${t}: sin errores`, !errores.length, errores.join(' | '));
  await contexto.close();
}
await navegador.close();
servidor.close();
console.log(fallas ? `${fallas} fallas` : 'todo bien');
process.exit(fallas ? 1 : 0);
