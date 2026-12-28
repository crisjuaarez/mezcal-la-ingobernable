/* Muchas formas de pedir lo mismo: para cada situación, decenas de maneras de decirlo y lo que debe quedar en el pedido.
   formas.json agrupa las frases por resultado; una frase nueva se agrega en la lista del pedido que debe dejar. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { codigo } from './motor.mjs';

const CASOS = JSON.parse(readFileSync(new URL('formas.json', import.meta.url), 'utf8'));
const guion = new vm.Script(`${codigo};HOY=()=>new Date(2026,11,27,12);globalThis.A={responder,Pedido}`);

const queda = (frases) => {
  const c = vm.createContext({});
  guion.runInContext(c);
  const { responder, Pedido } = c.A;
  frases.forEach((f) => responder(f));
  return (
    ['plata', 'oro', 'rosa']
      .filter((k) => Pedido.cuenta(k))
      .map((k) => `${Pedido.cuenta(k)}${k}`)
      .concat(Pedido.cajas.map((q) => `${q.tipo}:${q.botella || '-'}${q.texto ? `:${q.texto}` : ''}`))
      .sort()
      .join(' + ') || '—'
  );
};

for (const { caso, antes, queda: esperado } of CASOS)
  test(caso, () => {
    const mal = [];
    for (const [pedido, frases] of Object.entries(esperado))
      for (const f of frases) {
        const real = queda([...antes, f]);
        if (real != pedido) mal.push(`«${f}» deja ${real}, no ${pedido}`);
      }
    assert.deepEqual(mal, []);
  });
