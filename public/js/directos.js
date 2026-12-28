/* ───────── 6b. Cambios directos: lo que se entiende de una sola lectura ─────────
   Frases cortas sobre lo que ya se lleva: «ponlas en cajas», «una que diga Mamá», «regresa la Plata».
   Cada regla recibe la frase leída y contesta qué hizo; si no es la suya, no toca nada y sigue la próxima. */

const nombreDeCaja = (tipo) => (tipo == 'pers' ? 'caja personalizada' : 'caja de regalo');
const conBotella = (c) => (c.botella ? ` con ${producto(c.botella).n}` : '');
const meteVarias = (tipo, id, n) => {
  for (let i = 0; i < n; i++) Pedido.metela(tipo, id || METAL.find((k) => Pedido.cuenta(k)));
};
/* escribe el nombre en una caja que todavía no lo tiene; la de regalo pasa a personalizada */
const nombra = (libres, texto) => {
  const c = libres.find((x) => x.tipo == 'pers') || libres[0];
  Object.assign(c, { tipo: 'pers', texto: texto.trim() });
  return [`Listo, ${libres.length > 1 ? 'una caja' : 'la caja'}${conBotella(c)} es personalizada y dice «${c.texto}».`];
};

/* lleva dos cajas → «la mía con plata y la de ella con rosa» */
function laMiaYLaSuya(p) {
  const m =
    Pedido.cajas.length == 2 &&
    p.x.match(
      /\bl[ao] mi[ao] (?:(?:va|que|sea|con|de|la|es|quiero) )*@(plata|oro|rosa)\b.*\bl[ao] (?:de (?:ella|el|mi \w+)|otr[ao]|suy[ao]) (?:(?:va|que|sea|con|de|la|es|quiero) )*@(plata|oro|rosa)\b/,
    );
  if (!m) return null;
  Pedido.cajas.forEach((c, i) => (c.botella = m[i + 1]));
  return [
    `Listo, ${Pedido.cajas.map((c, i) => `${c.texto ? `«${c.texto}»` : i ? 'la otra caja' : 'una caja'} va con la ${producto(c.botella).n}`).join(' y ')}.`,
  ];
}

/* lleva una Rosa → «y una caja para la rosa»: es la misma botella, ahora en su caja */
function cajaParaEsa(p) {
  const m = p.x.match(
    /^(?:(?:y|quiero|dame|agreg\w*|pon\w*|tambien|mejor|le|me|puedes?|,) )*(?:1 )?@(caja|pers) (?:para|a) (?:la|el|mi|esa|ese)(?: botella)?(?: de)? @(plata|oro|rosa)$/,
  );
  if (!m || !Pedido.cuenta(m[2])) return null;
  return [`Listo, la ${producto(Pedido.metela(m[1], m[2])).n} va en ${nombreDeCaja(m[1])}.`];
}

/* «ponlas en cajas» */
function todasEnCaja(p) {
  const m = p.x.match(
    /^(?:(?:y|mejor|ok|bueno|si|,) )*(?:pon|met|mand|empac|quier)\w*l[ao]s(?: (?:las 2|todas|ambas|cada 1))? en (?:sus? |1 )?@(caja|pers)$/,
  );
  /* «en caja las 3» */
  const alReves =
    /^(?:(?:y|mejor|ok|bueno|si|quiero|,) )*en (?:sus? |1 )?@(caja|pers) (?:l[ao]s (\d+)|todas|ambas|cada 1)$/.exec(
      p.x,
    ) ||
    ((/\bcajas\b/.test(p.s) || Pedido.piezas() == 1) &&
      /^(?:(?:y|mejor|ok|bueno|si|,) )*en (?:sus? |1 )?@(caja|pers)$/.exec(p.x));
  const va = m || (alReves && (!alReves[2] || +alReves[2] == Pedido.piezas()) && !p.pregunta && alReves);
  if (!va || Pedido.cajas.length) return null;
  const n = Pedido.piezas();
  meteVarias(va[1], '', n);
  return [`Listo, ${n > 1 ? `${n} botellas van en caja, cada una en la suya` : 'la botella va en caja'}.`];
}

/* «pon 3 oro en caja», «mete las 2 platas en caja» */
function estasEnCaja(p) {
  const m = p.x.match(
    /^(?:(?:y|mejor|ok|bueno|si|,) )*(?:(?:pon|met)\w* (?:l[ao]s? )?|l[ao]s? )(?:(\d+) )?(?:de )?@(plata|oro|rosa) (?:que )?(?:va |van |vaya |venga |vayan |sea |quiero |las quiero |la quiero )*en (?:sus? |1 )?@(caja|pers)$/,
  );
  const hay = m && Pedido.cuenta(m[2]);
  const n = m && (+m[1] || (/\bl[ao]s (?:de )?@/.test(p.x) ? hay : 1));
  if (!hay || n > hay) return null;
  meteVarias(m[3], m[2], n);
  return [`Listo, ${n > 1 ? `${n} ${producto(m[2]).n} van` : `la ${producto(m[2]).n} va`} en ${nombreDeCaja(m[3])}.`];
}

/* lleva 3 Oro → «una que sea para regalo, en caja», «en caja una de ellas» */
function unaEnCaja(p) {
  const x = p.x
    .replace(/^((?:y |,)*)en (?:1 )?@(caja|pers) 1( de (?:ellas|esas))?$/, '1 en @$2')
    .replace(
      /^(?:(?:y|pero|,) )*a 1 (?:de (?:ellas|esas) )?(?:le |me )?(?:pon|agreg)\w* (?:1 |la |su )?@(caja|pers)$/,
      '1 en @$1',
    );
  const m = x.match(
    /^(?:(?:y|quiero|pero|,) )*1 (?:de (?:ellas|esas|las \d+) )?(?:,? ?(?:que )?(?:sea|vaya|venga|va|es)? ?(?:para |de )?(?:un )?(?:regalo)? ?,? ?en )(?:su |1 )?@(caja|pers)$/,
  );
  const sueltas = METAL.filter((k) => Pedido.cuenta(k));
  /* lleva 2 Plata y 3 Oro → «en caja las de regalo»: no se sabe cuáles */
  if (
    /^(?:(?:y|pon|,) )*en (?:sus? |1 )?@caja l[ao]s (?:de|para|que son (?:de|para)) regal\w*$/.test(p.x) &&
    sueltas.length > 1
  )
    return { cuales: sueltas };
  if (!m || sueltas.length != 1 || Pedido.cajas.length) return null;
  Pedido.metela(m[1], sueltas[0]);
  return [`Listo, una ${producto(sueltas[0]).n} va en ${nombreDeCaja(m[1])}.`];
}

const SUAVE = '(?:(?:y|pero|mejor|no|bueno|ok|si|siempre|entonces|quiero|prefiero|ya|,) )*';
const deUnaVez = (cuerpo) => new RegExp(`^${SUAVE}${cuerpo}(?: (?:por favor|porfa|mejor|entonces|gracias))?$`);
const X_ = '@(plata|oro|rosa)';
const RE_PON_ESA = deUnaVez(
  `(?:la botella (?:mejor )?)?(?:pon\\w*|que lleve|con|que sea|es) (?:(?:la|una|de|botella|con) )*${X_}(?: normal| sencill[ao])?`,
);
const RE_LA_CAJA_CON = deUnaVez(
  `(?:(?:que|en) )*(?:la|mi|esa) @(?:caja|pers) (?:mejor )?(?:con|de|en) (?:la )?(?:de )?${X_}`,
);
const RE_QUE_LLEVE = deUnaVez(`(?:que )?(?:lleve|traiga|tenga|sea) (?:(?:la|de|con|una) )*${X_}`);
const RE_PREFIERE = /^(?:(?:no|mejor|bueno|siempre|si|,) )*prefiero (?:(?:la|una|con|de) )*@(plata|oro|rosa)$/;
/* la caja lleva Oro, o le falta botella → «ponle la de oro», «quiero que lleve plata», «prefiero la plata» */
function esaBotella(p) {
  if (p.pregunta || p.textos.length) return null;
  const faltan = Pedido.sinBotella();
  const pon = RE_PON_ESA.exec(p.x);
  if (faltan.length && pon) {
    if (/\btod[ao]s\b/.test(p.s)) faltan.splice(0, faltan.length, ...Pedido.cajas);
    faltan.forEach((c) => (c.botella = pon[1]));
    return [`Listo, ${faltan.length > 1 ? 'las cajas van' : 'la caja va'} con la ${producto(pon[1]).n}.`];
  }
  const sueltas = METAL.filter((k) => Pedido.cuenta(k));
  const m =
    RE_LA_CAJA_CON.exec(p.x) ||
    (!sueltas.length && (RE_QUE_LLEVE.exec(p.x) || RE_PREFIERE.exec(p.x) || (/\bla botella\b/.test(p.x) && pon)));
  if (m && Pedido.cajas.length == 1 && !faltan.length) {
    const [c] = Pedido.cajas;
    if (c.botella == m[1]) return [`Así va: la caja lleva la ${producto(m[1]).n}.`];
    c.botella = m[1];
    return [`Listo, la caja va con la ${producto(m[1]).n}.`];
  }
  /* lleva solo Oro → «prefiero plata» */
  const pref = RE_PREFIERE.exec(p.x);
  if (!pref || Pedido.cajas.length || sueltas.length != 1 || sueltas[0] == pref[1]) return null;
  const n = Pedido.cuenta(sueltas[0]);
  Pedido.pon(sueltas[0], 0);
  Pedido.pon(pref[1], n);
  return [`Cambié ${n} × ${producto(sueltas[0]).n} por ${n} × ${producto(pref[1]).n}.`];
}

/* «sin la plata», «mejor sin la de Ana» */
function sinEsa(p) {
  const m = deUnaVez(`sin (?:la|las|el|los) (?:de )?${X_}`).exec(p.x);
  if (m && Pedido.cuenta(m[1])) {
    const n = Pedido.cuenta(m[1]);
    if (n == Pedido.piezas()) return null;
    Pedido.pon(m[1], 0);
    return [`Quité ${n} × ${producto(m[1]).n}.`];
  }
  /* «sin la caja»: la botella se queda */
  if (
    (deUnaVez('sin (?:(?:la|las|el) )?@(?:caja|pers)').test(p.x) ||
      deUnaVez('(?:solo |nada mas )?la (?:pura )?botella sola').test(p.s) ||
      deUnaVez('sac\\w*l[ao]s? de (?:la |su |1 )?@(?:caja|pers)').test(p.x)) &&
    Pedido.cajas.length &&
    !Pedido.sinBotella().length
  ) {
    const van = Pedido.cajas.map((c) => producto(c.botella).n);
    Pedido.sueltaCajas();
    return [`Listo, sin caja: ${van.length > 1 ? 'las botellas van sueltas' : `la ${van[0]} va sola`}.`];
  }
  const de = /^(?:(?:mejor|y|no|,) )*sin la (?:caja )?(?:de|que dice) (.+)$/.exec(p.s);
  const c = de && Pedido.cajas.find((x) => x.texto && limpia(x.texto) == de[1]);
  if (!c || Pedido.piezas() == 1) return null;
  Pedido.sacaCaja(c);
  return [`Quité la caja que dice «${c.texto}».`];
}

/* lleva una sola cosa → «súmale una», «son 2», «son 2 nada más» */
function cuantasSon(p) {
  const lleva = N.prod.map((q) => q.id).filter((id) => Pedido.cuenta(id));
  if (lleva.length != 1 || p.pregunta || p.textos.length) return null;
  const [id] = lleva;
  if (esCaja(id) && Pedido.cajas.some((c) => c.texto)) return null;
  const mas = /^(?:(?:y|mejor|,) )*(?:sum|agreg|aument|pon)\w*(?:le|me|se)? (1|una?)(?: mas)?$/.exec(p.x);
  const son =
    /^(?:(?:no|perdon|digo|mejor|bueno|siempre|,) )*(?:son|serian|eran|van a ser) (\d{1,2})(?: (?:nada mas|nomas|solamente|en total))?$/.exec(
      p.x,
    );
  const mejor = /^(?:(?:no|perdon|bueno|,) )*mejor (?:solo |nomas )?(\d{1,2})$/.exec(p.x);
  const n = mas ? Pedido.cuenta(id) + 1 : son ? +son[1] : mejor ? +mejor[1] : 0;
  if (!n || n > TOPE || n == Pedido.cuenta(id)) return null;
  const antes = Pedido.cuenta(id),
    modelo = esCaja(id) && Pedido.cajas[Pedido.cajas.length - 1].botella;
  Pedido.pon(id, n);
  if (modelo) Pedido.sinBotella().forEach((c) => (c.botella = modelo));
  return [`${n > 1 ? 'Quedan' : 'Queda'} ${n} × ${producto(id).n}, en lugar de ${antes}.`];
}

/* solo lleva una caja → «la caja con el nombre Ana», «a la caja ponle rosa», «cambia la plata de la caja por rosa» */
function enLaCaja(p) {
  if (p.pregunta || Pedido.cajas.length != 1 || !/(?:^| )(?:la|mi|esa) @(?:caja|pers)\b/.test(p.x)) return null;
  if (/\b(?:otr[ao]s?|agreg\w*|tambien|ademas|aparte|sum\w*|quit\w*|sin|no|solo|nada)\b/.test(p.s)) return null;
  const [c] = Pedido.cajas,
    metales = [...p.x.matchAll(/@(plata|oro|rosa)/g)].map((m) => m[1]);
  if (p.textos.length == 1 && !metales.length && !c.texto) return nombra([c], p.textos[0]);
  if (p.textos.length || !metales.length || metales.length > 2 || /\d/.test(p.x)) return null;
  const nueva = metales[metales.length - 1];
  if ((metales.length == 2 && metales[0] != c.botella) || nueva == c.botella) return null;
  c.botella = nueva;
  return [`Listo, la caja va con la ${producto(nueva).n}.`];
}

/* varias cajas sin nombre → «ambas Ana», «las dos con el nombre Ana», «Ana en las dos» */
function mismoNombre(p, frase) {
  const libres = Pedido.cajas.filter((c) => c.tipo == 'pers' && !c.texto);
  if (libres.length < 2 || p.pregunta) return null;
  const QUIEN = '["“«]?(\\p{Lu}[\\p{L}\\d.&\'’ ]{0,38}?)["”»]?[.!\\s]*$';
  const TODAS = '(?:en\\s+)?(?:igual\\s+)?(?:ambas|todas|l[ao]s\\s+(?:dos|tres|cuatro|\\d+)|cada\\s+una)';
  const m =
    new RegExp(
      `^\\s*(?:que\\s+)?${TODAS}\\s*[,:]?\\s+(?:(?:que\\s+)?(?:digan|dicen|lleven|llevan|van\\s+a\\s+decir)\\s+|con\\s+(?:el\\s+)?nombre\\s+(?:de\\s+)?)?${QUIEN}`,
      'iu',
    ).exec(frase) ||
    new RegExp(
      `^\\s*["“«]?(\\p{Lu}[\\p{L}\\d.&'’ ]{0,38}?)["”»]?\\s+(?:en\\s+)?(?:ambas|todas|l[ao]s\\s+(?:dos|tres|cuatro|\\d+))[.!\\s]*$`,
      'u',
    ).exec(frase);
  if (
    !m ||
    !/^\p{Lu}/u.test(m[1]) ||
    /^(?:Oro|Plata|Rosa)(?!\p{L})/u.test(m[1]) ||
    p.ciudad ||
    p.renglones.some((r) => METAL.includes(r.id))
  )
    return null;
  libres.forEach((c) => (c.texto = m[1].trim()));
  return [`Listo, ${libres.length > 2 ? `las ${libres.length} cajas` : 'las dos cajas'} dicen «${m[1].trim()}».`];
}

/* «mejor en vez de las oro, plata» */
function enVezDeEsa(p) {
  const m =
    /^(?:(?:no|mejor|y|,) )*en (?:vez|lugar) de (?:(?:la|las|el|los) )?(?:de )?@(plata|oro|rosa) ?,? (?:(?:mejor|ponme|dame|quiero|la|las|de) )*@(plata|oro|rosa)$/.exec(
      p.x,
    ) ||
    /^(?:(?:y|pero|,) )*(?:la|las|el|los) (?:de )?@(plata|oro|rosa) (?:(?:mejor|que|sean?|con|de|por|cambial[ao]s?|a) )+@(plata|oro|rosa)$/.exec(
      p.x,
    );
  const n = m && Pedido.cuenta(m[1]);
  if (!n || m[1] == m[2]) return null;
  Pedido.pon(m[1], 0);
  Pedido.pon(m[2], Math.min(TOPE, Pedido.cuenta(m[2]) + n));
  return [`Cambié ${n} × ${producto(m[1]).n} por ${n} × ${producto(m[2]).n}.`];
}

/* lleva 2 Oro → «sube a 3 las de oro», «ponme 3 oro en vez de 2» */
function fijaEsa(p) {
  const m =
    /^(?:(?:y|mejor|,) )*(?:sub|baj|dej)\w* (?:a |en )?(\d+) (?:las |los )?(?:de )?@(plata|oro|rosa)$/.exec(p.x) ||
    /^(?:\w+ )?(\d+) (?:de )?@(plata|oro|rosa) en (?:vez|lugar) de \d+$/.exec(p.x);
  const hay = m && Pedido.cuenta(m[2]);
  if (!hay || +m[1] == hay || +m[1] > TOPE || !+m[1]) return null;
  Pedido.pon(m[2], +m[1]);
  return [`${+m[1] > 1 ? 'Quedan' : 'Queda'} ${m[1]} × ${producto(m[2]).n}, en lugar de ${hay}.`];
}

/* lleva 2 Oro → «una de ellas mejor plata», «una por plata», «la mitad de plata» */
function algunasDeOtra(p) {
  const sueltas = METAL.filter((k) => Pedido.cuenta(k));
  if (p.pregunta || Pedido.cajas.length || sueltas.length != 1) return null;
  const [id] = sueltas,
    hay = Pedido.cuenta(id);
  const una =
    /^(?:(?:y|pero|,) )*(\d+) (?:de (?:ellas|esas) )?(?:(?:mejor|por|a|que|sean?|de|con|en) )+@(plata|oro|rosa)$/.exec(
      p.x,
    );
  const mitad = /^(?:(?:que|mejor|,) )*(?:la )?mitad (?:(?:de|con|sea|sean|en|por) )*@(plata|oro|rosa)$/.exec(p.x);
  const n = una && /\b(?:por|mejor|ellas|esas|que)\b/.test(p.x) ? +una[1] : mitad && hay % 2 == 0 ? hay / 2 : 0;
  const otra = una ? una[2] : mitad && mitad[1];
  if (!n || n >= hay || otra == id) return null;
  Pedido.pon(id, hay - n);
  Pedido.pon(otra, n);
  return [`Cambié ${n} × ${producto(id).n} por ${n} × ${producto(otra).n}.`];
}

/* lleva 2 Oro → «una oro menos», «bájale una a la oro», «deja una sola de oro» */
function menosDeEsa(p) {
  const menos =
    /^(?:(?:y|pon|mejor|,) )*(?:(\d+) )?(?:de )?@(plata|oro|rosa) menos$/.exec(p.x) ||
    /^(?:(?:y|mejor|,) )*(?:baj|quit|rest)\w* (\d+) a (?:la|las) (?:de )?@(plata|oro|rosa)$/.exec(p.x);
  const quedan =
    /^(?:(?:y|mejor|,) )*dej\w* (?:solo |nada mas |nomas )?(\d+) (?:sola |solas |nada mas )?(?:de )?@(plata|oro|rosa)$/.exec(
      p.x,
    );
  const m = menos || quedan;
  const hay = m && Pedido.cuenta(m[2]);
  const n = menos ? hay - (+m[1] || 1) : quedan ? +m[1] : 0;
  if (!hay || n < 1 || n >= hay) return null;
  Pedido.pon(m[2], n);
  return [`${n > 1 ? 'Quedan' : 'Queda'} ${n} × ${producto(m[2]).n}, en lugar de ${hay}.`];
}

/* «ponles plata a las dos» */
function esaATodas(p) {
  const m =
    /^(?:(?:y|mejor|,) )*pon(?:les?|ganles?)? (?:la )?(?:de )?@(plata|oro|rosa) a (?:las (\d+)|tod[ao]s|ambas|las cajas)$/.exec(
      p.x,
    );
  if (!m || !Pedido.cajas.length || (m[2] && +m[2] != Pedido.cajas.length)) return null;
  Pedido.cajas.forEach((c) => (c.botella = m[1]));
  return [
    `Listo, ${Pedido.cajas.length > 1 ? `las ${Pedido.cajas.length} cajas van` : 'la caja va'} con la ${producto(m[1]).n}.`,
  ];
}

/* ya lleva la caja de regalo → «la de 1800» */
function esaMisma(p) {
  const m = /^(?:(?:si|ok|va|,) )*(?:(?:la|esa|1) )?@(caja|pers)$/.exec(p.x);
  if (
    !m ||
    p.pregunta ||
    Pedido.cajas.length != 1 ||
    Pedido.cajas[0].tipo != m[1] ||
    !/^(?:(?:si|ok|va|,) )*(?:la|esa)\b/.test(p.s)
  )
    return null;
  return [`Así va: llevas la ${producto(m[1]).n.toLowerCase()}.`];
}

/* «y la plata también» */
function tambienEsa(p) {
  const m =
    /^(?:(?:y|bueno|ok|va|,) )*(?:(?:quiero|dame|agrega\w*|pon\w*) )?(?:la|una) (?:de )?@(plata|oro|rosa) tambien$/.exec(
      p.x,
    );
  if (!m || p.pregunta || Pedido.cuenta(m[1])) return null;
  Pedido.pon(m[1], 1);
  return [`Agregué 1 × ${producto(m[1]).n}.`];
}

/* lleva 1 Oro → «con caja», «envuélvela en caja», «agrégale caja» */
function conCaja(p) {
  const sueltas = METAL.filter((k) => Pedido.cuenta(k));
  if (Pedido.piezas() != 1 || !sueltas.length || p.pregunta) return null;
  const m = deUnaVez(
    '(?:(?:envuelv|empac|met|guard)\\w* en|con|agregale|sumale|ponle) (?:su |la |1 |una )?@(caja|pers)',
  ).exec(p.x);
  /* «con caja y su nombre: Renata» */
  const conNombre =
    p.textos.length == 1 &&
    /^(?:(?:y|pero|mejor|ok|,) )*(?:con|en) (?:su |la |1 |una )?@(?:caja|pers) ?,? (?:(?:y|con|su|el|nombre|que|diga) )*(?:texto )?§ ?\d+$/.test(
      p.x,
    );
  if (conNombre) {
    Pedido.metela('pers', sueltas[0]);
    Pedido.cajas[Pedido.cajas.length - 1].texto = p.textos[0];
    return [`Listo, la ${producto(sueltas[0]).n} va en caja personalizada y dice «${p.textos[0]}».`];
  }
  if (!m) return null;
  Pedido.metela(m[1], sueltas[0]);
  return [`Listo, la ${producto(sueltas[0]).n} va en ${nombreDeCaja(m[1])}.`];
}

/* «personalízala», «quiero la personalizada», «sin nombre», «que sea la de regalo» */
function otroTipoDeCaja(p) {
  if (Pedido.cajas.length != 1 || p.pregunta || p.textos.length || METAL.some((k) => Pedido.cuenta(k))) return null;
  const [c] = Pedido.cajas;
  if (c.tipo == 'caja' && (/^(?:personaliz\w*l[ao]|personalizad[ao])$/.test(p.s) || deUnaVez('la @pers').test(p.x))) {
    c.tipo = 'pers';
    return ['Listo, ahora es la personalizada.'];
  }
  if (
    c.tipo == 'pers' &&
    !c.texto &&
    (deUnaVez('sin (?:nombre|letras|personalizar)').test(p.s) || deUnaVez('(?:que sea )?(?:la|el) de regalo').test(p.s))
  ) {
    c.tipo = 'caja';
    return ['Listo, ahora es la caja de regalo, sin nombre.'];
  }
  return null;
}

/* «ya no Ana, mejor Eva», «Eva en lugar de Ana», «corrige: Eva» */
function otroNombre(p, frase) {
  const NUEVO = '["“«]?(\\p{Lu}[\\p{L}\\d.&\'’ ]{0,38}?)["”»]?[.!\\s]*$';
  const conTexto = Pedido.cajas.filter((c) => c.texto);
  for (const c of conTexto) {
    const T = literal(c.texto);
    const m =
      new RegExp(
        `(?:ya\\s+no|no\\s+es|no|en\\s+vez\\s+de|en\\s+lugar\\s+de)\\s+(?:que\\s+diga\\s+)?${T}\\s*,?\\s+(?:(?:mejor|sino|es|ponle|pon|que\\s+diga)\\s+)*${NUEVO}`,
        'iu',
      ).exec(frase) ||
      /* «cambia Tío Memo por Beto» */
      new RegExp(
        `^\\s*(?:c[aá]mbi\\p{L}*|corrige|corr[ií]j\\p{L}*)\\s+(?:(?:a|de|el\\s+nombre(?:\\s+de)?|la\\s+de)\\s+)?${T}\\s+(?:por|a)\\s+(?:el\\s+nombre\\s+(?:de\\s+)?)?${NUEVO}`,
        'iu',
      ).exec(frase) ||
      /* «la caja de Luis que diga Beto» */
      new RegExp(
        `^\\s*(?:que\\s+)?(?:a\\s+)?la\\s+(?:caja\\s+)?(?:de|que\\s+dice)\\s+${T}\\s*,?\\s+(?:mejor\\s+|ahora\\s+)?(?:que\\s+(?:mejor\\s+|ahora\\s+)?diga|ponle|dice)\\s+(?:mejor\\s+)?${NUEVO}`,
        'iu',
      ).exec(frase) ||
      new RegExp(
        `^\\s*(?:mejor\\s+|que\\s+diga\\s+|ponle\\s+)*["“«]?(\\p{Lu}[\\p{L}\\d.&'’ ]{0,38}?)["”»]?\\s+en\\s+(?:lugar|vez)\\s+de\\s+${T}[.!\\s]*$`,
        'iu',
      ).exec(frase);
    if (
      m &&
      !/^(?:oro|plata|rosa|dorad|con|la|el)(?!\p{L})/iu.test(m[1]) &&
      !p.renglones.some((r) => METAL.includes(r.id)) &&
      limpia(m[1]) != limpia(c.texto)
    ) {
      const antes = c.texto;
      c.texto = m[1].trim();
      return [`Listo, la caja ahora dice «${c.texto}», ya no «${antes}».`];
    }
  }
  const corrige = new RegExp(
    `^\\s*(?:corrige|correcci[oó]n|correcto|(?:el|su)\\s+nombre\\s+(?:correcto|bien\\s+escrito)(?:\\s+es)?)\\s*:?\\s+${NUEVO}`,
    'iu',
  ).exec(frase);
  if (!corrige || conTexto.length != 1 || !/^\p{Lu}/u.test(corrige[1])) return null;
  const antes = conTexto[0].texto;
  conTexto[0].texto = corrige[1].trim();
  return [`Listo, la caja ahora dice «${conTexto[0].texto}», ya no «${antes}».`];
}

/* lleva varias → «quédate con la oro», «me quedo con la oro» */
function soloEsa(p) {
  const m =
    /^(?:(?:no|mejor|bueno|siempre|entonces|,) )*(?:(?:me|nos) )?qued(?:o|ate|amos|emos)\w* (?:solo |nada mas )?con (?:la|una) (?:de )?@(plata|oro|rosa)$/.exec(
      p.x,
    );
  if (!m || !Pedido.cuenta(m[1]) || Pedido.piezas() == Pedido.cuenta(m[1])) return null;
  METAL.forEach((k) => k != m[1] && Pedido.pon(k, 0));
  [...Pedido.cajas].forEach((c) => Pedido.sacaCaja(c));
  return [`Listo, te quedas solo con ${Pedido.cuenta(m[1])} × ${producto(m[1]).n}.`];
}

/* quitó la Plata → «regresa la plata» */
function regresala(p) {
  const m =
    /^(?:(?:mejor|no|si|siempre|,) )*(?:regres|devuelv|vuelv|deja)\w*(?: a poner| a agregar| a meter)? (?:la|las|el|los) (?:de )?@(plata|oro|rosa)$/.exec(
      p.x,
    );
  const tenia = m && anterior && anterior.botellas[m[1]];
  if (!tenia || Pedido.cuenta(m[1])) return null;
  Pedido.pon(m[1], tenia);
  return [`Regresé ${tenia} × ${producto(m[1]).n}.`];
}

/* lleva varias cajas → «una que diga Mamá», «otra que diga Papá», «la de plata que diga Beto» */
function unaQueDiga(p) {
  /* «la primera dice Ana y la segunda Luis» lo reparte reparto.js */
  if (p.textos.length != 1 || p.pregunta || (nombresPorCaja(p.limpio, true) || []).length > 1) return null;
  const libres = Pedido.cajas.filter((c) => !c.texto);
  /* «las de oro que digan Papá» */
  const lasDe =
    /^(?:(?:y|que|a|mejor|,) )*(?:las|los) (?:de|con|que llevan) (?:la )?@(plata|oro|rosa) (?:(?:que|con|texto|digan|diga|dicen|lleven|el|nombre|ponles) ?)+(?:§ ?\d+)?$/.exec(
      p.x.trim(),
    );
  if (lasDe) {
    const suyas = Pedido.cajas.filter((c) => c.botella == lasDe[1]);
    if (!suyas.length) return null;
    suyas.forEach((c) => Object.assign(c, { tipo: 'pers', texto: p.textos[0] }));
    return [
      `Listo, ${suyas.length > 1 ? `las ${suyas.length} cajas` : 'la caja'}${conBotella(suyas[0])} ${suyas.length > 1 ? 'son personalizadas y dicen' : 'es personalizada y dice'} «${p.textos[0]}».`,
    ];
  }
  const deCual =
    /^(?:(?:y|que|a|mejor|tambien|,) )*(?:la|el) (?:de|con|que lleva) (?:la )?@(plata|oro|rosa) (?:tambien )?(?:(?:que|con|texto|diga|dice|lleve|el|nombre|ponle) ?)*(?:§ ?\d+)?$/.exec(
      p.x.trim(),
    );
  if (deCual) {
    const suyas = libres.filter((c) => c.botella == deCual[1]);
    return suyas.length ? nombra(suyas, p.textos[0]) : null;
  }
  const una =
    /^(?:(?:y|que|a|,) )*(?:la |el )?(?:1|una|otra|otro|primera|segunda|tercera|ultima)(?: @caja| @pers)?(?: de (?:ellas|esas|las cajas))? (?:(?:que|con|texto|diga|dice|lleve|el|nombre|ponle) ?)*(?:§ ?\d+)?$/.test(
      p.x.trim(),
    );
  if (
    una &&
    libres.length &&
    Pedido.cajas.length > 1 &&
    !(/@/.test(p.x) && (libres.length < 2 || /\botra @/.test(p.x)))
  )
    return nombra(libres, p.textos[0]);
  /* le falta el nombre a una sola → «que diga Abuelo» */
  const sinNombre = libres.filter((c) => c.tipo == 'pers');
  const soloEso = /^(?:(?:y|que|texto|diga|dice|lleve|con|el|nombre|ponle|,) ?)+(?:§ ?\d+)?$/.test(p.x.trim());
  return soloEso && sinNombre.length == 1 && Pedido.cajas.length > 1 ? nombra(sinNombre, p.textos[0]) : null;
}

/* «agrega otra igual a la de Papá» */
function otraComoEsa(p) {
  /* lleva la de Ana → «una más que diga Eva» */
  const ultima = Pedido.cajas[Pedido.cajas.length - 1];
  if (
    p.textos.length == 1 &&
    ultima &&
    ultima.texto &&
    Pedido.cajas.every((c) => c.texto) &&
    /^(?:(?:y|quiero|dame|agrega\w*|pon\w*|,) )*(?:1 mas|otra)(?: igual| mas)?(?: ,)?(?: pero)? (?:(?:que|con|texto|diga|dice|el|nombre) ?)+(?:§ ?\d+)?$/.test(
      p.x.trim(),
    )
  ) {
    Pedido.cajas.push({ tipo: 'pers', botella: ultima.botella, texto: p.textos[0] });
    return [`Agregué otra caja personalizada${conBotella(ultima)}: «${p.textos[0]}».`];
  }
  /* «agrégame uno igual para mi suegra Martha» */
  if (
    ultima &&
    ultima.texto &&
    p.persona &&
    !p.pregunta &&
    !p.textos.length &&
    /^(?:(?:y|quiero|dame|agrega\w*|pon\w*|,) )*(?:1|otra|otro)(?: mas)? igual para (?:mi )?\w+$/.test(p.x)
  ) {
    Pedido.cajas.push({ tipo: 'pers', botella: ultima.botella, texto: p.persona });
    return [`Agregué otra caja personalizada${conBotella(ultima)}: «${p.persona}».`];
  }
  if (!/\b(?:otra|1 mas|una mas) (?:caja )?(?:igual|como|identica)\b/.test(p.s) || p.pregunta) return null;
  const esa = Pedido.cajas.find((c) => c.texto && ` ${p.s} `.includes(` ${limpia(c.texto)} `));
  if (!esa) return null;
  Pedido.cajas.push({ tipo: esa.tipo, botella: esa.botella, texto: '' });
  return [`Agregué otra ${producto(esa.tipo).n.toLowerCase()}${conBotella(esa)}, como la de «${esa.texto}».`];
}

/* «ponle Arturo a una de oro» */
function nombreAUna(p, frase) {
  const m =
    /(?:p[oó]n(?:le|gale|ganle)?|gr[aá]b\p{L}*|escr[ií]b\p{L}*)\s+(?:el\s+nombre\s+(?:de\s+)?)?["“«]?(\p{L}[\p{L}. ]{0,38}?)["”»]?\s+a\s+(?:una|la|1)(?:\s+(?:de\s+las\s+)?cajas?)?(?:\s+(?:de|con)\s+(?:la\s+)?(?:de\s+)?(oro\s+rosa|rosa|oro|plata))?[.!\s]*$/iu.exec(
      frase,
    );
  if (!m || !/^\p{Lu}/u.test(m[1])) return null;
  const ed = m[2] && (/rosa/i.test(m[2]) ? 'rosa' : m[2].toLowerCase());
  const libres = Pedido.cajas.filter((c) => !c.texto && (!ed || c.botella == ed));
  return libres.length ? nombra(libres, m[1]) : null;
}

/* lleva 3 Oro → «la de mi papá en caja»; lleva una → «ponle caja» */
function esaEnCaja(p) {
  const sueltas = METAL.filter((k) => Pedido.cuenta(k));
  if (sueltas.length != 1 || p.pregunta) return null;
  const deAlguien =
    /^(?:(?:y|pero|,) )*(?:la|el) (?:de|para) (?:mi|el|la|un) \w+ (?:va |que vaya )?en (?:su |1 )?@(caja|pers)$/.exec(
      p.x,
    );
  const ponle =
    Pedido.cuenta(sueltas[0]) == 1 &&
    /^(?:(?:y|mejor|,) )*(?:pon|met)(?:e|le|ele|gale|anle)? (?:la |su |1 )?@(caja|pers)$/.exec(p.x);
  /* «esa que vaya en caja» */
  const esa =
    /^(?:(?:y|pero|,) )*(?:esa|esta|ese) (?:que |mejor )*(?:vaya |va |venga |quiero )?en (?:su |1 )?@(caja|pers)$/.exec(
      p.x,
    );
  const m = (!Pedido.cajas.length && deAlguien) || ponle || (!Pedido.cajas.length && esa);
  if (!m) return null;
  Pedido.metela(m[1], sueltas[0]);
  return [`Listo, ${Pedido.cuenta(sueltas[0]) ? 'una' : 'la'} ${producto(sueltas[0]).n} va en ${nombreDeCaja(m[1])}.`];
}

/* lleva una caja → «y otra pero con oro» */
function otraCajaCon(p) {
  const m =
    /^(?:(?:y|quiero|dame|agrega\w*|,) )*otra (?:mas )?(?:(?:pero|igual|,) )*con (?:la )?(?:de )?@(plata|oro|rosa)$/.exec(
      p.x,
    );
  if (!m || !esCaja(Pedido.ultimo)) return null;
  Pedido.cajas.push({ tipo: Pedido.ultimo, botella: m[1], texto: '' });
  return [`Agregué otra ${producto(Pedido.ultimo).n.toLowerCase()} con ${producto(m[1]).n}.`];
}

/* solo lleva cajas → «quita la primera» */
function quitaLaPrimera(p) {
  const m = /^(?:mejor )?(?:quit|sac|elimin|borr)\w* (?:la |el )?(primera|segunda|tercera|ultima)(?: caja)?$/.exec(p.s);
  if (!m || Pedido.cajas.length < 2 || METAL.some((k) => Pedido.cuenta(k))) return null;
  const c = Pedido.cajas.at(m[1] == 'ultima' ? -1 : ['primera', 'segunda', 'tercera'].indexOf(m[1]));
  if (!c) return null;
  Pedido.sacaCaja(c);
  return [`Quité la caja${conBotella(c)}${c.texto ? ` que dice «${c.texto}»` : ''}.`];
}

/* «a la de Familia Ruiz ponle oro rosa», «cambia la de Ana a plata» */
function laDe(p) {
  const m = /@(plata|oro|rosa)$/.exec(p.x);
  if (!m || p.pregunta) return null;
  const antes = p.x.slice(0, m.index).replace(/§ ?\d+/g, ' ');
  const c = Pedido.cajas.find((q) => {
    const T = limpia(q.texto || '');
    if (!T) return false;
    const i = ` ${antes} `.indexOf(` ${T} `);
    if (i < 0) return false;
    const pre = antes.slice(0, i).trim(),
      pos = antes.slice(i + T.length).trim();
    return (
      /^(?:(?:y|a|mejor|que|cambia\w*|pon\w*) )*la(?: @?(?:caja|pers))?(?: (?:de|que dice))?$/.test(pre) &&
      /^(?:(?:mejor|ponle|pon|que|sea|va|vaya|con|a|por|de|la|lleve|quiero|una|botella) ?)*$/.test(pos)
    );
  });
  if (!c) return null;
  if (c.botella == m[1]) return [`Así va: la caja de «${c.texto}» lleva la ${producto(m[1]).n}.`];
  c.botella = m[1];
  return [`Listo, la caja de «${c.texto}» va con la ${producto(m[1]).n}.`];
}

/* «la de oro Carlos, la de plata Sergio» */
function nombrePorBotella(p, frase) {
  if (p.pregunta || Pedido.cajas.length < 2) return null;
  const RE =
    /(?:^|[\s,;])(?:[Aa]\s+)?[Ll]a\s+(?:caja\s+)?(?:(?:de|con)\s+)?(?:la\s+)?([Oo]ro\s+[Rr]osa|[Rr]osa|[Oo]ro|[Pp]lata)\s*[:,]?\s+(?:(?:ponle|que\s+diga|dice|para|con|es)\s+)?(?!(?:que|mejor|en|por|ya|no|con|va|es|para|y)(?!\p{L}))(\p{L}[\p{L}.]+(?:\s+(?:de\s+|la\s+)*\p{Lu}[\p{L}.]+)*)/gu;
  const van = [...frase.matchAll(RE)].map((m) => {
    const id = /rosa/i.test(m[1]) ? 'rosa' : m[1].toLowerCase();
    const suyas = Pedido.cajas.filter((c) => c.botella == id);
    return { caja: suyas.length == 1 && suyas[0], texto: m[2] };
  });
  if (/(?<!\p{L})para(?!\p{L})/u.test(frase) && van.length > 1 && van.every((v) => v.caja && v.caja.tipo == 'caja')) {
    /* cajas sin nombre: solo dice para quién es cada una */
    if (/\p{L}{3,}/u.test(frase.replace(RE, ' '))) return null;
    van.forEach((v) => (v.caja.para = v.texto));
    return [
      `Anotado: ${juntaY(van.map((v) => `la ${producto(v.caja.botella).n} para ${v.texto}`))}. Si quieres que cada caja diga su nombre, dime «con nombre»: son ${$(producto('pers').$ - producto('caja').$)} más por caja.`,
    ];
  }
  if (van.length < 2 || van.some((v) => !v.caja) || new Set(van.map((v) => v.caja)).size < van.length) return null;
  if (/\p{L}{3,}/u.test(frase.replace(RE, ' '))) return null;
  const suben = van.filter((v) => v.caja.tipo == 'caja').length;
  van.forEach((v) => Object.assign(v.caja, { tipo: 'pers', texto: v.texto[0].toUpperCase() + v.texto.slice(1) }));
  return [
    `Listo: ${juntaY(van.map((v) => `«${v.caja.texto}» con ${producto(v.caja.botella).n}`))}.${suben ? ` La personalizada son ${$(producto('pers').$ - producto('caja').$)} más por caja.` : ''}`,
  ];
}

/* lleva 5 y 5 → «mejor 3 y 3» */
function tantasDeCadaUna(p) {
  const m = /^(?:(?:mejor|no|que sean|ok|solo|dejalas en|,) )*(\d+) y (\d+)$/.exec(p.x);
  const hay = METAL.filter((k) => Pedido.cuenta(k));
  if (!m || p.pregunta || m[1] != m[2] || hay.length != 2 || !+m[1] || +m[1] * 2 > TOPE) return null;
  hay.forEach((k) => Pedido.pon(k, +m[1]));
  return [`Quedan ${juntaY(hay.map((k) => `${m[1]} × ${producto(k).n}`))}.`];
}

/* «a la caja de oro ponle Eva» */
function nombreALaDe(p, frase) {
  const m =
    /^\s*(?:y\s+)?(?:a\s+)?la\s+(?:caja\s+)?(?:(?:de|con)\s+)?(?:la\s+)?(oro\s+rosa|rosa|oro|plata)\s+(?:ponle|que\s+diga|gr[aá]bale|escr[ií]bele)\s+(?:el\s+nombre\s+(?:de\s+)?)?["“«]?(\p{L}[\p{L}\d.&'’ ]{0,38}?)["”»]?[.!\s]*$/iu.exec(
      frase,
    );
  if (!m || p.pregunta || /^(?:oro|plata|rosa|la|un|una|el)(?!\p{L})/iu.test(m[2])) return null;
  const ed = /rosa/i.test(m[1]) ? 'rosa' : m[1].toLowerCase();
  const suyas = Pedido.cajas.filter((c) => c.botella == ed && !c.texto);
  return suyas.length ? nombra(suyas, m[2]) : null;
}

/* la caja dice «Mamá Lucha» → «la de mi mamá con la rosa» */
function porSuPalabra(p) {
  const m =
    /^(?:(?:y|pero|mejor|,) )*(?:la|el) de (?:mi |la |el )?(\w+) (?:(?:va|que|sea|mejor|con|de|en|es|quiero) )*(la )?@(plata|oro|rosa)$/.exec(
      p.x,
    );
  const suyas =
    m &&
    Pedido.cajas.filter((c) =>
      limpia(c.texto || '')
        .split(' ')
        .includes(m[1]),
    );
  if (!suyas || suyas.length != 1 || suyas[0].botella == m[3]) return null;
  const c = suyas[0],
    otra = Pedido.cajas.length == 2 && m[2] && Pedido.cajas.find((x) => x != c && x.botella == m[3]);
  /* «con la rosa»: esa ya la llevaba la otra caja, así que se cambian */
  if (otra) otra.botella = c.botella;
  c.botella = m[3];
  return [
    `Listo, «${c.texto}» va con la ${producto(c.botella).n}${otra ? ` y ${otra.texto ? `«${otra.texto}»` : 'la otra'} con la ${producto(otra.botella).n}` : ''}.`,
  ];
}

/* «quita todo lo que sea plata», «duplica las rosas» */
function todoDeEsa(p) {
  const sale = /^quit\w* tod[ao]s? (?:(?:l[ao]s?|que|sean?|son|de|con|lleven?|tenga|el) )*@(plata|oro|rosa)$/.exec(p.x);
  if (sale) {
    const sueltas = Pedido.cuenta(sale[1]),
      cajas = Pedido.cajas.filter((c) => c.botella == sale[1]);
    if (!sueltas && !cajas.length) return null;
    Pedido.pon(sale[1], 0);
    cajas.forEach((c) => Pedido.sacaCaja(c));
    const n = producto(sale[1]).n;
    return [
      `Quité ${[sueltas && `${sueltas} × ${n}`, cajas.length && `${cajas.length > 1 ? `${cajas.length} cajas` : 'la caja'} con ${n}`].filter(Boolean).join(' y ')}.`,
    ];
  }
  const doble = /^(?:(?:mejor|y|,) )*(?:duplic\w*|el doble) (?:(?:de|la|las|el|los) )*@(plata|oro|rosa)$/.exec(p.x);
  if (!doble || !Pedido.cuenta(doble[1])) return null;
  Pedido.pon(doble[1], Math.min(TOPE, 2 * Pedido.cuenta(doble[1])));
  return [`Listo, ahora son ${Pedido.cuenta(doble[1])} × ${producto(doble[1]).n}.`];
}

/* «la de plata sin nombre» */
function esaSinNombre(p) {
  const m =
    /^(?:(?:y|que|mejor|pero|,) )*(?:la|las|el) (?:de|con) (?:la )?@(plata|oro|rosa) (?:va |van |vaya )?sin (?:nombre|letras|nada|texto)$/.exec(
      p.x,
    );
  const suyas = m && Pedido.cajas.filter((c) => c.botella == m[1]);
  if (!suyas || !suyas.length) return null;
  suyas.forEach((c) => Object.assign(c, { tipo: 'caja', texto: '' }));
  return [
    `Va, ${suyas.length > 1 ? 'las cajas' : 'la caja'}${conBotella(suyas[0])} ${suyas.length > 1 ? 'quedan' : 'queda'} sin nombre.`,
  ];
}

/* la caja dice «Oro para mi rey» → «quita "para mi rey"» */
function recortaTexto(p, frase) {
  const m =
    /^\s*(?:mejor\s+)?qu[ií]t\p{L}*\s+(?:(?:lo\s+de|la\s+parte\s+de|el|la)\s+)?["“«](.{1,40}?)["”»][.!\s]*$/iu.exec(
      frase,
    );
  const c = m && Pedido.cajas.find((x) => x.texto.includes(m[1]) && x.texto != m[1]);
  if (!c) return null;
  const antes = c.texto;
  c.texto = antes
    .replace(m[1], '')
    .replace(/\s+/g, ' ')
    .replace(/^[\s,]+|[\s,]+$/g, '');
  return [`Listo, la caja ahora dice «${c.texto}», ya no «${antes}».`];
}

/* «Fernanda va con "ph": Phernanda» */
function seEscribe(p, frase) {
  const m =
    /^\s*(\p{Lu}[\p{L} ]{1,30}?)\s+(?:va|es|se\s+escribe|lleva)\s+con\s+.{1,20}?[:,]\s*["“«]?(\p{Lu}[\p{L}. ]{1,38}?)["”»]?[.!\s]*$/u.exec(
      frase,
    );
  const c = m && Pedido.cajas.find((x) => limpia(x.texto) == limpia(m[1]));
  if (!c) return null;
  c.texto = m[2];
  return [`Listo, la caja ahora dice «${c.texto}», ya no «${m[1]}».`];
}

/* «que diga Danielito 40» → «perdón, son 41» */
function otroNumero(p) {
  const m =
    /^(?:(?:no|perdon|ay|uy|digo|me equivoque|bueno|,) )*(?:son|eran|es|cumple|cumplen|fueron) (\d{1,4})(?: anos)?$/.exec(
      p.s,
    );
  const con = m && Pedido.cajas.filter((c) => /(?<!\d)\d{1,4}(?!\d)/.test(c.texto || ''));
  if (!con || con.length != 1 || (con[0].texto.match(/\d+/g) || []).length != 1 || p.pregunta) return null;
  const era = con[0].texto;
  if (era.includes(m[1])) return null;
  con[0].texto = era.replace(/\d+/, m[1]);
  return [`Listo, la caja ahora dice «${con[0].texto}», ya no «${era}».`];
}

/* lleva 2 Oro → «la segunda con Plata» */
function laSegunda(p) {
  const m =
    /^(?:(?:y|pero|ok|mejor|,) )*la (?:segunda|otra|ultima|2) (?:(?:mejor|que|sea|con|de|en) )+@(plata|oro|rosa)$/.exec(
      p.x,
    );
  const hay = METAL.filter((k) => Pedido.cuenta(k));
  if (!m || p.pregunta) return null;
  const [una, otra] = Pedido.cajas;
  if (otra && !hay.length && Pedido.cajas.length == 2 && una.botella == otra.botella && una.botella != m[1]) {
    otra.botella = m[1];
    return [`Listo: una caja va con ${producto(una.botella).n} y la otra con ${producto(m[1]).n}.`];
  }
  if (una || hay.length != 1 || Pedido.cuenta(hay[0]) != 2 || hay[0] == m[1]) return null;
  Pedido.pon(hay[0], 1);
  Pedido.pon(m[1], 1);
  return [`Listo: 1 × ${producto(hay[0]).n} y 1 × ${producto(m[1]).n}.`];
}

/* 3 cajas, una de cada una → «quita la de Plata»: es la caja, no lleva Plata suelta */
function quitaSuCaja(p) {
  const m =
    /^(?:(?:y|pero|ok|mejor|no|,) )*(?:quita\w*|elimina\w*|borra\w*|saca\w*|ya no quiero) (?:la |el )(?:@caja )?(?:(?:de|con|que lleva) )*(?:la )?@(plata|oro|rosa)$/.exec(
      p.x,
    );
  if (!m || Pedido.cuenta(m[1]) || p.pregunta) return null;
  const suyas = Pedido.cajas.filter((c) => c.botella == m[1]);
  if (suyas.length != 1 || Pedido.piezas() < 2) return null;
  Pedido.quitaCaja(suyas[0]);
  return [`Quité la caja con ${producto(m[1]).n}${suyas[0].texto ? `, la de «${suyas[0].texto}»` : ''}.`];
}

/* ya lleva su caja → «la caja es para regalo», «es para mi suegra»: lo cuenta, no pide otra */
function laCajaEs(p) {
  if (!Pedido.cajas.length || p.pregunta || p.textos.length) return null;
  if (
    !/^(?:(?:y|pero|ok|,) )*(?:la|las|esa|esas|mi) @(?:caja|pers) (?:es|son|va|seria) (?:para|de) (?:(?:1|un|una|mi|el|la) )?(?!@)\w+(?: \w+)?$/.test(
      p.x,
    )
  )
    return null;
  return ['Anotado.'];
}

/* lleva una sola botella suelta y cajas → «quita la botella» */
function quitaLaSuelta(p) {
  const hay = METAL.filter((k) => Pedido.cuenta(k));
  if (hay.length != 1 || !Pedido.cajas.length || p.pregunta) return null;
  if (
    !/^(?:(?:y|pero|ok|mejor|no|,) )*(?:quita\w*|elimina\w*|sin|ya no quiero) (?:la|las) (?:botellas?|sueltas?|de aparte)(?: sueltas?| (?:de |que va )?aparte)?$/.test(
      p.x,
    )
  )
    return null;
  const n = Pedido.cuenta(hay[0]);
  Pedido.pon(hay[0], 0);
  return [`Quité ${n} × ${producto(hay[0]).n}.`];
}

/* cajas para Don Nacho y Doña Lupe → «la de él con Oro y la de ella con Oro Rosa» */
function laDeElYElla(p) {
  const m =
    /^(?:(?:y|pero|ok|,) )*la de (el|ella) (?:(?:con|que|lleve|sea|en) )+(?:la )?@(plata|oro|rosa) ?,? (?:y )?la de (el|ella) (?:(?:con|que|lleve|sea|en) )+(?:la )?@(plata|oro|rosa)$/.exec(
      p.x,
    );
  if (!m || m[1] == m[3] || p.pregunta) return null;
  const genero = (c) => {
    const [w] = limpia(c.texto || '').split(' ');
    if (/^(?:don|sr|senor|papa|abuelo|tio|el|hermano|jefe|padrino)$/.test(w)) return 'el';
    if (/^(?:dona|sra|senora|mama|abuela|tia|la|hermana|jefa|madrina)$/.test(w)) return 'ella';
    return /a$/.test(w) ? 'ella' : 'el';
  };
  const de = (quien) => Pedido.cajas.filter((c) => c.texto && genero(c) == quien);
  if (de('el').length != 1 || de('ella').length != 1) return null;
  const suyas = [de(m[1])[0], de(m[3])[0]];
  suyas.forEach((c, i) => (c.botella = m[i ? 4 : 2]));
  return [`Listo: ${juntaY(suyas.map((c) => `«${c.texto}» con ${producto(c.botella).n}`))}.`];
}

/* 4 cajas con su nombre → «las de Oro son Beto y Raúl» */
function lasDeSon(p, frase) {
  const m =
    /^\s*(?:y\s+)?l[ao]s\s+(?:de|con)\s+(oro\s+rosa|rosa|oro|plata)\s+(?:son|para|van\s+para|que\s+sean)\s+(?:para\s+|las?\s+de\s+|los\s+de\s+)?(.+?)[.!\s]*$/iu.exec(
      frase,
    );
  if (!m || p.pregunta) return null;
  const id = /rosa/i.test(m[1]) ? 'rosa' : m[1].toLowerCase();
  const suyas = parteNombres(m[2]).map((x) =>
    Pedido.cajas.find(
      (c) =>
        c.texto &&
        (` ${limpia(c.texto)} `.includes(` ${limpia(x)} `) || ` ${limpia(x)} `.includes(` ${limpia(c.texto)} `)),
    ),
  );
  if (suyas.length < 2 || suyas.some((c) => !c)) return null;
  const sobran = Pedido.cajas.filter((c) => c.botella == id && !suyas.includes(c));
  suyas
    .filter((c) => c.botella != id)
    .forEach((c) => {
      const otra = sobran.pop();
      if (otra) otra.botella = c.botella;
      c.botella = id;
    });
  return [`Listo: ${juntaY(suyas.map((c) => `«${c.texto}»`))} con ${producto(id).n}.`];
}

/* 2 cajas sin botella → «una con Oro que diga Papá», «y la otra con Plata» */
function unaCon(p) {
  if (p.pregunta || Pedido.cajas.length < 2 || p.textos.length > 1) return null;
  const tal =
    /^(?:(?:y|pero|ok|entonces|,) )*(1|la otra|otra|la 2|la segunda) (?:(?:@caja|@pers|que|sea|vaya|va|lleve|mejor) )*con (?:la )?(?:de )?@(plata|oro|rosa)(?: ?,? (?:(?:y|que|con|diga|el|nombre) )*(?:texto )?§ ?\d+)?$/.exec(
      p.x,
    );
  /* «y la otra con Plata» */
  const otra =
    /^(?:(?:y|pero|ok|entonces|,) )*(la otra|otra) (?:(?:caja|que|sea|vaya|va|lleve|mejor) )*con (?:la )?(?:de )?(oro rosa|oro|plata|rosa)(?: ?,? (?:que diga|con el nombre|para|con) .+)?$/.exec(
      p.s,
    );
  const m = tal || (otra && [otra[0], otra[1], /rosa/.test(otra[2]) ? 'rosa' : otra[2]]);
  if (!m) return null;
  const libres = Pedido.cajas.filter((c) => !c.botella);
  const cual = m[1] == '1' ? libres[0] : libres.find((c) => c != cajaTocada);
  if (!cual || (libres.length > 1 && m[1] != '1' && !cajaTocada)) return null;
  const sube = p.textos.length && cual.tipo == 'caja';
  cual.botella = m[2];
  if (p.textos.length) Object.assign(cual, { tipo: 'pers', texto: p.textos[0] });
  return [
    `Listo, ${m[1] == '1' ? 'una caja' : 'la otra'} va con la ${producto(m[2]).n}${p.textos.length ? ` y dice «${p.textos[0]}»` : ''}.${sube ? ` Es la personalizada: ${$(producto('pers').$ - producto('caja').$)} más.` : ''}`,
  ];
}

/* acaba de elegir la botella de una de sus cajas → «que diga Suegro» */
function laQueAcabaDeTocar(p) {
  if (
    p.pregunta ||
    p.textos.length != 1 ||
    Pedido.cajas.length < 2 ||
    !cajaTocada ||
    cajaTocada.texto ||
    !Pedido.cajas.includes(cajaTocada)
  )
    return null;
  if (!/^(?:(?:y|ok|,|que|con|ponle|diga|el|nombre|quiero|esa|la) )*(?:texto )?§ ?\d+$/.test(p.x)) return null;
  const falta = Pedido.cajas.filter((c) => c.tipo == 'pers' && !c.texto); // la personalizada sin nombre va primero
  return nombra(cajaTocada.tipo == 'caja' && falta.length == 1 ? falta : [cajaTocada], p.textos[0]);
}

/* 2 con nombre y 1 sin → «con Oro las de nombre y la otra con Plata» */
function lasDeNombreCon(p) {
  const LAS = '(?:las (?:de|con|que llevan?) nombres?|las personalizadas)',
    OTRA = '(?:la otra|las otras|la sin nombre|las sin nombre|la caja|la que no|el resto|las demas|la normal)',
    M_ = '(oro rosa|oro|plata|rosa)';
  const m = new RegExp(
    `^(?:con (?:la )?${M_} (?:a )?${LAS}|${LAS} (?:van |sean )?(?:con|de) (?:la )?${M_}) ?,? (?:y )?${OTRA} (?:(?:va|sea|que|mejor) )*(?:con|de) (?:la )?${M_}$`,
  ).exec(p.s);
  if (!m || p.pregunta || !Pedido.cuenta('pers') || !Pedido.cuenta('caja')) return null;
  const [a, b] = [m[1] || m[2], m[3]].map((x) => (/rosa/.test(x) ? 'rosa' : x));
  Pedido.cajas.forEach((c) => (c.botella = c.tipo == 'pers' ? a : b));
  return [`Listo: con nombre, ${producto(a).n}; sin nombre, ${producto(b).n}.`];
}

/* 2 cajas con Rosa → «una de las cajas que diga Lucha» */
function unaDeMisCajas(p) {
  if (p.pregunta || p.textos.length != 1) return null;
  if (
    !/^(?:(?:y|pero|ok|a|,) )*1 de (?:las|mis|esas|nuestras) @(?:caja|pers) ?,? (?:(?:que|diga|con|ponle|el|nombre|lleve) )*(?:texto )?§ ?\d+$/.test(
      p.x,
    )
  )
    return null;
  const libres = Pedido.cajas.filter((c) => !c.texto);
  return libres.length ? nombra([libres[0]], p.textos[0]) : null;
}

/* «con acento en la i», «con y griega»: se graba lo que se lee */
function conQueLetra(p) {
  const [una, otra] = Pedido.cajas.filter((c) => c.texto);
  if (
    !una ||
    otra ||
    p.textos.length ||
    !/^(?:(?:es|va|se escribe|pero|y|,) )*con (?:acento|tilde|dieresis|doble|mayuscula\w*|minuscula\w*|[a-z]|y griega|i latina|be? \w+|uve|zeta|ese|ce|hache)\b(?: .{0,16})?$/.test(
      p.s,
    )
  )
    return null;
  return [
    `Se graba tal como se lee: «${una.texto}». Si va distinto, escríbelo completo, por ejemplo «que diga ${una.texto}».`,
  ];
}

/* acaba de agregar o cambiar una caja → «con Oro Rosa» */
function esaConOtra(p) {
  const m = /^(?:(?:y|pero|mejor|esa|ok|,) )*con (?:la )?(?:de )?@(plata|oro|rosa)$/.exec(p.x);
  if (!m || p.pregunta || !recienCambio || !cajaTocada || !Pedido.cajas.includes(cajaTocada) || Pedido.cajas.length < 2)
    return null;
  if (Pedido.sinBotella().length || cajaTocada.botella == m[1]) return null;
  cajaTocada.botella = m[1];
  return [`Listo, ${cajaTocada.texto ? `la caja de «${cajaTocada.texto}»` : 'esa'} va con la ${producto(m[1]).n}.`];
}

/* solo lleva cajas sin elegir → «bueno, 2 cajas»: son 2 en total */
function cajasEnTotal(p) {
  const m = /^((?:(?:bueno|mejor|no|entonces|ok|que sean|,) )*)(\d+) @(caja|pers)$/.exec(p.x);
  if (!m || p.pregunta || !(m[1] || ultimoTema == 'dos_en_caja') || /\b(?:mas|otras|tambien|aparte)\b/.test(p.s))
    return null;
  if (
    !Pedido.cajas.length ||
    METAL.some((k) => Pedido.cuenta(k)) ||
    Pedido.cajas.some((c) => c.texto || c.botella || c.tipo != m[3])
  )
    return null;
  const n = +m[2],
    hay = Pedido.cajas.length;
  if (n == hay || !n || n > TOPE) return null;
  Pedido.pon(m[3], n);
  return [`Quedan ${n} × ${producto(m[3]).n}, en lugar de ${hay}.`];
}

/* lleva 6 Oro → «2 con caja» */
function tantasEnCaja(p) {
  const m =
    /^(?:(?:y|pero|ok|que|,) )*(\d+) (?:de (?:ellas|esas) )?(?:(?:van|vayan|que|sean) )*(?:en|con) (?:su |1 )?@(caja|pers)$/.exec(
      p.x,
    );
  const hay = METAL.filter((k) => Pedido.cuenta(k));
  if (!m || p.pregunta || hay.length != 1 || Pedido.cajas.length || +m[1] > Pedido.cuenta(hay[0]) || !+m[1])
    return null;
  if (/\b(?:mas|aparte|otras|tambien)\b/.test(p.s)) return null;
  meteVarias(m[2], hay[0], +m[1]);
  return [`Listo, ${+m[1] > 1 ? `${m[1]} van` : 'una va'} en caja.`];
}

/* 2 cajas y acaba de cambiar una → «quita la otra caja» */
function quitaLaOtraCaja(p) {
  if (p.pregunta || Pedido.cajas.length != 2 || !Pedido.cajas.includes(cajaTocada)) return null;
  if (
    !/^(?:(?:y|pero|ok|mejor|no|,) )*(?:quita\w*|elimina\w*|borra\w*|ya no quiero|sin) (?:la )?otra(?: @(?:caja|pers))?$/.test(
      p.x,
    )
  )
    return null;
  const va = Pedido.cajas.find((c) => c != cajaTocada);
  Pedido.quitaCaja(va);
  return [`Quité la otra caja${va.texto ? `, la de «${va.texto}»` : ''}.`];
}

/* «la de Paola es la Rosa» y ya va así; «la Rosa suelta» y ya va suelta */
function yaVaAsi(p) {
  if (p.pregunta) return null;
  const m =
    /^(?:(?:y|ok|,) )*(?:la|las) (?:de )?@(plata|oro|rosa) (?:va |van |que vaya |queda )?(?:suelta|sola|sin @caja|sueltas|solas)$/.exec(
      p.x,
    );
  if (m && Pedido.cuenta(m[1]) && !Pedido.cajas.some((c) => c.botella == m[1]))
    return [`Así va: la ${producto(m[1]).n} suelta.`];
  const q = /^(?:(?:y|ok|,) )*la de (.+?) (?:es|va|seria|lleva) (?:con )?(?:la )?(?:de )?@(plata|oro|rosa)$/.exec(p.x);
  const suya = q && Pedido.cajas.filter((c) => limpia(c.texto || '') == q[1]);
  if (!suya || suya.length != 1) return null;
  const ya = suya[0].botella == q[2],
    otra = Pedido.cajas.find((c) => c != suya[0] && c.botella == q[2]);
  if (!ya && otra) otra.botella = suya[0].botella;
  suya[0].botella = q[2];
  return [`${ya ? 'Así va' : 'Listo'}: «${suya[0].texto}» con ${producto(q[2]).n}.`];
}

/* una sola dice «Valentina» → «mejor Vale» */
function mejorDice(frase) {
  const dicen = Pedido.cajas.filter((c) => c.texto);
  const q =
    /^\s*(?:[Nn]o,?\s+)?[Mm]ejor\s+["“«]?(\p{Lu}[\p{L}.]*(?:\s+(?:y\s+|de\s+|la\s+)*\p{Lu}[\p{L}.]*){0,4})["”»]?[.!\s]*$/u.exec(
      frase,
    );
  if (!q || dicen.length != 1 || esLugar(q[1])) return null;
  if (/^(?:oro|plata|rosa|con|sin|en|a|la|el|que|una?|dos|tres|no|solo|otra)(?!\p{L})/iu.test(q[1])) return null;
  return [q[0], dicen[0].texto, q[1]];
}

/* una caja dice «Vale» → «Vale es Valeria» */
function esEnRealidad(p, frase) {
  const m =
    /^\s*(?:y\s+|no,?\s+)?["“«]?(\p{Lu}[\p{L}. ]{1,30}?)["”»]?\s+(?:es|va|se\s+escribe|en\s+realidad\s+es)\s+["“«]?(\p{Lu}[\p{L}. ]{1,38}?)["”»]?[.!\s]*$/u.exec(
      frase,
    ) ||
    mejorDice(frase) ||
    /* «no Chuy no, Jesús» */
    /^\s*[Nn]o,?\s+["“«]?(.{2,30}?)["”»]?(?:\s+no)?\s*,\s*(?:(?:es|que\s+diga|sino|mejor)\s+)?["“«]?(\p{Lu}[\p{L}. ]{1,38}?)["”»]?[.!\s]*$/u.exec(
      frase,
    ) ||
    /* «la de Te amo cámbiala a "Te amo, Ruth"», «cambia "Te amo" por "Te amo, Ruth"» */
    /^\s*(?:[Yy]\s+)?(?:[Aa]\s+)?[Ll]a\s+(?:caja\s+)?(?:de|que\s+dice)\s+["“«]?(.{2,40}?)["”»]?\s+c[aá]mbial[ae]\s+(?:a|por)\s+(?:que\s+diga\s+)?["“«]?(?!(?:oro|plata|rosa|la)(?!\p{L}))([\p{L}\d][^"”»]{1,40}?)["”»]?[.!\s]*$/iu.exec(
      frase,
    ) ||
    /^\s*(?:[Yy]\s+)?[Cc]ambia(?:le)?\s+["“«]([^"”»]{1,40})["”»]\s+(?:por|a)\s+["“«]([^"”»]{1,40})["”»][.!\s]*$/u.exec(
      frase,
    );
  const suya = m && !p.pregunta && Pedido.cajas.filter((c) => limpia(c.texto || '') == limpia(m[1]));
  if (!suya || suya.length != 1) return null;
  suya[0].texto = m[2];
  return [`Listo, la caja ahora dice «${m[2]}», ya no «${m[1]}».`];
}

/* lleva 3 Oro → «no, ya con dos está bien» */
function conTantasBasta(p) {
  const m =
    /^(?:(?:no|ya|y|ok|mejor|creo que|,) )*(?:con )?(?:solo |nomas )?(\d{1,2}) (?:(?:esta|estan|son|es|ya) (?:bien|suficientes?|perfecto)|bast\w*|y ya|nada mas|nomas)$/.exec(
      p.x,
    );
  const hay = METAL.filter((k) => Pedido.cuenta(k));
  if (!m || p.pregunta || hay.length != 1 || Pedido.cajas.length || !+m[1]) return null;
  const era = Pedido.cuenta(hay[0]);
  if (+m[1] == era) return [`Así va: ${era} × ${producto(hay[0]).n}.`];
  if (+m[1] > era) return null;
  Pedido.pon(hay[0], +m[1]);
  return [`${+m[1] > 1 ? 'Quedan' : 'Queda'} ${m[1]} × ${producto(hay[0]).n}, en lugar de ${era}.`];
}

/* una Oro para mí y una caja para mi papá → «quita la mía» */
function quitaLaMia(p) {
  if (
    p.pregunta ||
    !Pedido.cajas.length ||
    !/^(?:(?:y|pero|ok|mejor|no|,) )*(?:quita\w*|elimina\w*|ya no quiero|sin) (?:la|el) mi[ao]$/.test(p.x)
  )
    return null;
  const hay = METAL.filter((k) => Pedido.cuenta(k));
  if (hay.length != 1 || Pedido.cuenta(hay[0]) != 1) return null;
  Pedido.pon(hay[0], 0);
  return [`Quité 1 × ${producto(hay[0]).n}.`];
}

/* una caja que dice «Ana y Beto» → «otras 3 iguales»: con el mismo texto */
function otrasIguales(p) {
  const m =
    /^(?:(?:y|quiero|dame|agrega\w*|pon\w*|necesito|ocupo|,) )*(?:otr[ao]s (\d+)|(\d+) mas) (?:de esas )?(?:igual(?:es|itas)?|identicas)$/.exec(
      p.x,
    );
  const [una] = Pedido.cajas;
  if (
    !m ||
    p.pregunta ||
    !una ||
    METAL.some((k) => Pedido.cuenta(k)) ||
    new Set(Pedido.cajas.map((c) => c.tipo + c.botella + c.texto)).size > 1
  )
    return null;
  const n = +(m[1] || m[2]);
  if (!n || n + Pedido.cajas.length > TOPE) return null;
  for (let i = 0; i < n; i++) Pedido.cajas.push({ tipo: una.tipo, botella: una.botella, texto: una.texto });
  return [
    `Agregué ${n} × ${producto(una.tipo).n}${conBotella(una)}${una.texto ? `, también con «${una.texto}»` : ''}.`,
  ];
}

/* lleva 2 Plata → «mejor tres y una de ellas en caja» */
function tantasYUnaEnCaja(p) {
  const m =
    /^(?:(?:mejor|no|que sean|ok|,) )*(\d{1,2}) ?,? (?:y|pero) (\d{1,2}) (?:de (?:ellas|esas) )?en (?:su |1 )?@(caja|pers)$/.exec(
      p.x,
    );
  const hay = METAL.filter((k) => Pedido.cuenta(k));
  if (!m || p.pregunta || hay.length != 1 || Pedido.cajas.length || +m[2] >= +m[1] || +m[1] > TOPE) return null;
  Pedido.pon(hay[0], +m[1]);
  meteVarias(m[3], hay[0], +m[2]);
  return [`Listo: ${+m[1] - +m[2]} × ${producto(hay[0]).n} y ${m[2]} en caja.`];
}

/* «quita la que no tiene nombre» */
function quitaLasLisas(p) {
  if (
    !/\b(?:quit|sac|elimin|borr)\w*\b.*\b(?:no (?:tiene|lleva|trae|dice)|sin) (?:nombre|letras|nada|texto)$/.test(p.s)
  )
    return null;
  const lisas = Pedido.cajas.filter((c) => !c.texto);
  if (!lisas.length || lisas.length == Pedido.cajas.length) return null;
  lisas.forEach((c) => Pedido.sacaCaja(c));
  return [`Quité ${lisas.length > 1 ? `las ${lisas.length} cajas` : 'la caja'} sin nombre.`];
}

const DIRECTOS = [
  ...CAMBIOS_DE_CAJA,
  unaCon,
  tantasYUnaEnCaja,
  conTantasBasta,
  quitaLaMia,
  otrasIguales,
  esEnRealidad,
  tantasEnCaja,
  quitaLaOtraCaja,
  yaVaAsi,
  esaConOtra,
  cajasEnTotal,
  unaDeMisCajas,
  conQueLetra,
  laQueAcabaDeTocar,
  lasDeNombreCon,
  otroNombre,
  enLaCaja,
  mismoNombre,
  enVezDeEsa,
  fijaEsa,
  algunasDeOtra,
  esaBotella,
  sinEsa,
  cuantasSon,
  menosDeEsa,
  esaATodas,
  esaMisma,
  tambienEsa,
  conCaja,
  otroTipoDeCaja,
  soloEsa,
  laMiaYLaSuya,
  cajaParaEsa,
  todasEnCaja,
  estasEnCaja,
  unaEnCaja,
  regresala,
  esaEnCaja,
  otraCajaCon,
  quitaLaPrimera,
  laDe,
  nombrePorBotella,
  tantasDeCadaUna,
  nombreALaDe,
  porSuPalabra,
  otraComoEsa,
  unaQueDiga,
  nombreAUna,
  todoDeEsa,
  esaSinNombre,
  recortaTexto,
  seEscribe,
  otroNumero,
  quitaSuCaja,
  laCajaEs,
  quitaLaSuelta,
  laDeElYElla,
  lasDeSon,
  laSegunda,
  quitaLasLisas,
];
function cambioDirecto(p, frase) {
  if (!Pedido.piezas()) return null;
  /* «ok, la de Ana mejor con plata»: el «ok» no es parte del cambio */
  const OK = /^\s*(?:(?:ok|va|sale|y|s[ií])\s*,?\s+)+(?=\S+\s+\S)/i;
  const sinOk = OK.test(p.x) ? { ...p, x: p.x.replace(OK, ''), s: p.s.replace(OK, '') } : null;
  for (const [q, f] of [[p, frase], sinOk && [sinOk, frase.replace(OK, '')]].filter(Boolean))
    for (const regla of DIRECTOS) {
      const hizo = regla(q, f);
      if (hizo) return hizo;
    }
  return null;
}
