/* ───────── 3. Texto: de lo que escribe la gente a datos sueltos ─────────
   Limpia la frase y le saca números, lugares, direcciones y fechas. No sabe de pedidos. */

/* ── texto ── */
/* una lista larga de palabras, partida en renglones: basta con que aparezca una */
/* un texto del cliente, listo para buscarse tal cual dentro de una expresión */
const literal = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const frases = (...l) => new RegExp(`\\b(${l.join('|')})\\b`);
/* faltas de ortografía que se ven seguido en un chat */
const DEDAZOS = {
  cajs: 'cajas',
  cjs: 'cajas',
  btlls: 'botellas',
  btlla: 'botella',
  btla: 'botella',
  btlas: 'botellas',
  bns: 'buenas',
  ncs: 'noches',
  tds: 'tardes',
  sn: 'sin',
  igualta: 'igualita',
  cagas: 'cajas',
  necsito: 'necesito',
  nesecito: 'necesito',
  reg: 'regalo',
  aslas: 'hazlas',
  hazlaz: 'hazlas',
  kn: 'con',
  anque: 'aunque',
  platiada: 'plateada',
  platiadas: 'plateadas',
  btellas: 'botellas',
  votela: 'botella',
  nobre: 'nombre',
  nonbre: 'nombre',
  nonbres: 'nombres',
  nobres: 'nombres',
  alreves: 'al revés',
  qita: 'quita',
  qitar: 'quitar',
  pltas: 'platas',
  rgalo: 'regalo',
  regal: 'regalo',
  rsa: 'rosa',
  oy: 'hoy',
  nmbre: 'nombre',
  prsonalizada: 'personalizada',
  prsonalizadas: 'personalizadas',
  llamma: 'llama',
  doradita: 'dorada',
  igualitas: 'iguales',
  qiero: 'quiero',
  kiero: 'quiero',
  quero: 'quiero',
  kero: 'quiero',
  horo: 'oro',
  oror: 'oro',
  pltaa: 'plata',
  palta: 'plata',
  caxa: 'caja',
  cja: 'caja',
  cuezta: 'cuesta',
  qesta: 'cuesta',
  kuanto: 'cuanto',
  cuato: 'cuanto',
  kual: 'cual',
  komo: 'como',
  porfavor: 'por favor',
  presio: 'precio',
  presios: 'precios',
  ps: 'pues',
  pz: 'pues',
  prexios: 'precios',
  prexio: 'precio',
  precioz: 'precios',
  mescal: 'mezcal',
  mezkal: 'mezcal',
  personalisada: 'personalizada',
  enbio: 'envio',
  embio: 'envio',
  enbios: 'envios',
  embios: 'envios',
  voteya: 'botella',
  boteya: 'botella',
  votella: 'botella',
  q: 'que',
  k: 'que',
  pa: 'para',
  xfa: 'porfa',
  xfavor: 'por favor',
  porfis: 'porfa',
  d: 'de',
  ke: 'que',
  kon: 'con',
  kaja: 'caja',
  kajas: 'cajas',
  two: 'dos',
  three: 'tres',
  bottle: 'botella',
  bottles: 'botellas',
  please: 'por favor',
  okey: 'ok',
  okay: 'ok',
  oki: 'ok',
  okis: 'ok',
  sip: 'si',
  sipi: 'si',
  nop: 'no',
  doro: 'de oro',
  dplata: 'de plata',
  x: 'x',
  i: 'y',
  ay: 'ay',
  cn: 'con',
  kisiera: 'quisiera',
  quisera: 'quisiera',
  nececito: 'necesito',
  necesto: 'necesito',
  tmb: 'tambien',
  tmbn: 'tambien',
  tbn: 'tambien',
  kja: 'caja',
  kjas: 'cajas',
  cjas: 'cajas',
  caha: 'caja',
  nomvre: 'nombre',
  nonvre: 'nombre',
  nombr: 'nombre',
  plta: 'plata',
  platta: 'plata',
  roza: 'rosa',
  orro: 'oro',
  btella: 'botella',
  botela: 'botella',
  botelas: 'botellas',
  boteyas: 'botellas',
  bot: 'botella',
  bots: 'botellas',
  hla: 'hola',
  ola: 'hola',
  saver: 'saber',
  ermana: 'hermana',
  ermano: 'hermano',
  yama: 'llama',
  yaman: 'llaman',
  t: 'te',
  personalizda: 'personalizada',
  persnalizada: 'personalizada',
  perzonalizada: 'personalizada',
  personalizad: 'personalizada',
  personalisadas: 'personalizadas',
  gravada: 'grabada',
  gravadas: 'grabadas',
  dija: 'diga',
  regalp: 'regalo',
  mandme: 'mandame',
  votellas: 'botellas',
  btllas: 'botellas',
  botlla: 'botella',
  kro: 'quiero',
  qe: 'que',
  porq: 'porque',
  xq: 'porque',
  xfis: 'porfa',
  xfiss: 'porfa',
  xfas: 'porfa',
  vuenas: 'buenas',
  vuenos: 'buenos',
  grasias: 'gracias',
  oie: 'oye',
  ase: 'hace',
  aser: 'hacer',
  fabor: 'favor',
  yebar: 'llevar',
  yevar: 'llevar',
  yamo: 'llamo',
  pal: 'para el',
  pos: 'pues',
  pss: 'pues',
  cuanto_: 'cuanto',
  regalarme: 'regalarme',
  voteyas: 'botellas',
  keria: 'queria',
  kiere: 'quiere',
  apa: 'papa',
  ama: 'mama',
  porfavorcito: 'por favor',
};
const limpia = (s) =>
  s
    .replace(/<[^>]*>/g, ' ')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/(\d),(\d{3})\b/g, '$1$2') // «$2,100» es un número, no dos
    .replace(/\b\d+[.,]\d+\b/g, ' fraccion ') // no hay media botella
    .replace(/(\d)(?=(?:oro|plata|rosa|caja|botella|bot|doc)[a-z]*\b)/g, '$1 ') // «2oro», «oro24k»
    .replace(/\b(oro|plata|rosa)(?=\d)/g, '$1 ')
    .replace(/[^a-z0-9ñ$§,;+ ]+/g, ' ')
    .replace(/([,;+])/g, ' $1 ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b[a-z]+\b/g, (w) => (Object.hasOwn(DEDAZOS, w) ? DEDAZOS[w] : w))
    .replace(/^vale(?= ?,|$| (?:me|pues|gracias|perfecto|si|ok|l[ao]s? (?:quier|llev|compr|tom|agreg)\w*)\b)/, 'va') // «vale, las quiero»
    .replace(/\b(caj|botell|estuch|regal|frasqu|rosad|dorad|platead|plat|or|mezcal)it([ao]s?)\b/g, (_, r, f) =>
      r == 'estuch' ? 'estuche' + f.slice(1) : r == 'mezcal' ? (f.length > 1 ? 'mezcales' : r) : r + f,
    )
    .replace(/\brosit(as?)\b/g, 'ros$1')
    .replace(/\bporf(?!avor|a\b)\w+/g, 'porfa')
    .replace(/\bta (bien|bueno)\b/g, 'esta $1')
    .replace(/^(?:(?:ok|bueno|no|,) ?)*(?:ya )?(?:hablando )?en serio ?,? (?=\w)/, '')
    /* «alv, está caro, mejor la Plata»: lo que pide es la Plata */
    .replace(
      /^(?:(?:no|uy+|ay|alv|nombre|hijole|,) ?)*(?:esta |es |ta |sale |se me hace )?(?:muy |bien |super |algo |un poco |re)?(?:car[ao]|carit[ao]|carisim[ao]) ?,? (?=(?:mejor|dame|quiero|la|el) )/,
      '',
    )
    .replace(/^(?:j[aeij]+j[aeij]*|(?:ha){2,}) ?,? (?=\w)/, (x) => (/^(?:ja|je|ji) $/.test(x) ? '' : ''))
    .replace(/ ?,? \b(?:obvi[o]?|obviamente|por supuesto|desde luego)(?=$| ?,)/g, '')
    .replace(/\bi want\b|\by want\b/g, 'quiero')
    .replace(/^(?:ya )?me convence ?,? ?(?:y )?(?=\w)/, '')
    .replace(/\bcambio de (?:planes|opinion|idea)\b ?,? ?(?=\w)/g, 'mejor ')
    .replace(/^no me (?:convence|gusta|late|agrada)(?: mucho)? ?,? (?=mejor\b)/, '')
    .replace(/^(?:eh+|e?m{2,}|uy+) ?,? (?=\w)/, '')
    .replace(
      /^(?:ya )?(?:me (?:convenciste|convencieron|anime|animo|decidi|decido)|estoy convencid[ao])(?: ,| y)? (?=\w)/,
      '',
    )
    .replace(/\bku(?=[a-z])/g, 'cu')
    .replace(/\by[ea]g(?=(?:a|o|ue)[a-z]*\b)/g, 'lleg')
    .replace(/(?<=\w ?)(?: (?:j[aeij]+|h?a?(?:ha)+)\b)+(?=$| )/g, (x, i, todo) =>
      /^ (?:ja|je|ji|ha)$|jefe/.test(x) || !todo.slice(0, i).trim() ? x : ' ',
    )
    .trim()
    .replace(/\bni modo\b/g, 'bueno')
    .replace(/\b(?:hazme|haganme|hagame|me haces|nos haces|haznos)(?:l[ao]s?)? llegar\b/g, 'mandame')
    .replace(/\bp[er]{1,2}[sz][a-z]{0,2}na?l?i?[sz]ad([ao]s?)\b/g, 'personalizad$1');

/* ── lugares ── */
const LUGARES = `
  Acapulco,Acapulco de Juárez,Acámbaro,Aguascalientes,Apatzingán,Apodaca,Arcelia,Atizapán,Atizapán de Zaragoza,
  Atlixco,Atoyac de Álvarez,Ayutla,Azcapotzalco,Baja California,Baja California Sur,Boca del Río,
  Buenavista de Cuéllar,CDMX,Cabo San Lucas,Campeche,Cancún,Celaya,Chalco,Chapala,Chetumal,Chiapas,Chihuahua,
  Chilapa,Chilpancingo,Chilpancingo de los Bravo,Chimalhuacán,Cholula,Ciudad Acuña,Ciudad Altamirano,
  Ciudad Juárez,Ciudad Nezahualcóyotl,Ciudad Obregón,Ciudad Valles,Ciudad Victoria,Ciudad de México,
  Ciudad del Carmen,Coacalco,Coahuila,Coatzacoalcos,Colima,Comalcalco,Comitán,Condesa,Coyoacán,Coyuca de Benítez,
  Coyuca de Catalán,Cozumel,Cruz Grande,Cuajimalpa,Cuautitlán Izcalli,Cuautla,Cuernavaca,Culiacán,Delicias,
  Dolores Hidalgo,Durango,Ecatepec,Ecatepec de Morelos,Edomex,Ensenada,Estado de México,Fresnillo,Guadalajara,
  Guanajuato,Guasave,Guaymas,Guerrero,Gómez Palacio,Hermosillo,Heroica Puebla de Zaragoza,Hidalgo,Huajuapan,
  Huatulco,Huitzuco,Huixquilucan,Iguala,Iguala de la Independencia,Irapuato,Ixtapa,Ixtapaluca,Iztacalco,
  Iztapalapa,Jalisco,Jiutepec,Juchitán,La Paz,La Piedad,Lagos de Moreno,León,Los Cabos,Los Mochis,
  Lázaro Cárdenas,Manzanillo,Marquelia,Martínez de la Torre,Matamoros,Matehuala,Mazatlán,Metepec,Mexicali,
  Michoacán,Milpa Alta,Minatitlán,Monclova,Narvarte,Polanco,Roma Norte,Monterrey,Morelia,Morelos,Mérida,Naucalpan,Naucalpan de Juárez,
  Navojoa,Nayarit,Nezahualcóyotl,Nogales,Nuevo Laredo,Nuevo León,Oaxaca,Oaxaca de Juárez,Ocotlán,Ometepec,
  Orizaba,Pachuca,Pachuca de Soto,Papantla,Parral,Petatlán,Piedras Negras,Pinotepa Nacional,Playa del Carmen,
  Poza Rica,Puebla,Puebla de Zaragoza,Puerto Escondido,Puerto Peñasco,Puerto Vallarta,Pátzcuaro,Pénjamo,
  Querétaro,Quintana Roo,Reynosa,Rosarito,Salamanca,Salina Cruz,Saltillo,San Andrés Cholula,
  San Cristóbal de las Casas,San José del Cabo,San Juan del Río,San Luis Acatlán,San Luis Potosí,
  San Miguel de Allende,San Nicolás de los Garza,San Pedro Cholula,San Pedro Garza García,San Pedro Tlaquepaque,
  Santiago de Querétaro,Silao,Sinaloa,Sonora,Tabasco,Tamaulipas,Tampico,Tapachula,Taxco,Taxco de Alarcón,Tecate,
  Tecpan de Galeana,Tecámac,Tehuacán,Teloloapan,Temixco,Teotihuacán,Tepatitlán,Tepic,Tepoztlán,Tequisquiapan,
  Texcoco,Tierra Colorada,Tijuana,Tixtla,Tizimín,Tlajomulco,Tlajomulco de Zúñiga,Tlalnepantla,
  Tlalnepantla de Baz,Tlalpan,Tlapa,Tlapa de Comonfort,Tlaquepaque,Tlaxcala,Tlaxiaco,Tláhuac,Toluca,
  Toluca de Lerdo,Tonalá,Torreón,Tulancingo,Tultepec,Tultitlán,Tulum,Tuxtla Gutiérrez,Uruapan,Valladolid,
  Valle de Bravo,Veracruz,Victoria de Durango,Villahermosa,Xalapa,Xochimilco,Yautepec,Yucatán,Zacatecas,
  Zacatepec,Zamora,Zapopan,Zihuatanejo,Zihuatanejo de Azueta,Zitácuaro,Zumpango`
  .trim()
  .split(/,\s*/)
  .sort((a, b) => b.length - a.length);
const ESTADOS = new Set(
  `
  Aguascalientes,Baja California,Baja California Sur,Campeche,Chiapas,Chihuahua,Coahuila,Colima,Durango,
  Estado de México,Edomex,Guanajuato,Guerrero,Hidalgo,Jalisco,Michoacán,Morelos,Nayarit,Nuevo León,Oaxaca,
  Puebla,Querétaro,Quintana Roo,San Luis Potosí,Sinaloa,Sonora,Tabasco,Tamaulipas,Tlaxcala,Veracruz,
  Yucatán,Zacatecas,Ciudad de México,CDMX`
    .trim()
    .split(/,\s*/),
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
const ALIAS = {
  gdl: 'Guadalajara',
  neza: 'Nezahualcóyotl',
  izcalli: 'Cuautitlán Izcalli',
  tj: 'Tijuana',
  ags: 'Aguascalientes',
  cuerna: 'Cuernavaca',
  'san cris': 'San Cristóbal de las Casas',
  mty: 'Monterrey',
  df: 'CDMX',
  chilpo: 'Chilpancingo',
  zihua: 'Zihuatanejo',
  mochis: 'Los Mochis',
  vallarta: 'Puerto Vallarta',
  tuxtla: 'Tuxtla Gutiérrez',
  juarez: 'Ciudad Juárez',
  obregon: 'Ciudad Obregón',
  'playa del carmen': 'Playa del Carmen',
  slp: 'San Luis Potosí',
};
const CORTOS = {
  gto: 'Guanajuato',
  jal: 'Jalisco',
  'edo mex': 'Estado de México',
  qro: 'Querétaro',
  nl: 'Nuevo León',
};
const CLAVE_LUGAR = new Map(LUGARES.map((n) => [pliega(n), n]));
const RE_LUGAR = new RegExp(
  `(?<![a-z0-9])(${LUGARES.map((n) => pliega(n).replace(/ /g, ' +')).join('|')}|${Object.keys(ALIAS).join('|')}|${Object.keys(CORTOS).join('|')})(?![a-z0-9])`,
  'g',
);
const esLugar = (s) => CLAVE_LUGAR.has(pliega(s).replace(/ +/g, ' ').trim());
const tapa = (s, i, fin) => s.slice(0, i) + ' '.repeat(fin - i) + s.slice(fin);
const titulo = (s) =>
  /[A-ZÁÉÍÓÚÑ]/.test(s) ? s : s.replace(/(^|\s)(\p{L})(?=\p{L}{2})/gu, (_, a, b) => a + b.toUpperCase());
const NO_ES_PUEBLO =
  /\b(estado|domicilio|todo|toda|casa|oro|plata|rosa|cajas?|botellas?|regal\w*|envi\w*|quiero|mand\w*|mi|mis|favor|nombre|pedido|el|la)\s*$/;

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
    const juarez = a && a.n == 'Ciudad Juárez' && f.slice(a.i, a.fin) == 'juarez' && !/Chihuahua/.test(h.n);
    if (
      a &&
      !a.par &&
      a.n != h.n &&
      ESTADOS.has(h.n) &&
      /^[ ,]*((en|de|del) +)?((el )?(edo|estado) +(de +)?)?$/.test(f.slice(a.fin, h.i))
    )
      Object.assign(a, {
        n: juarez ? (/CDMX|Ciudad de/.test(h.n) ? h.n : `Juárez, ${h.n}`) : `${a.n}, ${h.n}`,
        fin: h.fin,
        par: true,
      });
    else juntos.push({ ...h });
  }
  /* un pueblo que no está en la lista, antes de su estado: «a Coyuca, Guerrero» */
  for (const h of juntos) {
    if (h.par || !ESTADOS.has(h.n)) continue;
    const m =
      /(?:^|[\s,.;:¿(])(?:a|en|para|hasta|desde|de)\s+((?:[\p{L}.'-]+\s*){1,5}?)\s*(,)?\s*(?:en\s+|edo\.?\s+|estado\s+de\s+)?$/iu.exec(
        orig.slice(0, h.i),
      );
    if (
      !m ||
      NO_ES_PUEBLO.test(pliega(m[1])) ||
      /\b(a|en|para|hasta|pero|y|con|soy|vivo)\b/.test(pliega(m[1])) ||
      pliega(m[1]).match(RE_LUGAR) ||
      !(m[2] || /^[A-ZÁÉÍÓÚÑ]/.test(m[1]))
    )
      continue;
    h.i = m.index + m[0].indexOf(m[1]);
    h.n = `${titulo(m[1].trim())}, ${h.n}`;
  }
  let resto = orig;
  for (const h of juntos) resto = tapa(resto, h.i, h.fin);
  const van = juntos.filter(
    (h) =>
      !/\b(no|ni) +((me|te|se|la|las|lo|los) +)*((mand|envi|quier|vay|vien)\w* +)?((a|para|en|es|era) +)*((la|el) +)?$/.test(
        f.slice(0, h.i),
      ),
  );
  const distintos = van.filter((h, k) => van.findIndex((q) => q.n == h.n) == k);
  if (distintos.length < 2) return { ciudad: (distintos[0] || {}).n, varias: false, resto };
  /* se corrige, o son varios destinos de verdad */
  const entre = f.slice(distintos[0].fin, distintos[distintos.length - 1].i);
  const cuantos = distintos.map(
    (h) => (/(\d+)(?: +[a-z]+){0,3} +(?:a|para|en) +$/.exec(numeros(f.slice(0, h.i))) || [])[1],
  );
  if (
    /\b(no|perdon|mejor|corrijo|digo|equivoque)\b/.test(entre) ||
    !/\by\b|,/.test(entre) ||
    /\b(soy|vivo|estoy) (de|en) +$/.test(f.slice(0, distintos[0].i))
  )
    return { ciudad: distintos[distintos.length - 1].n, varias: false, resto };
  return {
    ciudad: distintos.map((h, k) => (cuantos.every((n) => +n > 0) ? `${cuantos[k]} a ${h.n}` : h.n)).join(' y '),
    varias: true,
    resto,
  };
}

/* un lugar fuera de México: «a Houston, Texas» */
const RE_FUERA =
  /(?<!\p{L})(?:a|para|en|hasta|de)\s+((?:(?:houston|dallas|austin|san\s+antonio|chicago|los\s+[aá]ngeles|miami|nueva\s+york|new\s+york|las\s+vegas|phoenix|denver|atlanta|seattle|boston|orlando|san\s+diego|el\s+paso|laredo\s+texas|toronto|vancouver|montreal|madrid|barcelona|par[ií]s|londres|berl[ií]n|bogot[aá]|medell[ií]n|lima|quito|santiago\s+de\s+chile|buenos\s+aires|guatemala|costa\s+rica|panam[aá]|la\s+habana)(?:\s*,?\s*)?)?(?:(?:texas|california(?!\s+sur)|florida|illinois|arizona|nevada|colorado|georgia|washington|estados\s+unidos|eu|eeuu|usa|canad[aá]|espa[ñn]a|francia|inglaterra|alemania|italia|jap[oó]n|china|colombia|per[uú]|chile|argentina|ecuador|venezuela|cuba|honduras|el\s+salvador|nicaragua|brasil|uruguay|europa)(?!\p{L}))?)(?!\p{L})/iu;
const lugarFuera = (orig) => {
  const m = RE_FUERA.exec(orig);
  return m && m[1].trim() ? titulo(m[1].trim().replace(/[\s,]+$/, '')) : '';
};

/* ── domicilio: «calle Hidalgo 45» no es el estado de Hidalgo, ni «5 de mayo» una fecha ── */
const VIA =
  '(?:calle|av(?:enida)?\\.?|priv(?:ada)?\\.?|cerrada|boulevard|bulevar|blvd\\.?|calzada|calz\\.?|carretera|andador|callej[oó]n|prol(?:ongaci[oó]n)?\\.?|circuito|edificio|torre|manzana)';
const COLONIA = '(?:col(?:onia)?\\.?|fracc(?:ionamiento)?\\.?|barrio|residencial)';
const DICE_DOMICILIO = new RegExp(
  `(?<!\\p{L})(?:mi\\s+)?(?:direcci[oó]n|domicilio)(?:\\s+es|\\s*:)\\s*|(?<!\\p{L})(?:vivo|estoy)\\s+en\\s+(?=(?:la\\s+)?${VIA}\\s)|(?<!\\p{L})(?:viv(?:o|imos)|estoy|es|queda|m[aá]nd\\p{L}*|env[ií]\\p{L}*)\\s+(?:en|a)\\s+(?=(?!cajas?|botellas?|una?|las?|dos|tres)\\p{L}+\\s+de\\s+(?:oro|plata|rosas?)\\s+#?\\d{1,5}\\s*,)`,
  'iu',
);
/* una calle con número, o una colonia; el nombre de la calle puede ser «5 de mayo» */
const EMPIEZA_DOMICILIO = new RegExp(
  `(?<!\\p{L})(?:${VIA}\\s+(?:\\d+\\s+de\\s+\\p{L}+|[\\p{L}.'’ ]{2,48}?)?\\s*,?\\s*(?:n[uú]m(?:ero)?\\.?|#|no\\.)?\\s*\\d|${VIA}\\s+[\\p{L} ]{2,40},?\\s+${COLONIA}\\s|${COLONIA}\\s+\\p{L}|(?:s\\.?m\\.?|supermanzana|mza?\\.?|manzana|lt\\.?|lote)\\s*\\d+)`,
  'iu',
);
/* «Hidalgo 45, Centro, Toluca»: sin decir «calle», pero con más de un dato separado por comas */
const DOMICILIO_SOLO =
  /^\s*(?:(?:es|a|en)\s+)?(?=\p{L}[\p{L}.'’ ]{2,40}\s+#?\d{1,5}(?!\d)[^,]{0,24},\s*\p{L}[^,]*(?:,|$))/iu;
const ACABA_DOMICILIO = new RegExp(
  [
    '\\s*[,.]\\s+(?=(?:una?|dos|tres|cuatro|cinco|seis|\\d{1,2})\\s+(?:c[aj]\\p{L}*|botell\\p{L}*|(?:de\\s+|d\\s+)?(?:oro|plata|rosa))(?!\\p{L}))',
    '[\\n?!;]',
    '\\.\\s+(?=(?:quiero|gracias|soy|somos|me|mi|a\\s+nombre|por\\s+favor|es|son|van|ser[ií]an|necesito|dame|m[aá]ndame|y|(?:una?|dos|tres|cuatro|\\d+)\\s+(?:cajas?|botellas?|de\\s+(?:oro|plata|rosa)|oro|plata|rosa))(?!\\p{L}))',
    '\\s*,?\\s+(?:y|e)\\s+(?=(?:quiero|una?|dos|tres|\\d+|agr[eé]ga\\w*|me|mi|soy|somos|es|son|que|a\\s+nombre|para|lo|la)(?!\\p{L}))',
    '\\s*,?\\s+(?=(?:por\\s+favor|porfa|gracias|a\\s+nombre\\s+de|me\\s+llamo|mi\\s+nombre|soy|quiero|para\\s+el|para\\s+(?:una?|\\d+))(?!\\p{L}))',
  ].join('|'),
  'iu',
);
const blanco = (x) => ' '.repeat(x.length);
/* el nombre de una calle o colonia puede ser el de una ciudad: se tapa hasta el número, la coma o la ciudad que sigue */
function tapaCalles(d, alInicio) {
  let t = d;
  const tapaNombre = (i) => {
    const resto = t.slice(i),
      fecha = /^\s*\d+\s+de\s+\p{L}+/iu.exec(resto),
      primera = fecha ? fecha[0].length : (/^\s*[\p{L}.'’]+/u.exec(resto) || [''])[0].length;
    const topes = [resto.slice(primera).search(/[,;#\d]/)].map((k) => (k < 0 ? resto.length : k + primera));
    /* «Benito Juárez 1500»: si sigue el número, todo es el nombre de la calle */
    if (!/^(?:#|\d{1,4}(?!\d))/.test(resto.slice(topes[0])))
      for (const m of pliega(resto).matchAll(RE_LUGAR)) if (m.index >= primera) topes.push(m.index);
    t = tapa(t, i, i + Math.min(...topes));
  };
  if (alInicio) tapaNombre(0);
  for (const m of d.matchAll(new RegExp(`(?<!\\p{L})(?:${VIA}|${COLONIA})\\s+`, 'giu')))
    tapaNombre(m.index + m[0].length);
  return t;
}
/* domicilio(texto) → { direccion, ciudad, cp, resto }: la dirección se guarda completa, como la escribieron */
function domicilio(orig) {
  const dicho = DICE_DOMICILIO.exec(orig),
    calle = EMPIEZA_DOMICILIO.exec(orig);
  /* «uy, cancelaron 2 invitadas, que sean 5» no es un domicilio: hace falta una ciudad, tres datos o nombres propios */
  const pareceCalle =
    (orig.match(/,/g) || []).length > 1 ||
    /(?<!\p{L})(?:col(?:onia)?|centro|fracc\p{L}*|c\.?p\.?|depto|barrio|manzana|lote)(?!\p{L})/iu.test(orig) ||
    /^\s*(?:(?:es|a|en)\s+)?\p{Lu}[\p{L}.'’ ]*\s+#?\d{1,5}[^,]*,\s*\p{Lu}/u.test(orig) ||
    !!lugares(orig).ciudad;
  const pelon =
    !dicho &&
    !calle &&
    pareceCalle &&
    /\d/.test(orig.replace(RE_FECHA, ' ')) &&
    !/(?<!\p{L})(oro|plata|rosa|cajas?|botellas?|quiero|quisiera|m[aá]nda\p{L}*|m[aá]nde\p{L}*|env[ií][ae]\p{L}*|dame|deme|necesito|ocupo|ponme|agr[eé]ga\p{L}*|ap[aá]rta\p{L}*|llevo|ser[ií]an?|cu[aá]nto)(?!\p{L})/iu.test(
      orig,
    ) &&
    DOMICILIO_SOLO.exec(orig);
  /* «Parque Industrial Querétaro nave 14, Santa Rosa Jáuregui, 76220»: varios datos con comas y un código postal */
  const conCP =
    !dicho &&
    !calle &&
    !pelon &&
    /^[^?¿]*,[^?¿]*(?<!\d)\d{5}(?!\d)[^?¿\d]*$/.test(orig) &&
    !/(?<!\p{L})(?:quiero|kiero|qiero|quisiera|dame|deme|agr[eé]ga\p{L}*|necesito|ocupo|ponme|cu[aá]nto|pesos|doradas?|plateadas?|rosadas?)(?!\p{L})|(?:\d+|(?<!\p{L})(?:una?|dos|tres|cuatro|cinco|seis))\s+(?:de\s+)?(?:oro|plata|rosa|cajas?|botellas?)(?!\p{L})/iu.test(
      orig,
    );
  /* «Orizaba 45 depto 3» */
  const conDepto =
    !dicho &&
    !calle &&
    !pelon &&
    !/[¿?]/.test(orig) &&
    /^\s*\p{L}[\p{L}.'’ ]{2,40}\s+#?\d{1,5}\s*,?\s*(?:depto|dpto|departamento|int|interior|piso|edificio|torre|local)(?!\p{L})/iu.test(
      orig,
    ) &&
    !/(?<!\p{L})(?:quiero|dame|oro|plata|cajas?|botellas?)(?!\p{L})/iu.test(orig);
  if (conCP || conDepto) {
    const direccion = orig
        .trim()
        .replace(/^(?:m[aá]nd\p{L}*|env[ií]\p{L}*|es|va|a|en|para)\s+(?:a\s+)?/iu, '')
        .replace(/[.,\s]+$/, ''),
      l = lugares(tapaCalles(direccion, false));
    return { direccion, nombre: '', ciudad: l.varias ? l.ciudad.split(' y ').pop() : l.ciudad, resto: blanco(orig) };
  }
  const desde = dicho ? dicho.index + dicho[0].length : calle ? calle.index : pelon ? pelon[0].length : -1;
  if (desde >= 0) {
    const cola = orig.slice(desde),
      fin = ACABA_DOMICILIO.exec(cola);
    const direccion = cola
      .slice(0, fin ? fin.index : 140)
      .trim()
      .replace(/[.,\s]+$/, '');
    if (direccion.length > 3) {
      const l = lugares(tapaCalles(direccion, !calle || calle.index > desde));
      const hasta = desde + cola.indexOf(direccion) + direccion.length;
      /* «Laura Méndez, Av. Reforma 222»: el nombre de quien recibe va antes */
      const quien = /^\s*(\p{Lu}\p{L}+(?:\s+(?:de\s+(?:la\s+)?)?\p{Lu}\p{L}+){1,4})\s*,\s*$/u.exec(
        orig.slice(0, desde),
      );
      return {
        direccion,
        nombre: quien && !esLugar(quien[1]) ? quien[1] : '',
        ciudad: l.varias ? l.ciudad.split(' y ').pop() : l.ciudad,
        resto: tapa(orig, quien ? 0 : dicho ? dicho.index : desde, hasta),
      };
    }
  }
  const cp = /(?<!\p{L})c(?:\.|[oó]digo)?\s*p(?:\.|ostal)?\s*(?:es\s*)?(\d{5})(?!\d)/iu.exec(orig);
  if (cp) return { cp: cp[1], resto: tapa(orig, cp.index, cp.index + cp[0].length) };
  return { resto: orig };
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
    .replace(/(\bmedia docena\b.*?\b)media\b(?! (?:docena|botella|hora))/g, '$1media docena') // «media docena de oro y media de plata»
    .replace(/\b(\d+|una?|dos|tres) mill(on|ones)( de)?\b/g, (_, n) => ` ${1e6 * (+n || UNIDADES[n])} `)
    .replace(/\b(\d+|dos|tres|cuatro|cinco|diez) mil\b/g, (_, n) => ` ${1000 * (+n || UNIDADES[n])} `)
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
      '(?<=(?:para|antes)\\s+(?:el|del)\\s+)(?:[12]?\\d|3[01])(?!\\s*(?:de\\s|/|\\p{L}))',
      'pasado ma[ñn]ana',
      '(?<=(?:para|lo\\s+(?:quiero|necesito|ocupo)|l[ao]s?\\s+(?:quiero|necesito|ocupo)(?:\\s+para)?)\\s+)(?:hoy|ma[ñn]ana)(?:\\s+mismo)?',
      '(?<=(?:para|en|antes de|d[ií]a de|noche de)\\s+(?:los\\s+)?)reyes',
      'nochebuena|navidad|a[ñn]o nuevo|d[ií]a de reyes|reyes magos|san valent[ií]n|d[ií]a de las madres|d[ií]a del padre|fin de semana|fin de a[ñn]o',
      `(?:pr[oó]xim[ao]|siguiente) semana|semana que viene|fin(?:es)? de (?:${MES})`,
    ].join('|') +
    ')(?![\\p{L}\\d])',
  'iu',
);

const DIAS_MES = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
/* «30 de febrero» no existe */
const fechaImposible = (fecha) =>
  /\d{1,2}(?: de |\/)[a-z\d]/.test(limpia(fecha).replace(/ (\d)/g, '/$1')) && diasPara(fecha) == null;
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
  /* «para el 31»: el próximo día 31 */
  if (/^el dia \d{1,2}$/.test(f)) {
    const d = new Date(base.getFullYear(), base.getMonth(), +f.slice(7));
    if (d < base) d.setMonth(d.getMonth() + 1);
    return Math.round((d - base) / 864e5);
  }
  if (/pasado manana/.test(f)) return 2;
  if (/^hoy\b/.test(f)) return 0;
  if (/^manana\b/.test(f)) return 1;
  if (/nochebuena/.test(f)) return faltan(11, 24);
  if (/navidad/.test(f)) return faltan(11, 25);
  if (/ano nuevo|fin de ano/.test(f)) return faltan(11, 31);
  if (/reyes/.test(f)) return faltan(0, 6);
  if (/san valentin/.test(f)) return faltan(1, 14);
  if (/dia de las madres/.test(f)) return faltan(4, 10);
  if ((m = f.match(/(\d{1,2}) de ([a-z]+)/))) {
    const mes = MES.split('|')
      .filter((x) => x != 'setiembre')
      .findIndex((x) => x.startsWith(m[2].slice(0, 3)));
    return mes < 0 || +m[1] > DIAS_MES[mes] ? null : faltan(mes, +m[1]);
  }
  if ((m = (fecha || '').match(/^(\d{1,2})\/(\d{1,2})/)))
    return +m[2] > 12 || +m[2] < 1 || +m[1] > DIAS_MES[+m[2] - 1] ? null : faltan(+m[2] - 1, +m[1]);
  const dia = ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'].findIndex((x) =>
    f.startsWith(x),
  );
  return dia < 0 ? null : (dia - base.getDay() + 7) % 7 || 7;
}
