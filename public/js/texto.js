/* ───────── 3. Texto: de lo que escribe la gente a datos sueltos ─────────
   Limpia la frase y le saca números, lugares, direcciones, fechas y lo que va grabado en la caja. No sabe de pedidos. */

/* ── texto ── */
/* faltas de ortografía que se ven seguido en un chat */
const DEDAZOS = {
  qiero: 'quiero', kiero: 'quiero', quero: 'quiero', kero: 'quiero', horo: 'oro', oror: 'oro', pltaa: 'plata', palta: 'plata',
  caxa: 'caja', cja: 'caja', cuezta: 'cuesta', qesta: 'cuesta', kuanto: 'cuanto', cuato: 'cuanto', kual: 'cual', komo: 'como',
  porfavor: 'por favor', enbio: 'envio', embio: 'envio', enbios: 'envios', embios: 'envios', voteya: 'botella', boteya: 'botella', votella: 'botella',
  q: 'que', k: 'que', pa: 'para', xfa: 'porfa', x: 'x', i: 'y', ay: 'ay',
};
const limpia = (s) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/(\d),(\d{3})\b/g, '$1$2') // «$2,100» es un número, no dos
    .replace(/\b\d+[.,]\d+\b/g, ' fraccion ') // no hay media botella
    .replace(/[^a-z0-9ñ$§,;+ ]+/g, ' ')
    .replace(/([,;+])/g, ' $1 ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b[a-z]+\b/g, (w) => (Object.hasOwn(DEDAZOS, w) ? DEDAZOS[w] : w))
    .replace(/\bp[er]{1,2}[sz][a-z]{0,2}na?l?i?[sz]ad([ao]s?)\b/g, 'personalizad$1');

/* ── lugares ── */
const LUGARES =
  'Acapulco,Aguascalientes,Apodaca,Atlixco,Baja California,Baja California Sur,Boca del Río,CDMX,Cabo San Lucas,Campeche,Cancún,Celaya,Chetumal,Chiapas,Chihuahua,Chilapa,Chilpancingo,Cholula,Ciudad Altamirano,Ciudad Juárez,Ciudad Obregón,Ciudad Victoria,Ciudad de México,Ciudad del Carmen,Coahuila,Coatzacoalcos,Colima,Coyoacán,Cozumel,Cuautitlán Izcalli,Cuautla,Cuernavaca,Culiacán,Delicias,Durango,Ecatepec,Edomex,Ensenada,Estado de México,Fresnillo,Guadalajara,Guanajuato,Guerrero,Gómez Palacio,Hermosillo,Hidalgo,Huajuapan,Huatulco,Iguala,Irapuato,Iztapalapa,Jalisco,Jiutepec,La Paz,Lagos de Moreno,León,Los Cabos,Los Mochis,Lázaro Cárdenas,Manzanillo,Matamoros,Mazatlán,Metepec,Mexicali,Michoacán,Monclova,Monterrey,Morelia,Morelos,Mérida,Naucalpan,Nayarit,Nezahualcóyotl,Nogales,Nuevo Laredo,Nuevo León,Oaxaca,Ometepec,Orizaba,Pachuca,Parral,Petatlán,Piedras Negras,Playa del Carmen,Poza Rica,Puebla,Puerto Escondido,Puerto Vallarta,Querétaro,Quintana Roo,Reynosa,Rosarito,Salamanca,Salina Cruz,Saltillo,San Cristóbal de las Casas,San José del Cabo,San Juan del Río,San Luis Potosí,San Miguel de Allende,San Nicolás de los Garza,San Pedro Garza García,Silao,Sinaloa,Sonora,Tabasco,Tamaulipas,Tampico,Tapachula,Taxco,Taxco de Alarcón,Tecate,Tehuacán,Tepatitlán,Tepic,Texcoco,Tierra Colorada,Tijuana,Tixtla,Tlajomulco,Tlalnepantla,Tlapa,Tlaquepaque,Tlaxcala,Toluca,Tonalá,Torreón,Tulancingo,Tulum,Tuxtla Gutiérrez,Uruapan,Veracruz,Villahermosa,Xalapa,Yucatán,Zacatecas,Zamora,Zapopan,Zihuatanejo'
    .split(',')
    .sort((a, b) => b.length - a.length);
const ESTADOS = new Set(
  'Aguascalientes,Baja California,Baja California Sur,Campeche,Chiapas,Chihuahua,Coahuila,Colima,Durango,Estado de México,Edomex,Guanajuato,Guerrero,Hidalgo,Jalisco,Michoacán,Morelos,Nayarit,Nuevo León,Oaxaca,Puebla,Querétaro,Quintana Roo,San Luis Potosí,Sinaloa,Sonora,Tabasco,Tamaulipas,Tlaxcala,Veracruz,Yucatán,Zacatecas,Ciudad de México,CDMX'.split(','),
);
/* igual de larga que el original, para poder regresar a él: minúsculas, sin acentos ni signos */
const pliega = (s) =>
  s
    .split('')
    .map((ch) => {
      const q = ch.normalize('NFD')[0].toLowerCase();
      return /[a-z0-9,]/.test(q) ? q : ' ';
    })
    .join('');
/* como se les dice en un chat */
const ALIAS = { gdl: 'Guadalajara', mty: 'Monterrey', df: 'CDMX', chilpo: 'Chilpancingo', zihua: 'Zihuatanejo', mochis: 'Los Mochis', vallarta: 'Puerto Vallarta', 'tuxtla': 'Tuxtla Gutiérrez', juarez: 'Ciudad Juárez', obregon: 'Ciudad Obregón', 'playa del carmen': 'Playa del Carmen' };
const CORTOS = { gto: 'Guanajuato', jal: 'Jalisco', 'edo mex': 'Estado de México', qro: 'Querétaro', nl: 'Nuevo León', slp: 'San Luis Potosí' };
const CLAVE_LUGAR = new Map(LUGARES.map((n) => [pliega(n), n]));
const RE_LUGAR = new RegExp(`(?<![a-z0-9])(${LUGARES.map((n) => pliega(n).replace(/ /g, ' +')).join('|')}|${Object.keys(ALIAS).join('|')}|${Object.keys(CORTOS).join('|')})(?![a-z0-9])`, 'g');
const esLugar = (s) => CLAVE_LUGAR.has(pliega(s).replace(/ +/g, ' ').trim());
const tapa = (s, i, fin) => s.slice(0, i) + ' '.repeat(fin - i) + s.slice(fin);
const titulo = (s) => (/[A-ZÁÉÍÓÚÑ]/.test(s) ? s : s.replace(/(^|\s)(\p{L})(?=\p{L}{2})/gu, (_, a, b) => a + b.toUpperCase()));
const NO_ES_PUEBLO = /\b(estado|domicilio|todo|toda|casa|oro|plata|rosa|cajas?|botellas?|regal\w*|envi\w*|quiero|mand\w*|mi|mis|favor|nombre|pedido|el|la)\s*$/;

/* lugares(texto) → { ciudad, varias, resto }: junta «León, Guanajuato», ignora «no a Mérida» y avisa si van a dos lados */
function lugares(orig) {
  const f = pliega(orig);
  let l = [...f.matchAll(RE_LUGAR)].map((m) => {
    const k = m[1].replace(/ +/g, ' ');
    return { i: m.index, fin: m.index + m[1].length, n: CORTOS[k] || ALIAS[k] || CLAVE_LUGAR.get(k) };
  });
  /* las abreviaturas y «Guerrero» solo cuentan junto a una ciudad o después de «a», «para», «en» */
  l = l.filter((h, k) => {
    if (!(h.n == 'Guerrero' || f.slice(h.i, h.fin).trim() in CORTOS)) return true;
    const antes = f.slice(0, h.i);
    return (
      (k && /^[ ,]*$/.test(f.slice(l[k - 1].fin, h.i))) ||
      (h.n == 'Guerrero' && /\b(a|para|hasta) +$|(a|en|para|hasta) +[a-z ]{3,40}, *$/.test(antes))
    );
  });
  const juntos = [];
  for (const h of l) {
    const a = juntos[juntos.length - 1];
    if (a && !a.par && a.n != h.n && ESTADOS.has(h.n) && /^[ ,]*((en|de|del) +)?((el )?(edo|estado) +(de +)?)?$/.test(f.slice(a.fin, h.i)))
      Object.assign(a, { n: `${a.n}, ${h.n}`, fin: h.fin, par: true });
    else juntos.push({ ...h });
  }
  /* un pueblo que no está en la lista, antes de su estado: «a Coyuca, Guerrero» */
  for (const h of juntos) {
    if (h.par || !ESTADOS.has(h.n)) continue;
    const m = /(?:^|[\s,.;:¿(])(?:a|en|para|hasta|desde|de)\s+((?:[\p{L}.'-]+\s*){1,5}?)\s*(,)?\s*(?:en\s+|edo\.?\s+|estado\s+de\s+)?$/iu.exec(orig.slice(0, h.i));
    if (!m || NO_ES_PUEBLO.test(pliega(m[1])) || /\b(a|en|para|hasta|pero|y|con|soy|vivo)\b/.test(pliega(m[1])) || pliega(m[1]).match(RE_LUGAR) || !(m[2] || /^[A-ZÁÉÍÓÚÑ]/.test(m[1]))) continue;
    h.i = m.index + m[0].indexOf(m[1]);
    h.n = `${titulo(m[1].trim())}, ${h.n}`;
  }
  let resto = orig;
  for (const h of juntos) resto = tapa(resto, h.i, h.fin);
  const van = juntos.filter((h) => !/\b(no|ni) +((me|te|se|la|las|lo|los) +)*((mand|envi|quier|vay|vien)\w* +)?((a|para|en|es|era) +)*((la|el) +)?$/.test(f.slice(0, h.i)));
  const distintos = van.filter((h, k) => van.findIndex((q) => q.n == h.n) == k);
  if (distintos.length < 2) return { ciudad: (distintos[0] || {}).n, varias: false, resto };
  /* se corrige, o son varios destinos de verdad */
  const entre = f.slice(distintos[0].fin, distintos[distintos.length - 1].i);
  const cuantos = distintos.map((h) => (/(\d+)(?: +[a-z]+){0,3} +(?:a|para|en) +$/.exec(numeros(f.slice(0, h.i))) || [])[1]);
  if (/\b(no|perdon|mejor|corrijo|digo|equivoque)\b/.test(entre) || !/\by\b|,/.test(entre) || /\b(soy|vivo|estoy) (de|en) +$/.test(f.slice(0, distintos[0].i)))
    return { ciudad: distintos[distintos.length - 1].n, varias: false, resto };
  return { ciudad: distintos.map((h, k) => (cuantos.every(Boolean) ? `${cuantos[k]} a ${h.n}` : h.n)).join(' y '), varias: true, resto };
}

/* ── domicilio: «calle Hidalgo 45» no es el estado de Hidalgo, ni «5 de mayo» una fecha ── */
const VIA = '(?:calle|av(?:enida)?\\.?|priv(?:ada)?\\.?|cerrada|boulevard|blvd\\.?|calzada|carretera|andador|callej[oó]n)';
const RE_DOMICILIO = new RegExp(
  `(?:\\b(?:mi\\s+)?(?:direcci[oó]n|domicilio)(?:\\s+es|\\s*:)|\\b(?:vivo|estoy)\\s+en(?=\\s+(?:la\\s+)?${VIA}))\\s*([^\\n]{4,140})`,
  'iu',
);
const RE_VIA = new RegExp(`\\b${VIA}\\s+(?:\\d+\\s+de\\s+\\p{L}+|[^,;\\n\\d]+)\\s*(?:n[uú]m(?:ero)?\\.?|#|no\\.)?\\s*\\d*|\\b(?:col(?:onia)?\\.?|fracc(?:ionamiento)?\\.?|barrio)\\s+[^,;\\n\\d]+|\\bc(?:\\.|[oó]digo)?\\s*p(?:\\.|ostal)?\\s*\\d{5}`, 'giu');
function domicilio(orig) {
  const m = RE_DOMICILIO.exec(orig);
  const cp = /(?<!\p{L})c(?:\.|[oó]digo)?\s*p(?:\.|ostal)?\s*(?:es\s*)?(\d{5})(?!\d)/iu.exec(orig);
  if (cp && !m) return { cp: cp[1], resto: tapa(orig, cp.index, cp.index + cp[0].length) };
  return { direccion: m ? m[1].trim().replace(/[.,\s]+$/, '') : undefined, resto: orig.replace(RE_VIA, (x) => ' '.repeat(x.length)) };
}

/* ── números escritos: «veinticinco», «treinta y dos», «una docena», «un par» ── */
const UNIDADES =
  'cero un dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciseis diecisiete dieciocho diecinueve veinte veintiun veintidos veintitres veinticuatro veinticinco veintiseis veintisiete veintiocho veintinueve'
    .split(' ')
    .reduce((m, w, i) => ({ ...m, [w]: i }), { una: 1, uno: 1, veintiuno: 21, veintiuna: 21 });
const DECENAS = { treinta: 30, cuarenta: 40, cincuenta: 50, sesenta: 60, setenta: 70, ochenta: 80, noventa: 90 };
const CIENTOS = { cien: 100, ciento: 100, cientos: 100, doscientas: 200, doscientos: 200, quinientas: 500, mil: 1000 };
const numeros = (s) =>
  s
    .replace(/\bmedia docena( de)?\b/g, ' 6 ')
    .replace(/\b(\d+|una?|dos|tres) docenas?( de)?\b/g, (_, n) => ` ${12 * (+n || UNIDADES[n])} `)
    .replace(/\bdocena( de)?\b/g, ' 12 ')
    .replace(/\b(un )?par( de)?\b/g, ' 2 ')
    .replace(
      /\b(treinta|cuarenta|cincuenta|sesenta|setenta|ochenta|noventa)( y (un|una|uno|dos|tres|cuatro|cinco|seis|siete|ocho|nueve))?\b/g,
      (_, d, _y, u) => ` ${DECENAS[d] + (u ? UNIDADES[u] : 0)} `,
    )
    .replace(/\b(cien|ciento|cientos|doscient[ao]s|quinientas|mil)\b/g, (w) => ` ${CIENTOS[w]} `)
    .replace(/\b[a-z]+\b/g, (w) => (w in UNIDADES ? String(UNIDADES[w]) : w));

/* ── fecha: «para el 6 de enero», «24/12», «el viernes», «Navidad» ── */
const MES = 'enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|setiembre|octubre|noviembre|diciembre';
const DIA = 'lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado|domingo';
const RE_FECHA = new RegExp(
  '(?:\\b(?:para|antes de|a m[aá]s tardar|llegue|el d[ií]a)\\s+)*(?:\\b(?:el|la|este|esta|del|al)\\s+)*(' +
    [
      `(?:${DIA})?\\s*\\d{1,2}\\s+de\\s+(?:${MES})(?:\\s+de[l]?\\s+\\d{4})?`,
      '\\d{1,2}/\\d{1,2}(?:/\\d{2,4})?',
      `(?:${DIA})(?:\\s+(?:que viene|pr[oó]ximo))?`,
      'pasado ma[ñn]ana',
      '(?<=(?:para|en|antes de|d[ií]a de|noche de)\\s+(?:los\\s+)?)reyes',
      'nochebuena|navidad|a[ñn]o nuevo|d[ií]a de reyes|reyes magos|san valent[ií]n|d[ií]a de las madres|d[ií]a del padre|fin de semana|fin de a[ñn]o',
      `(?:pr[oó]xim[ao]|siguiente) semana|semana que viene|fin(?:es)? de (?:${MES})`,
    ].join('|') +
    ')(?![\\p{L}\\d])',
  'iu',
);

/* ¿cuántos días faltan? null si no se puede saber */
let HOY = () => new Date();
function diasPara(fecha) {
  const f = limpia(fecha || ''),
    hoy = HOY(),
    base = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
  const faltan = (mes, dia) => {
    let d = new Date(base.getFullYear(), mes, dia);
    if (d < base) d = new Date(base.getFullYear() + 1, mes, dia);
    return Math.round((d - base) / 864e5);
  };
  let m;
  if (/pasado manana/.test(f)) return 2;
  if (/nochebuena/.test(f)) return faltan(11, 24);
  if (/navidad/.test(f)) return faltan(11, 25);
  if (/ano nuevo|fin de ano/.test(f)) return faltan(11, 31);
  if (/reyes/.test(f)) return faltan(0, 6);
  if (/san valentin/.test(f)) return faltan(1, 14);
  if (/dia de las madres/.test(f)) return faltan(4, 10);
  if ((m = f.match(/(\d{1,2}) de ([a-z]+)/))) {
    const mes = MES.split('|').filter((x) => x != 'setiembre').findIndex((x) => x.startsWith(m[2].slice(0, 3)));
    return mes < 0 || +m[1] > 31 ? null : faltan(mes, +m[1]);
  }
  if ((m = (fecha || '').match(/^(\d{1,2})\/(\d{1,2})/))) return +m[2] > 12 ? null : faltan(+m[2] - 1, +m[1]);
  const dia = ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'].findIndex((x) => f.startsWith(x));
  return dia < 0 ? null : (dia - base.getDay() + 7) % 7 || 7;
}

/* ── texto para grabar: entre comillas, «con el nombre…», «que diga…», «para Ana» ── */
const FIN_TEXTO =
  '(?=\\s*(?:[,.;:!?\\n]|$)|\\s+y\\s+(?:una?|otr[ao]s?|\\d+|dos|tres|cuatro|la|las|el|botella|oro|plata|con|que|m[aá]ndala|env[ií]ala)(?![\\p{L}])|\\s+(?:con|para|en|por|a)\\s|\\s+(?:botella|gracias|porfa|por favor)(?![\\p{L}]))';
const NO_ES_TEXTO =
  /^(?:o|y|que|para|especial\w*|personaliz\w*|de(?: la| el)?|en(?: la)?|va|lleva\w*|cu[aá]nt\w*|puede\w*|tiene\w*|se|es|grabad\w*|del?|la caja|cost\w*|cuesta\w*|por|si|no|hay|incluid\w*|cabe|caben|cab[ií]an?|son|van|m[aá]xima|m[ií]nima|completos?|empresa|marca|mi|su|tu|ustedes|usted)(?![\p{L}])/iu;
const PUNTO = '\u2024'; // guarda el lugar del punto en «A.B.» mientras se busca el final del texto
const NOMBRE = '[A-ZÁÉÍÓÚÑ][\\p{L}]+';
const LISTA_NOMBRES = new RegExp(
  `(?:(?:con\\s+)?los\\s+nombres(?:\\s+de)?\\s*:?|\\bpara)\\s+(${NOMBRE}(?:\\s*,\\s*${NOMBRE})*(?:\\s*,)?\\s+y\\s+${NOMBRE})(?![\\p{L}])`,
  'gu',
);
const PERSONA = new RegExp(
  `((?:se\\s+llama|llamad[ao]|\\bmi\\s+(?:espos|novi|herman|hij|amig|jef|t[ií]|abuel|suegr|prim|cuñad|mam|pap|comadr|compadr)[\\p{L}]*,?)(?=\\s+[A-ZÁÉÍÓÚÑ])|\\bpara(?=\\s+Rosa(?![\\p{L}])))\\s+(${NOMBRE}(?:\\s+${NOMBRE})*)`,
  'gu',
);
const esPregunta = (s) => /[¿?]/.test(s) || /^\W*(?:y\s+)?(?:cu[aá]nt|qué\s|que\s+(?:es|son|trae|incluye|lleva|precio|diferencia|mezcal|tan|tal|pasa|hora|botella|caja|tiene|significa|presentaci|envi|m[eé]todo|formas?|hay|cuesta|vale|costo|grados)|c[oó]mo|d[oó]nde|cu[aá]l|se\s+puede|puedo|hay\s|tienen|quisiera\s+saber|quiero\s+saber)/iu.test(s);
function sacaTextos(orig) {
  const pregunta = esPregunta(orig);
  const textos = [],
    citas = [];
  const guarda = (x) => ` §${textos.push(x.replaceAll(PUNTO, '.').replace(/\s+/g, ' ').trim()) - 1} `;
  let t = orig.replace(/\p{Extended_Pictographic}|\uFE0F/gu, ' ').replace(/["“”«»]\s*([^"“”«»]{1,60}?)\s*["“”«»]/g, (_, x) => {
    citas.push(x.trim());
    return guarda(x);
  });
  const pers = /per[sz]onali[sz]|con (el )?nombre|§/i.test(t);
  /* «A.B.»: que el punto no corte las iniciales */
  t = t.replace(/(?<![\p{L}])(?:[A-ZÑ]\.\s?){2,4}/gu, (x) => x.replace(/\s/g, '').replace(/\./g, PUNTO) + ' ');
  /* «con los nombres Ana, Luis y Pedro», «para Ana, Luis y Pedro» */
  t = t.replace(LISTA_NOMBRES, (todo, x) =>
    pers && !esLugar(x) ? guarda(x) : todo,
  );
  /* «mi esposa, se llama Rosa», «una Plata para Rosa»: es una persona, no una botella */
  t = t.replace(PERSONA, (_, antes, x) => (pers ? `${antes} ${guarda(x)}` : `${antes} `));
  let nombre;
  /* «Me llamo Laura Méndez», «a nombre de juan pérez», «soy Rosa» */
  t = t.replace(
    /(?<!\p{L})(?:me\s+llamo|mi\s+nombre\s+(?:completo\s+)?es|(?:va\s+|est[aá]\s+)?a\s+nombre\s+de|(soy))\s+([\p{L}.]+(?:\s+(?!(?:y|e|de(?!\s+la\s|l\s|\s+los\s)|en|a|con|para|por|soy|vivo|estoy|quiero|necesito|tengo|mi|desde|gracias|porfa)(?!\p{L}))[\p{L}.]+){0,4})/giu,
    (todo, soy, x) => {
      if (soy && !/^[A-ZÁÉÍÓÚÑ]/.test(x)) return todo;
      if (esLugar(x) || /^(de|del|una?|uno|el|la|los|mayor|menor|nuev[oa]|alguien|qui[eé]n(es)?)(\s|$)/i.test(x)) return todo;
      nombre = titulo(x.trim());
      return ' ';
    },
  );
  const dispara = new RegExp(
    "((?:con\\s+)?(?:(?:el|los|la|las|un|mi|su|tu)\\s+)?(?:nombres?|letras|iniciales|leyenda|frase|texto)(?:\\s+(?:de|del|que\\s+digan?|sea|es|son|a|por|dice))*\\s*:?|(?:que\\s+)?(?:digan?|dice)\\s*:?|grabad[oa]s?(?:\\s+con)?)\\s+([\\p{L}\\d&][\\p{L}\\d &.'’\u2024-]*?)" +
      FIN_TEXTO,
    'giu',
  );
  t = t.replace(dispara, (todo, gatillo, x) =>
    NO_ES_TEXTO.test(x) ||
    x.length > 60 ||
    (pregunta && !/^[A-ZÁÉÍÓÚÑ\d]/.test(x)) || (/^grabad/i.test(gatillo) && /^(oro|plata|oro rosa|oro 24 ?k)$/i.test(x))
      ? todo
      : ` @texto ${guarda(x)}`,
  );
  /* «una caja personalizada para Ana y otra para Luis»: solo si el nombre viene con mayúscula */
  if (/per[sz]onali[sz]|con nombre|§/i.test(t))
    t = t.replace(
      /\bpara\s+((?:[A-ZÁÉÍÓÚÑ][\p{L}]+|[A-Z]\.)(?:\s+(?:y\s+)?(?:[A-ZÁÉÍÓÚÑ][\p{L}]+|[A-Z]\.))*)/gu,
      (todo, x) => (esLugar(x) || RE_FECHA.test(x) ? todo : guarda(x)),
    );
  return { t, textos, citas, nombre };
}

