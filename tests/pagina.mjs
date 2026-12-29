/* Recorrido de la página en un navegador real: npm run test:pagina
   Portada, pasos, pausa, pedido, recarga, proceso dentro del chat y mensaje de WhatsApp, en siete tamaños.
   Después: muchas cajas con nombres distintos, deshacer desde la tarjeta, pedido visible en la portada y venta sin la escena. */
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = process.env.PUBLICO || fileURLToPath(new URL('../public/', import.meta.url));
const TIPO = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.woff2': 'font/woff2',
  '.mp4': 'video/mp4',
};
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

const navegador = await chromium.launch({
  executablePath: process.env.CHROME || undefined,
  args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-angle=swiftshader'],
});
let fallas = 0;
const revisa = (nombre, bien, dato = '') => {
  if (!bien) fallas++;
  console.log(bien ? 'ok ' : 'MAL', nombre, bien ? '' : dato);
};
const TAMANOS = [
  [390, 844],
  [320, 568],
  [844, 390],
  [768, 1024],
  [1366, 650],
  [1440, 900],
  [390, 844, 'reduce'],
];
for (const [ancho, alto, movimiento] of TAMANOS) {
  const t = `${ancho}×${alto}${movimiento ? ' sin movimiento' : ''}`;
  const contexto = await navegador.newContext({
    viewport: { width: ancho, height: alto },
    hasTouch: ancho < 900,
    reducedMotion: movimiento || 'no-preference',
    locale: 'es-MX',
  });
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
  revisa(
    `${t}: ${movimiento ? 'arranca en pausa' : 'arranca sola'}`,
    (await p.evaluate(() => __escena().anda)) == !movimiento,
  );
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

/* las etiquetas de la escena nunca salen de su franja ni tapan los controles */
{
  const contexto = await navegador.newContext({ viewport: { width: 1366, height: 650 } });
  const p = await contexto.newPage();
  await p.goto(URL_);
  await p.waitForTimeout(900);
  for (let k = 0; k < 6; k++) {
    await p.evaluate((k) => __escena().ver(k, 0.8), k);
    await p.waitForTimeout(500);
    const fuera = await p.evaluate(() => {
      const e = document.querySelector('#escenario').getBoundingClientRect();
      return [...document.querySelectorAll('.ets span.si:not([hidden])')].filter((s) => {
        const r = s.getBoundingClientRect();
        return r.left < e.left - 1 || r.right > innerWidth + 1 || r.top < e.top - 1 || r.bottom > e.bottom + 1;
      }).length;
    });
    revisa(`1366×650: etiquetas del paso ${k + 1} dentro de la escena`, !fuera, fuera);
  }
  await contexto.close();
}

/* cierre de la venta: dirección completa, barra que pide, WhatsApp con el pedido y sesión vieja que no truena */
{
  const contexto = await navegador.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    reducedMotion: 'reduce',
  });
  const p = await contexto.newPage();
  const errores = [];
  p.on('pageerror', (e) => errores.push(e.message));
  const di = async (m) => {
    await p.fill('#msg', m);
    await p.press('#msg', 'Enter');
    await p.waitForTimeout(500);
  };
  const barra = () => p.innerText('#barra b');
  await p.goto(URL_);
  await di('quiero 2 oro');
  await di('Calle Hidalgo 45, colonia Centro, Toluca, CP 50000');
  revisa(
    'cierre: la dirección queda en su campo',
    (await p.inputValue('#fDir')) == 'Calle Hidalgo 45, colonia Centro, Toluca, CP 50000',
  );
  revisa('cierre: la ciudad queda en su campo', (await p.inputValue('#fCiu')) == 'Toluca');
  revisa('cierre: la barra pide por WhatsApp', (await barra()) == 'Pedir por WhatsApp', await barra());
  const href = decodeURIComponent(await p.getAttribute('#waCab', 'href'));
  revisa(
    'cierre: el WhatsApp de arriba lleva el pedido',
    href.includes('2 × Oro 24K') && href.includes('Va para: Toluca') && href.includes('sin confirmar'),
    href,
  );
  await p.click('#barra button');
  await p.waitForTimeout(300);
  revisa('cierre: sin confirmar la edad no sale', await p.locator('.ped .err').isVisible());
  await p.evaluate(() => {
    const s = JSON.parse(sessionStorage.ingobernable);
    s.dichos[0].r.c = ['tarjeta-que-ya-no-existe'];
    sessionStorage.ingobernable = JSON.stringify(s);
  });
  await p.reload();
  await p.waitForTimeout(500);
  revisa(
    'cierre: una sesión de otra versión no truena',
    !errores.length && (await p.innerText('body')).includes('$2,000'),
    errores.join(' | '),
  );
  await contexto.close();
}

/* acostado también se avisa la edad */
{
  const contexto = await navegador.newContext({ viewport: { width: 844, height: 390 } });
  const p = await contexto.newPage();
  await p.goto(URL_);
  revisa('844×390: aviso de mayoría de edad a la vista', await p.locator('#legal').isVisible());
  await contexto.close();
}

/* muchas cajas: se agrupan, se aparta una para otro nombre y el botón también se deshace */
{
  const contexto = await navegador.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    reducedMotion: 'reduce',
  });
  const p = await contexto.newPage();
  const errores = [];
  p.on('pageerror', (e) => errores.push(e.message));
  const di = async (m) => {
    await p.fill('#msg', m);
    await p.press('#msg', 'Enter');
    await p.waitForTimeout(400);
  };
  const mensaje = () => p.evaluate(() => textoPedido());
  await p.goto(URL_);
  await di('quiero 8 cajas personalizadas con oro');
  revisa('muchas cajas: un solo grupo', (await p.locator('.ped .cajita').count()) == 1);
  await p.fill('.ped [data-texto]', 'Boda Luz y Raúl');
  await p.click('.ped [data-aparta]');
  revisa('muchas cajas: se aparta una', (await p.locator('.ped .cajita').count()) == 2);
  await p.locator('.ped [data-texto]').last().fill('Abuela Chela');
  await p.locator('.ped .cajita').last().locator('[data-bot=rosa]').click();
  const m = await mensaje();
  revisa(
    'muchas cajas: el mensaje lleva los dos nombres',
    /7 × .*Oro 24K, dice «Boda Luz y Raúl»/.test(m) && /1 × .*Oro Rosa, dice «Abuela Chela»/.test(m),
    m,
  );
  await p.click('#marca');
  await p.waitForTimeout(300);
  revisa('portada: el pedido sigue a la vista', await p.locator('#barra').isVisible());
  await p.click('#barra button');
  await p.waitForTimeout(400);
  await p.click('.ped .quitar >> nth=0');
  await di('deshacer');
  revisa('deshacer: también revierte un botón', (await mensaje()) == m, await mensaje());
  revisa('muchas cajas: sin errores', !errores.length, errores.join(' | '));
  await contexto.close();
}

/* lo que no es claro se lee de vuelta, y el pedido completo se revisa antes de WhatsApp */
{
  const contexto = await navegador.newContext({ viewport: { width: 390, height: 844 } });
  const p = await contexto.newPage();
  const errores = [];
  p.on('pageerror', (e) => errores.push(e.message));
  const di = async (t) => {
    await p.fill('#msg', t);
    await p.press('#msg', 'Enter');
    await p.waitForTimeout(1500);
  };
  const barra = () => p.innerText('#barra span');
  await p.goto(URL_);
  await di('2 oro');
  await di('mejor quiero 2 cajas personalizadas que digan Sofi y Beto');
  revisa('leer de vuelta: pregunta antes de anotar', /^2 Oro,/.test(await barra()), await barra());
  await p.locator('.chip', { hasText: 'Sí, así es' }).last().click();
  await p.waitForTimeout(1500);
  revisa('leer de vuelta: con el sí se anota', /^2 cajas,/.test(await barra()), await barra());
  await p.check('#fEdad');
  await p.click('.ped [data-wa]');
  revisa(
    'cierre: no sale sin decir a qué ciudad va',
    (await p.locator('.ped .err').isVisible()) && /ciudad/.test(await p.innerText('.ped .err')),
  );
  await p.fill('#fCiu', 'Mérida');
  await p.click('.ped [data-wa]');
  revisa(
    'cierre: no sale sin revisar el pedido',
    (await p.locator('.ped .err').isVisible()) && /Revisa/.test(await p.innerText('.ped .err')),
  );
  await p.check('#fGrab');
  await di('agrega una plata');
  revisa('cierre: si el pedido cambia, se vuelve a revisar', !(await p.isChecked('#fGrab')));
  await di('y una caja de regalo con oro rosa');
  revisa(
    'pedido: la caja de regalo se ve con la botella elegida',
    /ab-rosa/.test(await p.getAttribute('.ped [data-suya]', 'src')),
  );
  /* dos lecturas distintas: se dan a escoger, con su total, y nada cambia hasta que toque una */
  await p.click('#nueva').catch(() => {});
  await di('Vaciar pedido');
  await di('2 oro');
  const antes = await barra();
  await di('mejor una caja con cada una');
  const dos = p.locator('.chip', { hasText: /, \$[\d,]+$/ });
  if ((await dos.count()) >= 2) {
    revisa(
      'dos lecturas: cada una dice cuánto es',
      /\$\d/.test(await dos.first().innerText()),
      await dos.first().innerText(),
    );
    revisa(
      'dos lecturas: nada cambia hasta escoger',
      (await barra()).replace(' con envío', '') == antes.replace(' con envío', ''),
      await barra(),
    );
    const total = (await dos.first().innerText()).match(/\$[\d,]+$/)[0];
    await dos.first().click();
    await p.waitForTimeout(1500);
    revisa('dos lecturas: queda la que tocó', (await barra()).includes(total), await barra());
  } else revisa('dos lecturas: se dan a escoger', false, await p.innerText('#hilo > :last-child').catch(() => ''));
  revisa('leer de vuelta: sin errores', !errores.length, errores.join(' | '));
  await contexto.close();
}

/* si la escena y el juego no cargan, se sigue vendiendo */
{
  const contexto = await navegador.newContext({ viewport: { width: 390, height: 844 } });
  const p = await contexto.newPage();
  await p.route(/js\/(escena|juego)\.js/, (r) => r.abort());
  await p.goto(URL_);
  await p.fill('#msg', '2 oro a León');
  await p.press('#msg', 'Enter');
  await p.waitForTimeout(1600);
  revisa('sin escena: cobra bien', (await p.innerText('body')).includes('$2,000'));
  await contexto.close();
}
await navegador.close();
servidor.close();
console.log(fallas ? `${fallas} fallas` : 'todo bien');
process.exit(fallas ? 1 : 0);
