/* ───────── 6. Cambios: corregir lo que ya se lleva ─────────
   `cambia(p, frase)` compara la frase con patrones completos. Si uno encaja, cambia el pedido y dice qué hizo;
   si huele a cambio pero no encaja con ninguno, devuelve { duda } y el pedido no se toca. */

const HUELE_A_CAMBIO = frases(
  String.raw`quit\w*|borr\w*|elimin\w*|sac(ar?|ame|al[ao]s?)|retir\w*|cancel\w*|vaci\w*|olvid\w*|cambi\w*`,
  String.raw`mejor|solo|solamente|unicamente|nomas|nada mas|menos|excepto|salvo`,
  String.raw`ya no|no quiero|en vez|en lugar|corrig\w*|corrij\w*|equivoq\w*|perdon|que sean?`,
  String.raw`deja\w*|todas?|todos|normal|sencilla|sin personali\w*|prefiero|mas bien|en (una |la )?(caja|estuche)`,
  String.raw`iguales|con nombre y|duplic\w*|el doble|sea|sub[ea](l[eao]s?)?|baj[ea](l[eao]s?)?|apellido|ponle|digo|espera\w*|eran?|pur[ao]s?|suelt[ao]s?`,
  String.raw`(?:regres|vuelv)\w* a|mal escrit\w*|siempre no|reinici\w*|empe[zc]\w*|empiez\w*|volv\w* a empezar`,
);
const HUELE_ADEMAS =
  /^no\b|^x ?\d+$|\b(la|las|lo|los) (quiero|prefiero) (con|de)\b|\b(la|las) (quiero|prefiero|ocupo|necesito) (mejor )?personali|\b(agrega|pon)\w* (una? )?(caja|estuche)( personali\w*| de regalo)? a (una?|la|las|tod[ao]s?|\d+|dos)\b/;
const hueleACambio = (s) => HUELE_A_CAMBIO.test(s) || HUELE_ADEMAS.test(s);
/* habla de una caja por su nombre: «a la de Ana ponle plata», «la de Ana que diga Anita» */
const HABLA_DE_UNA =
  /\bse escribe\b|\b(primera|segunda|tercera|cuarta|ultima)\b|\b(la|el|a|que) (de|diga|lleve)\b|\bdiga\b|\b(la fecha|el ano)\b/;
const RELLENO =
  /^(?:(?:va|ok|si|,) )+|\b(porfa(vor)?|por favor|gracias|oye|ah|ay|la vdd|la verdad|perdon|disculpa|espera\w*|era|eran|digo|es|esta|aparte|bueno|pues|ok|entonces|mi|pedido|quiero|quisiera|prefiero|mas bien|creo que|creo|me|nos|botellas?|piezas?|mezcal(es)?|edicion|de|del|la|el|las|los|que|dame|deme|una? (?=menos))\b|,/g;

/* la frase de cambio con pocas palabras: quita · cambia · mejor · solo · menos · eso */
const enCorto = (x) =>
  x
    .replace(/\b(ya no|no) (quiero|me (des|mandes|pongas|agregues)|necesito|le pongas)\b/g, ' quita ')
    .replace(/\bya no\b/g, ' quita ')
    .replace(/\b(quit|borr|elimin|sac|retir|cancel|olvid)(\w*)/g, (_, r, fin) =>
      /l[ao]s?$/.test(fin) ? ' quita eso ' : ' quita ',
    )
    .replace(/\bcambi(\w*)/g, (_, fin) => (/l[ao]s?$/.test(fin) ? ' cambia eso ' : ' cambia '))
    .replace(/\b(nada mas|nomas|solamente|unicamente|solito)\b/g, ' solo ')
    .replace(/\bpor otr[ao]s?\b/g, ' por ')
    .replace(/\b(sub|baj)(?:e|a)(?:l[eao]s?)?\b/g, (_, r) => (r == 'sub' ? ' sube ' : ' baja '))
    .replace(/\b(excepto|salvo)\b/g, ' menos ')
    .replace(/\b(corrig|corrij|equivoq)\w*/g, ' ')
    .replace(/\b(que )?sean?\b/g, ' sean ')
    .replace(/\bpon(le|me|les)?\b/g, ' pon ')
    .replace(/\bquitale (\d+) a\b/g, ' quita $1 ')
    .replace(/\b(?:regres|vuelv|volv)\w* a (?=(?:la |el |las )?@)/g, ' cambia por ')
    .replace(/(@(?:plata|oro|rosa)) suelt[ao]s?\b/g, '$1')
    .replace(/\bdej(a|al[ao]s?|ame|emos)( en)?\b/g, ' deja ')
    .replace(/\by una menos\b/g, ' 1 menos ')
    .replace(RELLENO, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^(?:(?:y|e|pero) )+/, '');

/* «no quites la Plata» es lo contrario de «no, quita la Plata» */
const NO_CAMBIES =
  /\bno (?:(?:me|le|les|la|lo|las|los) )*(?:quites?|quiten|borres?|elimines?|canceles?|cambies?|cambien|saques?)\b/;
/* «mejor 2 oro y 1 plata», «me equivoqué, son 2 oro», «nada más una rosa»: lo que sigue es el pedido completo */
const REEMPLAZA =
  /\b(mejor|equivoq\w*|perdon|nada mas|nomas|solo|solamente|unicamente|siempre (si|mejor)|corrij\w*|corrig\w*|era|eran|digo|en realidad|prefiero|mas bien|cambio de planes)\b|^no\b/;
const SE_SUMA = /\b(agrega\w*|suma\w*|anade\w*|tambien|ademas|otr[ao]s?|aparte|quit\w*|cambi\w*|vez|lugar|menos|mas)\b/;

function cambia(p, frase) {
  if (!Pedido.piezas()) return null;
  if (Pedido.diceCuales(p)) return Pedido.aplica(p);
  if (NO_CAMBIES.test(p.s)) return ['Va, no cambio nada.'];
  const deTodas = lasDos(p) || reparte(p);
  if (deTodas) return deTodas;
  /* «entonces dos cajas»: es la cuenta final, no dos más */
  const [solo] = p.renglones;
  if (
    /^(?:(?:ah|ok|y|bueno|va|,) )*entonces\b/.test(p.s) &&
    p.renglones.length == 1 &&
    solo.claro &&
    !solo.quita &&
    !solo.textos.length &&
    solo.n > Pedido.cuenta(solo.id) &&
    Pedido.cuenta(solo.id) == Pedido.piezas()
  ) {
    const antes = Pedido.cuenta(solo.id);
    Pedido.pon(solo.id, solo.n);
    Pedido.sinBotella().forEach((c, i) => solo.botellas[i] && (c.botella = solo.botellas[i]));
    return [`Quedan ${solo.n} × ${producto(solo.id).n}, en lugar de ${antes}.`];
  }
  /* «Luis mejor con oro», «la de Sofía quítala»: cajas sin nombre, pero ya dijo de quién son */
  const deQuien = Pedido.cajas.find((c) => !c.texto && c.para && ` ${p.s} `.includes(` ${limpia(c.para)} `));
  if (deQuien && !/\b(?:agreg\w*|suma\w*|otra)\b/.test(p.s)) {
    const ed = /@(plata|oro|rosa)(?!.*@(?:plata|oro|rosa))/.exec(p.x);
    if (/\b(?:quit|sac|elimin|borr|cancel)\w*|\bya no\b/.test(p.s)) {
      Pedido.sacaCaja(deQuien);
      return [`Quité la caja de ${deQuien.para}.`];
    }
    if (ed) {
      deQuien.botella = ed[1];
      return [`Listo, la caja de ${deQuien.para} va con la ${producto(ed[1]).n}.`];
    }
  }
  const cambio = hueleACambio(p.s);
  if (!cambio && !HABLA_DE_UNA.test(p.s)) return null;
  const y = enCorto(p.x)
      .replace(/^(?:(?:no|mejor|siempre|bueno|si|ahora|primero|luego) )+(?=quita\b|cambia\b)/, '')
      .replace(/^(.*@(?:plata|oro|rosa)) mejor$/, 'mejor $1'),
    { cuenta } = Pedido;
  const E = '@(plata|oro|rosa|caja|pers)',
    M = '@(plata|oro|rosa)';
  const va = (re) => y.match(new RegExp(`^(?:${re})$`));
  const lleva = N.prod.map((q) => q.id).filter(cuenta);
  const unico = lleva.length == 1 ? lleva[0] : null;
  const dice = (n, id) => `${n} × ${producto(id).n}`;
  const caja = (id) => (id == 'caja' && !cuenta('caja') && cuenta('pers') ? 'pers' : id); // «mejor dos cajas» con personalizadas
  const duda = { duda: true };
  const fija = (id, n) => {
    if (n > TOPE) return duda;
    const antes = cuenta(id);
    const modelo = Pedido.cajas.filter((q) => q.tipo == id).pop();
    Pedido.pon(id, n);
    /* las cajas que se suman llevan la misma botella que la última */
    if (modelo)
      Pedido.cajas.filter((q) => q.tipo == id && !q.botella && !q.texto).forEach((q) => (q.botella = modelo.botella));
    return n == antes
      ? [`Ya llevabas ${dice(n, id)}.`]
      : [`${n == 1 ? 'Queda' : 'Quedan'} ${dice(n, id)}, en lugar de ${antes}.`];
  };
  const quita = (id, n) => {
    if (esCaja(id) && !n && Pedido.cajas.every((c) => c.deSuelta)) {
      const van = Pedido.cajas.map((c) => producto(c.botella).n);
      Pedido.sueltaCajas();
      return `Listo, sin caja: ${van.length > 1 ? 'las botellas van sueltas' : `la ${van[0]} va sola`}.`;
    }
    const hay = cuenta(id),
      van = Math.min(n || hay, hay);
    Pedido.pon(id, hay - van);
    return `Quité ${dice(van, id)}.`;
  };
  let m;

  /* ── una caja en particular: «quita la de Ana», «a la de Luis ponle plata», «no es Ernesto, es Ernestino» ── */
  const conTexto = Pedido.cajas.filter((c) => c.texto);
  /* «cámbialo por "Te quiero, pa"» */
  if (
    conTexto.length == 1 &&
    p.textos.length == 1 &&
    !p.renglones.length &&
    /\b(?:cambi|corrij|corrig|mejor)\w*/.test(p.s)
  ) {
    const antes = conTexto[0].texto;
    conTexto[0].texto = p.textos[0];
    return [`Listo, la caja ahora dice «${p.textos[0]}», ya no «${antes}».`];
  }
  /* «agrégale la fecha 24.12.2026» */
  const cola =
    conTexto.length == 1 &&
    /(?:la\s+fecha|el\s+a[ñn]o)\s*:?\s+(?:de\s+|del\s+)?(\d[\d./ -]{2,12}\d|\d{1,2}\s+de\s+\p{L}+(?:\s+(?:de\s+)?\d{4})?)/iu.exec(
      frase,
    );
  if (cola) {
    conTexto[0].texto += ` ${cola[1].trim()}`;
    return [`Listo, la caja ahora dice «${conTexto[0].texto}».`];
  }
  const palabras = ` ${p.s} `;
  const suya = conTexto.find((c) => palabras.includes(` ${limpia(c.texto)} `));
  /* «cámbiale a Beto por Alberto» */
  const porOtro =
    suya &&
    new RegExp(
      `(?<!\\p{L})${literal(suya.texto)}\\s+por\\s+["“«]?(\\p{Lu}[\\p{L}\\d.&'’ ]{0,38}?)["”»]?[.!\\s]*$`,
      'iu',
    ).exec(frase);
  if (porOtro && /^\p{Lu}/u.test(porOtro[1]) && !/@/.test(p.x)) {
    const antes = suya.texto;
    suya.texto = porOtro[1];
    return [`Listo, la caja ahora dice «${suya.texto}», ya no «${antes}».`];
  }
  const nuevoTexto = (frase.match(
    /(?:\bes|diga|dice|sea|ponle|pon|por|queda|se escribe|mejor|[Pp]erd[oó]n|[Cc][aá]mbi\p{L}+\s+a|^\s*no)\s*,?\s+["“«]?((?!ella|para|con|una?\b|la\b|el\b)[A-ZÁÉÍÓÚÑ][\p{L}\d.&'’ ]{0,38}?)["”»]?\s*[.!]?\s*$/u,
  ) || [])[1];
  /* «José Ángel es la de oro»: los nombres estaban cruzados */
  if (
    suya &&
    (m = p.x.match(/\b(?:es|va en|era|seria) (?:en )?la (?:de |con )?@(plata|oro|rosa)$/)) &&
    suya.botella &&
    suya.botella != m[1]
  ) {
    const otras = conTexto.filter((c) => c != suya && c.botella == m[1]);
    if (otras.length == 1) {
      [suya.texto, otras[0].texto] = [otras[0].texto, suya.texto];
      return [
        `Listo, «${otras[0].texto}» va con la ${producto(m[1]).n} y «${suya.texto}» con la ${producto(suya.botella).n}.`,
      ];
    }
  }
  if (
    !/\b(agreg\w*|otr[ao]|suma\w*)\b/.test(p.s) &&
    (suya ||
      (conTexto.length &&
        nuevoTexto &&
        !/@/.test(p.x) &&
        !p.ciudad &&
        !p.nombre &&
        (cambio || !Pedido.cajas.some((c) => c.tipo == 'pers' && !c.texto))))
  ) {
    if (suya && /\bquita\b/.test(y) && !/@(plata|oro|rosa)/.test(y)) {
      const t = suya.texto;
      Pedido.sacaCaja(suya);
      return [`Quité la caja que dice «${t}».`];
    }
    if (nuevoTexto && !/@/.test(p.x) && (!suya || limpia(nuevoTexto) != limpia(suya.texto) || conTexto.length == 1)) {
      const cual =
        suya || conTexto.reduce((a, c) => (parecido(c.texto, nuevoTexto) >= parecido(a.texto, nuevoTexto) ? c : a));
      const antes = cual.texto;
      cual.texto = limpiaGrabado(nuevoTexto).texto;
      if (cual.texto == antes) return [`Así va: la caja dice «${antes}».`];
      return [`Listo, la caja ahora dice «${cual.texto}», ya no «${antes}».`];
    }
    if (suya && (m = p.x.match(new RegExp(`${M}(?!.*@)`)))) {
      suya.botella = m[1];
      return [`Listo, la caja de «${suya.texto}» va con la ${producto(m[1]).n}.`];
    }
    if (suya && !p.renglones.length) return duda;
  }
  /* «agrégale el apellido, Ana Torres» */
  const apellido =
    conTexto.length == 1 && (frase.match(/apellidos?\s*,?\s*(?:es\s+|de\s+)?(\p{Lu}[\p{L} ]{1,38}?)[.\s]*$/u) || [])[1];
  if (apellido) {
    const c = conTexto[0],
      antes = c.texto;
    c.texto = limpia(apellido).includes(limpia(antes)) ? apellido : `${antes} ${apellido}`;
    return [`Listo, la caja ahora dice «${c.texto}», ya no «${antes}».`];
  }
  /* «la quiero personalizada»: es la caja que ya lleva */
  if (
    /^(?:(?:mejor|ahora|no|si|,|siempre) )*(?:la|las) (?:quiero|prefiero|ocupo|necesito) (?:mejor )?@pers$/.test(p.x) &&
    cuenta('caja') &&
    !cuenta('pers')
  ) {
    const n = cuenta('caja');
    while (Pedido.cambiaCaja('pers'));
    return [`Listo, ${n > 1 ? `tus ${n} cajas son personalizadas` : 'tu caja es la personalizada'}.`];
  }
  /* «cámbiame una por una caja de regalo con plata» */
  m = y.match(
    /^(?:mejor )?cambia (?:(\d+) )?(?:@(plata|oro|rosa) )?(?:por|a) (?:1 )?@(caja|pers) con @(plata|oro|rosa)$/,
  );
  if (m && METAL.includes(m[2] || unico) && cuenta(m[2] || unico)) {
    const de = m[2] || unico,
      n = Math.min(+m[1] || cuenta(de), cuenta(de));
    Pedido.pon(de, cuenta(de) - n);
    Pedido.aplica({ s: '', otra: 0, renglones: [{ ...uno(m[3], n), botellas: Array(n).fill(m[4]) }] });
    return [`Cambié ${dice(n, de)} por ${dice(n, m[3])} con ${producto(m[4]).n}.`];
  }
  /* «la caja de rosa que diga Mamá»: es una que ya lleva, no otra */
  if (
    p.textos.length == 1 &&
    (m = p.x.match(/^(?:a |y |que )*(?:la|el) @(?:caja|pers)(?: (?:(?:de|con|la|botella) )*@(plata|oro|rosa))?/))
  ) {
    const todas = Pedido.cajas.filter((c) => (!m[1] || c.botella == m[1]) && !c.texto),
      sinNombre = todas.filter((c) => c.tipo == 'pers'), // la personalizada que todavía no dice nada va primero
      l = sinNombre.length ? sinNombre : todas;
    if (l.length == 1 || (l.length > 1 && m[1])) {
      const c = l[l.length - 1];
      Object.assign(c, { tipo: 'pers', texto: p.textos[0] });
      return [
        `Listo, la caja${c.botella ? ` con ${producto(c.botella).n}` : ''} es personalizada y dice «${c.texto}».`,
      ];
    }
  }
  if (!cambio) return null;

  /* ── «duplica el pedido» ── */
  if (/\bduplic\w*|\bel doble\b/.test(p.s) && !p.renglones.length) {
    if (Pedido.piezas() > TOPE / 2) return duda;
    METAL.filter(cuenta).forEach((k) => Pedido.pon(k, 2 * cuenta(k)));
    Pedido.cajas.push(...Pedido.cajas.map((c) => ({ ...c })));
    return ['Listo, ahora es el doble de todo.'];
  }
  /* ── «10 iguales», «que sean 5 de esas» ── */
  if (
    (m = va('(?:sean |solo |mejor )*(\\d+) (?:cajas )?(?:iguales|(?:de )?es[ao]s|como es[ao]s?)')) &&
    unico &&
    +m[1] <= TOPE
  ) {
    const modelo = esCaja(unico) && { ...Pedido.cajas[0] };
    Pedido.pon(unico, +m[1]);
    if (modelo)
      Pedido.cajas.forEach((c) =>
        Object.assign(c, { botella: c.botella || modelo.botella, texto: c.texto || modelo.texto }),
      );
    return [`Quedan ${dice(+m[1], unico)}, iguales.`];
  }
  /* ── «dos con nombre y una sin nombre» ── */
  m = p.x.match(
    /^(?:quiero |que sean |son |,)*(\d+) con (?:el |su )?nombres? (?:y|,) (?:(?:la |las )?(?:(\d+)|otras?|demas) )sin(?: nombre| nada)?$/,
  );
  if (m && Pedido.cajas.length > +m[1] && (!m[2] || +m[1] + +m[2] == Pedido.cajas.length)) {
    const ya = Pedido.cajas.filter((c) => c.tipo == 'pers').length;
    Pedido.cajas
      .filter((c) => c.tipo == 'caja')
      .slice(0, Math.max(0, +m[1] - ya))
      .forEach((c) => (c.tipo = 'pers'));
    return [`Listo: ${m[1]} con nombre y ${Pedido.cajas.length - m[1]} sin nombre.`];
  }

  /* ── «quita la Plata y agrega una Rosa»: dos cosas en una frase ── */
  const partes = p.x.split(
    / (?:,|;|y|pero|mejor)+ (?=(?:agrega\w*|pon|ponme|ponle|suma\w*|anade\w*|dame|manda\w*|mejor) )/,
  );
  if (
    partes.length == 2 &&
    /\b(quita|sin)\b/.test(enCorto(partes[0])) &&
    (/@/.test(partes[0]) || unico) &&
    /@/.test(partes[1]) &&
    !/\b(quita|cambia)\b/.test(enCorto(partes[1]))
  ) {
    const sale = cambia({ ...p, x: partes[0], s: partes[0].replace(/@/g, ''), renglones: [], textos: [] }, partes[0]);
    if (!Array.isArray(sale)) return duda;
    const entra = leeRenglones({ renglones: [], s: partes[1], todas: false, sueltas: 0 }, partes[1], p.textos, []);
    return [...sale, ...Pedido.aplica(entra)];
  }

  /* ── «que la segunda sea de plata» ── */
  if (Pedido.cajas.length > 1 && (m = y.match(new RegExp(`\\b(primera|segunda|tercera|cuarta|ultima)\\b.*${M}`)))) {
    const c =
      Pedido.cajas[
        m[1] == 'ultima' ? Pedido.cajas.length - 1 : ['primera', 'segunda', 'tercera', 'cuarta'].indexOf(m[1])
      ];
    if (!c) return duda;
    c.botella = m[2];
    return [`Listo, la ${m[1] == 'ultima' ? 'última' : m[1]} caja va con la ${producto(m[2]).n}.`];
  }
  /* ── «quita las botellas sueltas», «mejor sin caja, solo la botella» ── */
  if (/^quita (?:todas )?sueltas$/.test(y)) {
    const l = METAL.filter(cuenta);
    return l.length ? l.map((id) => quita(id, 0)) : duda;
  }
  if (
    Pedido.cajas.length &&
    !/@(plata|oro|rosa)/.test(y) &&
    !p.textos.length &&
    /\bbotellas? suelt|\b(solo|nada mas|solamente|pura) (la |las )?botellas?\b|\bsin (la |las )?cajas?\b|\bquita(le|les)? la caja\b.*\bbotella/.test(
      p.s,
    )
  ) {
    /* lleva una botella y una caja: «solo la botella» deja la que ya iba suelta */
    if (/\b(?:solo|nada mas|solamente|pura) la botella\b/.test(p.s) && METAL.reduce((q, k) => q + cuenta(k), 0) == 1) {
      const cuantas = Pedido.cajas.length;
      [...Pedido.cajas].forEach((c) => Pedido.quitaCaja(c));
      return [
        `Listo, quité ${cuantas > 1 ? `las ${cuantas} cajas` : 'la caja'}: queda ${METAL.filter(cuenta).map((id) => dice(1, id))}.`,
      ];
    }
    const n = Pedido.sueltaCajas();
    return n
      ? [
          `Listo, sin caja: ${METAL.filter(cuenta)
            .map((id) => dice(cuenta(id), id))
            .join(' y ')}.`,
        ]
      : duda;
  }
  /* ── «mejor todas de oro», «cambia todo a rosa», «puras de plata» ── */
  if (
    !Pedido.cajas.length &&
    !/\bmenos\b/.test(y) &&
    (m = y.match(
      new RegExp(
        `^(?:(?:mejor|cambia|sean|no|pon|solo) )*(?:tod[ao]s?|pur[ao]s?) (?:(?:sean|a|por|en|con|mejor) )*${M}$`,
      ),
    ))
  ) {
    const n = Pedido.piezas();
    lleva.forEach((id) => Pedido.pon(id, 0));
    Pedido.pon(m[1], n);
    return [`Listo, tu pedido ahora es ${dice(n, m[1])}.`];
  }
  /* ── «las dos en caja», «una en caja de regalo», «agrega caja a una» ── */
  if (
    !Pedido.cajas.length &&
    ((m = y.match(/^(?:(?:pon|mejor|sean|solo|deja) )*(\d+|tod[ao]s?) en (?:su |sus |1 )?@(caja|pers)$/)) ||
      ((m = y.match(/^(?:(?:agrega\w*|pon|mejor) )*(?:1 )?@(caja|pers) a (\d+|tod[ao]s?)$/)) &&
        (m = [m[0], m[2], m[1]])))
  ) {
    const n = +m[1] || Pedido.piezas();
    if (n > Pedido.piezas() || (n < Pedido.piezas() && !unico)) return duda;
    const van = [];
    for (let i = 0; i < n; i++) van.push(Pedido.metela(m[2], lleva.find(cuenta)));
    return [
      `Listo, ${n > 1 ? `${n} botellas van` : `la ${producto(van[0]).n} va`} en ${m[2] == 'pers' ? 'caja personalizada' : 'caja de regalo'}${n > 1 ? ', cada una en la suya' : ''}.`,
    ];
  }

  /* ── todas las cajas a la vez ── */
  if (/\btod[ao]s?\b/.test(p.s) && Pedido.cajas.length && !/\bquita\b|\bmenos\b/.test(y)) {
    const tipo = (y.match(/@(caja|pers)/) || [])[1],
      ed = (y.match(new RegExp(M)) || [])[1],
      texto = p.textos[0];
    if (!tipo && !ed && !texto) return null;
    if (texto && !tipo && !cuenta('pers')) return duda;
    Pedido.cajas.forEach((c) => {
      if (tipo || texto) c.tipo = texto ? 'pers' : tipo;
      if (ed) c.botella = ed;
      if (texto) c.texto = texto;
      if (c.tipo == 'caja') c.texto = '';
    });
    const n = Pedido.cajas.length;
    return [
      `Listo, ${n > 1 ? `las ${n} cajas` : 'la caja'} ${[tipo && `${n > 1 ? 'son' : 'es'} ${tipo == 'pers' ? 'personalizada' : 'de regalo'}${n > 1 && tipo == 'pers' ? 's' : ''}`, ed && `${n > 1 ? 'llevan' : 'lleva'} ${producto(ed).n}`, texto && `${n > 1 ? 'dicen' : 'dice'} «${texto}»`].filter(Boolean).join(' y ')}.`,
    ];
  }

  /* ── vaciar ── */
  if (
    va(
      '(?:mejor )?quita (?:eso )?(?:todo|nada)(?: (?:y )?(?:empe[zc]|empiez|volv|vuelv).*)?|reinici\\w*(?: .*)?|(?:mejor )?(?:ya )?nada|(?:empe[zc]\\w*|empiez\\w*|volv\\w* a? ?empezar)(?: nuevo| cero)?|vacia\\w*|quita carrito',
    ) ||
    (va('(?:mejor )?quita(?: eso)?') && (unico || /\bpedido\b|^cancel\w*$/.test(p.s)))
  ) {
    Pedido.vacia();
    return ['Listo, tu pedido quedó vacío.'];
  }

  /* ── «mejor nada más una de cada una»: de lo que ya lleva ── */
  if (
    (m = numeros(p.s).match(/(\d+) de cada (?:1|uno|una|cual)\b/)) &&
    REEMPLAZA.test(p.s) &&
    lleva.length > 1 &&
    !Pedido.cajas.length
  ) {
    lleva.forEach((id) => Pedido.pon(id, +m[1]));
    return [`Listo, te quedas con ${juntaY(lleva.map((id) => dice(+m[1], id)))}.`];
  }

  /* ── «quita todo menos la Plata», «solo quiero la plata», «nada más una oro» ── */
  if (
    (m = va(`(?:quita todo menos |no |mejor |deja |sean )*(?:solo )?(?:deja )?(?:(\\d+) )?${E}(?: solo)?`)) &&
    /todo menos|solo/.test(y)
  ) {
    const id = caja(m[2]);
    /* llevaba 2 Plata → «no, solo la de oro» */
    if (!cuenta(id) && METAL.includes(id) && METAL.includes(unico) && !m[1]) {
      const antes = cuenta(unico);
      Pedido.pon(unico, 0);
      Pedido.pon(id, 1);
      return [`Cambié ${dice(antes, unico)} por ${dice(1, id)}.`];
    }
    if (!cuenta(id)) return (m[1] && pedidoNuevo()) || duda;
    const otras = lleva.filter((k) => k != id);
    /* lleva 10 Plata y 10 Oro → «solo 5 de Oro»: baja las de Oro; lo demás no lo nombró */
    if (m[1] && otras.length && +m[1] < cuenta(id) && !/todo menos/.test(y)) {
      const antes = cuenta(id);
      Pedido.pon(id, +m[1]);
      return [`Listo, ${dice(+m[1], id)}, ya no ${antes}. Lo demás sigue igual.`];
    }
    if (!otras.length && !m[1]) return [`Ya llevas solo ${dice(cuenta(id), id)}.`];
    otras.forEach((k) => Pedido.pon(k, 0));
    if (m[1]) Pedido.pon(id, +m[1]);
    return [`Listo, te quedas solo con ${dice(cuenta(id), id)}.`];
  }

  /* «la quiero con plata», pero la caja todavía no tiene botella: la elige, no la cambia */
  if (/\b(la|las|lo|los) (quiero|prefiero) (con|de)\b/.test(p.s) && Pedido.sinBotella().length) return null;

  /* ── «mejor 2», «no, una nada más», «que sean 3 plata», «mejor dos cajas» ── */
  if (
    (m =
      va(
        '(?:no |siempre |mejor |sean |deja |solo |pon |x |sube (?:a )?|baja (?:a )?|cambia (?:eso )?(?:a |por )?)*(\\d+)(?: solo| mejor)*',
      ) || va('en (?:vez|lugar) \\d+ (?:sean |mejor |deja )*(\\d+)'))
  ) {
    if (p.varias) return null;
    const id = unico || (Pedido.ultimo && lleva.length < 1 ? Pedido.ultimo : null);
    return id && +m[1] ? fija(id, +m[1]) : duda;
  }
  if ((m = va(`(?:no |mejor |sean |deja )+(\\d+) ${E}`)) || (m = va(`(?:no |mejor |sean |deja )+${E} (\\d+)`))) {
    const [n, crudo] = /^\d+$/.test(m[1]) ? [+m[1], m[2]] : [+m[2], m[1]];
    const id = caja(crudo);
    /* «que sean 4 de oro» cuando lleva 4 entre todas: cambian de edición, no se suman */
    if (METAL.includes(id) && !Pedido.cajas.length && lleva.length > 1 && n == Pedido.piezas() && /sean/.test(y)) {
      lleva.forEach((k) => Pedido.pon(k, 0));
      Pedido.pon(id, n);
      return [`Listo, tu pedido ahora es ${dice(n, id)}.`];
    }
    if (cuenta(id)) return fija(id, n);
    if (METAL.includes(id) && unico && METAL.includes(unico)) {
      Pedido.pon(unico, 0);
      Pedido.pon(id, n);
      return [`Cambié la ${producto(unico).n} por ${dice(n, id)}.`];
    }
    return duda;
  }

  /* ── «la Oro que sean 4», «sube la Oro a 4», «ponle 5 a la Oro», «3 no, mejor 2» ── */
  if (
    (m = va(`(?:mejor |solo |sean |deja |sube |baja |pon )*${E} (?:a |mejor |solo |sean |en )*(\\d+)(?: solo)?`)) &&
    cuenta(caja(m[1]))
  )
    return fija(caja(m[1]), +m[2]);
  if ((m = va(`(?:pon|sube|baja|deja) (?:a )?(\\d+) a ${E}`)) && cuenta(caja(m[2]))) return fija(caja(m[2]), +m[1]);
  if ((m = va('(?:no )*\\d+ no (?:mejor |solo )*(\\d+)'))) return unico ? fija(unico, +m[1]) : duda;
  if ((m = va(`quita (\\d+) a ${E}`)) && cuenta(caja(m[2]))) return [quita(caja(m[2]), +m[1])];

  /* ── «mejor una y una plata», «una que sea plata» ── */
  if (
    (m = va(`(?:no |mejor |sean )+(\\d+) (?:y |\\+ )?(\\d+) ${M}`)) &&
    unico &&
    METAL.includes(unico) &&
    unico != m[3]
  ) {
    Pedido.pon(unico, +m[1]);
    Pedido.pon(m[3], +m[2]);
    return [`Listo: ${dice(+m[1], unico)} y ${dice(+m[2], m[3])}.`];
  }
  if ((m = va(`(\\d+) sean ${M}`)) && unico) return cambiaUna({ n1: +m[1], de: unico, n2: 0, a: m[2] });

  /* ── «una menos», «una menos de plata» ── */
  if ((m = va(`(?:(\\d+) menos|menos (\\d+))(?: ${E})?`))) {
    const id = m[3] ? caja(m[3]) : unico;
    return id && cuenta(id) ? [quita(id, +(m[1] || m[2]))] : duda;
  }

  /* ── «sin personalizar», «la normal» ── */
  if (
    /\bnormal\b|sencilla|sin nombre/.test(y) &&
    !p.renglones.length &&
    !SE_SUMA.test(p.s) &&
    !/\bbotellas?\b/.test(p.s) &&
    Pedido.cambiaCaja('caja')
  )
    return ['Listo, ahora es la caja de regalo, sin nombre.'];

  /* ── «no quiero oro, quiero rosa», «sin caja, solo la botella de oro» ── */
  if (
    (m = va(`(?:sin|quita) (?:\\d+ )?${E}(?: solo| mejor| sino| pero)* (?:(\\d+) )?${E}`)) &&
    m[1] != m[3] &&
    !/ y /.test(` ${p.x} `)
  ) {
    const [, sale, n, entra] = m;
    const hay = cuenta(sale);
    if (!hay) return duda;
    const ya = cuenta(entra);
    Pedido.pon(sale, 0);
    if (!ya || n) Pedido.pon(entra, +n || (METAL.includes(sale) && METAL.includes(entra) ? hay : 1));
    return [`Quité ${dice(hay, sale)}.`, `${ya ? 'Queda' : 'Agregué'} ${dice(cuenta(entra), entra)}.`];
  }

  /* «no, la rosa no», y ni la llevaba */
  if (
    p.renglones.length &&
    p.renglones.every((r) => r.quita && !cuenta(caja(r.id))) &&
    !/\bcambia\b/.test(y) &&
    /\bno$|\b(?:no quiero|ya no|quit\w*|sin)\b/.test(p.s)
  )
    return [`Va, sin la ${p.renglones.map((r) => producto(r.id).n).join(' ni la ')}. Tu pedido sigue igual.`];
  /* ── «quita la oro», «quita 2 oro», «quita una», «quita una de cada una» ── */
  if (
    (m = va(`quita (${`(?:\\d+ )?${E}(?: y | \\+ | |$)`})+`)) ||
    new RegExp(`^quita( (y |\\+ )?(\\d+ )?${E})+$`).test(y)
  ) {
    const l = [...y.matchAll(new RegExp(`(?:(\\d+) )?${E}`, 'g'))]
      .map((q) => [caja(q[2]), +q[1] || 0])
      .filter(([id]) => cuenta(id));
    return l.length ? l.map(([id, n]) => quita(id, n)) : duda;
  }
  if ((m = va(`${E} quita`)) && cuenta(caja(m[1]))) return [quita(caja(m[1]), 0)];
  if ((m = va('quita (\\d+)(?: mas)?'))) return unico ? [quita(unico, +m[1])] : duda;
  if (va('quita otra(?: mas)?')) return unico ? [quita(unico, 1)] : duda;
  if (va('quita (?:ultim[ao]|esa|eso)'))
    return unico || /ultim|esa/.test(y) ? [quita(unico || Pedido.ultimo, /ultim|esa/.test(y) ? 1 : 0)] : duda;

  /* ── cambiar una cosa por otra ── */
  const A = '(?:dame |deja |pon |sean |mejor )*';
  m =
    va(
      `(?:mejor |no )*cambia (?:(\\d+) )?(?:eso )?(?:${E} )?(?:con )?(?:${M} )?(?:por|a|con|en) ${A}(?:(\\d+) )?${E}(?: (?:con |diga |dice )*§ ?\\d+)?`,
    ) ||
    ((m = va(`en (?:vez|lugar) (?:(\\d+) )?${E}(?: con ${M})? ${A}(?:(\\d+) )?${E}`)) && m) ||
    ((m = va(`${A}(?:(\\d+) )?${E} en (?:vez|lugar) (?:(\\d+) )?${E}`)) && [m[0], m[3], m[4], undefined, m[1], m[2]]);
  /* «las Rosa mejor que sean Plata», «una de las cajas que sea con plata», «que la caja sea personalizada» */
  if (
    !m &&
    (m = va(
      `(?:mejor |no )*(?:(\\d+) )?${E} (?:mejor |sean |cambia |con |por |a )+(?:(\\d+) )?${E}(?: (?:y |con |diga |dice |que |texto )*§ ?\\d+)?`,
    ))
  )
    m = cuenta(caja(m[2])) || !/^mejor/.test(y) ? [m[0], m[1], m[2], undefined, m[3], m[4]] : null;
  if (m) {
    const [, n1, crudo, con, n2, a] = m;
    const de = crudo ? caja(crudo) : null;
    return cambiaUna({
      n1: +n1 || 0,
      de,
      con,
      n2: +n2 || 0,
      a,
      todo: /\b(mi pedido|todo)\b/.test(p.s),
      cajaDicha: /\b(botella|caja)\b/.test(p.s),
    });
  }
  /* «mejor plata», «mejor personalizada», «que sea personalizada» */
  if (
    (m = va(`(?:no |siempre |mejor |sean |con |cambia (?:eso )?(?:a |por )?)+${E}`)) ||
    (m = va(`${E} mejor`)) ||
    (/\b(perdon|digo|era|espera\w*|equivo\w*)\b/.test(p.s) && (m = va(`(?:no )?${E}`)))
  ) {
    const a = m[1];
    if (cuenta(a) && lleva.length > 1) return duda;
    return cambiaUna({ n1: 0, de: null, n2: 0, a });
  }

  /* ── «ponle caja a la Plata», «mete la Oro en caja personalizada» ── */
  if ((m = va(`(?:pon|mete\\w*|cambia) (?:1 )?@(caja|pers) (?:a )?${M}`))) return enCaja(`@${m[1]}`, m[2]);
  if ((m = va(`(?:pon|mete\\w*|deja) (?:1 )?${M} en (?:1 )?@(caja|pers)`))) return enCaja(`@${m[2]}`, m[1]);
  /* ── «la quiero en caja», «ponla en caja personalizada» ── */
  if (/^((pon\w*|deja|mete\w*|mejor|sean|cambia|eso|vaya|venga) )*en (1 )?@(caja|pers)$/.test(y)) return enCaja(y);

  /* «perdón, eran 2 de oro rosa»: de la que ya lleva, cambia cuántas */
  const [r1] = p.renglones;
  if (
    p.renglones.length == 1 &&
    r1.claro &&
    !r1.quita &&
    lleva.length > 1 &&
    cuenta(r1.id) &&
    !r1.botellas.length &&
    /\b(eran?|perdon|digo|equivoq\w*|corri[jg]\w*|en realidad)\b/.test(p.s) &&
    !SE_SUMA.test(p.s)
  ) {
    /* «perdón, las dos de oro»: son todas las que quiere */
    if (/\bl[ao]s \d+ (?:de |con )*@/.test(p.x) && METAL.includes(r1.id) && !Pedido.cajas.length) {
      lleva.forEach((id) => Pedido.pon(id, 0));
      Pedido.pon(r1.id, r1.n);
      return [`Listo, tu pedido ahora es ${dice(r1.n, r1.id)}.`];
    }
    return fija(r1.id, r1.n);
  }
  /* ── «mejor 2 de oro y una plata», «me equivoqué, son 2 oro» ── */
  const otro = pedidoNuevo();
  if (otro) return otro;

  /* agregar algo más no es un cambio, aunque diga «mejor» o «perdón» */
  if (
    /\b(agrega\w*|suma\w*|anade\w*|tambien|ademas|otr[ao]s?|mas)\b/.test(p.s) &&
    !/\b(quita|cambia|menos|vez|lugar)\b/.test(y)
  )
    return null;
  /* habla de otra cosa: ni producto ni cantidad */
  if (!/@|\beso\b|\bnormal\b/.test(y) && !/(^| )\d+( |$)/.test(y))
    return /^quita\b/.test(y) && Pedido.cajas.length ? duda : null;
  return p.renglones.length || /\b(quita|cambia|menos)\b/.test(y) ? duda : null;

  /* dijo el pedido completo: se queda eso y nada más. Las cajas que no menciona no se tiran sin preguntar */
  function pedidoNuevo() {
    const l = p.renglones;
    if (
      !l.length ||
      !REEMPLAZA.test(p.s) ||
      SE_SUMA.test(p.s.replace(/\b(nada mas|mas bien)\b/g, ' ')) ||
      !l.every((r) => !r.quita && (r.claro || r.botellas.length))
    )
      return null;
    const ids = l.map((r) => r.id),
      cajas = Pedido.cajas,
      metales = ids.every((id) => METAL.includes(id));
    /* mismas cajas, otras botellas */
    const van = metales ? l.flatMap((r) => Array(r.n).fill(r.id)) : [];
    if (metales && cajas.length && cajas.length == Pedido.piezas()) {
      if (van.length != cajas.length) return null;
      cajas.forEach((c, i) => (c.botella = van[i]));
      return [`Listo, tus cajas: ${l.map((r) => `${r.n} con ${producto(r.id).n}`).join(' y ')}.`];
    }
    if (lleva.some((id) => esCaja(id) && !ids.includes(id))) return null;
    if (l.length == 1 && lleva.length > 1 && !/\b(solo|solamente|unicamente|nada mas|nomas)\b/.test(p.s)) return null;
    /* las cajas que ya tenían botella o nombre se conservan si solo cambió la cantidad */
    /* «mejor 1 y que sea en caja»: la misma botella que ya llevaba */
    if (METAL.includes(unico))
      l.forEach((r) => esCaja(r.id) && !r.botellas.length && (r.botellas = Array(r.n).fill(unico)));
    const iguales = l.filter((r) => esCaja(r.id) && cuenta(r.id) && !r.botellas.length && !r.textos.length);
    lleva.filter((id) => !iguales.some((r) => r.id == id)).forEach((id) => Pedido.pon(id, 0));
    iguales.forEach((r) => Pedido.pon(r.id, r.n));
    const nuevos = l.filter((r) => !iguales.includes(r));
    if (nuevos.length) Pedido.aplica({ ...p, s: '', renglones: nuevos, otra: 0 });
    return [
      `Listo, tu pedido ahora es ${Pedido.resumen()
        .map((r) => `${r.n} × ${r.nombre}`)
        .join(' y ')}.`,
    ];
  }
  /* cambia n piezas de una cosa por otra; las cajas cambian de botella o de tipo, no de número */
  function cambiaUna({ n1, de, con, n2, a, todo }) {
    const metal = METAL.includes(a);
    if (todo && !de) {
      const n = n2 || (unico ? cuenta(unico) : 0);
      if (!n) return duda;
      Pedido.vacia();
      Pedido.pon(a, n);
      return [`Listo, tu pedido ahora es ${dice(n, a)}.`];
    }
    if (!de && metal && /\bcon\b/.test(y) && Pedido.cajas.length) de = Pedido.cajas[Pedido.cajas.length - 1].tipo;
    if (!de) de = unico || (esCaja(Pedido.ultimo) || metal ? Pedido.ultimo : null);
    if (!de) return duda;
    if (esCaja(de) || (METAL.includes(de) && !cuenta(de))) {
      const l = Pedido.cajas.filter((c) => (esCaja(de) ? c.tipo == de : c.botella == de) && (!con || c.botella == con));
      if (!l.length) return duda;
      /* «cambia la caja por personalizada» habla de una, aunque lleve seis */
      const deUna = /(?:^| )(?:la|1|mi|esa) (?:@caja|@pers)\b/.test(p.x) && !/\bl[ao]s\b|\btod[ao]s\b/.test(p.s);
      const van = n1 ? l.slice(-n1) : deUna && !metal ? l.slice(-1) : l;
      if (metal) {
        if (n2 && n2 != van.length) return duda;
        van.forEach((c) => (c.botella = a));
        return [
          `Listo, ${van.length > 1 ? `${van.length == l.length ? 'las' : van.length == Pedido.cajas.length ? `las ${van.length}` : van.length} cajas van` : l.length > 1 ? 'una caja va' : 'la caja va'} con la ${producto(a).n}.`,
        ];
      }
      van.forEach((c) => {
        if (a == 'pers' && p.textos[0]) c.texto = p.textos[0];
        c.tipo = a;
        if (a == 'caja') c.texto = '';
      });
      return [
        `Listo, ${van.length > 1 ? `${van.length} cajas ahora son` : 'ahora es'} ${a == 'pers' ? `personalizada${van.length > 1 ? 's' : ''}${p.textos[0] ? ` y ${van.length > 1 ? 'dicen' : 'dice'} «${p.textos[0]}»` : ''}` : 'de regalo, sin nombre'}.`,
      ];
    }
    if (!metal) return enCaja(`en ${n1 || ''} @${a}`, de);
    if (de == a) return n2 ? fija(a, n2) : duda;
    const salen = Math.min(n1 || cuenta(de), cuenta(de));
    Pedido.pon(de, cuenta(de) - salen);
    Pedido.pon(a, cuenta(a) + (n2 || salen));
    return [`Cambié ${dice(salen, de)} por ${dice(n2 || salen, a)}.`];
  }
  function enCaja(frase, de) {
    const tipo = /@pers/.test(frase) ? 'pers' : 'caja';
    const ed = Pedido.metela(tipo, de);
    return ed
      ? [`Listo, la ${producto(ed).n} va en ${tipo == 'pers' ? 'caja personalizada' : 'caja de regalo'}.`]
      : duda;
  }
}

/* «todas con plata menos la de Ana, que va con oro rosa», «la de Ana con oro y las demás con plata» */
const RE_DEL_REPARTO =
  /^(?:la|las|el|los|de|del|a|en|con|y|e|que|va|van|vaya|vayan|lleva|lleve|lleven|llevan|sea|sean|es|son|quiero|pon|ponle|ponles|mejor|para|pero|menos|excepto|salvo|caja|cajas|botella|botellas|solo|nada|mas|porfa|por|favor|si|no|,|;|\+|1|\d|@caja|@pers|una|don|dona)$/;
function reparte(p) {
  const { cajas } = Pedido;
  if (cajas.length < 2 || !/@(?:plata|oro|rosa)/.test(p.x) || /\b(?:agreg\w*|quit\w*|otra|suma\w*)\b/.test(p.s))
    return null;
  const conNombre = cajas.filter((c) => c.texto).sort((a, b) => b.texto.length - a.texto.length);
  let x = ` ${p.x} `;
  conNombre.forEach((c, i) => (x = x.replaceAll(` ${limpia(c.texto)} `, ` ¶${i} `)));
  x = x.replace(
    / (?:tod[ao]s?(?: las)?|las demas|los demas|el resto|las otras|la otra|las que (?:faltan|quedan)) /g,
    ' ¶r ',
  );
  const w = x.trim().split(/\s+/);
  if (w.some((q) => !/^(?:¶(?:\d+|r)|@(?:plata|oro|rosa))$/.test(q) && !RE_DEL_REPARTO.test(q))) return null;
  /* se lee de izquierda a derecha: quién, y luego con qué; o al revés, «plata para todas» */
  const van = new Map(),
    alReves = w.find((q) => /^(?:¶|@(?:plata|oro|rosa)$)/.test(q))[0] == '@';
  let quien = [],
    con = null;
  for (const q of w) {
    if (q[0] == '¶') {
      if (alReves) van.set(q, con);
      else quien.push(q);
    } else if (/^@(?:plata|oro|rosa)$/.test(q)) {
      con = q.slice(1);
      quien.forEach((k) => van.set(k, con));
      quien = [];
    }
  }
  if (quien.length || van.size < 2) return null;
  const suyas = [...van.keys()].filter((k) => k != '¶r').map((k) => conNombre[+k.slice(1)]);
  cajas.forEach((c) => !suyas.includes(c) && van.has('¶r') && (c.botella = van.get('¶r')));
  suyas.forEach((c) => (c.botella = van.get(`¶${conNombre.indexOf(c)}`)));
  const dicho = [...van]
    .filter(([k]) => k != '¶r')
    .map(([k, id]) => `«${conNombre[+k.slice(1)].texto}» con ${producto(id).n}`);
  if (van.has('¶r')) dicho.push(`las demás con ${producto(van.get('¶r')).n}`);
  return [`Listo: ${juntaY(dicho)}.`];
}

/* «las dos de oro», «ambas con plata», cuando ya llevaban otra cosa */
function lasDos(p) {
  const m = p.x.match(
    /^(?:(?:no|perdon|mejor|digo|que|,) )*(?:las|los) (\d+) (?:(?:lleven|traigan|con|de|en|sean?|son|van?|quiero|botellas?|mejor|la|el) )*@(plata|oro|rosa)(?: (?:porfa|por favor|gracias))?$/,
  );
  if (!m || Pedido.sinBotella().length) return null;
  const { cajas } = Pedido,
    n = +m[1],
    sueltas = METAL.filter((k) => Pedido.cuenta(k));
  if (cajas.length == n && !sueltas.length) {
    cajas.forEach((c) => (c.botella = m[2]));
    return [`Listo, las ${n} cajas van con la ${producto(m[2]).n}.`];
  }
  /* «no, perdón, las dos oro»: las sueltas, aunque también lleve una caja */
  if (cajas.length != n && Pedido.piezas() - cajas.length == n) {
    sueltas.forEach((k) => Pedido.pon(k, 0));
    Pedido.pon(m[2], n);
    return [`Listo, las ${n} son ${producto(m[2]).n}.`];
  }
  return null;
}

/* letras que comparten al principio y al final: para saber cuál nombre están corrigiendo */
function parecido(a, b) {
  const x = limpia(a),
    y = limpia(b);
  let i = 0;
  while (i < x.length && x[i] == y[i]) i++;
  return i + (y.includes(x) || x.includes(y) ? 5 : 0) + x.split(' ').filter((q) => y.split(' ').includes(q)).length * 3;
}
