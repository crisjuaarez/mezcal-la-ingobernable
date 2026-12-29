/* ───────── 8d. Clara: ¿la frase se puede leer de una sola manera? ─────────
   Las demás reglas entienden mucho y a veces entienden mal. Aquí hay una gramática corta y estricta: pedidos y cambios en los que
   cada palabra tiene un solo papel. Se lee la frase desde cero con ella y se compara con lo que quedó en el pedido.
   · Si coincide, se anota directo: «2 Oro a Puebla», «una caja con Plata que diga Ana», «mejor con Rosa».
   · Si la frase no cabe, o la cuenta no es la misma, no se anota: Brava lee el pedido en voz alta y espera el «sí».
   Es lo que hace quien vende por teléfono con un pedido largo. */
const K_NUM = '(?:otr[ao](?:\\s+una)?|una?|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|\\d{1,2})';
const K_ED =
  '(?:oro\\s+rosa(?:\\s+(?:de\\s+)?24\\s*k)?|oro(?:\\s+(?:de\\s+)?24\\s*k)?|plata|rosa|dorad[ao]s?|platead[ao]s?|rosad[ao]s?|oros|platas|rosas)(?![\\p{L}\\d])';
const K_BOT = '(?:botellas?|botellitas?|mezcal(?:es)?|piezas?)';
const K_CASA = `(?:mi|su|un|una|el|la)\\s+(?:${DE_CASA}|clientes?|patr[oó]n|patrona|compa[ñn]er[ao]s?|equipo)`;
const K_PRE = new RegExp(
  '^[\\s¡¿,.]*(?:(?:hola+|holi|buen[oa]s?(?:\\s+(?:d[ií]as?|tardes?|noches?))?|qu[eé]\\s+(?:tal|onda)|oye|oiga|disculp[ae]|porfa(?:vor)?|por\\s+favor|s[ií]|ok(?:ay)?|va|sale|bueno|pues|entonces|perfecto|listo|y|tambi[eé]n|adem[aá]s|aparte|ah|mira)(?!\\p{L})[\\s,.!¡¿]*)*' +
    '(?:(?:(?:me|nos|les?)\\s+)?(?:gustar[ií]a|interesan?|quiero|queremos|quisiera|deseo|dame|d[ae]s?|d[eé]me|denme|dan|m[aá]nda(?:me|nos)?|m[aá]nd[ae]s?|m[aá]nde(?:me|nos)|mandan|ponme|pones?|p[oó]ngame|ap[aá]rta(?:me)?|apartas?|ap[aá]rteme|apartan|necesito|necesitamos|ocupo|llevo|llevamos|llevar[ií]a|agr[eé]ga(?:me|le)?|agregas?|a[ñn][aá]de(?:me|le)?|s[uú]ma(?:me|le)?|an[oó]ta(?:me)?|ap[uú]nta(?:me)?|[eé]cha(?:me|le)|vendes?|v[eé]ndeme|p[aá]same|pongan?(?:me|le)?|p[oó]nle|agreguen?(?:me|le)?|agr[eé]gue(?:me|le)|incluy[ea]n?(?:me)?|s[uú]be(?:me|le)|m[eé]te(?:me|le)|llevar[eé]|p[oó]nganme|que\\s+(?:tambi[eé]n\\s+)?(?:vaya|sean?)|ser[ií]an?|son|van\\s+a\\s+ser|encargo|pido|puedes?\\s+(?:dar|mandar|apartar|agregar))(?!\\p{L})\\s*)?' +
    '(?:(?:pedir(?:te|les)?|comprar(?:te|les)?|ordenar|encargar(?:te|les)?|llevar(?:me)?|agregar(?:le)?|hacer\\s+un\\s+pedido\\s+de|tambi[eé]n|m[aá]s|otr[ao]s?(?=\\s+(?:dos|tres|cuatro|cinco|\\d)))(?!\\p{L})\\s*)*',
  'iu',
);
const K_POS = new RegExp(
  `(?:[\\s,.]*(?<!\\p{L})(?:por\\s+favor|porfa(?:vor)?|porfis|plis|gracias|muchas\\s+gracias|nada\\s+m[aá]s|nom[aá]s|solamente|es\\s+todo|para\\s+m[ií]|para\\s+${K_CASA}|(?:para|pa)\\s+(?:(?:la|el|los|las|una?|mi|mis|nuestr[oa]s?)\\s+)?\\p{Ll}+(?:\\s+(?:de|del|en)\\s+(?:(?:la|el|los|mi)\\s+)?\\p{Ll}+)?|tambi[eé]n|mejor|m[aá]s|as[ií]|a|para|hasta|con\\s+env[ií]o))*[\\s,.!?¡¿]*$`,
  'iu',
);
const K_NO_NOMBRE =
  /(?<!\p{L})(?:mejor|porfa\p{L}*|favor|gracias|bien|parece|nada|entonces|tambi[eé]n|est[aá]\p{L}*|con|para|una?|cajas?|botellas?|oro|plata|que|no|s[ií]|ya|pero|por|las?|los?|el|les?|me|te|se|cada|otr[ao]s?|igual|ambas|las\s+dos|quiero|env[ií]o|acento|letras?|nombre)(?!\p{L})/iu;
const kEd = (x) => (/(?:^|[^o])ros/i.test(x) ? 'rosa' : /oro|dor/i.test(x) ? 'oro' : 'plata');
const kN = (x) => (/^otr/i.test(x) ? 1 : mNum(limpia(x)));
/* lo que va grabado: entre comillas, o nombres con mayúscula */
function kTexto(x) {
  const cita = /^\s*["“«]([^"”»]{1,40})["”»]/u.exec(x);
  if (cita) return { texto: cita[1].trim(), largo: cita[0].length };
  const m =
    /^\s*((?:(?:don|do[ñn]a|lic|ing|dra?|arq|mtr[oa]|prof[ae]?|sra?|srita|t[ií][oa]|abuel(?:it)?[oa]|familia|los|las)\.?\s+)?\p{L}[\p{L}'.]*(?:\s+(?:de\s+(?:la\s+|los\s+)?)?(?!con\s|y\s|que\s|para\s|a\s|en\s)\p{L}[\p{L}'.]*){0,3}?)(?=\s*(?:[,;]|\.?\s*$|\s(?:con|y|en|para|a)\s))/iu.exec(
      x,
    );
  if (!m) return null;
  const t = m[1].trim();
  if (K_NO_NOMBRE.test(t.replace(/^(?:los|las)\s+/iu, ''))) return null;
  if (
    !t
      .split(/\s+/)
      .every((w) => /^(?:de|la|los|las|el)$/i.test(w) || /^\p{Lu}/u.test(w) || pareceNombre(titulo(w)) == 'si')
  )
    return null;
  return { texto: t, largo: m[0].length };
}
const kItem = (tipo, botella, texto = '') => ({ tipo, botella: botella || '', texto });
/* «Ana, Luis y Pedro»: { textos, largo } */
function kLista(x, n) {
  const textos = [];
  let largo = 0;
  while (textos.length < n) {
    const sep = textos.length
        ? /^\s*(?:,\s*(?:y\s+)?|\s+y\s+)(?:(?:otra|una)\s+(?:que\s+diga|para|de)\s+)?/iu.exec(x.slice(largo))
        : [''],
      q = sep && kTexto(x.slice(largo + sep[0].length));
    if (!q) return null;
    textos.push(q.texto);
    largo += sep[0].length + q.largo;
  }
  return { textos, largo };
}
/* una sola cosa al principio de la frase: { van, largo }, o null si no empieza con una. `hay`: ya nombró una caja */
function kUno(t, hay) {
  let x = t;
  const van = [];
  const corta =
    hay &&
    new RegExp(
      `^\\s*(${K_NUM})\\s+(?=(?:de\\s+regalo|personalizadas?|grabadas?|normal(?:es)?|sencillas?|con\\s+nombre)(?!\\p{L}))`,
      'iu',
    ).exec(x);
  if (corta) x = `${corta[0]}cajas ${x.slice(corta[0].length)}`; // «… y 1 personalizada»
  let m = new RegExp(
    `^\\s*(${K_NUM})\\s+cajas?(?:\\s+(de\\s+regalo|normal(?:es)?|sencillas?|sin\\s+nombre|personalizadas?|con\\s+(?:su\\s+)?nombre(?=\\s*(?:$|,|y\\s|con\\s))|grabadas?))?(?:\\s+m[aá]s)?(?![\\p{L}\\d])`,
    'iu',
  ).exec(x);
  if (m) {
    const n = kN(m[1]);
    if (!n || n > TOPE) return null;
    let tipo = m[2] && /person|nombre|grab/i.test(m[2]) && !/sin/i.test(m[2]) ? 'pers' : 'caja',
      ed = '',
      texto = '',
      textos = null,
      mismo = false;
    x = x.slice(m[0].length);
    for (;;) {
      const b = new RegExp(
        `^\\s*,?\\s*(?:y\\s+)?(?:(?:con|de|en)\\s+)(?:la\\s+)?(?:botella\\s+)?(?:de\\s+)?(?:la\\s+)?(${K_ED})`,
        'iu',
      ).exec(x);
      if (b && !ed) {
        ed = kEd(b[1]);
        x = x.slice(b[0].length);
        continue;
      }
      /* «2 personalizadas que digan Ana y Luis», «1 personalizada para Karla» */
      const l =
          tipo == 'pers' &&
          !texto &&
          !textos &&
          /^\s*,?\s*(?:que\s+digan?|para(?=\s+\p{Lu})|con\s+(?:los\s+)?nombres?(?:\s+de)?)\s*:?\s*/u.exec(x),
        varios = l && (n > 1 || /para/.test(l[0])) && kLista(x.slice(l[0].length), n);
      if (varios && !/^\s*(?:,|y\s)\s*\p{Lu}/u.test(x.slice(l[0].length + varios.largo))) {
        textos = varios.textos;
        x = x.slice(l[0].length + varios.largo);
        continue;
      }
      const d =
          /^\s*,?\s*(?:y\s+)?((?:tod[ao]s\s+)?(?:que\s+digan?|que\s+lleven?\s+(?:el\s+nombre\s+(?:de\s+)?)?|con\s+(?:el\s+mismo\s+)(?:nombre|texto)\s*(?:de\s+|:\s*)?|con\s+(?:el\s+|su\s+)?(?:nombre|texto)\s*(?:de\s+|:\s*)?|con(?=\s+["“«])))\s*:?\s*/iu.exec(
            x,
          ),
        q = d && !texto && kTexto(x.slice(d[0].length));
      if (q) {
        texto = q.texto;
        mismo = /tod[ao]s|mismo/iu.test(d[1]);
        tipo = 'pers';
        x = x.slice(d[0].length + q.largo);
        /* «Ana y Luis», en una sola caja, puede ser un texto o dos cajas */
        if (/^\s+y\s+\p{Lu}/u.test(x)) return null;
        continue;
      }
      const w = new RegExp(`^\\s*,?\\s*para\\s+(?:${K_CASA})(?=\\s*(?:,|con\\s|que\\s|y\\s|$))`, 'iu').exec(x);
      if (w) {
        x = x.slice(w[0].length);
        continue;
      }
      break;
    }
    if (texto && n > 1 && !mismo) return null;
    for (let i = 0; i < n; i++) van.push({ ...kItem(tipo, ed, textos ? textos[i] : texto), deCual: !!m[2] });
    return { van, largo: t.length - x.length };
  }
  m = new RegExp(
    `^\\s*(${K_NUM})\\s+(?:${K_BOT}\\s+)?(?:suelt[ao]s?\\s+)?(?:(?:de|d|con)\\s+)?(?:la\\s+)?(?:de\\s+)?(${K_ED})(?:\\s+${K_BOT})?(?:\\s+suelt[ao]s?)?`,
    'iu',
  ).exec(x);
  if (!m) return null;
  const n = kN(m[1]);
  if (!n || n > TOPE) return null;
  for (let i = 0; i < n; i++) van.push(kItem('suelta', kEd(m[2])));
  return { van, largo: m[0].length };
}
/* «2 Oro, una Plata y una caja con Rosa que diga Ana» → piezas, o null si algo no cabe */
function kPedido(t) {
  const cola = K_POS.exec(t);
  let x = t;
  /* «una personalizada para Karla» no es cola: es el nombre */
  if (cola && !(/(?<!\p{L})(?:para|pa)\s+\p{Lu}/u.test(cola[0]) && /personaliz|grabad|nombre/iu.test(t)))
    x = x.slice(0, cola.index);
  x = x.replace(K_PRE, '');
  const van = [];
  if (!x.trim()) return null;
  while (x.trim()) {
    const s = /^\s*(?:,|\+|y|e|m[aá]s|,\s*y|y\s+tambi[eé]n|tambi[eé]n)\s+/iu.exec(x);
    /* «…, todas con Oro Rosa», «las 3 con Plata» */
    const fin = new RegExp(
      `^[\\s,]*(?:(?:y|pero)\\s+)?(tod[ao]s|ambas|las\\s+(${K_NUM}))\\s+(?:ellas\\s+)?(?:(?:con|de|en)\\s+)?(?:la\\s+)?(?:botella\\s+)?(?:de\\s+)?(${K_ED})\\s*$`,
      'iu',
    ).exec(x);
    if (fin && van.length) {
      const cuantas = fin[2] ? kN(fin[2]) : /^a/i.test(fin[1]) ? 2 : van.length;
      if (van.some((q) => q.botella) || cuantas != van.length) return null;
      van.forEach((q) => (q.botella = kEd(fin[3])));
      return van;
    }
    if (van.length && !s) return null;
    if (s) x = x.slice(s[0].length);
    /* «dos cajas, una con Plata y la otra con Oro»: es el reparto de las mismas cajas */
    if (van.length && van.every((q) => q.tipo != 'suelta' && !q.botella)) {
      const r = x
        .split(/\s*(?:,\s*(?:y\s+)?|\s+y\s+)/iu)
        .map((q) =>
          new RegExp(`^\\s*(${K_NUM}|la\\s+otra)\\s+(?:con|de)\\s+(?:la\\s+)?(?:de\\s+)?(${K_ED})\\s*$`, 'iu').exec(q),
        );
      if (r[0]) {
        const eds = r.every(Boolean) ? r.flatMap((q) => Array(/^la/i.test(q[1]) ? 1 : kN(q[1])).fill(kEd(q[2]))) : [];
        if (eds.length != van.length) return null;
        van.forEach((q, i) => (q.botella = eds[i]));
        return van;
      }
    }
    const hay = van.find((q) => q.tipo != 'suelta'),
      u = kUno(x, !!hay);
    if (!u) return null;
    /* «2 cajas y 1 personalizada»: ¿son tres, o una de las dos? */
    if (hay && !hay.deCual && !/^\s*\S+\s+cajas?/iu.test(x) && u.van[0].tipo == 'pers') return null;
    van.push(...u.van);
    x = x.slice(u.largo);
  }
  return van;
}
/* las cosas que se piden en medio de una historia: «… y van a ser dos de la de Oro. Me dice ella que…» */
function kBusca(t) {
  const van = [],
    re = new RegExp(`(?<![\\p{L}\\d])${K_NUM}\\s`, 'giu');
  for (let m; (m = re.exec(t));) {
    const u = kUno(t.slice(m.index));
    if (!u) continue;
    van.push(...u.van);
    re.lastIndex = m.index + u.largo;
  }
  return van;
}
const NO_ES_PEDIDO =
  /(?<!\p{L})(?:compr[eéoó]|compraron|compramos|diferencia|tienen?|venden?|trajo|trajeron|regal[oó]|recomend[oó]|ayer|antier|hab[ií]a|hubo|acab(?:[oó]|aron)|dicen?\s+que\s+est[aá]|ped[ií]|lleg(?:[oó]|aron)|llevaron|llev[oó]|prob[eé]|regalaron|tom[eé]|tomamos|vimos|iba\s+a|pensaba|pens[eé]|hab[ií]a(?:mos)?\s+pensado|quer[ií]a(?=.*(?:pero|mejor))|a[ñn]o\s+pasado|semana\s+pasada|cu[aá]nto|cu[aá]ntos|precio|cuestan?|valen?|salen?|si\s+(?:te|le|les)\s+(?:compro|pido)|si\s+llevo)(?!\p{L})/iu;
/* último intento con un primer pedido que nadie leyó: solo sirve para leerlo de vuelta */
function pedidoEnHistoria(orig) {
  const t = escritura(domicilio(orig).resto),
    partes = t
      .replace(/¿[^?]*\?+/g, ' ')
      .split(
        /(?<=[.!?;])\s+|\n+|,?\s+(?=(?:entonces|as[ií]\s+que|pero|mejor)(?!\p{L}))|(?<=\p{L}),\s+(?=(?:se\s+puede|cu[aá]nto|c[oó]mo|aceptan|tienen|hacen)(?!\p{L}))/iu,
      )
      .filter((x) => x && !/\?\s*$/.test(x)),
    van = partes.filter((x) => !NO_ES_PEDIDO.test(x)).flatMap(kBusca);
  /* «traigo ganas de probar el de Oro, mándame uno a CDMX» */
  if (!van.length && !/(?<!\p{L})caja|personaliz/iu.test(t)) {
    const eds = [...new Set([...t.matchAll(new RegExp(`(?<![\\p{L}\\d])${K_ED}`, 'giu'))].map((m) => kEd(m[0])))],
      pide = new RegExp(
        `(?<!\\p{L})(?:m[aá]nda(?:me|nos)|dame|deme|ponme|quiero|ap[aá]rtame|env[ií]a(?:me|nos)|me\\s+llevo|v[eé]ndeme)\\s+(una?|un[ao]|dos|tres|cuatro|cinco|\\d{1,2})(?=\\s*(?:$|[,.!]|a\\s|para\\s|porfa|por\\s+favor))`,
        'iu',
      ).exec(t),
      n = pide && mNum(limpia(pide[1]).replace(/^uno$/, 'una'));
    if (eds.length == 1 && n && n <= TOPE) for (let i = 0; i < n; i++) van.push(kItem('suelta', eds[0]));
  }
  if (!van.length || van.length > TOPE) return null;
  const pide =
    P_PIDE.test(t) ||
    QUIERE_COMPRAR.test(limpia(t)) ||
    /(?<!\p{L})(?:son|es|serían?|van\s+a\s+ser|entonces)(?!\p{L})/iu.test(t);
  return pide ? van : null;
}
const kFirma = (l) =>
  l
    .map((q) => `${q.tipo}|${q.botella || ''}|${limpia(q.texto || '')}`)
    .sort()
    .join('\n');
const kPiezas = (f) => [
  ...METAL.flatMap((k) =>
    Array(f.botellas[k] || 0)
      .fill(0)
      .map(() => kItem('suelta', k)),
  ),
  ...f.cajas.map((c) => kItem(c.tipo, c.botella, c.texto)),
];
/* los cambios de una sola lectura; cada uno devuelve cómo tendría que quedar */
function kCambio(t, foto) {
  const hay = kPiezas(foto),
    x = t
      .replace(
        /^[\s¡¿]*(?:(?:ok|bueno|ay|ah|oye|perd[oó]n|disculp[ae]|sabes\s+qu[eé]|mira|fíjate|no|nel|y|pues|va|s[ií]|entonces|ahora|porfa(?:vor)?)(?!\p{L})[\s,.]*)*/iu,
        '',
      )
      .replace(K_POS, '')
      .trim(),
    con = (f) => hay.map((q) => ({ ...q, ...f(q) })),
    ex = (r) => new RegExp(`^${r}$`, 'iu').exec(x),
    igualitas = new Set(hay.map((q) => kFirma([q]))).size == 1,
    cajas = hay.filter((q) => q.tipo != 'suelta'),
    seLlama = (n) => cajas.filter((q) => q.texto && limpia(q.texto) == limpia(n));
  let m;
  /* «las dos con Oro», «ambas con Plata» */
  if (
    (m = ex(
      `(?:(?:mejor|que|a|pon(?:les?|las)?)\\s+)*(ambas|(?:las|los)\\s+(${K_NUM}))\\s+(?:cajas\\s+|botellas\\s+)?(?:(?:mejor|que\\s+sean|van|vayan|las\\s+quiero|tambi[eé]n)\\s+)?(?:(?:con|de|en|a)\\s+)?(?:la\\s+)?(?:de\\s+)?(${K_ED})`,
    ))
  ) {
    const n = m[2] ? kN(m[2]) : 2,
      ed = kEd(m[3]);
    if (n == hay.length) return con(() => ({ botella: ed }));
    if (n == cajas.length) return con((q) => (q.tipo == 'suelta' ? {} : { botella: ed }));
    return null;
  }
  /* «una con Oro y una con Plata», para las cajas sin botella */
  if (cajas.length > 1 && cajas.every((q) => !q.botella) && new Set(cajas.map((q) => kFirma([q]))).size == 1) {
    const partes = x.split(/\s*(?:,|(?<!\p{L})y(?!\p{L}))\s*/iu).filter(Boolean),
      r = partes.map((q) =>
        new RegExp(`^(${K_NUM}|la\\s+otra)\\s+(?:(?:con|de)\\s+)?(?:la\\s+)?(?:de\\s+)?(${K_ED})$`, 'iu').exec(q),
      );
    if (r.length > 1 && r.every(Boolean)) {
      const eds = r.flatMap((q) => Array(/^la/i.test(q[1]) ? 1 : kN(q[1])).fill(kEd(q[2])));
      if (eds.length == cajas.length) {
        let i = 0;
        return con((q) => (q.tipo == 'suelta' ? {} : { botella: eds[i++] }));
      }
    }
  }
  /* «cambia Teodoro por Teo», «no es Ana, es Anna» */
  if (
    (m = ex(
      '(?:c[aá]mbi[ae](?:me|le)?\\s+(?:el\\s+nombre\\s+(?:de\\s+)?)?(?:a\\s+)?)["“«]?(.+?)["”»]?\\s+por\\s+["“«]?(.+?)["”»]?',
    ))
  ) {
    const suya = seLlama(m[1]),
      q = kTexto(m[2]);
    if (suya.length == 1 && q && q.largo >= m[2].trimEnd().length)
      return hay.map((c) => (c == suya[0] ? { ...c, texto: q.texto } : c));
  }
  /* «una cámbiala a Plata» */
  if (
    (m = ex(
      `(?:a\\s+)?una(?:\\s+de\\s+(?:ellas|esas|las\\s+cajas))?\\s+(?:(?:c[aá]mbi[ae]la|ponla|que\\s+sea|mejor|va)\\s+)?(?:a|con|de|por|en)\\s+(?:la\\s+)?(?:de\\s+)?(${K_ED})`,
    )) &&
    igualitas &&
    hay.length > 1
  )
    return hay.map((q, i) => (i ? q : { ...q, botella: kEd(m[1]) }));
  /* «la caja mejor con Oro Rosa» */
  if (
    (m = ex(
      `(?:a\\s+)?la\\s+caja\\s+(?:(?:mejor|que\\s+(?:sea|vaya|lleve)|va|ponla|ponle|c[aá]mbiala)\\s+)*(?:(?:con|de|en|a|por)\\s+)?(?:la\\s+)?(?:de\\s+)?(${K_ED})`,
    )) &&
    cajas.length == 1
  )
    return con((q) => (q.tipo == 'suelta' ? {} : { botella: kEd(m[1]) }));
  /* «la Oro cámbiala por Rosa», «la de Plata mejor en Oro» */
  if (
    (m = ex(
      `(?:a\\s+)?(la|las)\\s+(?:${K_BOT}\\s+)?(?:de\\s+)?(${K_ED})\\s+(?:(?:mejor|que\\s+sean?|c[aá]mbi[ae]las?|ponlas?)\\s+)*(?:(?:por|a|en|con|de)\\s+)(?:la\\s+|una\\s+)?(?:de\\s+)?(${K_ED})`,
    ))
  ) {
    const suyas = hay.filter((q) => q.botella == kEd(m[2]));
    if (!suyas.length || (/^la$/i.test(m[1]) && suyas.length > 1) || new Set(suyas.map((q) => q.tipo)).size > 1)
      return null;
    return hay.map((q) => (suyas.includes(q) ? { ...q, botella: kEd(m[3]) } : q));
  }
  /* «la Plata que sean dos» */
  if (
    (m = ex(
      `(?:de\\s+)?(?:la|las)\\s+(?:${K_BOT}\\s+)?(?:de\\s+)?(${K_ED})\\s+(?:mejor\\s+)?(?:que\\s+)?(?:sean?|son|pon(?:me)?|dame|m[aá]ndame)\\s+(${K_NUM})`,
    )) ||
    (m = ex(
      `(?:mejor\\s+)?(?:de\\s+)?(?:la\\s+)?(${K_ED})\\s+(?:mejor\\s+)?(?:que\\s+sean|son|dame|pon(?:me)?)\\s+(${K_NUM})`,
    ))
  ) {
    const k = kEd(m[1]),
      n = kN(m[2]),
      suyas = hay.filter((q) => q.botella == k);
    if (!suyas.length || !n || suyas.some((q) => q.tipo != 'suelta')) return null;
    return [...hay.filter((q) => !suyas.includes(q)), ...Array.from({ length: n }, () => kItem('suelta', k))];
  }
  /* «mejor sin nombre» */
  if (
    ex('(?:mejor\\s+)?(?:la\\s+quiero\\s+|que\\s+(?:sea|vaya)\\s+)?sin\\s+(?:nombre|grabado|letras|grabar)') &&
    cajas.length == 1
  )
    return con((q) => (q.tipo == 'suelta' ? {} : { tipo: 'caja', texto: '' }));
  /* «mejor 3 Plata y 1 Rosa»: el pedido completo, dicho otra vez */
  if (/^(?:(?:no|ay)\s*,?\s+)*(?:mejor|que\s+sean?|son|ser[ií]an?)(?!\p{L})/iu.test(t.trim()) && !cajas.length) {
    const otra = kPedido(x.replace(/^(?:mejor|que\s+sean?)\s+/iu, ''));
    if (otra && otra.length)
      return otra.length == 1 ||
        new Set(otra.map((q) => q.botella)).size > 1 ||
        new Set(hay.map((q) => q.botella)).size == 1
        ? otra
        : null;
  }
  /* «con Oro», «mejor la Rosa», «que sean de Plata», «todas con Oro» */
  if (
    (m = ex(
      `(?:(?:mejor|que|sean?|vayan?|van?|c[aá]mbi[ae](?:la|las|lo|me|mela|melas|le|les)?|ponles?|ponla|hazlas?|d[eé]jalas?|la\\s+botella|con|en|de|a|por|la|las|el|quiero|prefiero|siempre|botella|lleven?|traigan?|cambio|otra\\s+vez)\\s+)*(tod[ao]s?\\s+(?:(?:con|de|en|a)\\s+)?(?:la\\s+)?)?(${K_ED})`,
    ))
  ) {
    const ed = kEd(m[2]),
      faltan = cajas.filter((q) => !q.botella);
    if (m[1]) return con(() => ({ botella: ed }));
    if (faltan.length) return con((q) => (q.tipo != 'suelta' && !q.botella ? { botella: ed } : {}));
    if (new Set(hay.map((q) => q.botella)).size == 1) return con(() => ({ botella: ed }));
    return null;
  }
  /* «mejor 3», «que sean 2» */
  if ((m = ex('(?:mejor\\s+)?x\\s*(\\d{1,2})')) && igualitas && +m[1] && +m[1] <= TOPE)
    return Array.from({ length: +m[1] }, () => ({ ...hay[0] }));
  if (
    (m = ex(
      `(?:(?:mejor|que|sean?|son|era[n]?|ser[ií]an?|solo|solamente|nom[aá]s|nada\\s+m[aá]s|dame|m[aá]nda(?:me)?|quiero|pon(?:me)?|d[eé]jal[ao]s?\\s+en|con|van?)\\s+)*(${K_NUM})(?:\\s+${K_BOT}|\\s+cajas?)?(?:\\s+(?:en\\s+total|sol[ao]s?|est[aá]\\s+bien|nada\\s+m[aá]s))?\\s*,?(?:\\s*mejor)?`,
    )) &&
    (/^(?:mejor|que|son|era|ser|solo|nom|nada|deja|déja)/iu.test(x) ||
      /mejor[\s.!]*$|^(?:no|ay|perd[oó]n|disculp[ae])(?!\p{L})/iu.test(t.trim()))
  ) {
    const n = kN(m[1]);
    return igualitas && n && n <= TOPE ? Array.from({ length: n }, () => ({ ...hay[0] })) : null;
  }
  /* «quita la caja», «quita la Plata», «quita 1 Oro», «quita la de Ana» */
  if (
    (m = ex(
      `(?:qu[ií]ta(?:me|le)?|canc[eé]la(?:me)?|elim[ií]na(?:me)?|b[oó]rra(?:me)?|ya\\s+no\\s+quiero|siempre\\s+no\\s+quiero|no\\s+quiero|sin)\\s+(la|las|el|${K_NUM})\\s+(.+)`,
    ))
  ) {
    const n = /^(?:la|las|el)$/i.test(m[1]) ? 0 : kN(m[1]),
      ed = new RegExp(`^(?:${K_BOT}\\s+)?(?:de\\s+)?(?:la\\s+)?(${K_ED})$`, 'iu').exec(m[2]);
    if (ed) {
      const k = kEd(ed[1]),
        suyas = hay.filter((q) => q.botella == k && q.tipo == 'suelta');
      if (!suyas.length || (!n && cajas.some((q) => q.botella == k))) return null;
      if (!n && m[1].toLowerCase() == 'la' && suyas.length > 1) return null;
      let van = n || suyas.length;
      return hay.filter((q) => !(suyas.includes(q) && van-- > 0));
    }
    const de = /^(?:caja\s+)?(?:de|que\s+dice)\s+(.+)$/iu.exec(m[2]),
      suya = de && seLlama(de[1].replace(/["“”«»]/g, ''));
    if (suya && suya.length == 1) return hay.filter((q) => q != suya[0]);
    const tipo = /^cajas?$/i.test(m[2])
      ? cajas
      : /^(?:caja\s+)?de\s+regalo$/i.test(m[2])
        ? cajas.filter((q) => q.tipo == 'caja')
        : /^(?:caja\s+)?personalizada$/i.test(m[2])
          ? cajas.filter((q) => q.tipo == 'pers')
          : [];
    return tipo.length && (tipo.length == 1 || /^las$/i.test(m[1])) ? hay.filter((q) => !tipo.includes(q)) : null;
  }
  /* «que diga Ana», «mejor que diga Lupita», «con el nombre Beto» */
  if (
    (m = ex(
      '(?:mejor\\s+)?(?:que\\s+digan?|ponle|con\\s+(?:el\\s+)?nombre(?:\\s+de)?|el\\s+nombre\\s+(?:es|ser[ií]a))\\s*:?\\s+(.+?)',
    ))
  ) {
    const conEd = new RegExp(`^(.+?)\\s*,?\\s+con\\s+(?:la\\s+)?(?:botella\\s+)?(?:de\\s+)?(${K_ED})$`, 'iu').exec(
        m[1],
      ),
      q = kTexto(conEd ? conEd[1] : m[1]),
      todo = q && q.largo >= (conEd ? conEd[1] : m[1]).trimEnd().length,
      sinNombre = cajas.filter((c) => !c.texto),
      esta =
        cajas.length == 1
          ? cajas[0]
          : sinNombre.length == 1 && sinNombre[0].tipo == 'pers'
            ? sinNombre[0]
            : cajas.filter((c) => c.tipo == 'pers').length == 1
              ? cajas.find((c) => c.tipo == 'pers')
              : null;
    if (!todo || !esta) return null;
    return hay.map((c) =>
      c == esta ? { ...c, tipo: 'pers', texto: q.texto, ...(conEd ? { botella: kEd(conEd[2]) } : {}) } : c,
    );
  }
  /* «la de Ana con Plata» */
  if (
    (m = ex(
      `(?:a\\s+)?la\\s+(?:caja\\s+)?(?:de|que\\s+dice)\\s+(.+?)\\s+(?:(?:mejor|que\\s+sea|va|ponla|c[aá]mbiala|tambi[eé]n)\\s+)?(?:con|en|de|a|por)\\s+(?:la\\s+)?(?:de\\s+)?(${K_ED})`,
    ))
  ) {
    const suya = seLlama(m[1].replace(/["“”«»]/g, ''));
    return suya.length == 1 ? hay.map((c) => (c == suya[0] ? { ...c, botella: kEd(m[2]) } : c)) : null;
  }
  /* «cambia la Plata por Oro», «cambia 1 Oro por Rosa» */
  if (
    (m = ex(
      `c[aá]mbia(?:me|le)?\\s+(la|las|${K_NUM})\\s+(?:${K_BOT}\\s+)?(?:de\\s+)?(${K_ED})\\s+(?:por|a)\\s+(?:la\\s+|una\\s+|${K_NUM}\\s+)?(?:de\\s+)?(${K_ED})`,
    ))
  ) {
    const a = kEd(m[2]),
      suyas = hay.filter((q) => q.botella == a),
      n = /^las?$/i.test(m[1]) ? suyas.length : kN(m[1]);
    if (
      !suyas.length ||
      new Set(suyas.map((q) => q.tipo)).size > 1 ||
      (/^la$/i.test(m[1]) && suyas.length > 1) ||
      n > suyas.length
    )
      return null;
    let van = n;
    return hay.map((q) => (suyas.includes(q) && van-- > 0 ? { ...q, botella: kEd(m[3]) } : q));
  }
  /* «otra igual», «una más» */
  if (
    ex(
      '(?:(?:agr[eé]ga(?:me|le)?|quiero|dame|m[aá]ndame|ponme|s[uú]male)\\s+)?(?:otra(?:\\s+(?:m[aá]s|igual(?:ita)?))?|una\\s+m[aá]s)',
    )
  )
    return igualitas ? [...hay, { ...hay[0] }] : null;
  if (
    ex('(?:(?:agr[eé]ga(?:me|le)?|quiero|dame|m[aá]ndame|ponme|s[uú]male)\\s+)?otra\\s+caja\\s+igual(?:ita)?') &&
    cajas.length &&
    new Set(cajas.map((q) => kFirma([q]))).size == 1
  )
    return [...hay, { ...cajas[0] }];
  /* «ponle 2 más», «otras dos» */
  if (
    (m = ex(
      `(?:(?:agr[eé]ga|p[oó]n|s[uú]ma|[eé]cha|quiero|dame|m[aá]nda|s[uú]be)(?:me|le)?\\s+)?(?:otr[ao]s\\s+(${K_NUM})|(${K_NUM})\\s+m[aá]s)`,
    )) &&
    igualitas
  )
    return [...hay, ...Array.from({ length: kN(m[1] || m[2]) }, () => ({ ...hay[0] }))];
  if ((m = /^(?:otr[ao]s\s+)(\p{L}+|\d+)$/iu.exec(x)) && igualitas && kN(m[1]))
    return [...hay, ...Array.from({ length: kN(m[1]) }, () => ({ ...hay[0] }))];
  /* «mejor en caja de regalo» */
  if (
    (m = ex(
      '(?:(?:mejor|la\\s+quiero|que\\s+sea|que\\s+vaya|ponla|m[eé]tela)\\s+)*en\\s+(?:una\\s+)?caja(?:\\s+(de\\s+regalo|personalizada))?',
    ))
  ) {
    if (hay.length != 1 || cajas.length) return null;
    return [{ ...hay[0], tipo: m[1] && /person/i.test(m[1]) ? 'pers' : 'caja' }];
  }
  return null;
}
/* la única oración que pide algo, sin ciudad, fecha ni preguntas */
function kFrase(orig, foto) {
  const casa = domicilio(escritura(orig)).resto,
    sinPreguntas = casa.replace(/\s*,?\s*(?:y\s+)?¿[^?]*\?+/g, ' '),
    quitaLugar = lugares(
      (P_COSA.test(sinPreguntas) || foto.piezas ? (sinPreguntas.trim() ? sinPreguntas : casa) : casa).replace(
        RE_FECHA,
        ' ',
      ),
    ).resto,
    frases = quitaLugar
      .split(/(?<=[?!])\s+|(?<!(?:^|\s)(?:Lic|Ing|Dra?|Sra?|Srita|Arq|Mtr[oa]|Prof[ae]?))\.\s+|\n+/u)
      .map((x) => x.replace(/\s+/g, ' ').trim())
      .filter(Boolean),
    piden = frases.filter(
      (x) => P_COSA.test(x) || /\d|(?<!\p{L})(?:dos|tres|cuatro|cinco)(?!\p{L})/iu.test(x) || foto.piezas,
    );
  return piden.length == 1 ? piden[0] : null;
}
/* ¿se anota directo? */
function seLeeClaro(orig, foto) {
  const ya = kFirma(kPiezas(Pedido.foto())),
    frase = kFrase(orig, foto);
  if (!frase || /(?<!\p{L})(?:no\s+es\s+cierto|al\s+contrario|perd[oó]n|me\s+equivoqu[eé]|digo)(?!\p{L})/iu.test(orig))
    return false;
  /* «2 con Oro y 1 con Plata», y lo que lleva son cajas: ¿cajas o botellas? */
  if (
    foto.cajas.length &&
    new RegExp(`(?:^|[,y]\\s*)(?:${K_NUM})\\s+con\\s+(?:la\\s+)?(?:${K_ED})`, 'iu').test(frase) &&
    !/caja|botella/iu.test(frase)
  )
    return false;
  const mas = kPedido(frase);
  if (mas && kFirma([...kPiezas(foto), ...mas]) == ya) return true;
  const queda = foto.piezas && kCambio(frase, foto);
  return !!queda && kFirma(queda) == ya;
}
