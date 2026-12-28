/* La primera frase de una compra suele traerlo todo: saludo, producto, botella, para quién es, qué va grabado, ciudad y fecha.
   Aquí se arman cientos de combinaciones, en cualquier orden, y se revisa que el pedido quede exactamente como se dijo.
   Las semillas son fijas; si algo falla, el mensaje trae la frase para repetirla. */
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { codigoReal } from './motor.mjs';

const guion = new vm.Script(
  `${codigoReal};HOY=()=>new Date(2026,11,27,12);globalThis.A={responder,Pedido,ciudad:()=>datos.ciudad}`,
);
const NOMBRE = { plata: 'plata', oro: 'oro', rosa: 'oro rosa' };
const FORMAS = {
  plata: ['plata', 'la plata', 'la de plata', 'hojuelas de plata'],
  oro: ['oro', 'la oro', 'la de oro', 'hojuelas de oro', 'la dorada'],
  rosa: ['oro rosa', 'la oro rosa', 'la rosa', 'la de oro rosa'],
};
const METALES = Object.keys(NOMBRE);
const CIUDADES = ['Morelia', 'Guadalajara', 'Puebla', 'Mérida', 'Toluca', 'Acapulco'];
const VERBOS = ['quiero', 'me das', 'necesito', 'quisiera', 'me gustaría', 'mándame', 'ocupo', 'me puedes mandar'];
const SALUDOS = ['', '', 'Hola, ', 'Hola, soy Marisol. ', 'Buenas tardes, ', 'Hola buen día! ', 'Qué tal, '];
const CUANTAS = { 2: ['2', 'dos'], 3: ['3', 'tres'], 4: ['4', 'cuatro'] };

const azar = (semilla) => () => (semilla = (semilla * 1103515245 + 12345) % 2147483648) / 2147483648;
const pon = (frase, v) => frase.replace(/\{(\w+)\}/g, (_, k) => v[k]);
const mayuscula = (x) => x[0].toUpperCase() + x.slice(1);
const revuelve = (l, rnd) =>
  l
    .map((x) => [rnd(), x])
    .sort((a, b) => a[0] - b[0])
    .map(([, x]) => x);

function queda(frase) {
  const c = vm.createContext({ console });
  guion.runInContext(c);
  const r = c.A.responder(frase);
  if ((r.q || [])[0] == 'Sí, así es') c.A.responder(r.q[0]); // lo leyó de vuelta y está bien
  const { Pedido } = c.A;
  return {
    pedido: METALES.filter((k) => Pedido.cuenta(k))
      .map((k) => `${Pedido.cuenta(k)} ${k}`)
      .concat(Pedido.cajas.map((q) => `${q.tipo} ${q.botella || 'sin botella'}${q.texto ? ` «${q.texto}»` : ''}`))
      .sort()
      .join(' + '),
    ciudad: c.A.ciudad() || '',
  };
}
function revisa(frase, espera, ciudad, mal) {
  const r = queda(frase);
  if (r.pedido != espera.sort().join(' + ') || (ciudad && !r.ciudad.includes(ciudad)))
    mal.push(`«${frase}» deja ${r.pedido || 'nada'} (${r.ciudad || 'sin ciudad'}), no ${espera.join(' + ')}`);
}

test('una pieza con todo: para quién, qué dice, a dónde y para cuándo, en cualquier orden', () => {
  const mal = [];
  for (const semilla of [11, 12, 13]) {
    const rnd = azar(semilla),
      el = (l) => l[Math.floor(rnd() * l.length)];
    for (let i = 0; i < 120; i++) {
      const m = el(METALES),
        personalizada = rnd() < 0.6,
        texto =
          personalizada || rnd() < 0.4
            ? el([
                'Danielito 40',
                'Te amo Lucía',
                'Familia Ortega',
                'Don Chuy',
                'JLR',
                'El mejor papá',
                'Feliz aniversario mi amor',
              ])
            : '',
        ciudad = rnd() < 0.6 ? el(CIUDADES) : '';
      const detalles = revuelve(
        [
          rnd() < 0.6 &&
            el([
              'para mi hermano Daniel',
              'para mi papá',
              'para un amigo',
              'para mi esposa Lucía',
              'para mi mamá que cumple 60',
            ]),
          texto &&
            pon(
              el([
                'que diga "{t}"',
                'que diga {t}',
                'con el nombre {t}',
                'con la leyenda {t}',
                'con la frase {t}',
                'que tenga grabado {t}',
                'con el texto {t}',
              ]),
              { t: texto },
            ),
          ciudad &&
            pon(
              el([
                'a {c}',
                'para enviar a {c}',
                'con envío a {c}',
                'es para {c}',
                'vivo en {c}',
                'mándala a {c}',
                'hasta {c}',
              ]),
              { c: ciudad },
            ),
          rnd() < 0.3 && el(['para el 14 de febrero', 'para el viernes', 'antes del 10 de enero']),
        ].filter(Boolean),
        rnd,
      );
      const caja = personalizada ? 'una caja personalizada' : el(['una caja', '1 caja', 'una caja de regalo']);
      const frase = mayuscula(
        `${el(SALUDOS)}${el(VERBOS)} ${caja} con ${el(FORMAS[m])}${detalles.map((d) => (/^(?:es|vivo|mándala) /.test(d) ? ', ' : el([' ', ', '])) + d).join('')}${el(['', '.', ' por favor', ' gracias'])}`,
      );
      revisa(frase, [`${texto ? 'pers' : 'caja'} ${m}${texto ? ` «${texto}»` : ''}`], ciudad, mal);
    }
  }
  assert.deepEqual(mal, []);
});

test('varias cosas en una frase: botellas, cajas y cajas con su nombre', () => {
  const mal = [];
  for (const semilla of [21, 22, 23]) {
    const rnd = azar(semilla),
      el = (l) => l[Math.floor(rnd() * l.length)];
    for (let i = 0; i < 120; i++) {
      const gente = revuelve(
          ['Daniel', 'Ana', 'Luis', 'Don Chuy', 'Lucía', 'Beto', 'Mamá', 'Familia Ortega', 'Sofía Ruiz'],
          rnd,
        ),
        sueltas = {},
        cajas = [],
        partes = [];
      for (let k = el([1, 2, 2, 3]); k > 0; k--) {
        const m = el(METALES),
          con = el(FORMAS[m].slice(0, 3)),
          tipo = el(['botella', 'botellas', 'caja', 'cajas', 'nombre', 'dos nombres']),
          n = el([2, 3]);
        if (tipo == 'botella') {
          partes.push(pon(el(['una {m}', '1 {m}', 'una de {m}']), { m: NOMBRE[m] }));
          sueltas[m] = (sueltas[m] || 0) + 1;
        } else if (tipo == 'botellas') {
          partes.push(pon(el(['{n} {m}', '{n} de {m}', '{n} botellas de {m}']), { n: el(CUANTAS[n]), m: NOMBRE[m] }));
          sueltas[m] = (sueltas[m] || 0) + n;
        } else if (tipo == 'caja') {
          partes.push(`${el(['una caja', 'una caja de regalo'])} con ${con}`);
          cajas.push(`caja ${m}`);
        } else if (tipo == 'cajas') {
          partes.push(`${el(CUANTAS[n])} cajas de regalo con ${con}`);
          cajas.push(...Array(n).fill(`caja ${m}`));
        } else if (tipo == 'nombre') {
          const a = gente.pop();
          partes.push(
            `una caja ${el(['', 'personalizada '])}con ${con} ${pon(el(['que diga {a}', 'con el nombre {a}', 'con la frase {a}']), { a })}`,
          );
          cajas.push(`pers ${m} «${a}»`);
        } else {
          const a = gente.pop(),
            b = gente.pop();
          partes.push(
            `dos cajas personalizadas con ${con}${pon(el([', una que diga {a} y otra que diga {b}', ', una para {a} y otra para {b}', ' con los nombres {a} y {b}', ': {a} y {b}']), { a, b })}`,
          );
          cajas.push(`pers ${m} «${a}»`, `pers ${m} «${b}»`);
        }
      }
      const ciudad = rnd() < 0.5 ? el(CIUDADES) : '';
      const frase = mayuscula(
        `${el(SALUDOS)}${el(VERBOS)} ${partes.length > 2 ? `${partes.slice(0, -1).join(', ')} y ${partes.at(-1)}` : partes.join(el([' y ', ', ', ' más ', ' y también ']))}${ciudad && pon(el([', a {c}', ' con envío a {c}', ', todo a {c}', ', es para {c}', ', vivo en {c}']), { c: ciudad })}${el(['', '.', ' por favor', ' gracias'])}`,
      );
      revisa(frase, [...METALES.filter((k) => sueltas[k]).map((k) => `${sueltas[k]} ${k}`), ...cajas], ciudad, mal);
    }
  }
  assert.deepEqual(mal, []);
});
