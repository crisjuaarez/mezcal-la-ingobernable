/* ───────── 6. Cambios: corregir lo que ya se lleva ─────────
   `cambia(p, frase)` compara la frase con patrones completos. Si uno encaja, cambia el pedido y dice qué hizo;
   si huele a cambio pero no encaja con ninguno, devuelve { duda } y el pedido no se toca. */

const HUELE_A_CAMBIO = frases(
  String.raw`quit\w*|borr\w*|elimin\w*|sac(ar?|ame|al[ao]s?)|retir\w*|cancel\w*|vaci\w*|olvid\w*|cambi\w*`,
  String.raw`mejor|solo|solamente|unicamente|nomas|nada mas|menos|excepto|salvo`,
  String.raw`ya no|no quiero|en vez|en lugar|corrig\w*|corrij\w*|equivoq\w*|perdon|que sean?`,
  String.raw`deja\w*|todas?|todos|normal|sencilla|sin personali\w*|prefiero|mas bien|en (una |la )?(caja|estuche)`,
  String.raw`sea|sube|baja|ponle|digo|espera\w*|eran?|pur[ao]s?|suelt[ao]s?`,
  String.raw`reinici\w*|empe[zc]\w*|empiez\w*|volv\w* a empezar`,
);
const HUELE_ADEMAS =
  /^no\b|^x ?\d+$|\b(la|las|lo|los) (quiero|prefiero) (con|de)\b|\b(agrega|pon)\w* (una? )?(caja|estuche)( personali\w*| de regalo)? a (una?|la|las|tod[ao]s?|\d+|dos)\b/;
const hueleACambio = (s) => HUELE_A_CAMBIO.test(s) || HUELE_ADEMAS.test(s);
/* habla de una caja por su nombre: «a la de Ana ponle plata», «la de Ana que diga Anita» */
const HABLA_DE_UNA =
  /\bse escribe\b|\b(primera|segunda|tercera|cuarta|ultima)\b|\b(la|el|a|que) (de|diga|lleve)\b|\bdiga\b/;
const RELLENO =
  /\b(porfa(vor)?|por favor|gracias|oye|ah|ay|la vdd|la verdad|perdon|disculpa|espera\w*|era|eran|digo|es|esta|aparte|bueno|pues|ok|entonces|mi|pedido|quiero|quisiera|prefiero|mas bien|creo que|creo|me|nos|botellas?|piezas?|mezcal(es)?|edicion|de|del|la|el|las|los|que|dame|deme|una? (?=menos))\b|,/g;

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
    .replace(/\b(excepto|salvo)\b/g, ' menos ')
    .replace(/\b(corrig|corrij|equivoq)\w*/g, ' ')
    .replace(/\b(que )?sean?\b/g, ' sean ')
    .replace(/\bpon(le|me|les)?\b/g, ' pon ')
    .replace(/\bquitale (\d+) a\b/g, ' quita $1 ')
    .replace(/\bdej(a|al[ao]s?|ame|emos)( en)?\b/g, ' deja ')
    .replace(/\by una menos\b/g, ' 1 menos ')
    .replace(RELLENO, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^(y|e) /, '');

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
  const deTodas = lasDos(p);
  if (deTodas) return deTodas;
  const cambio = hueleACambio(p.s);
  if (!cambio && !HABLA_DE_UNA.test(p.s)) return null;
  const y = enCorto(p.x).replace(/^(?:(?:no|mejor|siempre|bueno|si) )+(?=quita\b|cambia\b)/, ''),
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
    const hay = cuenta(id),
      van = Math.min(n || hay, hay);
    Pedido.pon(id, hay - van);
    return `Quité ${dice(van, id)}.`;
  };
  let m;

  /* ── una caja en particular: «quita la de Ana», «a la de Luis ponle plata», «no es Ernesto, es Ernestino» ── */
  const conTexto = Pedido.cajas.filter((c) => c.texto);
  const palabras = ` ${p.s} `;
  const suya = conTexto.find((c) => palabras.includes(` ${limpia(c.texto)} `));
  const nuevoTexto = (frase.match(
    /(?:\bes|diga|dice|sea|ponle|pon|por|queda|se escribe|^\s*no)\s*,?\s+["“«]?((?!ella|para|con|una?\b|la\b|el\b)[A-ZÁÉÍÓÚÑ][\p{L}\d.&'’ ]{0,38}?)["”»]?\s*[.!]?\s*$/u,
  ) || [])[1];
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
      cual.texto = nuevoTexto.trim();
      return [`Listo, la caja ahora dice «${cual.texto}», ya no «${antes}».`];
    }
    if (suya && (m = p.x.match(new RegExp(`${M}(?!.*@)`)))) {
      suya.botella = m[1];
      return [`Listo, la caja de «${suya.texto}» va con la ${producto(m[1]).n}.`];
    }
    if (suya && !p.renglones.length) return duda;
  }
  /* «la caja de rosa que diga Mamá»: es una que ya lleva, no otra */
  if (
    p.textos.length == 1 &&
    (m = p.x.match(/^(?:a |y |que )*(?:la|el) @(?:caja|pers)(?: (?:(?:de|con|la|botella) )*@(plata|oro|rosa))?/))
  ) {
    const l = Pedido.cajas.filter((c) => (!m[1] || c.botella == m[1]) && !c.texto);
    if (l.length == 1 || (l.length > 1 && m[1])) {
      const c = l[l.length - 1];
      Object.assign(c, { tipo: 'pers', texto: p.textos[0] });
      return [
        `Listo, la caja${c.botella ? ` con ${producto(c.botella).n}` : ''} es personalizada y dice «${c.texto}».`,
      ];
    }
  }
  if (!cambio) return null;

  /* ── «quita la Plata y agrega una Rosa»: dos cosas en una frase ── */
  const partes = p.x.split(/ (?:,|;|y|pero|mejor)+ (?=(?:agrega\w*|pon|ponme|suma\w*|anade\w*|dame|manda\w*|mejor) )/);
  if (
    partes.length == 2 &&
    /\b(quita|sin)\b/.test(enCorto(partes[0])) &&
    /@/.test(partes[0]) &&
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
      '(?:mejor )?quita (?:todo|nada)(?: (?:y )?(?:empe[zc]|empiez|volv|vuelv).*)?|reinici\\w*(?: .*)?|(?:mejor )?(?:ya )?nada|(?:empe[zc]\\w*|empiez\\w*|volv\\w* a? ?empezar)(?: nuevo| cero)?|vacia\\w*|quita carrito',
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
    return [`Listo, te quedas con ${lleva.map((id) => dice(+m[1], id)).join(' y ')}.`];
  }

  /* ── «quita todo menos la Plata», «solo quiero la plata», «nada más una oro» ── */
  if (
    (m = va(`(?:quita todo menos |no |mejor |deja |sean )*(?:solo )?(?:deja )?(?:(\\d+) )?${E}(?: solo)?`)) &&
    /todo menos|solo/.test(y)
  ) {
    const id = caja(m[2]);
    if (!cuenta(id)) return (m[1] && pedidoNuevo()) || duda;
    const otras = lleva.filter((k) => k != id);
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
      va('(?:no |mejor |sean |deja |solo |pon |x |cambia (?:eso )?(?:a |por )?)*(\\d+)(?: solo)?') ||
      va('en (?:vez|lugar) \\d+ (?:sean |mejor |deja )*(\\d+)'))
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
  if (/\bnormal\b|sencilla|sin nombre/.test(y) && !p.renglones.length && Pedido.cambiaCaja('caja'))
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
    (m = va(`(?:no |mejor |sean |con |cambia (?:eso )?(?:a |por )?)+${E}`)) ||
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
  if (!/@|\beso\b|\bnormal\b/.test(y) && !/(^| )\d+( |$)/.test(y)) return null;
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
      const van = n1 ? l.slice(-n1) : l;
      if (metal) {
        if (n2 && n2 != van.length) return duda;
        van.forEach((c) => (c.botella = a));
        return [
          `Listo, ${van.length > 1 ? `${van.length == l.length ? 'las' : van.length} cajas van` : l.length > 1 ? 'una caja va' : 'la caja va'} con la ${producto(a).n}.`,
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

/* «las dos de oro», «ambas con plata», cuando ya llevaban otra cosa */
function lasDos(p) {
  const m = p.x.match(
    /^(?:que )?(?:las|los) (\d+) (?:(?:con|de|en|sean?|son|van?|quiero|botellas?|mejor|la|el) )*@(plata|oro|rosa)(?: (?:porfa|por favor|gracias))?$/,
  );
  if (!m || Pedido.sinBotella().length) return null;
  const { cajas } = Pedido,
    n = +m[1],
    sueltas = METAL.filter((k) => Pedido.cuenta(k));
  if (cajas.length == n && !sueltas.length) {
    cajas.forEach((c) => (c.botella = m[2]));
    return [`Listo, las ${n} cajas van con la ${producto(m[2]).n}.`];
  }
  if (!cajas.length && Pedido.piezas() == n) {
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
