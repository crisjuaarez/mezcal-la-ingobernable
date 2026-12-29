/* ───────── 6c. Cajas: lo que se dice de las que ya se llevan o se están viendo ─────────
   Los cambios (`p`, `frase`) hacen lo que dicen y devuelven [qué hicieron]; `deLasCajas` es un paso del turno. */

const UNAS_PALABRAS =
  '(?:(?:y|ok|va|no|pero|siempre|mejor|entonces|pues|bueno|ah|si|porfa|por favor|,|digo|perdon|que|ahora) )*';
const CIERRA_FRASE = '(?: ?,? (?:porfa|por favor|gracias|mejor|entonces|todas|las dos|ambas|si))*';
const enPlural = (id, n) =>
  n == 1 ? producto(id).n : { caja: 'Cajas de regalo', pers: 'Cajas personalizadas' }[id] || producto(id).n;
/* «don chuy», escrito en minúsculas, es un nombre: «Don Chuy» */
const comoNombre = (x) =>
  !/\p{Lu}/u.test(x) &&
  (pareceNombre(x) == 'si' || /^(?:familia|t[ií][oa]|do[nñ]a?|abuel[oa]|comadre|compadre)\s+\p{L}+$/iu.test(x))
    ? titulo(x)
    : x;
const cobraMas = (n) => {
  const mas = producto('pers').$ - producto('caja').$;
  return n > 1 ? `${$(mas)} más cada una` : `${$(mas)} más`;
};

/* «hazla personalizada», «mejor con nombre», «que sean con nombre» */
const RE_CON_NOMBRE = new RegExp(
  `^${UNAS_PALABRAS}(?:(?:haz|hagan|pon|pasa|cambia|deja|convierte|quiero que)\\w*|se?an?|las? quiero|la prefiero|(?:a )?(?:la|las|esa|esas)|mi caja|es)?(?: (?:que )?(?:sean?|vaya|vayan|a|en|la|las|una|la de|de))* ?(?:@pers|con (?:su |el )?nombre|grabad[ao]s?)${CIERRA_FRASE}$`,
);
function hazPersonalizada(p) {
  if (p.pregunta || p.textos.length || !RE_CON_NOMBRE.test(p.x)) return null;
  if (/\b(?:agrega\w*|otra|tambien|una mas|quiero una|dame una|\d+ @pers)\b/.test(p.x)) return null;
  const lisas = Pedido.cajas.filter((c) => c.tipo == 'caja');
  if (!lisas.length || Pedido.cuenta('pers')) return null;
  const varias = /\b(?:\w+las|las|sean|vayan|todas|ambas|esas)\b/.test(p.s);
  if (lisas.length > 1 && !varias) return null;
  lisas.forEach((c) => (c.tipo = 'pers'));
  hilo = { texto: true };
  return [
    lisas.length > 1
      ? `Listo, tus ${lisas.length} cajas ahora son personalizadas: ${cobraMas(2)}.`
      : `Listo, ahora es la caja personalizada: ${cobraMas(1)}.`,
  ];
}

/* lleva 2 Oro → «entonces ponlas en caja»: las dos */
function ponlasEnCaja(p) {
  const m = new RegExp(
    `^${UNAS_PALABRAS}(?:(?:pon|mete|manda|envuelve|pasa|empaca|quiero|dame|da)\\w*(?:las|los)|las quiero|los quiero|las dos|ambas|todas|cada 1)(?: (?:van|vayan|cada 1|todas|las|dos|en|con|su|sus|una|de))* @(caja|pers)${CIERRA_FRASE}$`,
  ).exec(p.x);
  const sueltas = METAL.reduce((a, k) => a + Pedido.cuenta(k), 0);
  if (!m || p.pregunta || p.textos.length || Pedido.cajas.length || sueltas < 2) return null;
  meteVarias(m[1], null, sueltas);
  return [`Listo, ${sueltas} botellas van en ${nombreDeCaja(m[1])}, cada una en la suya.`];
}

/* lleva 2 cajas con Oro → «mejor una con Oro y otra con Plata»: las mismas 2 cajas, otras botellas */
function otroReparto(p) {
  const cajas = Pedido.cajas;
  if (p.pregunta || p.textos.length || cajas.length < 2 || !/\b(?:mejor|no|perdon|digo|que sean?|cambi\w*)\b/.test(p.s))
    return null;
  const toca = [
    ...p.x.matchAll(/\b(?:(\d+)|otra|la otra|las otras) (?:con|de) (?:la )?(?:botella (?:de )?)?@(plata|oro|rosa)\b/g),
  ];
  const sobra_ = p.x
    .replace(/\b(?:\d+|otra|la otra|las otras) (?:con|de) (?:la )?(?:botella (?:de )?)?@(?:plata|oro|rosa)\b/g, ' ')
    .replace(
      /\b(?:mejor|no|perdon|digo|que|sean?|cambi\w*|y|quiero|pon\w*|las|cajas?|@caja|@pers|van|vayan|por)\b|,/g,
      ' ',
    )
    .trim();
  if (toca.length < 2 || sobra_) return null;
  const botellas = toca.flatMap(([, n, id]) => Array(+n || 1).fill(id));
  if (botellas.length != cajas.length) return null;
  /* las que ya llevan una de esas ediciones se quedan igual */
  const faltan = [...botellas],
    libres = [];
  cajas.forEach((c) => {
    const i = faltan.indexOf(c.botella);
    if (i < 0) libres.push(c);
    else faltan.splice(i, 1);
  });
  libres.forEach((c, i) => (c.botella = faltan[i]));
  return [`Listo, tus ${cajas.length} cajas: ${juntaY(toca.map(([, n, id]) => `${+n || 1} con ${producto(id).n}`))}.`];
}

/* «quita la de regalo», «ya no quiero la personalizada» */
function quitaLaDeTipo(p) {
  const m =
    /^(?:(?:y|ok|no|mejor|bueno|pues|,) )*(?:quit\w*|elimin\w*|borr\w*|saca\w*|ya no quiero|no quiero|sin) (?:la|las|mi|esa) (?:caja )?(?:de |del )?(regalo|normal|sencilla|sin nombre|personalizadas?|con nombre|de nombre|grabada)(?: ?,? (?:me quedo|dejame|y deja|mejor|solo|nada mas|porfa|por favor|ya no)\b.*)?$/.exec(
      p.s,
    );
  if (!m || p.pregunta) return null;
  const tipo = /person|con nombre|de nombre|grab/.test(m[1]) ? 'pers' : 'caja',
    van = Pedido.cajas.filter((c) => c.tipo == tipo);
  if (!van.length || van.length == Pedido.cajas.length) return null;
  van.forEach((c) => Pedido.quitaCaja(c));
  return [`Quité ${van.length} × ${producto(tipo).n}${van[0].texto && van.length == 1 ? ` («${van[0].texto}»)` : ''}.`];
}

/* «quítale el nombre»: es la de regalo otra vez */
function quitaElNombre(p) {
  if (
    p.pregunta ||
    !/^(?:(?:y|ok|no|mejor|bueno|pues|,) )*(?:quita\w*|borra\w*|elimina\w*|ya no (?:le pongas|quiero)|dejal[ao]s?|sin) ?(?:el |los |su |sus |sin )*(?:nombres?|texto|grabado|letras)(?: a la caja| mejor)*$/.test(
      p.s,
    )
  )
    return null;
  const con = Pedido.cajas.filter((c) => c.tipo == 'pers');
  if (!con.length || (con.length > 1 && !/\b(?:los|sus|\w+les|\w+las|nombres)\b/.test(p.s))) return null;
  con.forEach((c) => Object.assign(c, { tipo: 'caja', texto: '' }));
  const menos = producto('pers').$ - producto('caja').$;
  return [
    con.length > 1
      ? `Listo, ${con.length} cajas de regalo, sin nombre: ${$(menos)} menos cada una.`
      : `Listo, sin nombre es la caja de regalo: ${$(menos)} menos.`,
  ];
}

/* lleva una caja con Oro Rosa → «mejor solo la botella de Oro Rosa» */
function soloLaBotella(p) {
  const m =
    /^(?:(?:no|mejor|bueno|ok|siempre|,) )*(?:solo|nada mas|nomas|pura) (?:quiero |dame )?(?:la |una |1 )?botella (?:de |con )?@(plata|oro|rosa)$/.exec(
      p.x,
    );
  const c = m && Pedido.cajas.length == 1 && Pedido.cajas[0];
  if (!c || p.pregunta || METAL.some((k) => Pedido.cuenta(k))) return null;
  Pedido.quitaCaja(c);
  Pedido.pon(m[1], 1);
  return [`Listo, sin caja: 1 × ${producto(m[1]).n}.`];
}

/* una caja dice «Marta» → «es Martha», «es José Luis»: el mismo nombre, bien escrito */
const seParece = (a, b) => {
  const [x, y] = [a, b].map((q) => limpia(q).replace(/[^a-z]/g, ''));
  if (x == y) return a != b;
  if (limpia(b).startsWith(`${limpia(a)} `)) return true; // «Danna» → «Danna Paola»
  if (Math.abs(x.length - y.length) > 2 || Math.min(x.length, y.length) < 3) return false;
  let i = 0,
    j = 0;
  while (i < x.length && x[i] == y[i]) i++;
  while (j < Math.min(x.length, y.length) - i && x[x.length - 1 - j] == y[y.length - 1 - j]) j++;
  return Math.max(x.length, y.length) - i - j <= 2;
};
function bienEscrito(p, frase) {
  const m =
    /^\s*(?:(?:[^,.]{1,8},\s+)?[^,.]{4,40}[,.]\s+(?=[Ee]s\s|\p{Lu}))?(?:(?:[Ee]s|[Ss]e\s+escribe|[Pp]erd[oó]n|[Nn]o|[Mm]ejor|[Dd]igo)\s*,?\s+)*["“«]?(\p{Lu}[\p{L}.]*(?:\s+(?:(?:de|del|la|y)\s+)*\p{Lu}[\p{L}.]*){0,4})["”»]?\s*,?\s*(?:[Mm]ejor)?\s*[.!]*\s*$/u.exec(
      frase,
    );
  const suya =
    m &&
    !p.pregunta &&
    !/(?<!\p{L})(?:la|el)\s+otr[ao](?!\p{L})/iu.test(frase) &&
    Pedido.cajas.filter((c) => c.texto && seParece(c.texto, m[1]));
  if (!suya || suya.length != 1) return null;
  /* «Arq. Tobías Lemus»: el título va con el nombre */
  const titulo_ = new RegExp(`(?<!\\p{L})(${M_TITULO}\\.)\\s*$`, 'u').exec(frase.slice(0, frase.lastIndexOf(m[1]))),
    queda = titulo_ ? `${titulo_[1]} ${m[1]}` : m[1],
    antes = suya[0].texto;
  suya[0].texto = queda;
  return [`Listo, la caja dice «${queda}», ya no «${antes}».`];
}

/* «en vez de Mejor Tío pon Mejor Tito», «donde va Soledad pon Sole», «Dago nomás», «no es ingeniero sino arquitecto: Arq. Nicanor Vidal» */
function otroTexto(p, frase) {
  if (p.pregunta || !Pedido.cajas.some((c) => c.texto) || p.renglones.some((r) => r.claro)) return null;
  const cambio =
    /^\s*(?:en\s+(?:vez|lugar)\s+de|donde\s+(?:va|dice|diga|dec[ií]a)|la\s+que\s+(?:va|dice|diga)(?:\s+a)?|cambia(?:le)?)\s+["“«]?(.{2,40}?)["”»]?\s*,?\s+(?:pon(?:le|ga|gan)?|que\s+(?:ahora\s+)?diga|debe\s+decir|por)\s+["“«]?(\p{Lu}.{1,39}?)["”»]?(?:\s*,\s.*)?\s*[.!]*$/iu.exec(
      frase,
    );
  const pone = (c, b) => {
    const a = c.texto;
    c.texto = comoNombre(b.trim());
    return [`Listo, la caja dice «${c.texto}», ya no «${a}».`];
  };
  if (cambio) {
    const suyas = Pedido.cajas.filter((c) => c.texto && limpia(c.texto) == limpia(cambio[1]));
    return suyas.length == 1 ? pone(suyas[0], cambio[2]) : null;
  }
  /* el mismo nombre con otro título, o más corto */
  /* «en plural, Compañeros de vida» */
  const [final] = frase
    .split(/,\s*/)
    .slice(-1)
    .map((x) => x.replace(/[.!\s]+$/, ''));
  const mal =
    /,/.test(frase) &&
    /^\p{Lu}[\p{L}. ]{2,40}$/u.test(final) &&
    !/\s(?:sin|con|mejor|nom[aá]s|porfa|y\s+ya)(?!\p{L})/iu.test(final)
      ? Pedido.cajas.filter((c) => c.texto && seParece(c.texto, final))
      : [];
  if (mal.length == 1) return pone(mal[0], final);
  const [n, otro] = fichas(frase)
    .filter((x) => x.k == 'nombre' && !new RegExp(`^${M_TITULO}\\.?$`, 'u').test(x.v))
    .map((x) => x.v);
  if (!n || otro || /[?¿]/.test(frase) || lugares(frase).ciudad || frase.trim().split(/\s+/).length > 12) return null;
  const w = (x) =>
    limpia(x)
      .split(' ')
      .filter((q) => q.length > 2);
  const suyas = Pedido.cajas.filter((c) => {
    if (!c.texto || limpia(c.texto) == limpia(n)) return false;
    const [a, b] = [w(c.texto), w(n)];
    return (
      b.filter((q) => a.includes(q)).length > 1 ||
      (a.length == 1 &&
        b.length == 1 &&
        a[0].startsWith(b[0]) &&
        /^\s*\S+(?:\s+(?:nom[aá]s|solo|nada\s+m[aá]s))?\s*[.!]*$/iu.test(frase))
    );
  });
  return suyas.length == 1 ? pone(suyas[0], n) : null;
}
/* «cambie la caja por una botella Oro Rosa suelta» */
function cajaPorBotella(p) {
  const m =
    /^(?:(?:y|no|mejor|ok|,) )*cambi\w* (?:la|mi|una) @(?:caja|pers) (?:por|a) (?:1 |la )?(?:botella )?(?:de )?@(plata|oro|rosa)( suelta| sola)?$/.exec(
      p.x,
    );
  if (!m || p.pregunta || Pedido.cajas.length != 1 || !/botella|suelta|sola/.test(p.s)) return null;
  Pedido.quitaCaja(Pedido.cajas[0]);
  Pedido.pon(m[1], Pedido.cuenta(m[1]) + 1);
  return [`Listo, sin la caja: ahora llevas 1 × ${producto(m[1]).n} suelta.`];
}

/* lleva 3 Oro → «no, mejor que sean 2 y una caja de regalo con Plata»: el pedido, dicho otra vez */
function pedidoDeNuevo(p, frase) {
  const m =
    /^\s*((?:(?:no|mejor|perd[oó]n|digo|bueno|ay|ok|siempre|sabes\s+qu[eé]|entonces|,|\.)\s*,?\s*)+)(?:(?:que\s+)?(?:sean?|ser[ií]an?|son)\s+|quiero\s+|dame\s+|ponme\s+|d[eé]jame\s+)*(.+)$/iu.exec(
      frase,
    );
  if (
    !m ||
    p.pregunta ||
    !/mejor|no|perd|digo/i.test(m[1]) ||
    SE_SUMA.test(p.s.replace(/ en (?:vez|lugar) de (?:la|las|una) (?:cajas?|botellas?)$/, ''))
  )
    return null;
  const lleva = CLASES.filter((k) => cuantosLleva(Pedido.foto(), k));
  const una = lleva.length == 1 && lleva[0] != 'caja' ? { plata: 'Plata', oro: 'Oro', rosa: 'Oro Rosa' }[lleva[0]] : '';
  /* «mejor dos botellas de Oro en vez de la caja» */
  const enVezDe = /\s+en\s+(?:vez|lugar)\s+de\s+(?:la|las|una)\s+(?:cajas?|botellas?)\s*[.!]*$/iu.test(m[2]);
  const dicho = m[2]
    .replace(/\s+en\s+(?:vez|lugar)\s+de\s+(?:la|las|una)\s+(?:cajas?|botellas?)\s*[.!]*$/iu, '')
    .replace(/^(\d{1,2}|una?|dos|tres|cuatro|cinco|seis)(?=\s*(?:,|y\s))/iu, una ? `$1 ${una}` : '$1');
  const nuevo = leeMarco(escritura(dicho));
  if (
    !nuevo ||
    nuevo.extra.length ||
    !nuevo.renglones.every((r) => r.claro) ||
    (nuevo.renglones.length < 2 && !enVezDe)
  )
    return null;
  if (Pedido.cajas.length && !nuevo.renglones.some((r) => esCaja(r.id)) && !enVezDe) return null;
  Pedido.vacia();
  Pedido.aplica({ ...p, s: '', x: '', renglones: nuevo.renglones, otra: 0 });
  return [`Listo, tu pedido ahora es ${enPalabras(Pedido.foto()).replace(/, ([^,]*)$/, ' y $1')}.`];
}

/* quitó las Rosa → «bueno, sí déjame una Rosa» */
function dejameSiempre(p) {
  const m =
    /^(?:(?:bueno|ok|mejor|no|pues|siempre|va|ay|,) )*(?:si )?(?:,? ?)(?:deja\w*|regresa\w*|pon\w*|siempre si|devuelve\w*) (?:si )?(?:la |las |el |(\d+) )?(?:de )?@(plata|oro|rosa)(?: ,)?(?: si| siempre| mejor)*$/.exec(
      p.x,
    );
  if (!m || p.pregunta || Pedido.cuenta(m[2]) || !anterior || !anterior.botellas[m[2]]) return null;
  const n = +m[1] || anterior.botellas[m[2]];
  Pedido.pon(m[2], n);
  return [`Listo, regresé ${n} × ${producto(m[2]).n}.`];
}

/* ── ajustes: «la de regalo con Plata y la otra con Oro», «una Edna y otra Rocío, las dos con Oro» ──
   Se lee como un pedido, pero cada parte señala una caja que ya se lleva y dice qué le toca. */
/* gente de la que se habla: no cambia el pedido */
const M_GENTE =
  /^(?:mama|papa|espos[ao]|suegr[ao]|tia|tio|prim[ao]|amig[ao]|herman[ao]|cunad[ao]|novi[ao]|hij[ao]|abuel[ao]|comadre|compadre|jefe|jefa|soci[ao]|vecin[ao]|ella|ellos)$/;
const seguro_ = (p) => /\b(?:nombre|grab\w*|diga|letras|personaliz\w*)\b/.test(p.s);
const M_NO_ES_AJUSTE =
  /(?<!\p{L})(?:qu[ií]t\p{L}*|s[aá]ca\p{L}*|elimin\p{L}*|cancel\p{L}*|borra\p{L}*|agr[eé]g\p{L}*|s[uú]ma\p{L}*|a[ñn][aá]d\p{L}*|tambi[eé]n|adem[aá]s|aparte|menos|m[aá]s|solo(?!\s+que)|nada|cu[aá]nt\p{L}*|cu[aá]l\p{L}*|c[oó]mo|puede\p{L}*|si\s+la|igual\p{L}*|deja\p{L}*|ya\s+no|no\s+(?:quiero|le|lo|la)|vez|botellas?\s+suelt|quiero\s+(?:otr|un))(?!\p{L})/iu;
function ajustaCajas(p, frase, seguro) {
  const cs = Pedido.cajas;
  if (!cs.length || p.pregunta || /[¿?]/.test(frase)) return null;
  const t = escritura(frase)
    .replace(/(?<!\p{L})(oro|plata)\s+normal(?!\p{L})/giu, '$1       ')
    .replace(
      /^(\s*(?:y\s+)?(?:a\s+)?l[ao]s?\s+(?:de|otr[ao]|caja|del?)\s.*?)\s+(?:tambi[eé]n|tmb|igual)\s*[.!]*$/iu,
      '$1',
    )
    .replace(
      /^\s*(?:(?:no|mejor|pero|siempre|iguales|igual|perd[oó]n|digo|es\s+al\s+rev[eé]s|al\s+rev[eé]s|ok|va|bueno|ay|sale|y|a\s+ver)\s*[,.:]?\s+)+/iu,
      '',
    )
    .replace(/(?<!\p{L})c[aá]mbia(?:l[aeo]s?|le)?(?!\p{L})/giu, ' ')
    .replace(/(?<!\p{L})en\s+(?:lugar|vez)\s+de\s+(?:la\s+|el\s+)?(?:oro\s+rosa|oro|plata|rosa)(?!\p{L})/giu, ' ');
  if (new RegExp(M_QUIEN_COMPRA.source, 'u').test(t) || p.direccion || p.fecha) return null;
  const tapado = lugares(t).resto;
  const l = fichas(t, tapado.length == t.length ? tapado : t).map((x) =>
    x.k == 'w' && cs.some((c) => c.texto && limpia(c.texto) == x.v) ? { ...x, k: 'nombre' } : x,
  );
  const sinTextos = l.reduceRight(
    (q, x) => (/^(?:dice|llama|cita|nombre)$/.test(x.k) ? `${q.slice(0, x.i)} ${q.slice(x.f)}` : q),
    t,
  );
  const nombra = l.some((x) => x.k == 'nombre' && cs.some((c) => c.texto && limpia(c.texto) == limpia(x.v)));
  if (M_NO_ES_AJUSTE.test(nombra ? sinTextos.replace(/(?<!\p{L})(?:tambi[eé]n|tmb)(?!\p{L})/giu, ' ') : sinTextos))
    return null;
  const dichas = new Set(),
    pone = []; // [caja, 'botella' | 'texto' | 'tipo', valor]
  let ref = null,
    senal = 0,
    edPara = null,
    falla = false;
  const senala = (x) => {
    if (!x || !x.length) return (falla = true);
    ref = x;
    senal++;
    x.forEach((c) => dichas.add(c));
    if (edPara) {
      x.forEach((c) => pone.push([c, 'botella', edPara]));
      edPara = null;
    }
  };
  const libres = () => cs.filter((c) => !dichas.has(c));
  const asigna = (que, v) => {
    const a =
      ref ||
      (cs.length == 1 ? cs : null) ||
      (que == 'botella' && Pedido.sinBotella().length ? Pedido.sinBotella() : null) ||
      (que == 'texto' && cs.filter((c) => c.tipo == 'pers' && !c.texto).length == 1
        ? cs.filter((c) => c.tipo == 'pers' && !c.texto)
        : null);
    if (!a) return (falla = true);
    a.forEach((c) => pone.push([c, que, v]));
  };
  for (let i = 0; i < l.length && !falla; i++) {
    const { k, v } = l[i],
      previa = l[i - 1] || { k: '', v: '' },
      sigue = l.slice(i + 1).find((x) => x.k != 'de' && !(x.k == 'w' && M_RELLENO.test(x.v))) || { k: 'fin' },
      conLa = /^(?:la|las|a|mi)$/.test(previa.v) || (previa.k == 'de' && /^(?:la|las)$/.test((l[i - 2] || {}).v));
    if (/^[:,.y?]$/.test(k) || k == 'de' || k == 'con' || k == 'en' || k == 'botella') {
      if (
        /^[,.y]$/.test(k) &&
        !/^(?:edicion|con|dice|cita|llama)$/.test(sigue.k) &&
        pone.length &&
        !(sigue.k == 'nombre' && previa.k == 'nombre') &&
        !(sigue.k == 'nombre' && pone[pone.length - 1][1] == 'tipo')
      )
        ref = null;
    } else if (k == 'para' && !seguro_(p) && (ref || cs).every((c) => c.tipo == 'caja')) {
      /* «una es para Ana y la otra para Beto»: dice para quién es, no que lleve su nombre */
      if (sigue.k != 'nombre') continue;
      (ref || (cs.length == 1 ? cs : [])).forEach((c) => pone.push([c, 'para', sigue.v]));
      if (!ref && cs.length > 1) falla = true;
      i = l.indexOf(sigue);
    } else if (k == 'nombre') {
      const suya = cs.filter(
        (c) => (c.texto && limpia(c.texto) == limpia(v)) || (c.para && limpia(c.para) == limpia(v)),
      );
      if (suya.length) {
        const van =
          /^[,y]$/.test(previa.k) && (l[i - 2] || {}).k == 'nombre' && ref && ref.every((c) => c.texto) ? ref : [];
        senala([...van, ...suya]);
      } else if (/^(?:para|num|otra|pers|orden|dice|,|)$/.test(previa.k) || M_GENTE.test(previa.v)) {
        /* «Lola» a secas no cambia un nombre que ya se había dado */
        if ((ref || cs).every((c) => c.texto) && previa.k != 'dice') falla = true;
        else asigna('texto', v);
      } else falla = true;
    } else if (k == 'dice' || k == 'cita' || k == 'llama') asigna('texto', v);
    else if (k == 'orden' || k == 'ella') {
      /* «él con Plata y ella con Rosa»: por el nombre; si no se sabe, por el orden */
      const suyas = /^(?:la de )?(?:el|ella)$/.test(limpia(l[i].t))
        ? porGenero(cs, k == 'ella', (c) => c.texto || c.para || '')
        : [];
      senala(suyas.length ? suyas : k == 'ella' || v < 0 ? cs.slice(-1) : cs[v] ? [cs[v]] : []);
    } else if (k == 'otra')
      senala(/^l/i.test(l[i].t) || dichas.size ? libres().slice(0, Math.max(v, 1)) : []); // «otra con Plata» es una más
    else if (
      k == 'edicion' &&
      /^(?:para|orden|ella|otra|num)$/.test(sigue.k) &&
      cs.length > 1 &&
      previa.k != 'con' &&
      !(sigue.k == 'num' && !/para/.test(t.slice(l[i].f, sigue.i)))
    )
      edPara = v; // «Oro para dos, Plata para otra»
    else if (k == 'todas') senala(cs.length == v || !v ? [...cs] : []);
    else if (k == 'num' && l[i + 1] && l[i + 1].k == 'de' && (l[i + 2] || {}).k == 'todas') {
      senala(libres().slice(0, v)); // «una de las dos»
      i += 2;
    } else if (k == 'num') {
      if ((edPara || /^(?:con|edicion|dice|nombre|para|cita|pers|llama)$/.test(sigue.k)) && libres().length >= v)
        senala(libres().slice(0, v));
      else falla = true;
    } else if (k == 'caja') {
      if (previa.k == 'num' || previa.k == 'otra') continue;
      if (!ref) senala(v ? [...cs] : cs.length == 1 ? cs : []);
    } else if (k == 'regalo') {
      const deEsas = cs.filter((c) => c.tipo == 'caja');
      if (conLa) senala(deEsas);
      else asigna('tipo', 'caja');
    } else if (k == 'pers') {
      const deEsas = cs.filter((c) => c.tipo == 'pers');
      if (conLa && deEsas.length && deEsas.length < cs.length) senala(deEsas);
      else asigna('tipo', 'pers');
    } else if (k == 'edicion') {
      const deEsas = cs.filter((c) => c.botella == v);
      if (conLa && previa.k == 'de' && /^(?:con|dice|cita|pers|edicion|para)$/.test(sigue.k) && deEsas.length)
        senala(deEsas);
      else asigna('botella', v);
    } else if (k == 'para') continue;
    else if (k == 'w' && (M_RELLENO.test(v) || M_GENTE.test(v))) continue;
    else falla = true;
  }
  if (falla || !pone.length) return null;
  /* dos valores para lo mismo, o todo queda igual: no se entendió */
  const visto = new Map();
  for (const [c, que, v] of pone) {
    if (!visto.has(c)) visto.set(c, {});
    if (visto.get(c)[que] && visto.get(c)[que] != v) return null;
    visto.get(c)[que] = v;
  }
  if (!senal && cs.length > 1 && visto.size != 1 && visto.size != Pedido.sinBotella().length) return null;
  /* antes de la lectura general, solo si dice qué le toca a cada una: «la de regalo con Plata y la otra con Oro» */
  const completa =
    cs.length == 1 &&
    ((pone.some((q) => q[1] == 'texto') && pone.some((q) => q[1] == 'botella') && !cs[0].botella && !cs[0].texto) || // «Leonardo, con la dorada»
      (l.some((x) => x.k == 'caja') && l.some((x) => /^(?:cita|dice)$/.test(x.k)) && cs[0].texto)); // «a la caja ponle "Por más ventas"»
  /* «la personalizada dice Camilo»: la que lleva, no otra */
  const esaMisma =
    senal == 1 &&
    visto.size == 1 &&
    /^(?:(?:y|ok|,) )*(?:a )?la (?:caja )?(?:personaliz\w*|de regalo|grabada|con nombre|de nombre|normal|sencilla)\b/.test(
      p.s,
    ) &&
    [...visto].every(([c, q]) => (!q.texto || !c.texto) && (!q.botella || !c.botella) && !q.tipo);
  if (seguro && !completa && !esaMisma && (senal < 2 || visto.size < cs.length || cs.length < 2)) return null;
  const antes = JSON.stringify(cs);
  const subio = [...visto].filter(([c, q]) => c.tipo == 'caja' && (q.texto || q.tipo == 'pers')).length;
  visto.forEach((q, c) => {
    if (q.botella) c.botella = q.botella;
    if (q.para) c.para = q.para;
    if (q.texto) Object.assign(c, { texto: comoNombre(limpiaGrabado(q.texto).texto), tipo: 'pers' });
    if (q.tipo) Object.assign(c, { tipo: q.tipo }, q.tipo == 'caja' ? { texto: '' } : {});
  });
  if (JSON.stringify(cs) == antes) return null;
  const dePara = [...visto].filter(([, q]) => q.para && !q.botella && !q.texto).length;
  if (dePara == visto.size)
    return [
      `Anotado: ${juntaY([...visto.keys()].map((c) => `una para ${c.para}`))}. Si quieres que ${dePara > 1 ? 'cada caja diga su' : 'diga el'} nombre, dime «con nombre»: ${cobraMas(dePara)}.`,
    ];
  const van = [...visto.keys()].map((c) => ({ tipo: c.tipo, ed: c.botella, dice: c.texto }));
  return [
    `Listo: ${describe(van).replace(/^1 × (Caja|Caja)/, 'tu caja va así: 1 × $1')}.${subio ? ` Con nombre ${subio > 1 ? 'son' : 'es'} ${cobraMas(subio)}.` : ''}`,
  ];
}

/* lleva una caja para Raquel → «otra igual para Miriam», «faltó la de Germán, con Plata», «mi hermana también quiere una…» */
function otraCajaPara(p, frase) {
  const cs = Pedido.cajas;
  if (!cs.length || p.pregunta) return null;
  const t = escritura(frase);
  if (
    !/(?<!\p{L})(?:otras?|falt[oóa]\p{L}*\s+(?:la|una)|tambi[eé]n\s+(?:quiere|una|otra)|quiere\s+(?:una|otra)|una\s+(?:m[aá]s|igual)|se\s+suma|se\s+me\s+(?:pas[oó]|olvid[oó])|igual(?:es|itas?)?)(?!\p{L})/iu.test(
      t,
    ) ||
    /(?<!\p{L})(?:la\s+otra|quit|cambi|mejor|en\s+vez|en\s+lugar|suelta|botellas|cajas|l[ao]s\s+(?:dos|tres|\d)|todas|ambas)/iu.test(
      t,
    )
  )
    return null;
  const l = fichas(
      t.replace(/(?<!\p{L})igual(?:es|itas?)?(?!\p{L})(?!\s+(?:que|a)\s)/giu, (q) => ' '.repeat(q.length)),
    ),
    raro = l.some(
      (x) =>
        x.k == 'w' &&
        !M_RELLENO.test(x.v) &&
        !/^(?:suma|paso|olvido|gerente|hermana|hermano|mama|papa|esposa|esposo|suegr[ao]|ti[ao]|prim[ao]|amig[ao]|quiere|falt\w+|mi|pero|esa|comadre|compadre|jefe|jefa|cunad[ao]|novi[ao]|hij[ao]|abuel[ao])$/.test(
          x.v,
        ),
    ),
    dice = l.filter((x) => /^(?:nombre|dice|cita|llama)$/.test(x.k)),
    eds = l.filter((x) => x.k == 'edicion');
  /* tiene cajas sin nombre: «otra que diga Papá» puede ser una de esas */
  const suma =
    /(?<!\p{L})(?:agr[eé]g|s[uú]ma|tambi[eé]n|aparte|quiere|falt|igual|una\s+m[aá]s|adem[aá]s|otra\s+(?:caja|para)|pero)/iu.test(
      t,
    );
  if (!suma && cs.some((c) => !c.texto)) return null;
  const n = Math.max(1, ...l.filter((x) => x.k == 'otra').map((x) => x.v));
  if (raro || dice.length != 1 || eds.length > 1 || cs.some((c) => c.texto && limpia(c.texto) == limpia(dice[0].v)))
    return null;
  const modelo = cajaTocada || cs[cs.length - 1],
    tipo = modelo.tipo == 'pers' || dice[0].k != 'nombre' || l.some((x) => x.k == 'pers') ? 'pers' : 'caja',
    ed = eds.length ? eds[0].v : modelo.botella; // «otra» es como la anterior
  Pedido.aplica({
    ...p,
    s: '',
    x: '',
    texto: '',
    otra: 0,
    renglones: [
      {
        ...uno(tipo, n),
        mas: true,
        botellas: ed ? Array(n).fill(ed) : [],
        textos: tipo == 'pers' ? Array(n).fill(dice[0].v) : [],
      },
    ],
  });
  return [
    `Agregué ${n > 1 ? '' : 'otra: '}${describe(Array(n).fill({ tipo, ed, dice: tipo == 'pers' ? dice[0].v : '' }))}.`,
  ];
}

/* lleva 2 cajas iguales → «solo una, la otra ya no» */
function soloTantas(p) {
  const m =
    /^(?:(?:no|mejor|bueno|ok|siempre|,) )*(?:solo|nada mas|nomas|deja\w*|quiero solo) (?:quiero )?(\d+)(?: ,? ?(?:la|las) otras? (?:ya )?no| nada mas| nomas)?$/.exec(
      p.x,
    );
  const cs = Pedido.cajas;
  if (!m || p.pregunta || cs.length < 2 || METAL.some((k) => Pedido.cuenta(k)) || +m[1] >= cs.length || !+m[1])
    return null;
  if (new Set(cs.map((c) => [c.tipo, c.botella, c.texto].join())).size > 1) return null;
  const quita = cs.slice(+m[1]);
  quita.forEach((c) => Pedido.quitaCaja(c));
  return [
    `Listo, te quedas con ${m[1]}: ${describe(Pedido.cajas.map((c) => ({ tipo: c.tipo, ed: c.botella, dice: c.texto })))}.`,
  ];
}

/* lleva botellas y cajas → «cancela las botellas, solo la caja» */
function quitaBotellas(p) {
  if (p.pregunta || !Pedido.cajas.length || /@(?:plata|oro|rosa)/.test(p.x)) return null;
  if (
    !/\b(?:quita|cancela|elimina|borra|saca|ya no quiero|no quiero|sin)\w* (?:las |la )?botellas?(?: sueltas?)?\b(?!.*\bcon\b)/.test(
      p.s,
    )
  )
    return null;
  const van = METAL.filter((k) => Pedido.cuenta(k));
  if (!van.length) return null;
  const quite = van.map((k) => `${Pedido.cuenta(k)} × ${producto(k).n}`);
  van.forEach((k) => Pedido.pon(k, 0));
  return [`Quité ${juntaY(quite)}. ${Pedido.cajas.length > 1 ? 'Tus cajas se quedan' : 'Tu caja se queda'}.`];
}

/* lleva 6 Plata → «completa la docena con Oro» */
function unaMenosDeCada(p) {
  if (
    p.pregunta ||
    !/^(?:(?:y|ok|mejor|no) )*(?:quita\w*|baja\w*) (?:1|una) (?:a|de) cada (?:una|1)$/.test(
      numeros(p.s).replace(/ +/g, ' ').trim(),
    )
  )
    return null;
  const van = METAL.filter((k) => Pedido.cuenta(k));
  if (!van.length || Pedido.cajas.length) return null;
  van.forEach((k) => Pedido.pon(k, Pedido.cuenta(k) - 1));
  return [`Quité una de cada: quedan ${enPalabras(Pedido.foto()).replace(/, ([^,]*)$/, ' y $1') || 'ninguna'}.`];
}
function completaLaDocena(p) {
  const m =
    /^(?:(?:y|ok|mejor|pues) )*(?:completa\w*|cierra\w*|llega\w* a) (?:a )?(?:la |las |el )?(\d+) (?:piezas |botellas )?(?:con|de) (?:la )?@(plata|oro|rosa)$/.exec(
      p.x.replace(/\s+/g, ' '),
    );
  const n = m && +m[1] - Pedido.piezas();
  if (!m || n < 1) return null;
  Pedido.pon(m[2], Pedido.cuenta(m[2]) + n);
  return [`Agregué ${n} × ${producto(m[2]).n} para completar ${m[1]} piezas.`];
}

/* «otra igual de cada cosa», «lo mismo otra vez» */
function otroTanto(p) {
  if (
    p.pregunta ||
    !/^(?:(?:y|dame|quiero|agrega\w*|pon\w*|ok) )*(?:otra (?:igual )?de cada (?:cosa|una|1)|lo mismo (?:otra vez|de nuevo)|otro tanto igual|el doble de todo)(?: porfa| por favor)?$/.test(
      p.s.replace(/ ,/g, ''),
    )
  )
    return null;
  const f = Pedido.foto();
  METAL.forEach((k) => f.botellas[k] && Pedido.pon(k, 2 * f.botellas[k]));
  const cajas = f.cajas.map((c) => ({ ...c }));
  Pedido.restaura({ ...Pedido.foto(), cajas: [...f.cajas, ...cajas] });
  return [`Agregué lo mismo otra vez: ${enPalabras(f).replace(/, ([^,]*)$/, ' y $1')}.`];
}

/* lleva 4 Oro → «hubo recorte, mejor la mitad» */
function mejorLaMitad(p) {
  if (
    p.pregunta ||
    p.renglones.length ||
    !/^(?:.{0,45} )?(?:mejor |solo |nada mas |nomas |deja\w* |que sea )*(?:a )?la mitad(?: mejor| nada mas| nomas| porfa)*$/.test(
      p.s.replace(/ ,/g, ''),
    )
  )
    return null;
  const sueltas = METAL.filter((k) => Pedido.cuenta(k)),
    n = sueltas.length == 1 && !Pedido.cajas.length ? Pedido.cuenta(sueltas[0]) : 0;
  if (!n || n % 2) return null;
  Pedido.pon(sueltas[0], n / 2);
  return [`Listo, la mitad: ${n / 2} × ${producto(sueltas[0]).n}.`];
}

/* lleva 4 Oro → «y de Plata ponme la mitad de eso» */
function unaDeEllas(p) {
  /* «una de ellas con Plata», «que cuatro sean con Oro», «que dos de esas ocho sean Oro Rosa» */
  const m =
    /^(?:(?:y|ok|que|mejor|pero|entonces|,) )*(\d+) (?:de (?:ellas|esas|las cajas|las botellas|(?:las|esas) (\d+)) ?)?(?:que )?(cajas |botellas )?(sean? |vayan? |va |van |llev\w+ |tengan? |mejor )?(?:con |de |en )?(?:la )?@(plata|oro|rosa)(?: ?,? ?(?:porfa|por favor|mejor))*$/.exec(
      p.x.replace(/\s+/g, ' '),
    );
  if (
    !m ||
    p.pregunta ||
    (!/ de (?:ellas|esas|las) /.test(p.x) && !(m[4] && /^(?:(?:y|ok|mejor|pero|entonces|,) )*que /.test(p.x)))
  )
    return null;
  const n = +m[1],
    ed = m[5],
    cs = Pedido.cajas,
    sueltas = METAL.filter((k) => k != ed && Pedido.cuenta(k)),
    todas = METAL.reduce((a, k) => a + Pedido.cuenta(k), 0);
  const libres = cs.filter((c) => c.botella != ed),
    iguales = new Set(cs.map((c) => c.texto)).size == 1 || !cs.some((c) => c.texto);
  const deCajas = cs.length > n && libres.length >= n && !/botella/.test(m[3] || '') && (!m[2] || +m[2] == cs.length),
    deSueltas =
      sueltas.length == 1 &&
      Pedido.cuenta(sueltas[0]) >= n &&
      !/caja/.test(m[3] || '') &&
      (!m[2] || +m[2] == todas || +m[2] == Pedido.cuenta(sueltas[0]));
  if (deCajas == deSueltas) return null;
  if (deSueltas) {
    Pedido.pon(sueltas[0], Pedido.cuenta(sueltas[0]) - n);
    Pedido.pon(ed, Pedido.cuenta(ed) + n);
    return [`Cambié ${n} × ${producto(sueltas[0]).n} por ${n} × ${producto(ed).n}.`];
  }
  if (!iguales) return null; // cada una dice algo distinto: falta saber cuál
  libres.slice(-n).forEach((c) => (c.botella = ed));
  return [`Listo, ${n == 1 ? 'una de tus cajas va' : `${n} de tus cajas van`} con ${producto(ed).n}.`];
}
/* «intercambia las botellas», «al revés las botellas»: dos cajas, y cada una se lleva la de la otra */
function cruzaBotellas(p) {
  const cs = Pedido.cajas;
  if (
    p.pregunta ||
    cs.length != 2 ||
    !cs.every((c) => c.botella) ||
    cs[0].botella == cs[1].botella ||
    !/^(?:(?:no|mejor|perdon|es|ay|van|y|,) ?)*(?:(?:inter)?cambi\w*|cruz\w*|volte\w*|invier\w*|al reves)(?: (?:entre ellas|al reves|las botellas|de caja|las|mejor|una por otra))*$/.test(
      p.s,
    ) ||
    !/inter|cruz|volte|invier|reves|una por otra/.test(p.s)
  )
    return null;
  [cs[0].botella, cs[1].botella] = [cs[1].botella, cs[0].botella];
  return [
    `Listo, al revés: ${juntaY(cs.map((c, i) => `${c.texto || c.para ? `«${esc(c.texto || c.para)}»` : i ? 'la otra' : 'una'} con ${producto(c.botella).n}`))}.`,
  ];
}
/* «quítales el Don y el Doña», «bórrale lo de compadre, nomás Efrén»: solo una palabra de lo grabado */
function quitaDelTexto(p, frase) {
  const m =
    /^\s*(?:(?:no|mejor|y|ay|porfa|perd[oó]n|oye|bueno)\s*,?\s+)*(?:(?:qu[ií]ta|b[oó]rra|elim[ií]na|s[aá]ca)(?:les?|me)|sin)\s+(?:(?:lo\s+de|el|la|al?)\s+)?["“«]?(\p{L}+)["”»]?(?:\s+(?:y|e)\s+(?:(?:lo\s+de|el|la|al?)\s+)?["“«]?(\p{L}+)["”»]?)?\s*(?:,.*)?[.!]*$/iu.exec(
      frase,
    );
  if (!m || p.pregunta) return null;
  const fuera = [m[1], m[2]].filter(Boolean).map(limpia);
  const suyas = Pedido.cajas.filter((c) => {
    const w = limpia(c.texto || '').split(' ');
    return w.length > 1 && w.some((q) => fuera.includes(q)) && !w.every((q) => fuera.includes(q));
  });
  if (!suyas.length || fuera.some((q) => !suyas.some((c) => limpia(c.texto).split(' ').includes(q)))) return null;
  suyas.forEach(
    (c) =>
      (c.texto = c.texto
        .split(/\s+/)
        .filter((q) => !fuera.includes(limpia(q)))
        .join(' ')),
  );
  return [`Listo, ahora ${suyas.length > 1 ? 'dicen' : 'dice'} ${juntaY(suyas.map((c) => `«${esc(c.texto)}»`))}.`];
}
/* todas dicen lo mismo y lo corrige: cambia en todas */
function textoDeTodas(p, frase) {
  const cs = Pedido.cajas.filter((c) => c.texto),
    m = /^\s*(?:mejor\s+)?(todas\s+)?(?:que\s+digan?)\s+["“«]?([^"”»]{2,40}?)["”»]?\s*[.!]*$/iu.exec(frase);
  if (
    !m ||
    p.pregunta ||
    cs.length < 2 ||
    new Set(cs.map((c) => limpia(c.texto))).size > 1 ||
    !(m[1] || casiIgual(cs[0].texto, m[2]))
  )
    return null;
  const antes = cs[0].texto;
  cs.forEach((c) => (c.texto = m[2].trim()));
  return [`Listo, las ${cs.length} cajas dicen «${esc(cs[0].texto)}», ya no «${esc(antes)}».`];
}
/* «suba las cajas a 3»: iguales a las que lleva */
function tantasCajas(p) {
  const m =
    /^(?:(?:y|ok|mejor|,) )*(?:sub\w*|baj\w*|deja\w*|pon\w*|aument\w*|que sean) (?:a )?(?:las )?@(caja|pers)s? (?:a |en )?(\d+)$/.exec(
      p.x,
    ) ||
    /^(?:las )?@(caja|pers) que sean (\d+)$/.exec(p.x) ||
    (METAL.every((k) => !Pedido.cuenta(k)) &&
      /^()(?:mejor|solo|nada mas|nomas|deja\w*) (?:solo |nada mas )?(\d+)(?: sol[ao]s?| solit[ao]s?| nada mas| nomas)?$/.exec(
        p.x,
      ));
  const cs = Pedido.cajas,
    n = m ? +m[2] : 0;
  if (
    !m ||
    p.pregunta ||
    !cs.length ||
    n < 1 ||
    n > TOPE ||
    cs.some((c) => c.tipo != cs[0].tipo || c.botella != cs[0].botella || c.texto != cs[0].texto)
  )
    return null;
  if (n > cs.length) Pedido.restaura({ ...Pedido.foto(), cajas: Array.from({ length: n }, () => ({ ...cs[0] })) });
  else [...cs].slice(n).forEach((c) => Pedido.quitaCaja(c));
  return [`Listo, ${n} × ${producto(Pedido.cajas[0].tipo).n}, ${n > 1 ? 'iguales' : 'nada más'}.`];
}
/* «y me quedo nada más con las botellas» */
function soloLasBotellas(p) {
  if (p.pregunta || !Pedido.cajas.length || !METAL.some((k) => Pedido.cuenta(k))) return null;
  if (
    !/\b(?:me quedo|dejame|quiero|dejalo)\w* (?:nada mas |solo |nomas |solamente )?(?:con )?(?:las |puras )botellas?\b(?! de)|\bl[ao]s? cajas? (?:la |las )?(?:dejamos|dejo|dejemos) para (?:otra|despues|luego)/.test(
      p.s,
    )
  )
    return null;
  const n = Pedido.cajas.length;
  [...Pedido.cajas].forEach((c) => Pedido.quitaCaja(c));
  return [`Listo, quité ${n > 1 ? `las ${n} cajas` : 'la caja'}. Las botellas se quedan.`];
}
/* acaba de elegir la botella de una caja: «la otra también, con el nombre Ingrid» */
function laOtraTambien(p) {
  const falta = Pedido.sinBotella();
  if (p.pregunta || falta.length != 1 || !cajaTocada || !cajaTocada.botella || cajaTocada == falta[0]) return null;
  if (!/^(?:(?:y|ok|,) )*(?:a )?la otra (?:tambien|igual|lo mismo)\b/.test(p.s) || /@(?:plata|oro|rosa)/.test(p.x))
    return null;
  falta[0].botella = cajaTocada.botella;
  if (p.textos.length == 1) Object.assign(falta[0], { tipo: 'pers', texto: p.textos[0] });
  return [
    `Listo, la otra también con ${producto(falta[0].botella).n}${p.textos.length == 1 ? `, y dice «${p.textos[0]}»` : ''}.`,
  ];
}
function laMitadDeEso(p) {
  const m =
    /^(?:(?:y|ok|va|,) )*(?:de |la )?@(plata|oro|rosa) (?:(?:pon|da|manda|agrega|quiero|que sea|sea)\w* )?(?:la )?mitad(?: de es[ao]s?| de las otras)?$/.exec(
      p.x,
    ) ||
    /^(?:(?:y|ok|va|agrega|pon\w*|da\w*|manda\w*|,) )+(?:la )?mitad (?:de es[ao]s? )?(?:de|en) @(plata|oro|rosa)$/.exec(
      p.x,
    );
  const base = METAL.filter((k) => Pedido.cuenta(k) && (!m || k != m[1]));
  if (!m || p.pregunta || base.length != 1 || Pedido.cuenta(m[1]) || Pedido.cuenta(base[0]) % 2) return null;
  const n = Pedido.cuenta(base[0]) / 2;
  Pedido.pon(m[1], n);
  return [`Agregué ${n} × ${producto(m[1]).n}, la mitad de las ${producto(base[0]).n}.`];
}

/* «otra igualita», «una más de esas»: la última que se tocó */
function otraIgualita(p) {
  const gente =
    /^(?:(?:y|oye|tambien|que|,) )*(?:(?:para|a) )?(?:mi \w+|ella|el) (?:tambien )?(?:quiere|se antojo|pide|pidio) (?:1|una|otra)(?: tambien)?(?: ?,)?(?: igual| de esas| como esa| tambien)*$/.test(
      p.x,
    );
  const ultima = METAL.find((k) => k == Pedido.ultimo && Pedido.cuenta(k));
  if (gente && !p.pregunta && ultima) {
    Pedido.pon(ultima, Pedido.cuenta(ultima) + 1);
    return [`Agregué otra igual: 1 × ${producto(ultima).n}.`];
  }
  if (gente && !p.pregunta) p = { ...p, x: 'otra igual' };
  const m =
    /^(?:(?:y|dame|quiero|agrega\w*|pon\w*|ok|tambien) )*(?:otra(?:s (\d+))?|1 mas) (?:@caja |@pers )?(?:igualita|identica|igual|de esas|de las mismas)s?(?: porfa| por favor)?$/.exec(
      p.x,
    );
  if (!m || p.pregunta || !Pedido.piezas()) return null;
  const n = +m[1] || 1,
    c =
      cajaTocada ||
      ((/@(?:caja|pers)/.test(p.x) || METAL.every((k) => !Pedido.cuenta(k))) && Pedido.cajas[Pedido.cajas.length - 1]);
  if (!c) return null;
  Pedido.aplica({
    ...p,
    s: '',
    x: '',
    texto: '',
    otra: 0,
    renglones: [
      {
        ...uno(c.tipo, n),
        mas: true,
        botellas: c.botella ? Array(n).fill(c.botella) : [],
        textos: c.texto ? Array(n).fill(c.texto) : [],
      },
    ],
  });
  return [`Agregué otra igual: ${describe(Array(n).fill({ tipo: c.tipo, ed: c.botella, dice: c.texto }))}.`];
}

/* «cámbiale la botella a Oro Rosa» y lleva dos cajas distintas: falta saber a cuál */
function aCualCaja(c) {
  const { p } = c,
    m = /^(?:(?:y|no|mejor|ok|,) )*(?:cambia\w*|pon\w*) la botella (?:a|por|de|con) (?:la )?@(plata|oro|rosa)$/.exec(
      p.x,
    ),
    cs = Pedido.cajas;
  if (
    !m ||
    p.pregunta ||
    cs.length < 2 ||
    cs.length > 4 ||
    new Set(cs.map((q) => q.texto || q.para || q.botella)).size < cs.length
  )
    return null;
  const ed = producto(m[1]).n;
  return {
    t: [`¿A cuál caja le pongo la ${ed}?`],
    q: [
      ...cs
        .filter((q) => q.botella != m[1])
        .map((q) => `La ${q.texto || q.para ? `de ${q.texto || q.para}` : `de ${producto(q.botella).n}`} con ${ed}`),
      `${cs.length == 2 ? 'Las dos' : 'Todas'} con ${ed}`,
    ].slice(0, 4),
  };
}

/* dos cajas con nombre y sin botella: «una con Oro». ¿Cuál? */
function cualDeLasDos({ p }) {
  const m = /^(?:(?:y|ok|va|,) )*(?:1|una) (?:con |de |en )(?:la )?@(plata|oro|rosa)$/.exec(p.x),
    cs = Pedido.sinBotella();
  if (
    !m ||
    p.pregunta ||
    cs.length < 2 ||
    cs.length > 4 ||
    cs.some((c) => !c.texto) ||
    new Set(cs.map((c) => c.texto)).size < cs.length
  )
    return null;
  const con = producto(m[1]).n;
  return { t: [`¿Cuál lleva la ${con}?`], q: cs.map((c) => `La de ${c.texto} con ${con}`) };
}

/* «y de las dos de Oro, cambia una a Oro Rosa» */
function unaDeEsasA(p) {
  const m =
    /^(?:(?:y|ok|mejor|,) )*(?:de |a )(?:las |mis )?(?:\d+ )?(?:cajas |botellas )?(?:de |con )?@(plata|oro|rosa) ?,? (?:cambia\w*|pasa\w*|pon\w*|haz\w*) (\d+) (?:a|por|con|de|en) (?:la )?@(plata|oro|rosa)$/.exec(
      p.x.replace(/\s+/g, ' '),
    );
  if (!m || p.pregunta || m[1] == m[3]) return null;
  const n = +m[2],
    cs = Pedido.cajas.filter((c) => c.botella == m[1]);
  if (Pedido.cuenta(m[1]) >= n && !cs.length) {
    Pedido.pon(m[1], Pedido.cuenta(m[1]) - n);
    Pedido.pon(m[3], Pedido.cuenta(m[3]) + n);
  } else if (!Pedido.cuenta(m[1]) && cs.length >= n) cs.slice(-n).forEach((c) => (c.botella = m[3]));
  else return null;
  return [`Listo, ${n > 1 ? `${n} pasaron` : 'una pasó'} de ${producto(m[1]).n} a ${producto(m[3]).n}.`];
}
/* pidió «2 cajas» y aclara: «una de regalo y una con nombre» */
function deCualesCajas(p) {
  const de =
      '(?:cajas? )?(?:de )?(@caja|normal|sencilla|sin nombre|de regalo|con (?:el |su )?nombre|@pers|grabada|con letras)(?:e?s)?',
    m = new RegExp(
      `^(?:(?:que|sean|serian|son|pues|ok|,|quiero|la|una) )*?(\\d+ )?${de} y (?:la otra |(?:otr[ao]s? )?(\\d+ )?)${de}$`,
    ).exec(p.x),
    cs = Pedido.cajas;
  if (!m || p.pregunta || cs.length < 2 || cs.some((c) => c.texto)) return null;
  const pers = (x) => /^(?:con|@pers|grab)/.test(x),
    a = +(m[1] || 1),
    b = m[3] ? +m[3] : / y la otra /.test(p.x) ? cs.length - a : 1;
  if (a + b != cs.length || pers(m[2]) == pers(m[4])) return null;
  const n = pers(m[2]) ? a : b;
  cs.forEach((c, i) => (c.tipo = i >= cs.length - n ? 'pers' : 'caja'));
  return [`Listo: ${describe(cosasDe({ botellas: { plata: 0, oro: 0, rosa: 0 }, cajas: cs }))}.`];
}
/* «mejor todo en Oro, la caja y las sueltas» */
function todoEn(p) {
  const m = /^(?:(?:no|mejor|ok|y|que|sea|,) )*tod[oa]s? (?:en|con|de) (?:la )?@(plata|oro|rosa)(?: ?,.*)?$/.exec(p.x);
  if (
    !m ||
    p.pregunta ||
    !Pedido.piezas() ||
    /@/.test(p.x.slice(p.x.indexOf(`@${m[1]}`) + 1).replace(/@(?:caja|pers)/g, ''))
  )
    return null;
  const n = METAL.reduce((a, k) => a + Pedido.cuenta(k), 0);
  METAL.forEach((k) => Pedido.pon(k, k == m[1] ? n : 0));
  Pedido.cajas.forEach((c) => (c.botella = m[1]));
  return [`Listo, todo con ${producto(m[1]).n}.`];
}
/* corrige.js ya contó: hay un nombre para cada caja, en el orden en que las pidió */
function unNombrePorCaja(p, frase) {
  const m = /^nombres para mis cajas: (.+)$/u.exec(frase),
    l = m && m[1].split('; ');
  if (!l || l.length != Pedido.cajas.length) return null;
  const mas = Pedido.cajas.filter((c) => c.tipo == 'caja').length;
  Pedido.cajas.forEach((c, i) => Object.assign(c, { tipo: 'pers', texto: l[i] }));
  return [
    `Listo, un nombre en cada caja: ${juntaY(Pedido.cajas.map((c) => `«${esc(c.texto)}»${c.botella ? ` con ${producto(c.botella).n}` : ''}`))}.${mas ? ` Ahora son personalizadas: ${$(producto('pers').$ - producto('caja').$)} más cada una.` : ''}`,
  ];
}
const CAMBIOS_DE_CAJA = [
  unNombrePorCaja,
  deCualesCajas,
  todoEn,
  unaDeEsasA,
  (p, frase) => ajustaCajas(p, frase, true),
  soloTantas,
  quitaBotellas,
  unaMenosDeCada,
  completaLaDocena,
  cruzaBotellas,
  quitaDelTexto,
  textoDeTodas,
  tantasCajas,
  soloLasBotellas,
  laOtraTambien,
  laMitadDeEso,
  mejorLaMitad,
  otroTanto,
  otraIgualita,
  otraCajaPara,
  dejameSiempre,
  hazPersonalizada,
  ponlasEnCaja,
  otroReparto,
  quitaLaDeTipo,
  quitaElNombre,
  soloLaBotella,
  bienEscrito,
  otroTexto,
  cajaPorBotella,
  pedidoDeNuevo,
];

/* ── estaba viendo las cajas y pide corto: «quiero 2», «una con Oro», «me llevo dos, una con Oro y otra con Plata» ── */
function deLasCajas({ p, antes }) {
  if (antes.vio && /^(?:y )?(?:en |a )?cuanto (?:cuesta|vale|sale|es)(?: es[ao]| la caja| una)?$/.test(p.s))
    return cotiza({ ...p, renglones: [uno(antes.vio)] });
  if (!(antes.cajas || antes.vio) || p.pregunta || p.textos.length || /@(?:caja|pers)/.test(p.x)) return null;
  if (antes.nombres || antes.orden || antes.accion || antes.cuantas) return null;
  if (/\b(?:botellas?|suelt\w*|sol[ao]s?|sin caja|no)\b/.test(p.s)) return null;
  const partes = [...p.x.matchAll(/(?:\b(\d+|otra) )?con (?:la )?(?:botella (?:de )?)?@(plata|oro|rosa)\b/g)];
  const resto = p.x.replace(/(?:\b(?:\d+|otra) )?con (?:la )?(?:botella (?:de )?)?@(?:plata|oro|rosa)\b/g, ' ');
  const lleva = [...resto.matchAll(/\b\d+\b/g)].map((m) => +m[0]);
  const sobra_ = resto
    .replace(
      /\b(?:\d+|quiero|quisiera|dame|deme|me|llevo|das|manda\w*|pon\w*|agrega\w*|necesito|ocupo|voy|a|querer|serian?|entonces|pues|ok|va|bueno|si|y|porfa|por|favor|gracias|nada|mas|para|empezar|de|esas?)\b|,/g,
      ' ',
    )
    .trim();
  if (sobra_ || lleva.length > 1 || (!partes.length && !lleva.length)) return null;
  const botellas = partes.flatMap(([, n, id]) => Array(+n || 1).fill(id)),
    n = lleva[0] || botellas.length;
  if (!n || n > TOPE || (botellas.length && botellas.length != n && botellas.length != 1)) return null;
  const eds = !botellas.length ? [] : botellas.length == n ? botellas : Array(n).fill(botellas[0]);
  if (antes.vio) return agrega(p, [{ ...uno(antes.vio, n), botellas: eds }]);
  const iguales = new Set(eds).size == 1,
    con = !eds.length
      ? ''
      : iguales
        ? ` con ${producto(eds[0]).n}`
        : `, ${juntaY([...new Set(eds)].map((k) => `${eds.filter((q) => q == k).length} con ${producto(k).n}`))}`;
  hilo = { cajas: true, cuantas: n, ...(eds.length ? { eds: iguales ? [eds[0]] : eds } : {}) };
  return {
    t: [`${n > 1 ? `Van ${n} cajas` : 'Va una caja'}${con}. ¿De cuál?`],
    c: ['regalo'],
    q: ['caja', 'pers'].map((k) => `${n} ${enPlural(k, n)}${con}`),
  };
}
