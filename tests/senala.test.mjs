/* Pláticas que una vez salieron mal: hablar de una sola caja, aceptar una cotización con un ajuste, cerrar y arrepentirse.
   Corren con la regla que ve el cliente (leer de vuelta incluida). */
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { codigoReal } from './motor.mjs';

const guion = new vm.Script(
  `${codigoReal};HOY=()=>new Date(2026,11,27,12);globalThis.A={responder,Pedido,datos:()=>datos,textoPedido}`,
);
const nueva = (platica) => {
  const c = vm.createContext({ console });
  guion.runInContext(c);
  for (const t of platica.split(' | ')) c.A.r = c.A.responder(t);
  return c.A;
};
const lleva = ({ Pedido }) => {
  const f = Pedido.foto();
  return [
    ...['plata', 'oro', 'rosa'].filter((k) => f.botellas[k]).map((k) => `${f.botellas[k]} ${k}`),
    ...f.cajas.map((c) => `${c.tipo}${c.botella ? ` ${c.botella}` : ''}${c.texto ? ` «${c.texto}»` : ''}`).sort(),
  ].join(' + ');
};
const casos = (titulo, l) =>
  test(titulo, async (t) => {
    for (const [platica, debe] of l) await t.test(platica, () => assert.equal(lleva(nueva(platica)), debe));
  });

const DOS = 'quiero 2 cajas personalizadas una q diga Papá y otra q diga Abuelo José, las dos con plata';
const CINCO =
  'necesito 5 cajas personalizadas para mis compadres: Beto, Toño, El Chino, Lic. Ramírez y Paco. todas de oro 24k';
const PLATA_Y_ORO = 'dos cajas de regalo, una con plata y otra con oro';
const KARLA = 'una caja de regalo con plata y una personalizada con plata que diga Karla';
casos('cambia solo la caja que nombra', [
  [`${DOS} | a la del abuelo ponle oro`, 'pers oro «Abuelo José» + pers plata «Papá»'],
  [`${DOS} | ponle oro a la del abuelo`, 'pers oro «Abuelo José» + pers plata «Papá»'],
  [`${DOS} | la del abuelo con rosa y la de papá con oro`, 'pers oro «Papá» + pers rosa «Abuelo José»'],
  [
    `${CINCO} | sí | la del chino mejor con plata | envio a tijuana bc`,
    'pers oro «Beto» + pers oro «Lic. Ramírez» + pers oro «Paco» + pers oro «Toño» + pers plata «El Chino»',
  ],
  [
    `${PLATA_Y_ORO} | la de plata hazla personalizada que diga Mariana | mandalas a puebla porfa`,
    'caja oro + pers plata «Mariana»',
  ],
  [`${PLATA_Y_ORO} | la segunda sin botella no, con rosa`, 'caja oro + caja plata'],
  [`${PLATA_Y_ORO} | quita la de oro`, 'caja plata'],
  [`${KARLA} | a la personalizada ponle oro`, 'caja plata + pers oro «Karla»'],
  [`${KARLA} | a la de Karla quítale el nombre`, 'caja plata + caja plata'],
  ['2 cajas de regalo con oro | ah y ponle nombre a una | Lupita', 'caja oro + pers oro «Lupita»'],
  ['2 cajas de regalo con oro | a una ponle Lupita', 'caja oro + pers oro «Lupita»'],
  ['dos cajas de regalo | las 2 rosa', 'caja rosa + caja rosa'],
]);
casos('cajas de regalo y personalizadas en la misma frase', [
  [
    'son 2 cajas de regalo y 1 personalizada para Karla, todas con oro rosa | sí',
    'caja rosa + caja rosa + pers rosa «Karla»',
  ],
  ['2 cajas de regalo y 1 personalizada para Karla | sí', 'caja + caja + pers «Karla»'],
  [
    'quiero 3 cajas de regalo y una personalizada que diga Karla, todas con plata | sí',
    'caja plata + caja plata + caja plata + pers plata «Karla»',
  ],
  [
    'quiero una caja para mi boda, 25 cajas con el nombre de los novios | Sofía y Mateo',
    Array(25).fill('pers «Sofía y Mateo»').join(' + '),
  ],
]);
casos('acepta la cotización con un ajuste, y no se pierde lo demás', [
  ['¿cuánto por 2 oro y una caja de regalo? | sí, la caja con rosa | sí', '2 oro + caja rosa'],
  ['precio de 3 platas y una caja personalizada | sale, la caja que diga Nena | sí', '3 plata + pers «Nena»'],
  ['me cotizas 2 oro y 2 plata a Puebla | va, pero que sean 3 de plata | sí', '3 plata + 2 oro'],
  ['cuánto por 3 cajas de regalo? | va, dos con oro y una con plata | sí', 'caja oro + caja oro + caja plata'],
  ['cuánto por 3 oro? | va, pero mándame 4 | sí', '4 oro'],
  ['cuánto por 2 oro y 1 plata? | ok sin la plata | sí', '2 oro'],
  ['¿En cuánto me saldrían 10 botellas Plata? | Ok, deja lo platico con mi socio y te aviso', ''],
]);
casos('se arrepiente de quitar, o niega lo que no lleva', [
  ['Dame una de cada una | quitale la rosa | no, siempre si dejala', '1 plata + 1 oro + 1 rosa'],
  ['dame 2 de cada una | quita las rosas | no, dejalas', '2 plata + 2 oro + 2 rosa'],
  ['quiero una de oro | rosa no, la normal | a Puebla', '1 oro'],
  ['quiero 4 botellas | no una de cada una, todas de oro | sí', '4 oro'],
]);
casos('lo que dice en dos tiempos', [
  ['que onda, traigo ganas de probar el de oro, mandame uno a cdmx | sí', '1 oro'],
  ['ocupo 2 botellas pa este sabado en iguala, alcanzan a llegar? | de oro las dos', '2 oro'],
  ['2 de oro porfa | oye y si mejor me llevo 3 cuanto seria | va, 3', '3 oro'],
  ['una oro | no me gusta la oro | la de plata', '1 plata'],
]);

test('toda forma de cerrar enseña el pedido', async (t) => {
  for (const cierre of [
    'lo pido',
    'está bien, lo pido',
    'lo pido por favor',
    'quiero hacer el pedido',
    'hacer pedido',
    'ya quiero pedirlo',
    'cierra el pedido',
    'mándame el pedido',
    'procede',
    'cómo sigo',
    '¿qué sigue?',
    'confirmo',
    'dale',
    'me lo llevo',
    'quiero comprar',
    '¿y ahora qué?',
    '¿cómo le hago para pedir?',
    'ya quedó?',
    'finalizar compra',
  ])
    await t.test(cierre, () => {
      const a = nueva(`2 oro a Mérida | ${cierre}`);
      assert.ok((a.r.c || []).includes('pedido'), a.r.t.join(' '));
      assert.equal(lleva(a), '2 oro');
    });
});
test('con pedido y sin entender, el pedido va primero', () => {
  const a = nueva('2 oro a Mérida | xyz blorp tacuche');
  assert.equal(a.r.c[0], 'pedido');
});
test('preguntar por el nombre de la caja habla de la personalizada', async (t) => {
  for (const q of [
    '¿se le puede poner nombre a la caja?',
    'le ponen nombre a las cajas?',
    'si compro la caja le ponen el nombre?',
    'la caja lleva nombre?',
    '¿la caja puede llevar iniciales?',
    'pueden ponerle una frase a la caja?',
    '¿le pueden poner Don Ramiro 60 años?',
  ])
    await t.test(q, () => assert.match(nueva(q).r.t.join(' '), /personalizada.*2,100/s));
});
test('después de ver las dos cajas, «¿cuál es la diferencia?» es entre ellas', () => {
  for (const q of ['¿cuál es la diferencia?', '¿en qué cambian?'])
    assert.match(nueva(`Quiero regalarlo | ${q}`).r.t.join(' '), /personalizada lleva nombre/);
});
test('el teléfono de quien recibe va en el mensaje', () => {
  assert.match(nueva('una plata | su teléfono es 998 123 4567').textoPedido(), /998 123 4567/);
});
test('un regalo para el maestro de su hijo no es venta a un menor', () => {
  assert.doesNotMatch(nueva('mi hijo tiene 15 años y le quiero regalar una caja a su maestro').r.t.join(' '), /menor/);
  assert.match(nueva('es para mi hijo que tiene 15 años').r.t.join(' '), /menor|mayores/);
});
test('«¿cuánto me sale?» con ciudad es el total de su pedido', () => {
  for (const q of ['a Tijuana cuánto me sale', 'cuanto me sale puesto en leon gto'])
    assert.match(nueva(`2 oro | ${q}`).r.t.join(' '), /\$2,000/);
});
