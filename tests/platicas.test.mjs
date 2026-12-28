/* Pláticas completas con su resultado revisado a mano: node --test tests/
   platicas.json guarda, por plática, lo que queda en el pedido, los datos del cliente y con qué frase contesta Brava.
   Si cambias el motor a propósito: ACTUALIZA=1 node --test tests/platicas.test.mjs y revisa el diff línea por línea. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import vm from 'node:vm';
import { JS, codigo, globales } from './motor.mjs';

const FIJAS = new URL('platicas.json', import.meta.url);

/* siempre es 27 de diciembre de 2026: las respuestas sobre fechas no dependen del día en que corra la prueba */
const resultado = (platica) => {
  const c = vm.createContext({});
  vm.runInContext(
    codigo + ';HOY = () => new Date(2026, 11, 27, 12);globalThis.api={responder,Pedido,textoPedido,datos:()=>datos}',
    c,
  );
  const { responder, Pedido, textoPedido, datos } = c.api;
  let r;
  for (const m of platica) r = responder(m);
  const textos = [...r.t, ...(r.d || [])].filter(Boolean).map((t) => t.replace(/<[^>]+>/g, ''));
  assert.ok(!/undefined|null|NaN/.test(JSON.stringify(r) + textoPedido()), JSON.stringify(r));
  const d = datos();
  return {
    pedido:
      Pedido.resumen()
        .map((l) => `${l.n} × ${l.nombre}${l.detalle ? ` (${l.detalle})` : ''}`)
        .join(' + ') || 'vacío',
    total: Pedido.piezas() ? Pedido.total() : 0,
    datos: ['nombre', 'ciudad', 'direccion', 'fecha']
      .filter((k) => d[k])
      .map((k) => `${k}: ${d[k]}`)
      .join(' · '),
    dice: (textos[0] || '').slice(0, 90),
  };
};

const casos = JSON.parse(readFileSync(FIJAS, 'utf8'));
if (process.env.ACTUALIZA) {
  const filas = casos.map(({ platica }) => '  ' + JSON.stringify({ platica, ...resultado(platica) }));
  writeFileSync(FIJAS, `[\n${filas.join(',\n')}\n]\n`);
}
test('pláticas revisadas: pedido, total, datos y respuesta', async (t) => {
  for (const { platica, ...debe } of casos)
    await t.test(platica.join('  →  '), () => assert.deepEqual(resultado(platica), debe));
});

/* reglas que valen para cualquier frase, no solo para las de la lista */
test('una pregunta de precio nunca cambia el pedido', () => {
  for (const que of ['2 oro', 'una caja con plata', '3 cajas personalizadas', 'una rosa y una caja'])
    for (const pregunta of [`¿Cuánto cuestan ${que}?`, `¿Cuánto sería por ${que} a Puebla?`, `¿Cuánto me sale ${que}?`])
      assert.equal(resultado(['1 plata', pregunta]).pedido, '1 × Plata', pregunta);
});
test('deshacer regresa al pedido anterior después de cualquier cambio', () => {
  for (const cambio of [
    'quita la oro',
    'mejor 5 oro',
    'cambia la oro por rosa',
    'agrega una caja con plata',
    'vacía mi pedido',
  ])
    assert.equal(
      resultado(['2 oro y 1 plata', cambio, 'Deshacer']).pedido,
      resultado(['2 oro y 1 plata']).pedido,
      cambio,
    );
});

/* los precios que ven los buscadores y quien no tiene JavaScript salen de los mismos datos que cobra Brava */
test('index.html y datos.js dicen los mismos precios', () => {
  const html = readFileSync(new URL('../index.html', JS), 'utf8');
  const c = vm.createContext({});
  vm.runInContext(readFileSync(new URL('datos.js', JS), 'utf8') + ';globalThis.N_=N', c);
  const fijo = html.match(/<noscript>[\s\S]*?<\/noscript>/)[0];
  const datos = JSON.stringify(JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]));
  for (const p of c.N_.prod) {
    assert.ok(fijo.includes('$' + p.$.toLocaleString('en-US')), `noscript: falta ${p.n} $${p.$}`);
    assert.match(datos, new RegExp(`"price":"?${p.$}(\\.00)?"?[,}]`), `JSON-LD: falta ${p.n} ${p.$}`);
  }
  assert.ok(fijo.includes('$' + c.N_.envio), 'noscript: falta el envío');
});
test('ningún script repite un nombre global de otro, y la página los carga todos', () => {
  const html = readFileSync(new URL('../index.html', JS), 'utf8');
  const archivos = [...html.matchAll(/<script src="js\/([\w]+)\.js"/g)].map((m) => m[1]);
  assert.ok(archivos.length > 15);
  const todos = globales(archivos);
  assert.deepEqual(
    todos.filter((n, i) => todos.indexOf(n) != i),
    [],
  );
});
