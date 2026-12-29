/* Cambios sobre lo que ya lleva: «quita a Mary y pon a Mimi», «no, agrega una Rosa», «¿y sin las platas?».
   Si Brava propone o da a escoger, se contesta como lo haría el cliente: lo que nunca puede pasar es que quede otra cosa. */
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { codigoReal } from './motor.mjs';

const guion = new vm.Script(
  `${codigoReal};HOY=()=>new Date(2026,11,28,12);globalThis.A={responder,Pedido,hilo:()=>hilo,datos:()=>datos,texto:()=>textoPedido()}`,
);
const nueva = () => {
  const c = vm.createContext({ console });
  guion.runInContext(c);
  return c.A;
};
const firma = (f) =>
  ['plata', 'oro', 'rosa']
    .filter((k) => f.botellas[k])
    .map((k) => f.botellas[k] + k[0].toUpperCase())
    .concat(f.cajas.map((q) => `${q.tipo == 'pers' ? 'pers' : 'c'}/${q.botella || '-'}${q.texto ? `:${q.texto}` : ''}`))
    .sort()
    .join(' ') || 'vacio';
const PIEZA = /\d+[POR]\b|(?:\d+\*)?(?:c|pers)\/[a-z-]+(?::[^/]+?(?=\s+(?:\d+[POR]\b|(?:\d+\*)?(?:c|pers)\/)|$))?/g;
const espera = (s) =>
  s.trim() == 'vacio'
    ? 'vacio'
    : s
        .trim()
        .match(PIEZA)
        .flatMap((x) => {
          const m = /^(\d+)\*(.*)$/.exec(x);
          return m ? Array(+m[1]).fill(m[2]) : [x];
        })
        .sort()
        .join(' ');

const casos = readFileSync(new URL('./cambios.txt', import.meta.url), 'utf8')
  .split('\n')
  .filter((l) => l.includes('=>') && !l.startsWith('#'));
const CONOCIDAS = 1; // una plática que todavía no se entiende, y no anota otra cosa sin decirlo
test(`${casos.length} cambios escritos por quien no vio el código`, () => {
  const mal = [];
  let directas = 0;
  for (const l of casos) {
    const [dice, quiere] = l.split('=>'),
      ok = quiere.split('||').map(espera),
      a = nueva();
    for (const t of dice.split('|')) a.responder(t.trim());
    let h = a.hilo(),
      va = firma(a.Pedido.foto());
    if (ok.includes(va) && !h.queda) directas++;
    else if (h.queda && ok.includes(firma(h.queda))) a.responder('Sí, así es');
    else if (h.lecturas) {
      const i = h.lecturas.findIndex((x) => ok.includes(firma(x.queda)));
      if (i >= 0) a.responder(i ? 'la segunda' : 'la primera');
    }
    va = firma(a.Pedido.foto());
    if (!ok.includes(va)) mal.push(`${dice.trim()}\n   queda ${va}, no ${ok.join(' o ')}`);
  }
  assert.ok(mal.length <= CONOCIDAS, mal.join('\n'));
  assert.ok(directas / casos.length > 0.9, `sin preguntar: ${directas} de ${casos.length}`);
});

test('un «no» nunca aplica lo propuesto, y lo que sigue parte de lo que de verdad lleva', () => {
  for (const [antes, propone] of [
    ['3 oros', 'sube a 5'],
    ['1 plata', 'quiero la caja tambien'],
    ['2 cajas de regalo con plata', 'la segunda que diga Ana'],
  ])
    for (const no of ['no', 'no, así no', 'mejor no', 'ay no', 'no gracias', 'no, déjalo como estaba']) {
      const a = nueva();
      a.responder(antes);
      const era = firma(a.Pedido.foto());
      a.responder(propone);
      if (!a.hilo().queda && !a.hilo().lecturas) continue;
      a.responder(no);
      assert.equal(firma(a.Pedido.foto()), era, `${antes} → ${propone} → ${no}`);
    }
});
test('preguntar «¿y sin…?» o «¿y si…?» no cambia el pedido hasta que diga que sí', () => {
  for (const [antes, pregunta] of [
    ['2 de plata, 2 de oro', '¿y sin las platas?'],
    ['2 platas y 1 oro', 'y sin el oro?'],
    ['2 rosas', 'y si las cambio por plata cuanto sale?'],
    ['1 plata', 'y con caja de regalo cuanto?'],
  ]) {
    const a = nueva();
    a.responder(antes);
    const era = firma(a.Pedido.foto());
    a.responder(pregunta);
    assert.equal(firma(a.Pedido.foto()), era, pregunta);
    assert.ok(a.hilo().queda, `${pregunta}: enseña cómo quedaría`);
    a.responder('ah ok');
    assert.equal(firma(a.Pedido.foto()), era, 'enterarse no es aceptar');
  }
});
