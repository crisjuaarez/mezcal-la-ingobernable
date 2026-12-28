/* Pláticas de compra completas, escritas por alguien que nunca vio el código: cada turno dice qué debe quedar en el pedido.
   Son siete bancos: el tercero, el quinto y el sexto son difíciles a propósito; el cuarto y el séptimo se parecen a lo que llega
   por WhatsApp. La primera vez que se corrió cada uno, sin haber visto sus frases, salieron exactas 55, 58, 42, 71, 54, 60 y 67 de
   cada 100, y en el último 7 de cada 100 anotaban otra cosa sin preguntar: esas cifras, y no las de hoy, dicen qué tan bien se
   leen frases nuevas. Para volver a medirlas hace falta un banco nuevo. Lo que se cuida son dos cosas distintas:
   · cuántas pláticas salen exactas de principio a fin, y
   · cuántas cambian mal el pedido sin avisar. Preguntar o no entender se arregla con otro mensaje; anotar otra cosa, no.
   Los mínimos solo suben. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { codigo } from './motor.mjs';

const COMPRAS = JSON.parse(readFileSync(new URL('compras.json', import.meta.url), 'utf8'));
const MINIMO = {
  1: { exactas: 0.99, malas: 0.005 },
  2: { exactas: 0.99, malas: 0.005 },
  3: { exactas: 0.93, malas: 0.005 },
  4: { exactas: 0.98, malas: 0.005 },
  5: { exactas: 0.98, malas: 0.005 },
  6: { exactas: 0.93, malas: 0.03 },
  7: { exactas: 0.82, malas: 0.005 },
};
const guion = new vm.Script(`${codigo};HOY=()=>new Date(2026,11,27,12);globalThis.A={responder,Pedido}`);

const plano = (t) =>
  (t || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9& ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
const firma = (sueltas = {}, cajas = []) =>
  [
    ...['plata', 'oro', 'rosa'].filter((k) => sueltas[k]).map((k) => `${sueltas[k]} ${k}`),
    ...cajas.map(([tipo, botella, texto]) => `${tipo}:${botella || '-'}:${plano(texto)}`).sort(),
  ].join(' + ') || 'vacío';

function corre({ turnos }) {
  const c = vm.createContext({});
  guion.runInContext(c);
  const { Pedido } = c.A;
  let antes = 'vacío';
  for (const { dice, queda, puede_preguntar: puede } of turnos) {
    c.dice = dice;
    const r = vm.runInContext('A.responder(dice)', c, { timeout: 2000 }), // si una frase se atora, truena aquí y no en el teléfono de alguien
      f = Pedido.foto();
    const lleva = firma(
      f.botellas,
      f.cajas.map((q) => [q.tipo == 'caja' ? 'regalo' : 'personalizada', q.botella, q.texto]),
    );
    const debe = firma(
      queda.sueltas,
      (queda.cajas || []).map((q) => q.split(' | ')),
    );
    const pregunto = lleva == antes && ((r.q || []).length || /\?/.test(r.t.join(' ')));
    if (lleva != debe && !(puede && pregunto)) return { dice, lleva, debe, mala: lleva != antes };
    antes = lleva;
  }
  return null;
}

for (const [banco, { exactas, malas }] of Object.entries(MINIMO)) {
  const suyas = COMPRAS.filter((x) => x.banco == banco),
    fallan = suyas.map((x) => ({ id: x.id, ...corre(x) })).filter((x) => x.dice),
    mal = fallan.filter((x) => x.mala);
  const enseña = (l) => l.map((x) => `\n  ${x.id} «${x.dice}»\n     queda ${x.lleva}\n     debe  ${x.debe}`).join('');
  test(`banco ${banco}: ${suyas.length} pláticas, exactas ${Math.round(100 * (1 - fallan.length / suyas.length))} %`, () =>
    assert.ok(1 - fallan.length / suyas.length >= exactas, enseña(fallan)));
  test(`banco ${banco}: no anota otra cosa sin preguntar (${mal.length} de ${suyas.length})`, () =>
    assert.ok(mal.length / suyas.length <= malas, enseña(mal)));
}
