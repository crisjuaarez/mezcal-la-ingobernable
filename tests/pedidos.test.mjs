/* Pedidos dichos como los dice la gente: cada caso es una plática completa y lo que debe quedar en el pedido.
   Firma: «2 oro» botellas sueltas · «caja:oro» caja de regalo con Oro · «pers:rosa:Ana» personalizada · «caja:-» sin botella todavía. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const SITIO = process.env.SITIO || new URL('../public/js/', import.meta.url).pathname;
const codigo = ['datos.js', 'texto.js', 'pedido.js', 'interprete.js', 'cambios.js', 'temas.js', 'brava.js']
  .map((f) => readFileSync(SITIO + f, 'utf8'))
  .join('\n');
const nueva = () => {
  const c = vm.createContext({});
  vm.runInContext(`${codigo};HOY=()=>new Date(2026,11,27);globalThis.A={responder,Pedido,datos,textoPedido}`, c);
  return c.A;
};
const firma = ({ Pedido }) => {
  const l = ['plata', 'oro', 'rosa'].filter((k) => Pedido.cuenta(k)).map((k) => `${Pedido.cuenta(k)} ${k}`);
  return [
    ...l,
    ...Pedido.cajas.map((c) => `${c.tipo}:${c.botella || '-'}${c.tipo == 'pers' ? `:${c.texto}` : ''}`).sort(),
  ].join(' ');
};
const platica = (frases) => {
  const a = nueva();
  let r;
  for (const f of frases) r = a.responder(f);
  return { a, r, dice: r.t.join(' ').replace(/<[^>]+>/g, '') };
};
const rep = (x, n) => Array(n).fill(x).join(' ');

const CASOS = {
  'botellas para las cajas que ya pidió': [
    [['quiero 2 cajas de regalo', 'una de oro y una de plata'], 'caja:oro caja:plata'],
    [['quiero 2 cajas de regalo', 'una de oro y otra de plata'], 'caja:oro caja:plata'],
    [['quiero 2 cajas de regalo', 'una con oro y otra con plata'], 'caja:oro caja:plata'],
    [['quiero 2 cajas de regalo', 'una oro y una plata porfa'], 'caja:oro caja:plata'],
    [['dos cajas de regalo', 'las dos de oro'], 'caja:oro caja:oro'],
    [['dos cajas de regalo', 'las dos con oro'], 'caja:oro caja:oro'],
    [['dos cajas de regalo', 'ambas de oro'], 'caja:oro caja:oro'],
    [['dos cajas de regalo', 'las 2 rosa'], 'caja:rosa caja:rosa'],
    [['dos cajas de regalo', 'los dos con plata'], 'caja:plata caja:plata'],
    [['4 cajas de regalo', '2 oro y 2 rosa'], 'caja:oro caja:oro caja:rosa caja:rosa'],
    [['4 cajas de regalo', 'quiero 2 oro y 2 rosa'], 'caja:oro caja:oro caja:rosa caja:rosa'],
    [
      ['quiero 5 cajas personalizadas', '3 de plata y 2 de oro'],
      'pers:oro: pers:oro: pers:plata: pers:plata: pers:plata:',
    ],
    [['3 cajas de regalo', '2 de oro y 1 de plata'], 'caja:oro caja:oro caja:plata'],
    [
      ['quiero 40 cajas de regalo', 'serían 20 de oro y 20 de plata'],
      `${rep('caja:oro', 20)} ${rep('caja:plata', 20)}`,
    ],
    [
      ['quiero 40 cajas de regalo', 'la mitad con oro y la mitad con plata'],
      `${rep('caja:oro', 20)} ${rep('caja:plata', 20)}`,
    ],
    [['4 cajas de regalo', 'mitad oro y mitad rosa'], 'caja:oro caja:oro caja:rosa caja:rosa'],
    [['4 cajas, la mitad con oro y la otra mitad con plata'], 'caja:oro caja:oro caja:plata caja:plata'],
    [['una caja de regalo', 'quiero la de oro'], 'caja:oro'],
    [['una caja de regalo', 'dame la oro'], 'caja:oro'],
    [['una caja de regalo', 'con la rosa'], 'caja:rosa'],
    [['una caja de regalo', 'agrega una oro aparte'], '1 oro caja:-'],
    [['una caja de regalo', 'y también una botella de oro suelta'], '1 oro caja:-'],
    [['una caja de regalo', 'quiero 2 oro'], '2 oro caja:-'],
    [['3 cajas de regalo', 'una con oro', 'las otras dos con plata'], 'caja:oro caja:plata caja:plata'],
    [['3 cajas de regalo', 'una con oro', 'las demás con plata'], 'caja:oro caja:plata caja:plata'],
    [['3 cajas de regalo', 'una con oro y las demás con plata'], 'caja:oro caja:plata caja:plata'],
    [['2 cajas de regalo con oro', 'las dos de plata'], 'caja:plata caja:plata'],
    [['3 plata', 'las 3 de oro'], '3 oro'],
  ],
  'mitades y anuncios': [
    [['6 botellas, 3 y 3 de plata y oro'], '3 plata 3 oro'],
    [['quiero 6 botellas, mitad oro y mitad plata'], '3 plata 3 oro'],
    [['quiero 3 botellas: 2 de oro y una de plata'], '1 plata 2 oro'],
    [['quiero dos cajas: una de regalo y una personalizada'], 'caja:- pers:-:'],
    [['quiero dos cajas, una normal con oro y una personalizada con plata'], 'caja:oro pers:plata:'],
    [['3 cajas: 2 personalizadas y una de regalo'], 'caja:- pers:-: pers:-:'],
    [['quiero 3 cajas, 2 de oro y 1 de plata'], 'caja:oro caja:oro caja:plata'],
  ],
  'la botella dentro de su caja': [
    [['quiero una botella de oro en caja de regalo'], 'caja:oro'],
    [['una oro en caja de regalo'], 'caja:oro'],
    [['una botella de oro con caja de regalo'], 'caja:oro'],
    [['una oro con caja personalizada que diga Beto'], 'pers:oro:Beto'],
    [['una rosa en caja personalizada con el nombre Lupita'], 'pers:rosa:Lupita'],
    [['2 de oro en caja de regalo'], 'caja:oro caja:oro'],
    [['una de oro y una de plata, cada una en su caja de regalo'], 'caja:oro caja:plata'],
    [['quiero la plata en su caja'], 'caja:plata'],
    [['quiero una oro y una caja de regalo con plata'], '1 oro caja:plata'],
    [['quiero 2 oro y una caja de regalo'], '2 oro caja:-'],
  ],
  'se corrige y reemplaza': [
    [['quiero 3 plata', 'me equivoque, quiero 2 oro y 1 plata nada mas'], '1 plata 2 oro'],
    [['quiero 3 plata', 'mejor 2 de oro y una plata'], '1 plata 2 oro'],
    [['quiero 3 plata', 'no espera, quita la plata'], ''],
    [['quiero 3 plata y 1 oro', 'no espera, quita la plata'], '1 oro'],
    [['quiero 3 plata', 'solo quiero 1 plata'], '1 plata'],
    [['quiero 3 plata y 1 oro', 'mejor quitale la plata'], '1 oro'],
    [['quiero 3 plata', 'mejor solo 1'], '1 plata'],
    [['quiero 3 plata', 'perdón, son 2 oro'], '2 oro'],
    [['quiero 3 plata', 'no, 2 oro'], '2 oro'],
    [['quiero 3 plata', 'siempre sí quiero 2 oro y 1 rosa, nada más'], '2 oro 1 rosa'],
    [['2 plata y 2 oro', 'mejor nada más 1 de cada una'], '1 plata 1 oro'],
    [['2 plata y 2 oro', 'mejor una de cada una'], '1 plata 1 oro'],
    [['2 plata', 'mejor una de cada una'], '1 plata 1 oro 1 rosa'],
    [['2 oro y 1 plata', 'siempre no, cancela todo'], ''],
    [['2 oro y 1 plata', 'no quites la plata'], '1 plata 2 oro'],
    [['2 oro y 1 plata', 'mejor 3 oro'], '1 plata 3 oro'],
    [['2 oro y 1 plata', 'mejor 1 oro y 2 plata'], '2 plata 1 oro'],
    [['2 oro y 1 plata', 'mejor 1 oro y 2 rosa'], '1 oro 2 rosa'],
    [['2 oro', 'mejor una caja de regalo con oro'], 'caja:oro'],
    [['quiero 3 plata', 'agrega 2 oro y 1 rosa'], '3 plata 2 oro 1 rosa'],
    [['quiero 3 plata', 'y también 2 oro'], '3 plata 2 oro'],
    [['2 cajas de regalo con oro', 'mejor una con oro y una con plata'], 'caja:oro caja:plata'],
  ],
  'lo grabado en la caja, completo': [
    [['una caja personalizada con oro que diga Dr. Pérez'], 'pers:oro:Dr. Pérez'],
    [['una caja personalizada con oro que diga Lic. Ramírez'], 'pers:oro:Lic. Ramírez'],
    [['caja personalizada con plata que diga Sra. Lupita'], 'pers:plata:Sra. Lupita'],
    [['caja personalizada con plata con el nombre Ing. Luis Soto'], 'pers:plata:Ing. Luis Soto'],
    [['una caja personalizada con oro que diga Gracias por tu apoyo'], 'pers:oro:Gracias por tu apoyo'],
    [['una caja personalizada con oro que diga Feliz cumpleaños, papá'], 'pers:oro:Feliz cumpleaños, papá'],
    [['una caja personalizada con oro que diga Con cariño para Ana'], 'pers:oro:Con cariño para Ana'],
    [['una caja personalizada que diga Con cariño para Ana, con oro'], 'pers:oro:Con cariño para Ana'],
    [['una caja personalizada con oro que diga Ana y otra que diga Luis'], 'pers:-:Luis pers:oro:Ana'],
    [['una personalizada con oro que diga Ana, a Monterrey'], 'pers:oro:Ana'],
    [['una personalizada con oro que diga Ana y mándala a Monterrey'], 'pers:oro:Ana'],
    [['Una caja con rosa que diga ¡Salud, compadre!'], 'pers:rosa:¡Salud, compadre!'],
    [['una personalizada con oro', 'Gracias por tu apoyo'], 'pers:oro:'],
    [
      ['una personalizada con oro', 'Gracias por tu apoyo', 'Que diga "Gracias por tu apoyo"'],
      'pers:oro:Gracias por tu apoyo',
    ],
    [['una personalizada con oro', 'Con cariño para Ana'], 'pers:oro:Con cariño para Ana'],
    [['una personalizada con oro', 'gracias'], 'pers:oro:'],
    [['una personalizada con oro', 'Dr. Pérez'], 'pers:oro:Dr. Pérez'],
    [['una personalizada con oro', 'Feliz cumpleaños, papá'], 'pers:oro:Feliz cumpleaños, papá'],
    [['una personalizada con oro', 'que diga Con cariño para Ana'], 'pers:oro:Con cariño para Ana'],
    [['una personalizada con oro', 'Rosa'], 'pers:oro:Rosa'],
    [['una personalizada con oro', 'para Rosa'], 'pers:oro:Rosa'],
    [['3 cajas personalizadas con oro que digan Ana, Luis y Pedro'], 'pers:oro:Ana pers:oro:Luis pers:oro:Pedro'],
    [
      ['6 cajas con nombre: Karla, Luis, Memo, Ana, Beto y Sofi, todas con oro'],
      'pers:oro:Ana pers:oro:Beto pers:oro:Karla pers:oro:Luis pers:oro:Memo pers:oro:Sofi',
    ],
  ],
  'no confunde': [
    [['la vez pasada compré 3 oro'], ''],
    [['el año pasado les pedí 2 de plata y me encantó'], ''],
    [['2 oro', 'entrega en el edificio 3 torre oro'], '2 oro'],
    [['quiero 1 millón de botellas'], ''],
    [['quiero 2 mil botellas de oro'], ''],
    [['es para mi papá, le gusta el oro, quiero una caja de regalo'], 'caja:oro'],
  ],
};
for (const [grupo, casos] of Object.entries(CASOS))
  test(grupo, async (t) => {
    for (const [frases, espera] of casos)
      await t.test(frases.join(' → '), () => {
        const { a, dice } = platica(frases);
        assert.equal(firma(a), espera, dice);
      });
  });

const DOMICILIOS = [
  [
    'Calle Hidalgo 45, colonia Centro, Toluca, CP 50000',
    'Calle Hidalgo 45, colonia Centro, Toluca, CP 50000',
    'Toluca',
  ],
  ['Av. Hidalgo 1500, Guadalajara', 'Av. Hidalgo 1500, Guadalajara', 'Guadalajara'],
  ['Av. Hidalgo 1500, Guadalajara, Jalisco', 'Av. Hidalgo 1500, Guadalajara, Jalisco', 'Guadalajara, Jalisco'],
  ['Calle Juárez 8, Puebla', 'Calle Juárez 8, Puebla', 'Puebla'],
  ['mandala a calle Hidalgo 45 col centro Toluca 50000', 'calle Hidalgo 45 col centro Toluca 50000', 'Toluca'],
  ['calle morelos 12, cuernavaca', 'calle morelos 12, cuernavaca', 'Cuernavaca'],
  [
    'mi dirección es Calle Morelos 12 int 3, Col. Lázaro Cárdenas, Cuernavaca, Morelos',
    'Calle Morelos 12 int 3, Col. Lázaro Cárdenas, Cuernavaca, Morelos',
    'Cuernavaca, Morelos',
  ],
  ['a Toluca, calle Hidalgo 45 col. Centro', 'calle Hidalgo 45 col. Centro', 'Toluca'],
  ['mi dirección: 5 de Mayo 20, Centro, Oaxaca', '5 de Mayo 20, Centro, Oaxaca', 'Oaxaca'],
  ['calle 5 de mayo 20, Oaxaca', 'calle 5 de mayo 20, Oaxaca', 'Oaxaca'],
  ['Hidalgo 45, Centro, Toluca, 50000', 'Hidalgo 45, Centro, Toluca, 50000', 'Toluca'],
  [
    'Mándala a Privada Guerrero #14, Fracc. Las Rosas, León, Gto.',
    'Privada Guerrero #14, Fracc. Las Rosas, León, Gto',
    'León, Guanajuato',
  ],
  ['a nombre de Laura Méndez, calle Oro 23, Zapopan', 'calle Oro 23, Zapopan', 'Zapopan'],
];
test('domicilios completos', async (t) => {
  for (const [frase, direccion, ciudad] of DOMICILIOS)
    await t.test(frase, () => {
      const { a, dice } = platica(['quiero 2 oro', frase]);
      assert.equal(firma(a), '2 oro', dice);
      assert.equal(a.datos.direccion, direccion, dice);
      assert.equal(a.datos.ciudad, ciudad, dice);
      assert.ok(a.textoPedido().includes(`Dirección: ${direccion}`));
    });
  await t.test('pedido y domicilio en la misma frase', () => {
    const { a } = platica(['quiero 2 oro a calle Hidalgo 45, col. Centro, Toluca y una plata']);
    assert.equal(firma(a), '1 plata 2 oro');
    assert.equal(a.datos.ciudad, 'Toluca');
    assert.equal(a.datos.direccion, 'calle Hidalgo 45, col. Centro, Toluca');
  });
});

/* cuentas hipotéticas: contestan con el total y no tocan el pedido */
const HIPOTESIS = [
  [['2 oro y 1 plata'], '¿cuánto queda si quito la plata?', '$2,000'],
  [['2 oro y 1 plata'], '¿cuánto sería sin la plata?', '$2,000'],
  [['2 oro'], '¿y si agrego una plata cuánto sale?', '$2,800'],
  [['2 oro'], '¿cuánto sería con otra plata?', '$2,800'],
  [['2 oro y 1 plata'], '¿cuánto sería si cambio la plata por rosa?', '$2,900'],
];
test('cuentas sin tocar el pedido', async (t) => {
  for (const [antes, pregunta, total] of HIPOTESIS)
    await t.test(pregunta, () => {
      const base = firma(platica(antes).a);
      const { a, r, dice } = platica([...antes, pregunta]);
      assert.equal(firma(a), base, dice);
      assert.ok(dice.includes(total), dice);
      assert.ok(
        (r.q || []).every((q) => !/^Quiero\s*$/.test(q)),
        JSON.stringify(r.q),
      );
    });
});

const COTIZA = [
  [['¿cuánto cuesta una botella de oro en caja de regalo?'], '$2,000'],
  [['¿cuánto sale una oro con caja personalizada?'], '$2,300'],
  [['¿cuánto cuestan 2 oro?', '¿y 4?'], '$3,800'],
  [['¿cuánto cuesta la caja de regalo?', '¿y con nombre?'], '$2,100'],
];
test('cotizaciones', async (t) => {
  for (const [frases, total] of COTIZA)
    await t.test(frases.join(' → '), () => {
      const { a, dice } = platica(frases);
      assert.equal(firma(a), '');
      assert.ok(dice.includes(total), dice);
    });
});
