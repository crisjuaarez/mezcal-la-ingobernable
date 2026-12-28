/* ───────── 8b. Cuidado: lo que se revisa después de cada turno ─────────
   Brava lee frases, y una lectura puede salir mal. Antes de contestar se compara el pedido de antes con el de después:
   1. Una corrección solo toca lo que se nombró. Si se llevó otra cosa, esa cosa regresa y se ofrece quitarla con un botón.
   2. Si dijo «2 cajas», no se anotan 3: el pedido regresa y se pregunta.
   3. Lo que se graba es solo el texto: sin el principio de la frase siguiente.
   4. Si algo quedó suelto (una edición junto a una caja sin botella, un nombre que no quedó en ninguna caja), se acomoda
      cuando solo cabe en un lugar. Si cabe en varios, o la frase es larga y las dos lecturas no coinciden, no se anota:
      se dice qué se entendió y se pide un sí. */

let leido = null; // la frase ya leída de este turno
/* con estas palabras sí quiso dejar fuera lo demás, o habla de lo que ya lleva sin nombrarlo */
const DEJA_FUERA =
  /\b(?:tod[oa]s?|vacia\w*|cancel\w*|borra\w*|empez\w*|empiez\w*|desde cero|en (?:vez|lugar)|cambi\w*|reemplaz\w*|ambas|cada un[ao]|es[ao]s?|est[ao]s?|ell[ao]s|l[ao]s? otr[ao]s?|al reves|viceversa|mitad|primer[ao]|segund[ao]|tercer[ao]|ultim[ao]|quita\w*|elimina\w*|olvida\w*|ya no|sin|suelt[ao]s?|deshac\w*|quedate|quedarme|me quedo|l[ao]s (?:dos|tres|cuatro|\d+)|solo|solamente|nomas|nada mas|unicamente|puras?)\b/;
const SE_NOMBRA = {
  plata: /\bplat(?:a|as|ead\w*|it\w*)\b|\bsilver\b/,
  oro: /\boros?\b(?! ros)|\bdorad\w*|\bamarill\w*|\b24 ?k/,
  rosa: /\bros(?:a|as|ad\w*|it\w*)\b|\brose\b/,
  caja: /\b(?:cajas?|cajit\w*|estuches?|regalos?|personaliz\w*|nombres?)\b/,
};
const cuantosLleva = (foto, k) => (k == 'caja' ? foto.cajas.length : foto.botellas[k]);
const CLASES = [...METAL, 'caja'];
const enPalabras = (foto) =>
  [
    ...METAL.filter((k) => foto.botellas[k]).map((k) => `${foto.botellas[k]} × ${producto(k).n}`),
    ...['caja', 'pers']
      .map((tipo) => [tipo, foto.cajas.filter((c) => c.tipo == tipo).length])
      .filter(([, n]) => n)
      .map(([tipo, n]) => `${n} × ${producto(tipo).n}`),
  ].join(', ');

/* 1. «no, la Plata solo una» cuando lleva 2 Oro y 2 Plata: las Oro se quedan.
   Solo si llevaba de varias cosas, y lo que desapareció ni se nombró ni pasó a otra cosa */
function devuelveLoDemas(foto, s, antes, p) {
  const ahora = Pedido.foto();
  const llevaba = CLASES.filter((k) => cuantosLleva(foto, k));
  if (llevaba.length < 2 || !ahora.piezas || !p || p.pregunta) return null;
  if (DEJA_FUERA.test(s.replace(/\b(plata|oro|rosa|cajas?)( ?,)? (?:solo|nomas|nada mas) (?=\d|una?\b|dos\b)/g, '$1 ')))
    return null;
  if (Pedido.piezas() == foto.piezas) return null; // mismas piezas: cambió unas por otras
  if (antes.accion || antes.orden || antes.propone || acepta(p)) return null;
  const nuevas = p.renglones.filter((r) => !r.quita);
  if (nuevas.length > 1 || !nuevas.length) return null; // dictó el pedido otra vez
  const perdidas = llevaba.filter((k) => !cuantosLleva(ahora, k) && !SE_NOMBRA[k].test(s));
  if (!perdidas.length || (perdidas.some((k) => k != 'caja') && ahora.cajas.length > foto.cajas.length)) return null;
  const junto = Pedido.foto();
  perdidas.forEach((k) =>
    k == 'caja' ? (junto.cajas = [...foto.cajas, ...ahora.cajas]) : (junto.botellas[k] = foto.botellas[k]),
  );
  Pedido.restaura(junto);
  const van = enPalabras(foto)
    .split(', ')
    .filter((q) => !enPalabras(ahora).includes(q.split(' × ')[1]));
  hilo = {
    accion: () => {
      Pedido.restaura(ahora);
      return `Listo, quité ${juntaY(van)}.`;
    },
  };
  return {
    t: [
      `Listo: tu pedido queda en ${enPalabras(Pedido.foto())}. Lo que no mencionaste sigue igual. El total, ${conEnvio()}`,
    ],
    c: ['pedido'],
    q: ['Quita lo demás'],
  };
}

/* 2. dijo «2 cajas» y salieron 3 */
function cajasDeMas(foto, p) {
  if (!p || p.pregunta || p.marco) return false;
  const x = p.x.replace(/\b1 \w+ (?=\d+ @)/g, '');
  const dichas = [...x.matchAll(/(?:^|[^§\d] ?)\b(\d{1,3}) @(?:caja|pers)\b/g)].map((m) => +m[1]);
  if (!dichas.length || /\b(?:cada|otr[ao]s?|mas|por persona)\b/.test(p.s)) return false;
  const suma = dichas.reduce((a, n) => a + n, 0);
  return Pedido.cajas.length - foto.cajas.length > suma;
}

/* 3. «José Ángel.. Es», «Lupita, ambas», «Diego. Soy» */
const FRASE_QUE_SIGUE =
  /(?:\s*[.…]+\s*|\s*,\s*|\s+(?=y\s+si\s))(?:y\s+si\s+(?=\p{Ll})[^.]*|(?:es|son|soy|somos|vivo|todas?|todos|ambas?|ambos|las\s+dos|los\s+dos|van?|para\s+(?:env|llevar|mi\s)|con\s+(?:oro|plata|rosa|la|env)|env[ií]\p{L}*|m[aá]nd\p{L}*|quiero|gracias|por\s+favor)(?!\p{L})[^.]*)?$/iu;
const textoSano = (x) => {
  let t = x;
  for (let antes = ''; antes != t;) {
    antes = t;
    if (!/^(?:\p{Lu}\.\s?)+$/u.test(t) && !/(?<!\p{L})(?:jr|sr|s\.?\s?a|c\.?\s?v)\.$/iu.test(t))
      t = t.replace(FRASE_QUE_SIGUE, '');
  }
  /* «Feliz cumple Marta mejor»: «mejor» es de quien corrige, no del texto */
  if (/\s/.test(t.trim()) && !/(?:^|\s)(?:el|la|l[oa]s|eres|es|un|una|mi|muy|siempre)\s+(?:\p{L}+\s+)?mejor$/iu.test(t))
    t = t.replace(/\s+mejor$/u, '');
  return t.trim() || x;
};
const NO_ES_NADIE =
  /^(?:ya|no|ya no|nada|nada mas|siempre no|un|una|uno|otra|otro|la otra|el otro|una de (?:oro|plata|rosa)(?: rosa)?|las dos|ambas|todas)$/;

/* 4. lo que quedó suelto */
const VA_SUELTA =
  /\b(?:suelt\w*|aparte|solit[ao]s?|sin caja|a secas|tambien|ademas|botellas? (?:de|solas?)|para (?:mi|nosotros|tomar|brindar|la casa)|unas? botellas?)\b/;
const HABLA_DE_GRABAR =
  /\b(?:nombres?|grab\w*|letras|escrit[ao]s?|leyenda|inscripcion|iniciales|dedicatoria|que (?:diga|lea)\w*)\b/;
const SIN_GRABAR = /\bsin (?:nombre|letras|grab\w*|nada|texto)\b/;
const cosasDe = (foto) => [
  ...METAL.flatMap((k) => Array(foto.botellas[k] || 0).fill({ tipo: 'suelta', ed: k })),
  ...foto.cajas.map((c) => ({ tipo: c.tipo, ed: c.botella, dice: c.texto })),
];
/* los nombres que dijo y no quedaron en ninguna parte */
function nombresSueltos(orig) {
  const van = limpia(
    [...Pedido.cajas.flatMap((c) => [c.texto, c.para]), datos.nombre, datos.ciudad, datos.direccion]
      .filter(Boolean)
      .join(' '),
  );
  const t = orig.replace(new RegExp(M_QUIEN_COMPRA.source, 'gu'), (q) => ' '.repeat(q.length)),
    tapado = lugares(t).resto;
  return fichas(t, tapado.length == t.length ? tapado : t)
    .filter(
      (x) =>
        x.k == 'nombre' &&
        !limpia(x.v)
          .split(' ')
          .some((w) => w.length > 2 && ` ${van} `.includes(` ${w} `)),
    )
    .map((x) => x.v);
}
/* "Nos vemos en la cima", entre comillas y sin caja que lo lleve */
function citaSinCaja(orig, nuevas) {
  const cita = (/["“«]([^"”»\n]{2,60})["”»]/.exec(orig) || [])[1];
  if (!cita || nuevas.length != 1 || nuevas[0].texto || esLugar(cita)) return false;
  Object.assign(nuevas[0], { tipo: 'pers', texto: cita.trim() });
  return true;
}
function acomoda(foto, orig, s, p) {
  s = s.replace(/\ba nombre de\b/g, ' ');
  const nuevas = Pedido.cajas.slice(foto.cajas.length),
    vacias = nuevas.filter((c) => !c.botella),
    masSueltas = METAL.filter((k) => Pedido.cuenta(k) > (foto.botellas[k] || 0));
  let cambio = false;
  const dudas = [];
  if (citaSinCaja(orig, nuevas)) cambio = true;
  if (/\bno se si\b|\blo mismo\b/.test(s)) dudas.push('no sabe');
  if (vacias.length && masSueltas.length && !VA_SUELTA.test(s) && !/\bde cada\b/.test(s)) {
    const cuantas = masSueltas.reduce((a, k) => a + Pedido.cuenta(k) - (foto.botellas[k] || 0), 0);
    /* en el orden en que las dijo */
    const dichas = fichas(escritura(orig))
      .filter((x) => x.k == 'edicion' && masSueltas.includes(x.v))
      .map((x) => x.v);
    const contadas = p.renglones.filter((r) => masSueltas.includes(r.id)).every((r) => r.claro),
      trasLaCaja = p.x.search(/@(?:caja|pers)/) < p.x.search(/@(?:plata|oro|rosa)/);
    if ((cuantas == 1 && !contadas) || (cuantas == vacias.length && dichas.length == vacias.length && trasLaCaja)) {
      vacias.forEach((c, i) => (c.botella = dichas[cuantas == 1 ? 0 : i] || masSueltas[0]));
      masSueltas.forEach((k) => Pedido.pon(k, foto.botellas[k] || 0));
      cambio = true;
    } else if (!contadas) dudas.push('botella');
  }
  /* pidió una botella suelta y no quedó ninguna */
  if (/\bbotellas? sueltas?\b/.test(s) && !masSueltas.length && nuevas.length) dudas.push('suelta');
  const nombres = nuevas.length ? nombresSueltos(orig) : [];
  if (nombres.length) {
    const graba = HABLA_DE_GRABAR.test(s) && !SIN_GRABAR.test(s),
      sinTexto = nuevas.filter((c) => !c.texto && (c.tipo == 'pers' || graba));
    if (sinTexto.length == nombres.length) {
      sinTexto.forEach((c, i) => Object.assign(c, { tipo: 'pers', texto: nombres[i] }));
      cambio = true;
    } else if (sinTexto.length) dudas.push('nombre');
  } else if (nuevas.length && HABLA_DE_GRABAR.test(s) && !SIN_GRABAR.test(s) && nuevas.every((c) => c.tipo == 'caja'))
    dudas.push('nombre');
  return { cambio, dudas };
}
/* «trae la playera 10 de las Chivas, caja con letras…»: el 10 no son cajas */
function numeroLejos(foto, p) {
  /* «somos cinco hermanos, unos dicen que la caja…» */
  const lejos =
    /@(?:caja|pers)/.test(p.x) &&
    p.renglones.some(
      (r) =>
        esCaja(r.id) &&
        !r.quita &&
        r.n > 1 &&
        new RegExp(`\\b${r.n}\\b`).test(p.x) &&
        !new RegExp(
          `\\b${r.n} (?:[^ ,.;]+ ){0,2}@(?:caja|pers)|@(?:caja|pers)[^,.;]{0,30}\\b${r.n}\\b|\\b(?:cada|a todos|a todas|ambas|para (?:mis|los|las|nuestr[oa]s) ${r.n}) `,
        ).test(p.x),
    );
  if (lejos) return true;
  const nuevas = Pedido.cajas.length - foto.cajas.length;
  if (
    nuevas < 2 ||
    !/@(?:caja|pers)/.test(p.x) ||
    !new RegExp(`\\b${nuevas}\\b`).test(p.x) ||
    /\b(?:cada|otr[ao]s?|ambas|para)\b/.test(p.s)
  )
    return false;
  const cerca = new RegExp(`\\b${nuevas} (?:\\w+ ){0,2}@(?:caja|pers)|@(?:caja|pers)[^,.;]{0,30}\\b${nuevas}\\b`);
  return (
    !cerca.test(p.x) &&
    new Set(Pedido.cajas.slice(-nuevas).map((c) => c.texto)).size < nuevas &&
    [...p.x.matchAll(/\b1 @(?:caja|pers)/g)].length < nuevas
  );
}
/* en una frase larga: ¿quedó todo lo que nombró? */
function cuadra(foto, orig, p) {
  const nuevas = Pedido.cajas.slice(foto.cajas.length),
    l = fichas(escritura(orig));
  const dichas = [...p.x.matchAll(/\b(\d{1,3}) @(?:caja|pers)\b/g)].map((m) => +m[1]);
  const eds = new Set(l.filter((x) => x.k == 'edicion').map((x) => x.v));
  return (
    [...eds].every((k) => Pedido.cuenta(k) > (foto.botellas[k] || 0) || nuevas.some((c) => c.botella == k)) &&
    (!dichas.length ||
      /\botr[ao]s?\b/.test(p.s) ||
      dichas.includes(nuevas.length) ||
      dichas.reduce((a, n) => a + n, 0) == nuevas.length) &&
    !(nuevas.some((c) => !c.botella) && eds.size)
  );
}
/* no se anota hasta que diga que sí */
function pideUnSi(foto) {
  const queda = Pedido.foto(),
    van = cosasDe(queda),
    habia = cosasDe(foto);
  habia.forEach((h) => {
    const i = van.findIndex((x) => x.tipo == h.tipo && x.ed == h.ed && (x.dice || '') == (h.dice || ''));
    if (i >= 0) van.splice(i, 1);
  });
  Pedido.restaura(foto);
  hilo = {
    accion: () => {
      Pedido.restaura(queda);
      return `Listo, agregué ${esc(describe(van))}.`;
    },
  };
  return {
    t: [`Para anotarlo bien, dime si es esto: <b>${esc(describe(van))}</b>.`],
    q: ['Sí, así es', 'No, te lo digo de otra forma'],
  };
}

const NO_ENTENDIO =
  /^(?:No te (?:quiero cambiar|entend)|Por si solo|Eso no lo sé|El nombre va en la caja|<b>(?:Plata|Oro 24K|Oro Rosa|Caja [^<]+)<\/b>:|A ti\. Tu pedido)/;
/* revisa el turno completo; si algo no cuadra, cambia la respuesta */
function revisaTurno(r, { foto, orig, s, p, antes }) {
  /* no se entendió como cambio: quizá señala una de sus cajas y dice qué le toca */
  if (
    p &&
    Pedido.cajas.length &&
    JSON.stringify(foto) == JSON.stringify(Pedido.foto()) &&
    NO_ENTENDIO.test(r.t[0] || '')
  ) {
    const hizo = ajustaCajas(p, orig);
    if (hizo) return tarjetaPedido(hizo, p);
  }
  /* escribió todo en mayúsculas: lo grabado queda como lo escribió; un nombre solo, con su inicial */
  if (TODO_EN_ALTAS.test(comoLoDijo))
    Pedido.cajas.forEach((c) => {
      const i = c.texto && !/\p{Lu}{2}/u.test(c.texto) ? pliega(comoLoDijo).indexOf(pliega(c.texto)) : -1;
      if (i < 0 || foto.cajas.some((x) => x.texto == c.texto)) return;
      const mal = esc(c.texto),
        bien = pareceNombre(titulo(c.texto)) == 'si' ? titulo(c.texto) : comoLoDijo.slice(i, i + c.texto.length);
      r.t = r.t.map((t) => (typeof t == 'string' ? t.replaceAll(`«${mal}»`, `«${esc(bien)}»`) : t));
      c.texto = bien;
    });
  /* «don chuy», escrito en minúsculas, es un nombre */
  Pedido.cajas.forEach((c) => {
    if (!c.texto || foto.cajas.some((x) => x.texto == c.texto) || comoNombre(c.texto) == c.texto) return;
    const mal = esc(c.texto);
    c.texto = comoNombre(c.texto);
    r.t = r.t.map((t) => (typeof t == 'string' ? t.replaceAll(`«${mal}»`, `«${esc(c.texto)}»`) : t));
  });
  const citado = /["“«][^"”»]+["”»]/.test(orig);
  if (!citado)
    Pedido.cajas.forEach((c) => {
      if (!c.texto || foto.cajas.some((x) => x.texto == c.texto)) return;
      const sano = textoSano(c.texto);
      if (sano != c.texto) {
        const mal = esc(c.texto);
        r.t = r.t.map((t) => (typeof t == 'string' ? t.replaceAll(`«${mal}»`, `«${esc(sano)}»`) : t));
        c.texto = sano;
      }
    });
  const raro = Pedido.cajas.some(
    (c) => c.texto && NO_ES_NADIE.test(limpia(c.texto)) && !foto.cajas.some((x) => x.texto == c.texto),
  );
  if (cajasDeMas(foto, p) || (raro && !citado)) {
    const n = (/(\d{1,3}) @(?:caja|pers)/.exec(p.x) || [])[1] || 1;
    Pedido.restaura(foto);
    hilo = n > 1 ? { cajas: true, cuantas: +n } : { cajas: true };
    return {
      t: [
        `Quiero anotarlo bien. ${n > 1 ? `¿Son ${n} cajas? Dime qué dice cada una y con qué botella` : 'Dime qué dice la caja y con qué botella'}, por ejemplo «una para Karla con Oro Rosa y otra para Memo con Plata».`,
      ],
      c: ['regalo'],
      q: [],
    };
  }
  if (p && !p.marco && Pedido.piezas() > foto.piezas && !antes.accion && !antes.orden && numeroLejos(foto, p))
    return pideUnSi(foto);
  /* se agregó algo leyendo por partes, sin que el pedido completo cuadrara */
  if (
    p &&
    !p.marco &&
    !p.pregunta &&
    Pedido.piezas() > foto.piezas &&
    !antes.accion &&
    !antes.orden &&
    !antes.propone &&
    !acepta(p)
  ) {
    const { cambio, dudas } = acomoda(foto, orig, s, p);
    const larga = s.split(' ').length > 14 && !cuadra(foto, orig, p);
    if (dudas.length || larga) return pideUnSi(foto);
    if (cambio)
      return tarjetaPedido(
        [
          `Agregué ${describe(cosasDe({ ...Pedido.foto(), cajas: Pedido.cajas.slice(foto.cajas.length), botellas: Object.fromEntries(METAL.map((k) => [k, Pedido.cuenta(k) - (foto.botellas[k] || 0)])) }))}.`,
        ],
        p,
        [],
        !foto.piezas,
      );
  }
  /* las cajas ya estaban y dice quiénes son: «la de mi hermano que diga Emmanuel y la de mi papá Don Lauro» */
  if (
    p &&
    !p.pregunta &&
    Pedido.cajas.length == foto.cajas.length &&
    Pedido.cajas.length > 1 &&
    HABLA_DE_GRABAR.test(s)
  ) {
    const sinTexto = Pedido.cajas.filter((c) => c.tipo == 'pers' && !c.texto),
      nombres =
        sinTexto.length > 1
          ? fichas(escritura(orig))
              .filter((x) => /^(?:nombre|dice)$/.test(x.k) && /\p{Lu}/u.test(x.v || ''))
              .map((x) => x.v)
          : [];
    if (sinTexto.length > 1 && nombres.length == sinTexto.length && foto.cajas.every((c) => !c.texto)) {
      sinTexto.forEach((c, i) => (c.texto = nombres[i]));
      return tarjetaPedido([`Listo: ${describe(cosasDe(Pedido.foto()).filter((x) => x.tipo != 'suelta'))}.`], p);
    }
  }
  /* pidió «cajas», en plural, sin decir cuántas */
  if (
    p &&
    !p.pregunta &&
    Pedido.cajas.length == foto.cajas.length + 1 &&
    Pedido.piezas() == foto.piezas + 1 &&
    !antes.cuantas
  ) {
    const c = Pedido.cajas[Pedido.cajas.length - 1];
    if (
      /^[^,.;:]*\b(?:quiero|necesito|ocupo|queremos|busco|dame|mandame) (?:unas )?(?:cajas|personalizadas)\b/.test(
        limpia(orig),
      ) &&
      !c.texto &&
      !/\b(?:una?|1|\d+)\b/.test(s)
    ) {
      const con = c.botella ? ` con ${producto(c.botella).n}` : '',
        tipo = c.tipo;
      Pedido.restaura(foto);
      hilo = { cajas: true, vio: tipo };
      return {
        t: [`¿Cuántas ${enPlural(tipo, 2).toLowerCase()}${con} te anoto?`],
        q: [2, 3, 4].map((n) => `Agrega ${n} ${enPlural(tipo, n)}${con}`),
      };
    }
  }
  /* el pedido completo cuadró, pero dejó un nombre fuera o una edición que podía ir en la caja */
  if (p && p.marco && !p.pregunta && Pedido.piezas() > foto.piezas) {
    const nuevas = Pedido.cajas.slice(foto.cajas.length),
      graba = HABLA_DE_GRABAR.test(s.replace(/\ba nombre de\b/g, ' ')) && !SIN_GRABAR.test(s),
      sinTexto = nuevas.filter((c) => !c.texto && (c.tipo == 'pers' || (graba && !c.para))),
      nombres = sinTexto.length ? nombresSueltos(orig) : [];
    const conCita = citaSinCaja(orig, nuevas);
    if (conCita || (nombres.length && nombres.length == sinTexto.length)) {
      if (!conCita) sinTexto.forEach((c, i) => Object.assign(c, { tipo: 'pers', texto: nombres[i] }));
      return tarjetaPedido(
        [
          `Agregué ${describe(cosasDe({ ...Pedido.foto(), cajas: nuevas, botellas: Object.fromEntries(METAL.map((k) => [k, Pedido.cuenta(k) - (foto.botellas[k] || 0)])) }))}.`,
        ],
        p,
        [],
        !foto.piezas,
      );
    }
    if (nombres.length || p.marco.dudoso || /\blo mismo\b(?!\s*:)/i.test(orig)) return pideUnSi(foto);
  }
  return devuelveLoDemas(foto, s, antes, p) || r;
}
