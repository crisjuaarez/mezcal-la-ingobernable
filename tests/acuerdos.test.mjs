/* Lo que Brava propone y lo que pasa cuando le contestan.
   1. Cada propuesta × cada manera de decir que sí: tiene que ocurrir justo lo que ofreció.
   2. Cada propuesta × cada manera de decir que no: el pedido no se mueve.
   3. En todas las pláticas guardadas, si dice «Listo» o «Agregué» el pedido cambió de verdad, y si cambió, lo dijo. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { codigo } from './motor.mjs';

const guion = new vm.Script(`${codigo};HOY=()=>new Date(2026,11,28);globalThis.A={responder,Pedido,datos:()=>datos}`);
const nueva = () => {
  const c = vm.createContext({ console });
  guion.runInContext(c);
  return c.A;
};
const lee = ({ Pedido }) =>
  ['plata', 'oro', 'rosa']
    .filter((k) => Pedido.cuenta(k))
    .map((k) => `${Pedido.cuenta(k)} ${k}`)
    .concat(Pedido.cajas.map((c) => `${c.tipo} ${c.botella || '-'}${c.texto ? ` «${c.texto}»` : ''}`))
    .join(' + ') || 'nada';
const enLimpio = (r) =>
  r.t
    .filter(Boolean)
    .join(' ')
    .replace(/<[^>]+>/g, '')
    .trim();

const SI = [
  'sí',
  'si',
  'ok',
  'va',
  'dale',
  'claro',
  'sale',
  'sí por favor',
  'adelante',
  'perfecto',
  'de acuerdo',
  'está bien',
  'me parece bien',
  'sí, hazlo',
  'hazlo',
  'órale',
  'sí claro',
  'ok va',
  'simón',
  'así está bien, hazlo',
  'va, hazlo',
];
const NO = [
  'no',
  'no gracias',
  'mejor no',
  'así no',
  'no, déjalo así',
  'déjalo así',
  'déjala así',
  'no, así está bien',
  'todavía no',
  'luego',
];
/* [lo que ya lleva, lo que dice, cómo queda si acepta, otras formas de aceptar esa propuesta] */
const PROPUESTAS = [
  [
    '1 caja con rosa',
    '¿puedo cambiarla a personalizada después?',
    'pers rosa',
    ['cámbiala', 'sí, cámbiala', 'de una vez', 'hazla personalizada'],
  ],
  ['1 caja con rosa', '¿y con nombre?', 'pers rosa', ['cámbiala', 'sí, cámbiala']],
  ['1 caja con rosa', '¿cuánto sale personalizada?', 'pers rosa', ['cámbiala']],
  ['1 caja con rosa', 'ponle nombre a la caja', 'pers rosa', ['cámbiala']],
  ['1 caja con oro', 'Gonzalo', 'pers oro «Gonzalo»', ['cámbiala', 'ponle ese']],
  [
    '3 rosa',
    'los nombres son Gaby, Lore y Tania',
    'pers rosa «Gaby» + pers rosa «Lore» + pers rosa «Tania»',
    ['pásalas a caja'],
  ],
  [
    '2 plata y 2 oro',
    '¿y si las quiero en caja?',
    'caja plata + caja plata + caja oro + caja oro',
    ['pásalas a caja', 'ponlas'],
  ],
  ['2 plata', '¿puedo cambiar una por oro?', '1 plata + 1 oro', ['cámbiala', 'sí, cámbiala']],
  ['2 plata', '¿y si le agrego 1 oro?', '2 plata + 1 oro', ['agrégala', 'sí, agrégala']],
  ['2 plata y 1 oro', '¿y si quito la oro?', '2 plata', ['quítala', 'sí, quítala']],
  ['2 oro', '¿cuánto cuesta una caja con plata?', '2 oro + caja plata', ['agrégala', 'la quiero']],
  ['', '¿cuánto cuesta la oro?', '1 oro', ['agrégala', 'la quiero', 'me la llevo', 'quiero una']],
  ['', 'cotízame 3 plata', '3 plata', ['agrégalas', 'las quiero']],
  ['', 'cotízame 2 cajas con oro', 'caja oro + caja oro', ['agrégalas', 'las quiero']],
  [
    '1 caja personalizada con oro que diga Don Beto',
    '¿puede decir también 70 años?',
    'pers oro «Don Beto, 70 años»',
    [],
  ],
  ['1 caja con oro', '¿la caja puede decir "70 años"?', 'pers oro «70 años»', ['cámbiala']],
  ['', 'una botella oro rosa y si se puede con un moño', '1 rosa', ['agrégala']],
];
const platica = (previo, propone, contesta) => {
  const A = nueva();
  if (previo) A.responder(previo);
  A.responder(propone);
  const antes = lee(A);
  const dijo = enLimpio(A.responder(contesta));
  return { antes, queda: lee(A), dijo };
};

for (const [previo, propone, acepta, otras] of PROPUESTAS)
  test(`«${propone}» → sí o no`, () => {
    const mal = [];
    for (const si of [...SI, ...otras]) {
      const { queda, dijo } = platica(previo, propone, si);
      if (queda != acepta) mal.push(`«${si}» deja ${queda}: ${dijo.slice(0, 80)}`);
    }
    for (const no of NO) {
      const { antes, queda } = platica(previo, propone, no);
      if (queda != antes) mal.push(`«${no}» cambió ${antes} por ${queda}`);
    }
    assert.deepEqual(mal, []);
  });

test('lo que dice es lo que hizo', () => {
  const guardadas = JSON.parse(readFileSync(new URL('./platicas.json', import.meta.url), 'utf8'));
  const mal = [],
    vistos = new Set();
  const sinUltimo = (foto) => JSON.stringify({ ...foto, ultimo: null });
  for (const { platica: turnos } of guardadas) {
    const A = nueva();
    let previo = '';
    for (const frase of turnos) {
      const era = sinUltimo(A.Pedido.foto()),
        datos = JSON.stringify(A.datos());
      const dijo = enLimpio(A.responder(frase));
      const cambio = era != sinUltimo(A.Pedido.foto()),
        anoto = datos != JSON.stringify(A.datos());
      const llave = `${previo} → ${frase}`;
      previo = frase;
      if (vistos.has(llave)) continue;
      vistos.add(llave);
      /* con «:» solo confirma cómo va: «Listo: «Ana» con Oro 24K» */
      if (/^(?:Listo,|Agregué|Quité|Cambié|Regresé|Ahora)/.test(dijo) && !cambio && !anoto)
        mal.push(`dice y no hizo | ${llave} | ${dijo.slice(0, 90)}`);
      if (
        cambio &&
        !/Agregué|Quité|Cambié|Regresé|Listo|en lugar de|Aquí caben|va con|van con|Queda|Dejé|Anotado/.test(dijo)
      )
        mal.push(`hizo y no dice | ${llave} | ${dijo.slice(0, 90)}`);
    }
  }
  assert.deepEqual(mal, []);
});
