/* A dónde va, quién recibe y para cuándo. Una calle no son botellas, dos entrecalles no son dos destinos
   y nada de lo que escribió se pierde: lo que va a varias ciudades llega al mensaje con sus palabras. */
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { codigoReal } from './motor.mjs';

const guion = new vm.Script(
  `${codigoReal};HOY=()=>new Date(2026,11,28,12);globalThis.A={responder,Pedido,datos:()=>datos,texto:()=>textoPedido()}`,
);
const nueva = (turnos) => {
  const c = vm.createContext({ console });
  guion.runInContext(c);
  turnos.forEach((t) => c.A.responder(t));
  return c.A;
};
const CAMPOS = ['nombre', 'ciudad', 'direccion', 'tel', 'fecha', 'indica', 'destinos'];
const casos = JSON.parse(readFileSync(new URL('./entrega.json', import.meta.url), 'utf8'));
test(`${casos.length} maneras de decir a dónde va`, () => {
  const mal = [];
  for (const { dice, datos } of casos) {
    const d = nueva(dice).datos(),
      sale = Object.fromEntries(CAMPOS.filter((k) => d[k]).map((k) => [k, d[k]]));
    if (JSON.stringify(sale) != JSON.stringify(datos))
      mal.push(`${dice.join(' → ')}\n   ${JSON.stringify(sale)}\n   no ${JSON.stringify(datos)}`);
  }
  assert.deepEqual(mal, []);
});
test('dar los datos de la entrega no cambia lo que lleva', () => {
  for (const dato of [
    'calle Allende 45, col. Centro',
    'recibe Rosa Plata, tel 222 333 4455',
    'entre la 3 y la 5, casa 12',
    'para el 14 de enero',
    'perdón, el 15 no el 14',
    'edificio 2 depto 30',
    'Av. Oro 24, Zapopan',
  ]) {
    const a = nueva(['2 oro y 1 caja de regalo con plata', dato]),
      f = a.Pedido.foto();
    assert.equal(`${f.botellas.oro} ${f.cajas.length} ${f.piezas}`, '2 1 3', dato);
  }
});
test('todo llega al mensaje de WhatsApp', () => {
  const uno = nueva([
    '1 oro a Toluca, calle Morelos 45 col centro, recibe la Sra. Ana Paz tel 722 123 4567, para el 15 de enero en la tarde',
  ]).texto();
  for (const x of [
    'Ciudad: Toluca',
    'calle Morelos 45 col centro',
    'Sra. Ana Paz',
    '722 123 4567',
    '15 de enero en la tarde',
  ])
    assert.ok(uno.includes(x), `${x}\n${uno}`);
  const dos = nueva([
    'quiero 1 plata para Toluca',
    'y otra plata para Morelia',
    'la de Morelia es calle 5 num 3, recibe Beto',
  ]).texto();
  for (const x of ['Reparto:', 'a Toluca', 'para Morelia', 'calle 5 num 3', 'recibe Beto'])
    assert.ok(dos.includes(x), `${x}\n${dos}`);
});
