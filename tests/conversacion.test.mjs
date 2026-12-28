/* La regla más importante de Brava, puesta a prueba: platicar no mueve el pedido, y decir que sí a una cotización sí lo mueve.
   conversacion.json tiene frases de chat de todos los días; cada una se dice en seis momentos distintos de la compra.
   Para agregar un caso basta con escribir la frase en la lista que le toca. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { codigo } from './motor.mjs';

const FRASES = JSON.parse(readFileSync(new URL('conversacion.json', import.meta.url), 'utf8'));
const nueva = (previas = []) => {
  const c = vm.createContext({});
  vm.runInContext(
    `${codigo};HOY=()=>new Date(2026,11,27);globalThis.A={responder,Pedido,textoPedido,datos:()=>datos}`,
    c,
  );
  previas.forEach((f) => c.A.responder(f));
  return c.A;
};
const lleva = ({ Pedido }) =>
  [
    ...['plata', 'oro', 'rosa'].filter((k) => Pedido.cuenta(k)).map((k) => `${Pedido.cuenta(k)} ${k}`),
    ...Pedido.cajas.map((c) => `${c.tipo}:${c.botella || '-'}${c.tipo == 'pers' ? `:${c.texto}` : ''}`).sort(),
  ].join(' ');

const MOMENTOS = {
  'sin nada en el pedido': [],
  'con 2 Oro': ['2 oro a Mérida'],
  'con una caja que espera nombre': ['una caja personalizada con oro'],
  'con una caja ya grabada': ['una caja personalizada con oro que diga Ana'],
  'después de preguntar un precio': ['¿cuánto cuesta la plata?'],
  'con botellas y caja': ['2 plata y una caja de regalo con oro'],
};
for (const [momento, previas] of Object.entries(MOMENTOS))
  test(`platicar no cambia el pedido: ${momento}`, () => {
    const cambian = FRASES['no cambian el pedido'].filter((frase) => {
      const a = nueva(previas),
        antes = lleva(a);
      const r = a.responder(frase);
      assert.ok([...r.t, ...(r.d || [])].join('').length > 3, `sin respuesta: ${frase}`);
      return lleva(a) != antes;
    });
    assert.deepEqual(cambian, []);
  });

test('decir que sí a una cotización la pasa al pedido', () => {
  const fallan = FRASES['sí a la cotización'].filter((frase) => {
    const a = nueva(['¿cuánto cuestan 2 de oro?']);
    a.responder(frase);
    return lleva(a) != '2 oro';
  });
  assert.deepEqual(fallan, []);
});
test('lo que no es un sí no agrega nada', () => {
  const fallan = FRASES['no es un sí'].filter((frase) => {
    const a = nueva(['¿cuánto cuestan 2 de oro?']);
    a.responder(frase);
    return a.Pedido.piezas();
  });
  assert.deepEqual(fallan, []);
});
for (const [platica, queda] of FRASES.pedidos)
  test(platica.join('  →  '), () => assert.equal(lleva(nueva(platica)), queda));

test('el pedido se revisa completo, y si cambia el nombre, la botella o la cantidad se vuelve a pedir', () => {
  for (const cambio of ['mejor que diga Anita', 'mejor con plata', 'agrega 1 oro']) {
    const a = nueva(['una caja personalizada con oro que diga Ana']);
    a.datos().revisado = '1 × Caja personalizada con Oro 24K: «Ana»';
    assert.match(a.textoPedido(), /Ya revisé mi pedido y cómo va escrito el grabado/);
    a.responder(cambio);
    assert.doesNotMatch(a.textoPedido(), /Ya revisé/);
  }
});
test('fuera de México no se cobra el envío nacional', () => {
  const a = nueva(['quiero 1 oro a Houston, Texas']);
  assert.match(a.textoPedido(), /Envío a Houston, Texas \(fuera de México\): por confirmar/);
  assert.match(a.textoPedido(), /Total sin envío: \$900/);
});
