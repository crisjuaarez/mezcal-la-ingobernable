/* Preguntas de clientes: que conteste de lo que le preguntan y, si es un dato que la marca no ha confirmado, que lo nombre.
   Para agregar una, escríbela en preguntas.json con la expresión que debe aparecer en la respuesta. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { codigo } from './motor.mjs';

const P = JSON.parse(readFileSync(new URL('preguntas.json', import.meta.url), 'utf8'));
const guion = new vm.Script(`${codigo};HOY=()=>new Date(2026,11,27,12);globalThis.A={responder,Pedido}`);
const contesta = (frase) => {
  const c = vm.createContext({});
  guion.runInContext(c);
  const r = c.A.responder(frase);
  assert.equal(c.A.Pedido.piezas(), 0, `una pregunta no agrega nada: ${frase}`);
  return [...r.t, ...(r.d || []), ...(r.c || [])]
    .join(' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
};

for (const { debe, frases } of P['contesta de lo que le preguntan'])
  test(`${frases[0]} (${frases.length} formas)`, () => {
    const mal = frases.map((f) => [f, contesta(f)]).filter(([, r]) => !new RegExp(debe, 'i').test(r));
    assert.deepEqual(mal, []);
  });

test('tiene respuesta, o nombra el dato que falta', () => {
  const mal = P['tiene respuesta o nombra el dato que falta'].filter((f) =>
    /^(Eso no lo sé|No te entendí)/.test(contesta(f)),
  );
  assert.deepEqual(mal, []);
});
