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
  /(?:\s*[.…]+\s*|\s*,\s*|\s+(?=y\s+si\s))(?:y\s+si\s+(?=\p{Ll})[^.]*|(?:es|son|soy|somos|vivo|todas?|todos|ambas?|ambos|las\s+dos|los\s+dos|van?|para\s+(?:env|llevar|mi\s)|con\s+(?:oro|plata|rosa|la|env)|env[ií]\p{L}*|m[aá]nd\p{L}*|quiero|gracias(?!\s+(?:siempre|por))|por\s+favor)(?!\p{L})[^.]*)?$/iu;
const textoSano = (x) => {
  let t = x;
  for (let antes = ''; antes != t;) {
    antes = t;
    if (/^(?:mil|muchas|infinitas)\s+gracias$/iu.test(t)) break;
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
        !/^(?:Av|Col|Calle|Cd|Depto|Edif|Mza|Lote|CP)\b/.test(x.v) &&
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
/* dos con botella y sin nombre, y dos con nombre y sin botella: son las mismas dos */
function sonLasMismas(foto) {
  const nuevas = Pedido.cajas.slice(foto.cajas.length),
    conEd = nuevas.filter((c) => c.botella && !c.texto),
    conTexto = nuevas.filter((c) => !c.botella && c.texto);
  if (!conEd.length || conEd.length != conTexto.length || conEd.length * 2 != nuevas.length) return false;
  conTexto.forEach((c, i) => (c.botella = conEd[i].botella));
  conEd.forEach((c) => Pedido.quitaCaja(c));
  return true;
}
function acomoda(foto, orig, s, p, ya) {
  s = s.replace(/\ba nombre de\b/g, ' ');
  const nuevas = Pedido.cajas.slice(foto.cajas.length),
    vacias = nuevas.filter((c) => !c.botella),
    masSueltas = METAL.filter((k) => Pedido.cuenta(k) > (foto.botellas[k] || 0));
  let cambio = false;
  const dudas = [];
  if (sonLasMismas(foto)) return acomoda(foto, orig, s, p, true);
  if (ya) cambio = true;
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
    } else if (sinTexto.length) {
      dudas.push('nombre');
      if (nombres.length > nuevas.length && nuevas.length > 1 && new Set(nuevas.map((c) => c.botella)).size == 1)
        return { cambio, dudas, nombres, con: nuevas[0].botella, dijo: nuevas.length };
    }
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
/* 5. ¿cuadra lo que se sumó con lo que se dijo? Se revisa aparte de quien leyó la frase */
const PALABRA_DE_SUMAR =
  /\b(?:agreg\w*|anad\w*|sum\w*|tambien|tmb|ademas|aparte|otr[ao]s?|mas|falt\w*|incluy\w*|olvid\w*|encarg\w*|pidi\w*|pide\w*)\b/;
const PALABRA_DE_CORREGIR =
  /\b(?:perdon|error|equivo\w*|arrepent\w*|en realidad|mas bien|me confundi|corrijo|correccion|siempre no|puse mal|escribi mal|no era|no eran)\b/;
/* un número junto a lo que se vende que no aparece en lo anotado: «botellas Oro Rosa, tres» y se anotó una */
function numeroPerdido(foto, p) {
  const nuevas = Pedido.cajas.slice(foto.cajas.length),
    mas = Object.fromEntries(METAL.map((k) => [k, Pedido.cuenta(k) - (foto.botellas[k] || 0)]));
  const cuentas = new Set([
    Pedido.piezas() - foto.piezas,
    Pedido.piezas(),
    nuevas.length,
    METAL.reduce((a, k) => a + mas[k], 0),
    ...METAL.flatMap((k) => [mas[k], Pedido.cuenta(k), nuevas.filter((c) => c.botella == k).length]),
    ...['caja', 'pers'].map((t) => nuevas.filter((c) => c.tipo == t).length),
  ]);
  const x = p.x.replace(/texto §\d+|§\d+/g, ' ');
  const dichos = [
      ...[...x.matchAll(/\b(\d{1,3}) (?:botellas? )?(?:de )?@(plata|oro|rosa|caja|pers)\b/g)].map((m) => [+m[1], m[2]]),
      ...[...x.matchAll(/@(plata|oro|rosa|caja|pers) ?, ?(\d{1,3})(?= ?(?:[,.;]|$))/g)].map((m) => [+m[2], m[1]]),
    ],
    suma = (que) => dichos.filter(([, q]) => que(q)).reduce((a, [n]) => a + n, 0);
  return dichos.some(
    ([n, k]) =>
      n > 1 &&
      !cuentas.has(n) &&
      !cuentas.has(suma((q) => q == k)) &&
      !cuentas.has(suma((q) => esCaja(q) == esCaja(k))),
  );
}
/* «plata nada», «sin la Plata»: se nombró para dejarla fuera, y se sumó */
const seNego = (foto, p) =>
  METAL.some(
    (k) =>
      Pedido.cuenta(k) > (foto.botellas[k] || 0) &&
      p.x.split(`@${k}`).length == 2 &&
      new RegExp(
        `\\b(?:sin|menos|nada de|ni|excepto) (?:la |las |de )?@${k}\\b|@${k} (?:nada(?! mas)|ninguna|no)\\b`,
      ).test(p.x),
  );
/* llevaba puras cajas y «que cuatro sean con Oro» sumó botellas sueltas */
const sueltasRaras = (foto, p) =>
  foto.cajas.length > 0 &&
  METAL.every((k) => !foto.botellas[k]) &&
  Pedido.cajas.length == foto.cajas.length &&
  METAL.some((k) => Pedido.cuenta(k)) &&
  /\b(?:sean?|vayan?|llev\w+|tengan?|cambi\w*|esas?|ellas)\b/.test(p.s) &&
  !/\bbotellas?\b|\bsuelt\w*\b/.test(p.s) &&
  !PALABRA_DE_SUMAR.test(p.s);
/* se grabó de más: «Staff y diez botellas Plata», «Carito, así le digo yo» */
const textoRaro = (foto) =>
  Pedido.cajas.some(
    (c) =>
      c.texto &&
      !foto.cajas.some((x) => x.texto == c.texto) &&
      (/(?<!\p{L})(?:botellas?|cajas?|env[ií]o)(?!\p{L})|\s(?:con|de)\s+(?:oro|plata|rosa)(?!\p{L})/u.test(c.texto) ||
        /,\s+(?:as[ií]|que|porque|ya|pero|es|como|le|les|me|y|pues)\s+\p{L}+/u.test(c.texto)),
  );
/* corrige y solo se sumó: «me arrepentí, quiero la Oro Rosa» */
function corrigioOSumo(foto, p) {
  if (!foto.piezas || !PALABRA_DE_CORREGIR.test(p.s) || PALABRA_DE_SUMAR.test(p.s)) return null;
  if (Pedido.piezas() <= foto.piezas || METAL.some((k) => Pedido.cuenta(k) < (foto.botellas[k] || 0))) return null;
  const queda = Pedido.foto(),
    mas = METAL.filter((k) => Pedido.cuenta(k) > (foto.botellas[k] || 0));
  /* «ah no, perdón, mejor 3 de Plata»: ya llevaba y ahora son 3 */
  if (mas.some((k) => foto.botellas[k] && new RegExp(`\\b${Pedido.cuenta(k)} (?:de )?@${k}\\b`).test(p.x))) return null;
  if (mas.length != 1 || queda.cajas.length != foto.cajas.length) return pideUnSi(foto);
  const que = `${Pedido.cuenta(mas[0]) - (foto.botellas[mas[0]] || 0)} ${producto(mas[0]).n}`;
  Pedido.restaura(foto);
  return {
    t: [`¿Sumo ${que} a lo que llevas, o va en lugar de ${enPalabras(foto).replace(/, ([^,]*)$/, ' y $1')}?`],
    q: [`Agrega ${que}`, `Solo quiero ${que}`],
  };
}

/* no se anota hasta que diga que sí */
const enTotal = () =>
  (datos.exterior
    ? `Sin contar el envío, ${$(Pedido.subtotal())}.`
    : `Con envío${datos.ciudad ? ` a ${esc(datos.ciudad)}` : ''}, ${$(Pedido.total())}.`) +
  (datos.fecha ? ` Para: ${esc(datos.fecha)}.` : '');
function pideUnSi(foto) {
  const queda = Pedido.foto(),
    van = cosasDe(queda),
    habia = cosasDe(foto);
  habia.forEach((h) => {
    const i = van.findIndex((x) => x.tipo == h.tipo && x.ed == h.ed && (x.dice || '') == (h.dice || ''));
    if (i >= 0) van.splice(i, 1);
  });
  const cuesta = enTotal();
  Pedido.restaura(foto);
  hilo = {
    queda,
    sencillo: !foto.piezas && !/(?<!\p{L})(?:no|sin|mejor|quita\p{L}*|menos|siempre)(?!\p{L})/iu.test(comoLoDijo),
    van: esc(describe(cosasDe(queda))),
    hecho: `Listo, agregué ${esc(describe(van))}.`,
    accion: () => {
      Pedido.restaura(queda);
      return `Listo, agregué ${esc(describe(van))}.`;
    },
  };
  return {
    t: [`Te lo leo para anotarlo bien: <b>${esc(describe(van))}</b>. ${cuesta} ¿Así?`],
    q: ['Sí, así es', 'No, te lo digo de otra forma'],
  };
}

/* 6. segunda lectura: lo que se nombró en la frase contra lo que cambió en el pedido.
   No sabe cómo se leyó; solo busca nombres, ediciones y textos que se hayan quedado sin lugar. Devuelve qué no cuadra. */
const NIEGA_A = /\b(?:ya no|no (?:viene|va|quiso|quiere)|siempre no|quit\w*|sac\w*|borr\w*|cancel\w*|elimin\w*)\b/;
const DEJA_A = /\b(?:solo|solamente|unicamente|pur[ao]s?|nada mas|nomas|dej\w*|queda\w*)\b/;
function noCuadra(foto, orig) {
  const ya = Pedido.foto(),
    hueco = (q) => ' '.repeat(q.length),
    /* las preguntas, el domicilio y de quién es el pedido no cuentan */
    base = domicilio(orig)
      .resto.replace(/¿[^?]*\?+/g, hueco)
      .replace(/(?<=^|[.!?]\s)[^.!?¿]*\?+/g, hueco)
      .replace(
        /(?<!\p{L})[Nn]ombre\s*:\s*[^.,:]{3,40}(?=[.,]\s*(?:[Cc]iudad|[Dd]irecci|[Tt]el|[Dd]omicilio))/gu,
        hueco,
      ),
    t = M_DE_PASO.reduce((q, re) => q.replace(re, hueco), escritura(base))
      .replace(new RegExp(M_QUIEN_COMPRA.source, 'gu'), hueco)
      .replace(/(?<!\p{L})bodas\s+de\s+(?:oro|plata)/giu, hueco)
      .replace(
        new RegExp(`^.*(?:oro|plata|rosa).*?(?:,|\\.+|\\so|\\sno)\\s*(?=mejor\\s.*(?:oro|plata|rosa))`, 'iu'),
        hueco,
      ), // «una Oro… no, mejor una Plata»
    sinLugar = lugares(t.replace(RE_FECHA, hueco)).resto,
    l = fichas(t, sinLugar.length == t.length ? sinLugar : t),
    s = limpia(t);
  const dicen = limpia([...ya.cajas.map((c) => `${c.texto || ''} ${c.para || ''}`), datos.nombre || ''].join(' | ')),
    decian = foto.cajas.map((c) => c.texto).filter(Boolean),
    nombrada = (x) => ` ${s} `.includes(` ${limpia(x)} `);
  /* un texto para grabar que no quedó en ninguna caja */
  const graba = l.filter(
    (x) =>
      /^(?:dice|cita)$/.test(x.k) &&
      (x.k == 'cita' || /\p{Lu}/u.test(x.v || '')) &&
      !P_COSA.test(x.v || '') &&
      !/(?:qu[ií]t|borr|sac|elimin)\p{L}*\s*$/iu.test(t.slice(0, x.i)),
  );
  const faltaAlgo = (x) => {
    const w = limpiaGrabado(x.v).texto.split(/[^\p{L}\d]+/u);
    return (x.k == 'cita' ? w : w.filter((q) => /^\p{Lu}/u.test(q))).some(
      (q) => limpia(q) && !dicen.includes(limpia(q)),
    );
  };
  if (graba.some((x) => faltaAlgo(x) && !decian.some((d) => limpia(d) == limpia(x.v)))) return 'texto';
  /* una edición que se nombró y no se movió */
  const cuantasDe = (f, k) => `${f.botellas[k] || 0}/${f.cajas.filter((c) => c.botella == k).length}`;
  const eds = new Set(
    l
      .filter(
        (x) =>
          x.k == 'edicion' &&
          !(x.t == 'Rosa' && new RegExp(`(?<!\\p{L})${DE_CASA}\\s+$`, 'iu').test(t.slice(0, x.i))) &&
          !/(?:(?:gusta|gustan|gusto|encanta|combina)(?:\s+m[aá]s)?|menos|(?<!\p{L})no(?:\s+quiero)?)\s+(?:(?:la|el|de)\s+)*$/iu.test(
            t.slice(0, x.i),
          ),
      )
      .map((x) => x.v),
  );
  /* «quita la de Plata» y no llevaba */
  for (const k of [...eds])
    if (
      !foto.botellas[k] &&
      !foto.cajas.some((c) => c.botella == k) &&
      new RegExp(
        `\\b(?:quit\\w*|sac\\w*|borr\\w*|sin) (?:(?:la|las|el|de) )*(?:${{ plata: 'plata', oro: 'oro', rosa: '(?:oro )?rosa' }[k]})\\b`,
      ).test(s)
    )
      eds.delete(k);
  /* «las dos de Oro Rosa», «todas con Plata»: si alguna quedó con otra, algo se leyó mal */
  const todasDe =
    foto.piezas &&
    eds.size == 1 &&
    !/\b(?:menos|excepto|salvo|otr[ao]s?|agreg\w*|sum\w*|quit\w*|demas|tambien|ademas|mas)\b/.test(s) &&
    /(?:^|\b(?:mejor|que sean|ponme|quiero|pon|cambia\w*|entonces|ok|si|,) )(?:a )?(tod[ao]s|(?:las|los) (dos|tres|cuatro|cinco|seis|\d+)) (?:(?:las )?(cajas|botellas) )?(?:(?:que sean|sean|van|vayan|las quiero|mejor) )?(?:(?:de|con|en) (?:la )?)?(?:oro|plata|rosa)/.exec(
      s,
    );
  if (todasDe) {
    const [k] = eds,
      solas = todasDe[3] != 'cajas' ? METAL.flatMap((q) => Array(ya.botellas[q] || 0).fill(q)) : [],
      van = [...solas, ...(todasDe[3] != 'botellas' ? ya.cajas.map((c) => c.botella) : [])],
      dijo = todasDe[2] && mNum(todasDe[2]);
    if (van.some((q) => q != k) && (!dijo || dijo == foto.piezas)) return 'todas';
  }
  const cambioDe = (k) =>
    foto.cajas.length == ya.cajas.length &&
    foto.cajas.some((c, i) => c.botella != ya.cajas[i].botella && [c.botella, ya.cajas[i].botella].includes(k));
  const quietas = [...eds].filter((k) => cuantasDe(foto, k) == cuantasDe(ya, k) && !cambioDe(k));
  const seMovieronTextos =
    foto.cajas.length == ya.cajas.length &&
    foto.cajas.some((c, i) => c.texto != ya.cajas[i].texto || c.tipo != ya.cajas[i].tipo);
  if (
    quietas.length &&
    !(foto.piezas && DEJA_A.test(s)) &&
    !(foto.piezas && (seMovieronTextos || eds.size > 1 || nombraLasSuyas(foto, l)))
  )
    return 'edición';
  /* «la de Lalo ya no, solo la de Beto» y se fue Beto */
  const quedan = ya.cajas.map((c) => limpia(c.texto || ''));
  for (const parte of s.split(/ ?[,.;] ?| y (?=a |la )/)) {
    for (const d of new Set(decian.map(limpia))) {
      if (!` ${parte} `.includes(` ${d} `)) continue;
      if (NIEGA_A.test(parte) && !/\b(?:nombre|texto|don|dona)\b/.test(parte) && quedan.includes(d)) return 'nombre';
      if (
        DEJA_A.test(parte) &&
        !NIEGA_A.test(parte) &&
        !quedan.includes(d) &&
        !/\b(?:pon\w*|diga|cambi\w*)\b/.test(parte)
      )
        return 'nombre';
    }
  }
  /* varias cajas decían cosas distintas y ahora dicen lo mismo; o dijo «la del maestro» y cambiaron todas */
  const perdidos = new Set(
    decian.map(limpia).filter((d) => !quedan.includes(d) && !nombrada(d) && !quedan.some((q) => q && d.includes(q))),
  );
  if (foto.cajas.length == ya.cajas.length && perdidos.size > 1) return 'textos';
  const cambiadas =
    foto.cajas.length == ya.cajas.length ? ya.cajas.filter((c, i) => c.texto && c.texto != foto.cajas[i].texto) : [];
  if (
    cambiadas.length > 1 &&
    new Set(cambiadas.map((c) => c.texto)).size == 1 &&
    new Set(foto.cajas.map((c) => c.texto)).size == 1 &&
    /\b(?:la de|la del|una|a la|esa|las otras|la otra)\b/.test(s) &&
    !/\b(?:todas|las dos|ambas|cada|iguales|digan|las \d)\b/.test(s)
  )
    return 'cuál';
  /* «mi hermana quiere una igual y mi prima otra con Plata» y se sumó una */
  const pide = (s.match(/\b(?:una|otra) (?:igual\w*|mas|pero|con)\b/g) || []).length;
  if (foto.piezas && pide > 1 && ya.piezas - foto.piezas < pide && ya.piezas > foto.piezas) return 'faltan';
  /* «agrega a Tadeo, con Plata» y se sumó una botella suelta */
  if (
    ya.cajas.length == foto.cajas.length &&
    foto.cajas.some((c) => c.texto) &&
    METAL.some((k) => (ya.botellas[k] || 0) > (foto.botellas[k] || 0)) &&
    !/\bbotellas?\b|\bsuelt\w*\b/.test(s) &&
    nombresSueltos(orig).length
  )
    return 'nombre suelto';
  return '';
}
/* «dos botellas y una caja», «5 botellas: 2 para mí y 3 para mi hermano»: cada cantidad dicha tiene que estar en lo anotado */
function faltaCuenta(orig, foto) {
  const ya = Pedido.foto(),
    sueltas = METAL.reduce((n, k) => n + (ya.botellas[k] || 0) - (foto.botellas[k] || 0), 0),
    cajas = ya.cajas.length - foto.cajas.length,
    t = limpia(escritura(domicilio(orig).resto)).replace(/\b(?:un par|una docena|media docena)\b/g, (q) =>
      /par/.test(q) ? '2' : /media/.test(q) ? '6' : '12',
    ),
    cuentas = (que) =>
      [
        ...t.matchAll(
          new RegExp(
            `\\b(una?|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|\\d{1,3}) (?:[a-z]+ )?${que}\\b`,
            'g',
          ),
        ),
      ]
        .map((m) => mNum(m[1]))
        .filter(Boolean),
    b = cuentas('(?:botell\\w*|mezcales)'),
    c = cuentas('caj(?:a|as|ita|itas)');
  const suma = (l) => l.reduce((x, y) => x + y, 0);
  if (b.length && Math.max(...b) > sueltas && !(cajas && b.every((n) => n == 1 || n <= cajas))) return true;
  if (b.length && !sueltas && !cajas) return true;
  if (c.length && Math.max(...c) > cajas) return true;
  return b.length > 0 && c.length > 0 && !sueltas && suma(b) > cajas;
}
/* «quita la Plata» cuando no lleva: nombró lo suyo */
const nombraLasSuyas = (foto, l) =>
  l.some((x) => x.k == 'nombre' && foto.cajas.some((c) => limpia(c.texto || '').includes(limpia(x.v)))) &&
  !l.some((x) => x.k == 'edicion');
/* el pedido como quedaría, para que diga si es así */
function quedariaAsi(foto) {
  if (!foto.piezas) return pideUnSi(foto);
  const queda = Pedido.foto();
  if (!queda.piezas) return null;
  const van = describe(cosasDe(queda)),
    cuesta = enTotal();
  Pedido.restaura(foto);
  hilo = {
    queda,
    van: esc(van),
    accion: () => {
      Pedido.restaura(queda);
      return 'Listo, así queda.';
    },
  };
  return {
    t: [`Tu pedido quedaría así: <b>${esc(van)}</b>. ${cuesta} ¿Hago el cambio?`],
    q: ['Sí, así es', 'No, te lo digo de otra forma'],
  };
}
const QUISO_CAMBIAR =
  /\b(?:agreg\w*|anad\w*|sum\w*|pon\w*|quit\w*|cambi\w*|cancel\w*|borr\w*|ya no|siempre|mejor|solo|nomas|otr[ao]s?|una mas|mas|menos|en vez|en lugar|la de|las de|los de|dej\w*|perdon|equivo\w*|que sean?)\b/;
/* de lo que ya lleva: quitar una o sumar otra igual */
const opcionesDeCambio = () =>
  [
    ...METAL.filter((k) => Pedido.cuenta(k)).flatMap((k) => [`Quita 1 ${producto(k).n}`, `Agrega 1 ${producto(k).n}`]),
    ...(Pedido.cajas.length ? ['Agrega otra caja igual'] : []),
  ].slice(0, 4);
const SE_FUE_POR_OTRO_LADO =
  /^(?:Buen regalo|Depende de para quién|Sí, en la caja personalizada|Aquí sigo|A ti\.|¿\d+ de cuál|Sin nombre es la caja|No supe qué cambiar)/;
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
  /* ninguna regla entendió el cambio: se enseña cómo quedaría y se pide un sí */
  if (
    p &&
    foto.piezas &&
    !antes.accion &&
    JSON.stringify(foto) == JSON.stringify(Pedido.foto()) &&
    (NO_ENTENDIO.test(r.t[0] || '') || SE_FUE_POR_OTRO_LADO.test(r.t[0] || '')) &&
    !/¿Cambio la tuya/.test(r.t.join(' '))
  ) {
    /* «no, espera, sí deja la Rosa»: ahí sigue */
    const sigue =
      /\bdej(?:a|ala|alas|ame|alo)\b/.test(s) &&
      !p.pregunta &&
      [...new Set(p.renglones.map((x) => x.id))].filter((k) => METAL.includes(k) && foto.botellas[k]);
    if (sigue && sigue.length == 1 && !/\b(?:solo|solamente|nada mas|nomas|unicamente|me quedo|quit\w*)\b|\d/.test(s))
      return {
        t: [`Ahí sigue: llevas <b>${esc(describe(cosasDe(foto)))}</b>.`],
        c: ['pedido'],
        q: foto.piezas > foto.botellas[sigue[0]] ? [`Solo la ${producto(sigue[0]).n}`] : [],
      };
    /* «la del abuelo mejor en Plata», y ninguna caja dice de quién es */
    const deAlguien =
        foto.cajas.length > 1 &&
        new RegExp(`(?<!\\p{L})la\\s+(?:caja\\s+)?(?:del?|de\\s+(?:mi|la|su))\\s+${DE_CASA}(?!\\p{L})`, 'iu').exec(
          orig,
        ),
      conCual = [...new Set(p.renglones.map((x) => x.id))].filter((k) => METAL.includes(k));
    if (
      deAlguien &&
      conCual.length == 1 &&
      foto.cajas.every((c) => c.texto) &&
      !foto.cajas.some((c) => limpia(`${c.texto} ${c.para || ''}`).includes(limpia(deAlguien[1])))
    )
      return {
        t: [
          `¿Cuál caja es la de tu ${esc(deAlguien[1].toLowerCase())}? Toca la que va con la ${producto(conCual[0]).n}.`,
        ],
        q: foto.cajas.slice(0, 6).map((c) => `La de ${c.texto} con ${producto(conCual[0]).n}`),
      };
    const queda = adivina(foto, orig, p);
    if (queda) {
      Pedido.restaura({ ...queda, piezas: undefined });
      const vacio = !Pedido.piezas(),
        propuesta = vacio ? null : quedariaAsi(foto);
      if (propuesta) return propuesta;
      Pedido.restaura(foto);
      if (vacio) {
        hilo = {
          accion: () => {
            Pedido.vacia();
            return 'Listo, tu pedido quedó vacío.';
          },
        };
        return { t: ['¿Cancelo todo tu pedido?'], q: ['Sí, cancélalo', 'No, déjalo como está'] };
      }
    }
  }
  /* ya lleva pedido, algo quiso cambiar y no se supo qué: nada de volver a venderle */
  if (
    p &&
    foto.piezas &&
    !p.pregunta &&
    JSON.stringify(foto) == JSON.stringify(Pedido.foto()) &&
    /^(?:Buen regalo|No te entend)/.test(r.t[0] || '') &&
    QUISO_CAMBIAR.test(s)
  )
    return {
      t: [
        'No supe qué cambiar, así que tu pedido sigue igual. Toca una opción, usa + y −, o dímelo con la edición: «quita 1 Oro».',
      ],
      c: ['pedido'],
      q: opcionesDeCambio(),
    };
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
  if (p && Pedido.piezas() >= foto.piezas && !antes.accion && !antes.orden && !antes.propone && !citado) {
    const duda = corrigioOSumo(foto, p);
    if (duda) return duda;
    if (
      Pedido.piezas() > foto.piezas &&
      (numeroPerdido(foto, p) || seNego(foto, p) || sueltasRaras(foto, p) || textoRaro(foto))
    )
      return pideUnSi(foto);
  }
  /* se agregó algo leyendo por partes, sin que el pedido completo cuadrara */
  if (
    p &&
    !p.marco &&
    !p.pregunta &&
    Pedido.piezas() > foto.piezas &&
    !antes.accion &&
    !antes.orden &&
    !antes.propone &&
    !(acepta(p) && (antes.renglones || []).length)
  ) {
    const { cambio, dudas, nombres, con, dijo } = acomoda(foto, orig, s, p);
    /* «2 personalizadas para Ana, Luis y Tere» */
    if (nombres) {
      Pedido.restaura(foto);
      const n = nombres.length;
      return {
        t: [
          `Dijiste ${dijo} cajas y son ${n} nombres: ${esc(juntaY(nombres))}. ¿Hago ${n}, o quién se queda sin la suya?`,
        ],
        q: [`${n} cajas personalizadas${con ? ` con ${producto(con).n}` : ''}: ${juntaY(nombres)}`],
      };
    }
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
  /* «agrega una segunda con la misma botella, pero esa con nombre: Chelo» */
  if (
    p &&
    Pedido.cajas.length > foto.cajas.length &&
    foto.cajas.length &&
    /\b(?:mism[ao]|igual(?:it[ao])?|identic[ao])\b/.test(s)
  ) {
    const modelo = foto.cajas[foto.cajas.length - 1].botella,
      faltan = Pedido.cajas.slice(foto.cajas.length).filter((c) => !c.botella);
    if (modelo && faltan.length) {
      faltan.forEach((c) => (c.botella = modelo));
      const nuevas = Pedido.cajas.slice(foto.cajas.length);
      return tarjetaPedido(
        [`Agregué ${describe(cosasDe({ botellas: { plata: 0, oro: 0, rosa: 0 }, cajas: nuevas }))}.`],
        p,
      );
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
      graba =
        !p.marco.parte &&
        HABLA_DE_GRABAR.test(s.replace(/\ba nombre de\b|\bmi nombre es\b/g, ' ')) &&
        !SIN_GRABAR.test(s),
      sinTexto = nuevas.filter(
        (c) =>
          !c.texto &&
          (c.tipo == 'pers' ||
            (graba && !c.para && !/\bde regalo\b|\bsin (?:nombre|personaliz\w*|grab\w*|nada)\b/.test(s))),
      ),
      nombres = sinTexto.length ? nombresSueltos(orig) : [];
    /* «caja Natalia Rosa, caja Reynaldo Oro, con su nombre cada una» */
    if (/\bcon (?:su|el|sus) nombres?\b/.test(s) && !SIN_GRABAR.test(s))
      nuevas.filter((c) => !c.texto && c.para).forEach((c) => Object.assign(c, { tipo: 'pers', texto: c.para }));
    const conCita = citaSinCaja(orig, nuevas),
      juntas = sonLasMismas(foto);
    if (juntas) nuevas.splice(0, nuevas.length, ...Pedido.cajas.slice(foto.cajas.length));
    if (juntas || conCita || (nombres.length && nombres.length == sinTexto.length)) {
      if (!conCita && !juntas) sinTexto.forEach((c, i) => Object.assign(c, { tipo: 'pers', texto: nombres[i] }));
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
  const devuelto = devuelveLoDemas(foto, s, antes, p);
  if (devuelto) return devuelto;
  if (
    p &&
    Pedido.piezas() &&
    JSON.stringify(foto) != JSON.stringify(Pedido.foto()) &&
    !antes.accion &&
    !antes.orden &&
    !antes.propone &&
    noCuadra(foto, orig)
  )
    return quedariaAsi(foto) || r;
  return r;
}
