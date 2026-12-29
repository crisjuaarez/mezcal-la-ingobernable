/* npm run build: public/ → dist/. Junta los scripts en el orden de index.html, los compacta (JS y CSS) y les pone huella en el
   nombre para que el navegador los guarde. `public/` se puede abrir tal cual, sin este paso: aquí no hay nada que transformar. */
import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { transform } from 'esbuild';

const DE = new URL('../public/', import.meta.url),
  A = new URL('../dist/', import.meta.url);
const lee = (ruta) => readFileSync(new URL(ruta, DE), 'utf8');
const guarda = (carpeta, ext, texto) => {
  const nombre = `${carpeta}/app.${createHash('sha256').update(texto).digest('hex').slice(0, 10)}.${ext}`;
  mkdirSync(new URL(`${carpeta}/`, A), { recursive: true });
  writeFileSync(new URL(nombre, A), texto);
  return nombre;
};

rmSync(A, { recursive: true, force: true });
cpSync(DE, A, { recursive: true, filter: (ruta) => !/\/(?:js|css)(?:\/|$)/.test(ruta.slice(DE.pathname.length - 1)) });

let html = lee('index.html');
const scripts = [...html.matchAll(/<script src="([^"]+)"><\/script>\s*/g)],
  hoja = /<link rel="stylesheet" href="([^"]+)">/.exec(html);
if (!scripts.length || !hoja)
  throw new Error('index.html ya no tiene los scripts o la hoja de estilos donde se esperaban');

const js = await transform(scripts.map(([, ruta]) => lee(ruta)).join('\n;'), {
    loader: 'js',
    minify: true,
    target: 'es2020',
  }),
  /* las rutas url(../img/…) siguen sirviendo: la hoja queda en la misma carpeta */
  css = await transform(lee(hoja[1]), { loader: 'css', minify: true });

scripts.forEach(([etiqueta], i) => {
  html = html.replace(etiqueta, i ? '' : `<script src="${guarda('js', 'js', js.code)}"></script>\n`);
});
html = html.replace(hoja[0], `<link rel="stylesheet" href="${guarda('css', 'css', css.code)}">`);
writeFileSync(new URL('index.html', A), html);
console.log(
  `dist/: ${scripts.length} scripts en uno, ${Math.round(js.code.length / 1024)} KB; estilos ${Math.round(css.code.length / 1024)} KB`,
);
