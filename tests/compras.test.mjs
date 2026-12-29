/* Pláticas de compra completas, escritas por alguien que nunca vio el código: cada turno dice qué debe quedar en el pedido.
   Son diez bancos: el tercero, el quinto, el sexto y el noveno son difíciles a propósito; los demás se parecen a lo que llega por WhatsApp.
   La primera vez que se corrió cada uno, sin haber visto sus frases, salieron exactas 55, 58, 42, 71, 54, 60, 67, 75, 33 y 78 de cada 100.
   El noveno se escribió apuntando a lo que peor se leía, y 8 de cada 100 anotaron otra cosa sin avisar. De ahí salió la segunda lectura
   (lector.js): en el décimo, ya con ella, fueron 2 de cada 100. La versión anterior sacaba 66 y 4 en ese mismo banco.
   Esas cifras, y no las de hoy, dicen qué tan bien se leen frases nuevas. Para volver a medirlas hace falta un banco nuevo.
   Lo que se cuida son tres cosas distintas:
   · cuántas pláticas salen exactas de principio a fin (cuando Brava lee el pedido de vuelta, aquí se le dice que sí),
   · cuántas anotan otra cosa sin haberla leído antes: es el único error que el cliente podría no ver, y
   · cada cuánto lee de vuelta, para que no canse.
   Los mínimos solo suben. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { codigoReal } from './motor.mjs';

const COMPRAS = JSON.parse(readFileSync(new URL('compras.json', import.meta.url), 'utf8'));
const MINIMO = {
  1: { exactas: 0.99, calladas: 0 },
  2: { exactas: 0.99, calladas: 0 },
  3: { exactas: 0.92, calladas: 0 },
  4: { exactas: 0.98, calladas: 0 },
  5: { exactas: 0.97, calladas: 0 },
  6: { exactas: 0.93, calladas: 0.02 }, // «quiero una caja»: agrega la de regalo y avisa que hay otra con nombre,
  7: { exactas: 0.93, calladas: 0 },
  8: { exactas: 0.95, calladas: 0 },
  9: { exactas: 0.68, calladas: 0.01 }, // escrito para lo que más cuesta: arrepentirse, historias largas, «la de mi suegro»
  10: { exactas: 0.91, calladas: 0 },
};
const guion = new vm.Script(`${codigoReal};HOY=()=>new Date(2026,11,27,12);globalThis.A={responder,Pedido}`);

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

const cuenta = { turnos: 0, leidos: 0, dobles: 0 };
const deFoto = (f) =>
  firma(
    f.botellas,
    f.cajas.map((q) => [q.tipo == 'caja' ? 'regalo' : 'personalizada', q.botella, q.texto]),
  );
function corre({ turnos }) {
  const c = vm.createContext({});
  guion.runInContext(c);
  const { Pedido } = c.A,
    lleva = () => deFoto(Pedido.foto()),
    di = (dice) => {
      c.dice = dice;
      return vm.runInContext('A.responder(dice)', c, { timeout: 2000 }); // si una frase se atora, truena aquí y no en el teléfono de alguien
    };
  let antes = 'vacío';
  for (const { dice, queda, puede_preguntar: puede } of turnos) {
    let r = di(dice);
    const debe = firma(
      queda.sueltas,
      (queda.cajas || []).map((q) => q.split(' | ')),
    );
    /* la entendió de dos maneras: el cliente toca la suya, si está */
    if (r.dos) {
      cuenta.dobles++;
      assert.equal(lleva(), antes, `«${dice}»: ofreció dos lecturas y ya había anotado una`);
      const suya = r.dos.findIndex((f) => deFoto(f) == debe);
      if (suya >= 0) r = di(r.q[suya]);
    }
    const leida = /^Sí, (?:así es|cancélalo)$/.test((r.q || [])[0] || '');
    cuenta.turnos++;
    if (leida) {
      cuenta.leidos++;
      assert.equal(lleva(), antes, `«${dice}»: leyó de vuelta y ya lo había anotado`);
      r = di(puede && debe == antes ? 'no' : r.q[0]); // si ahí lo correcto era preguntar, el cliente dice que no
    }
    const va = lleva(),
      pregunto = va == antes && ((r.q || []).length || /\?/.test(r.t.join(' ')));
    if (va != debe && !(puede && pregunto)) return { dice, lleva: va, debe, callada: !leida && va != antes };
    antes = va;
  }
  return null;
}

for (const [banco, { exactas, calladas }] of Object.entries(MINIMO)) {
  const suyas = COMPRAS.filter((x) => x.banco == banco),
    fallan = suyas.map((x) => ({ id: x.id, ...corre(x) })).filter((x) => x.dice),
    mal = fallan.filter((x) => x.callada);
  const enseña = (l) => l.map((x) => `\n  ${x.id} «${x.dice}»\n     queda ${x.lleva}\n     debe  ${x.debe}`).join('');
  test(`banco ${banco}: ${suyas.length} pláticas, exactas ${Math.round(100 * (1 - fallan.length / suyas.length))} %`, () =>
    assert.ok(1 - fallan.length / suyas.length >= exactas, enseña(fallan)));
  test(`banco ${banco}: no anota otra cosa sin leerla antes (${mal.length} de ${suyas.length})`, () =>
    assert.ok(mal.length / suyas.length <= calladas, enseña(mal)));
}
test(`lee de vuelta ${Math.round((100 * cuenta.leidos) / cuenta.turnos)} de cada 100 frases`, () =>
  assert.ok(cuenta.leidos / cuenta.turnos < 0.16));
test(`ofrece dos lecturas en ${Math.round((100 * cuenta.dobles) / cuenta.turnos)} de cada 100 frases`, () =>
  assert.ok(cuenta.dobles / cuenta.turnos < 0.08));
