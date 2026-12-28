/* Compras al azar contra un modelo de referencia.
   Cada compra encadena siete frases: el modelo lleva la cuenta de lo que debería quedar y del total, y Brava tiene que coincidir turno por turno.
   Las semillas son fijas: si algo falla, el mensaje trae la plática completa para repetirla. */
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { codigoReal } from './motor.mjs';

const guion = new vm.Script(`${codigoReal};HOY=()=>new Date(2026,11,27,12);globalThis.A={responder,Pedido}`);
const NOMBRE = { plata: 'plata', oro: 'oro', rosa: 'oro rosa' };
const METALES = Object.keys(NOMBRE);
const GENTE = ['Ana', 'Luis', 'Eva', 'Beto', 'Don Chuy', 'Mamá', 'Familia Ruiz', 'Sofía', 'Tío Memo', 'Lic. Pérez'];
const PRECIO = { plata: 800, oro: 900, rosa: 900, caja: 1800, pers: 2100, envio: 200 };

const azar = (semilla) => () => (semilla = (semilla * 1103515245 + 12345) % 2147483648) / 2147483648;
const piezas = (s) => s.plata + s.oro + s.rosa + s.cajas.length;
const total = (s) =>
  piezas(s) &&
  METALES.reduce((a, k) => a + s[k] * PRECIO[k], PRECIO.envio) +
    s.cajas.reduce((a, c) => a + (c.nombre ? PRECIO.pers : PRECIO.caja), 0);
const escribe = (s) =>
  METALES.filter((k) => s[k])
    .map((k) => `${s[k]} ${k}`)
    .concat(s.cajas.map((c) => `caja ${c.metal}${c.nombre ? ` «${c.nombre}»` : ''}`))
    .sort()
    .join(' + ');
const lee = ({ Pedido }) =>
  escribe({
    ...Object.fromEntries(METALES.map((k) => [k, Pedido.cuenta(k)])),
    cajas: Pedido.cajas.map((c) => ({ metal: c.botella, nombre: c.texto })),
  });

/* cada acción cambia el modelo y devuelve una de las formas de pedirlo; null si no aplica a lo que se lleva */
const acciones = (el) => {
  const metal = (fuera) => el(METALES.filter((k) => k != fuera));
  const libre = (s) => el(GENTE.filter((n) => !s.cajas.some((c) => c.nombre == n)));
  const arma = (frase, v) => frase.replace(/\{(\w+)\}/g, (_, k) => NOMBRE[v[k]] || v[k]);
  const tengo = (s, minimo = 1) => METALES.filter((k) => s[k] >= minimo);
  const conNombre = (s) => s.cajas.filter((c) => c.nombre);
  return {
    sumaUna(s) {
      const m = metal();
      s[m]++;
      return arma(
        el([
          'agrega una {m}',
          'y una {m}',
          'también una {m}',
          'una {m} más',
          'súmale una {m}',
          'y otra de {m}',
          'échame una de {m}',
          'aparte una {m}',
        ]),
        { m },
      );
    },
    sumaVarias(s) {
      const m = metal(),
        n = el([2, 3, 4]);
      s[m] += n;
      const dicho = el([n, { 2: 'dos', 3: 'tres', 4: 'cuatro' }[n]]);
      return arma(el(['agrega {n} de {m}', 'y {n} de {m}', 'también {n} de {m}', 'otras {n} de {m}']), { n: dicho, m });
    },
    quitaTodas(s) {
      const m = el(tengo(s).filter((k) => s[k] < piezas(s)));
      if (!m) return null;
      const varias = s[m] > 1;
      s[m] = 0;
      return arma(
        el(
          varias
            ? ['quita las de {m}', 'ya no quiero las {m}', 'elimina las {m}', 'sin las de {m}']
            : ['quita la {m}', 'ya no quiero la {m}', 'sin la {m}', 'la {m} ya no'],
        ),
        { m },
      );
    },
    quitaUna(s) {
      const m = el(tengo(s, 2));
      if (!m) return null;
      s[m]--;
      return arma(el(['quita una {m}', 'una {m} menos', 'quítame una de {m}', 'bájale una a la {m}']), { m });
    },
    cambiaMetal(s) {
      const a = el(tengo(s));
      if (!a) return null;
      const b = metal(a),
        n = s[a];
      s[a] = 0;
      s[b] += n;
      return arma(
        el(
          n > 1
            ? ['cambia las de {a} por {b}', 'mejor en vez de las {a}, {b}', 'las {a} mejor que sean {b}']
            : ['cambia la {a} por {b}', 'mejor en vez de {a}, {b}', 'la {a} mejor que sea {b}'],
        ),
        { a, b },
      );
    },
    cajaSinNombre(s) {
      const m = metal();
      s.cajas.push({ metal: m, nombre: '' });
      return arma(
        el([
          'agrega una caja con {m}',
          'y una caja de regalo con {m}',
          'también una caja con {m}',
          'otra caja con {m}',
        ]),
        { m },
      );
    },
    cajaConNombre(s) {
      const m = metal(),
        nombre = libre(s);
      if (!nombre) return null;
      s.cajas.push({ metal: m, nombre });
      return arma(
        el([
          'agrega una caja con {m} que diga {q}',
          'quiero una caja con {m} con el nombre {q}',
          'una caja personalizada con {m} para {q} que diga {q}',
          'otra caja con {m} que diga {q}',
        ]),
        { m, q: nombre },
      );
    },
    renombra(s) {
      const c = el(conNombre(s)),
        q = c && libre(s);
      if (!q) return null;
      const a = c.nombre;
      c.nombre = q;
      return arma(
        el([
          'la de {a} mejor que diga {q}',
          'cambia {a} por {q}',
          'en vez de {a} ponle {q}',
          'la caja de {a} que diga {q}',
          'no es {a}, es {q}',
          'a la de {a} ponle {q}',
        ]),
        { a, q },
      );
    },
    botellaDeLaCaja(s) {
      const c = el(conNombre(s));
      if (!c) return null;
      c.metal = metal(c.metal);
      return arma(
        el(['la de {q} mejor con {m}', 'a la de {q} ponle {m}', 'cambia la de {q} a {m}', 'la de {q} que sea con {m}']),
        { q: c.nombre, m: c.metal },
      );
    },
    quitaCaja(s) {
      const c = piezas(s) > 1 && el(conNombre(s));
      if (!c) return null;
      s.cajas.splice(s.cajas.indexOf(c), 1);
      return arma(el(['quita la de {q}', 'ya no quiero la de {q}', 'elimina la caja de {q}', 'sin la de {q}']), {
        q: c.nombre,
      });
    },
    meteEnCaja(s) {
      const m = el(METALES.filter((k) => s[k] == 1));
      if (!m) return null;
      s[m]--;
      s.cajas.push({ metal: m, nombre: '' });
      return arma(el(['pon la {m} en caja', 'la {m} en caja', 'la {m} que vaya en caja', 'ponle caja a la {m}']), {
        m,
      });
    },
    platica: () =>
      el([
        '¿cuánto tarda?',
        'a Mérida',
        '¿aceptan tarjeta?',
        'gracias',
        'me llamo Julia Torres',
        'perfecto',
        '¿qué trae la caja?',
        'otra pregunta, ¿dan factura?',
        'es para mi papá',
        '¿y si llega rota?',
        '¿cuánto cuesta otra caja?',
        'qué padre',
        'para el viernes',
      ]),
    pideTotal: () => el(['¿cuánto es?', 'total', '¿cuánto llevo?', '¿en cuánto va?']),
  };
};

/* como se escribe en el teléfono: sin acentos, sin signos, en minúsculas y con «oye», «porfa», «gracias» */
const sinAcentos = (t) =>
  t
    .normalize('NFD')
    .replace(/[\u0300-\u0302\u0304-\u036f]/g, '')
    .normalize('NFC');
const deTelefono = (frase, el) =>
  [
    el(['', '', 'oye ', 'a ver ', 'porfa ', 'ok ']),
    sinAcentos(frase).replace(/[¿,]/g, '').toLowerCase(),
    el(['', '', '', ' porfa', ' por favor', ' gracias', '!']),
  ].join('');

const compra = (semilla, telefono) => {
  const r = azar(semilla),
    el = (l) => l[Math.floor(r() * l.length)],
    hace = acciones(el),
    s = { plata: 0, oro: 0, rosa: 0, cajas: [] },
    dicho = [],
    c = vm.createContext({});
  guion.runInContext(c);
  const igual = (t) => (telefono ? sinAcentos(t).toLowerCase() : t);
  for (let turno = 0; turno < 7; turno++) {
    const que = piezas(s) ? el(Object.keys(hace)) : el(['sumaUna', 'sumaVarias', 'cajaSinNombre', 'cajaConNombre']);
    let frase = hace[que](s);
    if (!frase) continue;
    if (telefono) frase = deTelefono(frase, el);
    dicho.push(frase);
    let r1 = c.A.responder(frase);
    if (/^Sí, (?:así es|cancélalo)$/.test((r1.q || [])[0] || '')) r1 = c.A.responder(r1.q[0]); // lo leyó de vuelta y está bien
    const { t } = r1;
    if (igual(lee(c.A)) != igual(escribe(s))) return `${dicho.join(' → ')}\n   queda ${lee(c.A)}, no ${escribe(s)}`;
    if (c.A.Pedido.total() != total(s)) return `${dicho.join(' → ')}\n   cobra ${c.A.Pedido.total()}, no ${total(s)}`;
    if (
      que == 'pideTotal' &&
      !t
        .join(' ')
        .replace(/\D+/g, ' ')
        .includes(` ${`${total(s)}`.replace(/(\d)(\d{3})$/, '$1 $2')} `)
    )
      return `${dicho.join(' → ')}\n   no dice el total, ${total(s)}`;
  }
  return '';
};

for (const [como, telefono] of [
  ['bien escritas', false],
  ['como se escribe en el teléfono', true],
])
  test(`300 compras al azar, ${como}`, () => {
    const mal = Array.from({ length: 300 }, (_, i) => compra(1000 + i * 7919, telefono)).filter(Boolean);
    assert.deepEqual(mal, []);
  });
