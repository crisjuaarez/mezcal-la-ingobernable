/* Leer de vuelta: lo que se lee de una sola manera se anota; lo demás se lee en voz alta y espera un «sí».
   Aquí se prueba la regla y la plática que sigue: decir que sí, que no, corregir lo leído, preguntar otra cosa o seguir como si nada. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { codigoReal } from './motor.mjs';

const guion = new vm.Script(
  `${codigoReal};HOY=()=>new Date(2026,11,27,12);globalThis.A={responder,Pedido,datos:()=>datos}`,
);
const nueva = (platica = []) => {
  const c = vm.createContext({});
  guion.runInContext(c);
  c.A.r = null;
  for (const t of platica) c.A.r = c.A.responder(t);
  return c.A;
};
const lleva = ({ Pedido }) => {
  const f = Pedido.foto();
  return [
    ...['plata', 'oro', 'rosa'].filter((k) => f.botellas[k]).map((k) => `${f.botellas[k]} ${k}`),
    ...f.cajas.map((c) => `${c.tipo}${c.botella ? ` ${c.botella}` : ''}${c.texto ? ` «${c.texto}»` : ''}`),
  ].join(' + ');
};
const leyo = (a) => (a.r.q || [])[0] == 'Sí, así es';

const DIRECTAS = [
  ['2 oro', '2 oro'],
  ['quiero 2 Oro y una Plata para Monterrey', '1 plata + 2 oro'],
  ['Hola! me mandas una de Plata porfa', '1 plata'],
  ['¿me das 2 botellas de oro rosa?', '2 rosa'],
  ['una caja de regalo con Oro', 'caja oro'],
  ['quiero una caja con plata que diga Ana', 'pers plata «Ana»'],
  ['dame 3 platas y 1 oro, ¿cómo te pago?', '3 plata + 1 oro'],
  ['una caja personalizada con oro rosa que diga "Los Compadres"', 'pers rosa «Los Compadres»'],
];
for (const [frase, queda] of DIRECTAS)
  test(`se anota directo: «${frase}»`, () => {
    const a = nueva([frase]);
    assert.equal(lleva(a), queda);
    assert.ok(!leyo(a));
  });

const CAMBIOS = [
  [['2 oro', 'mejor con plata'], '2 plata'],
  [['2 oro', 'agrega una rosa'], '2 oro + 1 rosa'],
  [['2 oro y 1 plata', 'quita la plata'], '2 oro'],
  [['2 oro', 'mejor 3'], '3 oro'],
  [['una caja con oro que diga Ana', 'mejor que diga Anita'], 'pers oro «Anita»'],
  [['2 cajas personalizadas con oro: Ana y Luis', 'la de Ana con plata'], 'pers plata «Ana» + pers oro «Luis»'],
];
for (const [platica, queda] of CAMBIOS)
  test(`cambio directo: ${platica.join('  →  ')}`, () => {
    const a = nueva(platica);
    assert.equal(lleva(a), queda);
    assert.ok(!leyo(a));
  });

const ENREDADA = '2 oro',
  CAMBIO = 'mejor quiero 2 cajas personalizadas que digan Sofi y Beto',
  QUEDARIA = 'pers oro «Sofi» + pers oro «Beto»';
test('lo que no se lee de una sola manera se lee de vuelta y no se anota', () => {
  const a = nueva([ENREDADA, CAMBIO]);
  assert.ok(leyo(a));
  assert.equal(lleva(a), '2 oro');
  assert.match(a.r.t[0], /Sofi.*Beto.*\$4,400/);
});
for (const si of ['Sí, así es', 'sí', 'va', 'correcto', 'perfecto gracias', 'así mero', 'eso es todo'])
  test(`«${si}» lo da por bueno`, () => assert.equal(lleva(nueva([ENREDADA, CAMBIO, si])), QUEDARIA));
for (const no of ['No, te lo digo de otra forma', 'no', 'no gracias', 'mejor no', 'déjalo así'])
  test(`«${no}» lo deja como estaba`, () => assert.equal(lleva(nueva([ENREDADA, CAMBIO, no])), '2 oro'));
test('«no» en el primer pedido no anota nada', () =>
  assert.equal(lleva(nueva(['quiero 4 botellas', 'no una de cada una, todas de oro', 'no'])), ''));
test('dar la ciudad acepta un primer pedido, pero no un cambio: ese espera el «sí»', () => {
  const primero = nueva(['dame 2 de cada una', 'a Mérida']);
  assert.equal(lleva(primero), '2 plata + 2 oro + 2 rosa');
  for (const dato of ['a Mérida', 'soy Laura Pérez']) {
    const a = nueva([ENREDADA, CAMBIO, dato]);
    assert.equal(lleva(a), '2 oro', dato);
    assert.match(a.r.d.join(' '), /¿queda así\?/);
    a.responder('sí');
    assert.equal(lleva(a), QUEDARIA, dato);
  }
  const b = nueva([ENREDADA, CAMBIO, 'a Mérida']);
  assert.equal(b.datos().ciudad, 'Mérida');
});
test('si corrige lo leído, el cambio va sobre lo leído', () => {
  assert.equal(lleva(nueva([ENREDADA, CAMBIO, 'la de Sofi con plata'])), 'pers plata «Sofi» + pers oro «Beto»');
  assert.equal(lleva(nueva([ENREDADA, CAMBIO, 'sí, pero la de Beto con rosa'])), 'pers oro «Sofi» + pers rosa «Beto»');
  assert.equal(lleva(nueva([ENREDADA, CAMBIO, 'y agrega una plata'])), `1 plata + ${QUEDARIA}`);
});
test('si pregunta otra cosa, se le contesta y lo leído sigue pendiente', () => {
  const a = nueva([ENREDADA, CAMBIO, '¿cuánto tarda?']);
  assert.equal(lleva(a), '2 oro');
  assert.match(a.r.t.join(' '), /2 a 3 días/);
  assert.match(a.r.d.join(' '), /¿queda así\?/);
  a.responder('sí');
  assert.equal(lleva(a), QUEDARIA);
});
test('«Deshacer» regresa lo que se aceptó', () =>
  assert.equal(lleva(nueva([ENREDADA, CAMBIO, 'sí', 'Deshacer'])), '2 oro'));
const DOS = ['2 oro', 'mejor una caja con cada una'];
test('dos lecturas distintas: se dan a escoger, con su total, y no se anota ninguna', () => {
  const a = nueva(DOS);
  assert.equal(a.r.dos.length, 2);
  assert.equal(lleva(a), '2 oro');
  for (const q of a.r.q.slice(0, 2)) assert.match(q, /\$[\d,]+$/);
});
test('escoge con el botón, con «la primera» o con «la segunda»', () => {
  assert.equal(lleva(nueva([...DOS, nueva(DOS).r.q[0]])), 'caja oro + caja oro');
  assert.equal(lleva(nueva([...DOS, 'la primera'])), 'caja oro + caja oro');
  assert.equal(lleva(nueva([...DOS, 'la segunda'])), 'caja plata + caja oro + caja rosa');
});
test('«sí» no dice cuál: se vuelve a preguntar', () => {
  const a = nueva([...DOS, 'sí']);
  assert.equal(lleva(a), '2 oro');
  assert.equal(a.r.dos.length, 2);
});
test('si pregunta otra cosa o da su ciudad, se le atiende y las dos siguen ahí', () => {
  const a = nueva([...DOS, '¿cuánto tarda?', 'a Mérida']);
  assert.equal(a.datos().ciudad, 'Mérida');
  assert.equal(a.r.dos.length, 2);
  a.responder('la primera');
  assert.equal(lleva(a), 'caja oro + caja oro');
});
test('si sigue pidiendo sin escoger, lo nuevo va sobre las dos', () => {
  const a = nueva([...DOS, 'y agrega una plata']);
  assert.equal(lleva(a), '2 oro');
  a.responder('la primera');
  assert.equal(lleva(a), '1 plata + caja oro + caja oro');
});
for (const no of ['Ninguna, te lo digo de otra forma', 'no', 'así como estaban'])
  test(`dos lecturas: «${no}» lo deja igual`, () => assert.equal(lleva(nueva([...DOS, no])), '2 oro'));
test('2 cajas iguales: «una que diga Papá» y «la otra Mamá» son esas dos', () =>
  assert.equal(
    lleva(nueva(['2 cajas de regalo con oro', 'una que diga Papá', 'y la otra Mamá', 'sí'])),
    'pers oro «Papá» + pers oro «Mamá»',
  ));
test('«no, regrésame la caja» recuerda la que todavía lleva', () =>
  assert.equal(
    lleva(
      nueva([
        'una de plata y una caja de regalo con oro',
        'quítele lo de la caja y déjeme dos de plata',
        'No, regréseme la caja, y una de plata nomás, como le dije primero.',
        'la primera',
      ]),
    ),
    '1 plata + caja oro',
  ));
const RECAPACITA = [
  [['2 cajas personalizadas con oro: Mario y Paty', 'es Patty con doble t'], 'pers oro «Mario» + pers oro «Patty»'],
  [
    ['una caja con plata que diga Bienvenida Renata', 'corrección: Bienvenida Renatta con doble t'],
    'pers plata «Bienvenida Renatta»',
  ],
  [['3 oro', 'ya se rajó uno jaja, 2'], '2 oro'],
  [['2 oro', 'ya no quiero gracias', 'oigan disculpen sí me las llevo'], '2 oro'],
  [
    ['una caja con oro rosa y otra con plata', 'quita la de plata', 'ya lo platiqué con mi marido y sí van las dos'],
    'caja rosa + caja plata',
  ],
  [['4 cajas de regalo', 'yo plata, Dani oro, y las otras dos rosa'], 'caja plata + caja oro + caja rosa + caja rosa'],
  [['2 cajas de regalo con plata', 'híjole cancélalas, se pospone la fiesta'], ''],
];
for (const [platica, queda] of RECAPACITA)
  test(`cambia de opinión: ${platica.join('  →  ')}`, () => {
    const a = nueva(platica);
    if (/^Sí, (?:así es|cancélalo)$/.test((a.r.q || [])[0] || '')) a.responder(a.r.q[0]);
    assert.equal(lleva(a), queda);
  });
test('faltó decir de cuál: pregunta y no lo pierde', () => {
  const a = nueva(['quiero dos botellas y una caja']);
  assert.equal(lleva(a), 'caja');
  assert.match(a.r.t.join(' '), /¿Y las 2 botellas sueltas, de cuál\?/);
  a.responder('2 Plata');
  assert.equal(lleva(a), '2 plata + caja');
});
test('Rosa también es nombre', () => {
  const a = nueva([
    '5 cajas personalizadas: Carlos, Ana, Miguel, Rosa y Pedro',
    'todas con oro',
    'la de Rosa mejor con plata',
    'sí',
  ]);
  assert.equal(
    lleva(a),
    'pers oro «Carlos» + pers oro «Ana» + pers oro «Miguel» + pers plata «Rosa» + pers oro «Pedro»',
  );
});
test('los botones que ofrece Brava hacen lo que dicen, sin volver a preguntar', () => {
  const fallan = [];
  const PLATICAS = [
    ['2 oro'],
    ['una caja'],
    ['2 cajas'],
    ['¿cuánto cuesta la de oro?'],
    ['quiero regalarlo'],
    ['quita una', '2 oro y 1 plata'].reverse(),
    ['una caja de regalo con oro', 'que diga Ana', 'sí'],
    ['¿cuál me recomiendas?'],
    ['2 cajas con oro, una que diga Don Pepe y otra que diga Papá', 'la del abuelo mejor en plata'],
  ];
  for (const p of PLATICAS)
    for (const q of nueva(p).r.q || []) {
      if (/^(?:Sí, así es|No, te lo digo)/.test(q)) continue;
      const a = nueva([...p, q]);
      if (/^Sí, así es$/.test((a.r = a.r || {}).q?.[0] || '')) fallan.push(`${p.join(' → ')} → [${q}]`);
    }
  assert.deepEqual(fallan, []);
});
test('platicar no provoca una lectura de vuelta', () => {
  const { 'no cambian el pedido': platica } = JSON.parse(
      readFileSync(new URL('conversacion.json', import.meta.url), 'utf8'),
    ),
    salen = [];
  for (const previas of [
    [],
    ['2 oro a Mérida'],
    ['una caja personalizada con oro que diga Ana'],
    ['2 plata y una caja de regalo con oro'],
  ])
    for (const frase of platica) if (leyo(nueva([...previas, frase]))) salen.push(`${previas.join(' → ')} → ${frase}`);
  assert.deepEqual(salen, []);
});
test('ninguna frase rompe la plática', () => {
  for (const t of [
    '',
    ' ',
    '¿?',
    '«»',
    'a '.repeat(400),
    'quiero ' + 'una caja y '.repeat(50),
    '😀😀',
    '<b>2 oro</b>',
    '((((',
    '\\d+',
    'que diga ""',
  ])
    assert.ok(nueva([t, '2 oro', t, 'sí']).Pedido.piezas() >= 0);
});
