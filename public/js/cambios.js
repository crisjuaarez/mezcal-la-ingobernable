/* ───────── 6. Cambios: corregir lo que ya se lleva ─────────
   `cambia(p, frase)` compara la frase con patrones completos. Si uno encaja, cambia el pedido y dice qué hizo;
   si huele a cambio pero no encaja con ninguno, devuelve { duda } y el pedido no se toca. */

const HUELE_A_CAMBIO =
  /\b(quit\w*|borr\w*|elimin\w*|sac(ar?|ame|al[ao]s?)|retir\w*|cancel\w*|vaci\w*|olvid\w*|cambi\w*|mejor|solo|solamente|unicamente|nomas|nada mas|menos|excepto|salvo|ya no|no quiero|en vez|en lugar|corrig\w*|corrij\w*|equivoq\w*|perdon|que sean?|deja\w*|todas?|todos|normal|sencilla|sin personali\w*|prefiero|mas bien|en (una |la )?(caja|estuche)|sea|sube|baja|ponle|digo|espera\w*|era|empe[zc]\w*|empiez\w*|volv\w* a empezar)\b|^no\b/;
/* habla de una caja por su nombre: «a la de Ana ponle plata», «la de Ana que diga Anita» */
const HABLA_DE_UNA = /\b(la|el|a|que) (de|diga|lleve)\b|\bdiga\b/;
const RELLENO =
  /\b(porfa(vor)?|por favor|gracias|oye|ah|ay|la vdd|la verdad|perdon|disculpa|espera\w*|era|eran|digo|es|esta|aparte|bueno|pues|ok|entonces|mi|pedido|quiero|quisiera|prefiero|mas bien|creo que|creo|me|nos|botellas?|piezas?|mezcal(es)?|edicion|de|del|la|el|las|los|que|dame|deme|una? (?=menos))\b|,/g;

/* la frase de cambio con pocas palabras: quita · cambia · mejor · solo · menos · eso */
const enCorto = (x) =>
  x
    .replace(/\b(ya no|no) (quiero|me (des|mandes|pongas|agregues)|necesito|le pongas)\b/g, ' quita ')
    .replace(/\bya no\b/g, ' quita ')
    .replace(/\b(quit|borr|elimin|sac|retir|cancel|olvid)(\w*)/g, (_, r, fin) => (/l[ao]s?$/.test(fin) ? ' quita eso ' : ' quita '))
    .replace(/\bcambi(\w*)/g, (_, fin) => (/l[ao]s?$/.test(fin) ? ' cambia eso ' : ' cambia '))
    .replace(/\b(nada mas|nomas|solamente|unicamente|solito)\b/g, ' solo ')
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

function cambia(p, frase) {
  const cambio = HUELE_A_CAMBIO.test(p.s);
  if (!Pedido.piezas() || !(cambio || HABLA_DE_UNA.test(p.s))) return null;
  const y = enCorto(p.x),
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
    if (modelo) Pedido.cajas.filter((q) => q.tipo == id && !q.botella && !q.texto).forEach((q) => (q.botella = modelo.botella));
    return n == antes ? [`Ya llevabas ${dice(n, id)}.`] : [`${n == 1 ? 'Queda' : 'Quedan'} ${dice(n, id)}, en lugar de ${antes}.`];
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
  const nuevoTexto = (
    frase.match(/(?:\bes|diga|dice|sea|ponle|pon|por|queda)\s+["“«]?((?!ella|para|con|una?\b|la\b|el\b)[A-ZÁÉÍÓÚÑ][\p{L}\d.&'’ ]{0,38}?)["”»]?\s*[.!]?\s*$/u) || []
  )[1];
  if (!/\b(agreg\w*|otr[ao]|suma\w*)\b/.test(p.s) && (suya || (conTexto.length && nuevoTexto && !/@/.test(p.x) && !p.ciudad && !p.nombre && (cambio || !Pedido.cajas.some((c) => c.tipo == 'pers' && !c.texto))))) {
    if (suya && /\bquita\b/.test(y) && !/@(plata|oro|rosa)/.test(y)) {
      const t = suya.texto;
      Pedido.sacaCaja(suya);
      return [`Quité la caja que dice «${t}».`];
    }
    if (nuevoTexto && !/@/.test(p.x) && (!suya || limpia(nuevoTexto) != limpia(suya.texto) || conTexto.length == 1)) {
      const cual = suya || conTexto.reduce((a, c) => (parecido(c.texto, nuevoTexto) >= parecido(a.texto, nuevoTexto) ? c : a));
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
  if (!cambio) return null;

  /* ── «quita la Plata y agrega una Rosa»: dos cosas en una frase ── */
  const partes = p.x.split(/ (?:,|;|y|pero|mejor)+ (?=(?:agrega\w*|pon|ponme|suma\w*|anade\w*|dame|manda\w*|mejor) )/);
  if (partes.length == 2 && /\b(quita|sin)\b/.test(enCorto(partes[0])) && /@/.test(partes[0]) && /@/.test(partes[1]) && !/\b(quita|cambia)\b/.test(enCorto(partes[1]))) {
    const sale = cambia({ ...p, x: partes[0], s: partes[0].replace(/@/g, ''), renglones: [], textos: [] }, partes[0]);
    if (!Array.isArray(sale)) return duda;
    const entra = leeRenglones({ renglones: [], s: partes[1], todas: false, sueltas: 0 }, partes[1], p.textos, []);
    return [...sale, ...Pedido.aplica(entra)];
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
  if (va('(?:mejor )?quita (?:todo|nada)|(?:mejor )?(?:ya )?nada|(?:empe[zc]\\w*|empiez\\w*|volv\\w* a? ?empezar)(?: nuevo| cero)?|vacia\\w*|quita carrito') || (va('(?:mejor )?quita(?: eso)?') && (unico || /\bpedido\b|^cancel\w*$/.test(p.s)))) {
    Pedido.vacia();
    return ['Listo, tu pedido quedó vacío.'];
  }

  /* ── «quita todo menos la Plata», «solo quiero la plata», «nada más una oro» ── */
  if ((m = va(`(?:quita todo menos |no |mejor |deja |sean )*(?:solo )?(?:deja )?(?:(\\d+) )?${E}(?: solo)?`)) && /todo menos|solo/.test(y)) {
    const id = caja(m[2]);
    if (!cuenta(id)) return duda;
    const otras = lleva.filter((k) => k != id);
    if (!otras.length && !m[1]) return [`Ya llevas solo ${dice(cuenta(id), id)}.`];
    otras.forEach((k) => Pedido.pon(k, 0));
    if (m[1]) Pedido.pon(id, +m[1]);
    return [`Listo, te quedas solo con ${dice(cuenta(id), id)}.`];
  }

  /* ── «mejor 2», «no, una nada más», «que sean 3 plata», «mejor dos cajas» ── */
  if ((m = va('(?:no |mejor |sean |deja |solo |cambia (?:eso )?(?:a |por )?)*(\\d+)(?: solo)?') || va('en (?:vez|lugar) \\d+ (?:sean |mejor |deja )*(\\d+)'))) {
    if (p.varias) return null;
    const id = unico || (Pedido.ultimo && lleva.length < 1 ? Pedido.ultimo : null);
    return id && +m[1] ? fija(id, +m[1]) : duda;
  }
  if ((m = va(`(?:no |mejor |sean |deja )+(\\d+) ${E}`)) || (m = va(`(?:no |mejor |sean |deja )+${E} (\\d+)`))) {
    const [n, crudo] = /^\d+$/.test(m[1]) ? [+m[1], m[2]] : [+m[2], m[1]];
    const id = caja(crudo);
    if (cuenta(id)) return fija(id, n);
    if (METAL.includes(id) && unico && METAL.includes(unico)) {
      Pedido.pon(unico, 0);
      Pedido.pon(id, n);
      return [`Cambié la ${producto(unico).n} por ${dice(n, id)}.`];
    }
    return duda;
  }

  /* ── «la Oro que sean 4», «sube la Oro a 4», «ponle 5 a la Oro», «3 no, mejor 2» ── */
  if ((m = va(`(?:mejor |solo |sean |deja |sube |baja |pon )*${E} (?:a |mejor |solo |sean |en )*(\\d+)(?: solo)?`)) && cuenta(caja(m[1]))) return fija(caja(m[1]), +m[2]);
  if ((m = va(`(?:pon|sube|baja|deja) (?:a )?(\\d+) a ${E}`)) && cuenta(caja(m[2]))) return fija(caja(m[2]), +m[1]);
  if ((m = va('(?:no )*\\d+ no (?:mejor |solo )*(\\d+)'))) return unico ? fija(unico, +m[1]) : duda;
  if ((m = va(`quita (\\d+) a ${E}`)) && cuenta(caja(m[2]))) return [quita(caja(m[2]), +m[1])];

  /* ── «mejor una y una plata», «una que sea plata» ── */
  if ((m = va(`(?:no |mejor |sean )+(\\d+) (?:y |\\+ )?(\\d+) ${M}`)) && unico && METAL.includes(unico) && unico != m[3]) {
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
  if (/\bnormal\b|sencilla|sin nombre/.test(y) && !p.renglones.length && Pedido.cambiaCaja('caja')) return ['Listo, ahora es la caja de regalo, sin nombre.'];

  /* ── «no quiero oro, quiero rosa», «sin caja, solo la botella de oro» ── */
  if ((m = va(`(?:sin|quita) (?:\\d+ )?${E}(?: solo| mejor| sino| pero)* (?:(\\d+) )?${E}`)) && m[1] != m[3] && !/ y /.test(` ${p.x} `)) {
    const [, sale, n, entra] = m;
    const hay = cuenta(sale);
    if (!hay) return duda;
    const ya = cuenta(entra);
    Pedido.pon(sale, 0);
    if (!ya || n) Pedido.pon(entra, +n || (METAL.includes(sale) && METAL.includes(entra) ? hay : 1));
    return [`Quité ${dice(hay, sale)}.`, `${ya ? 'Queda' : 'Agregué'} ${dice(cuenta(entra), entra)}.`];
  }

  /* ── «quita la oro», «quita 2 oro», «quita una», «quita una de cada una» ── */
  if ((m = va(`quita (${`(?:\\d+ )?${E}(?: y | \\+ | |$)`})+`)) || new RegExp(`^quita( (y |\\+ )?(\\d+ )?${E})+$`).test(y)) {
    const l = [...y.matchAll(new RegExp(`(?:(\\d+) )?${E}`, 'g'))].map((q) => [caja(q[2]), +q[1] || 0]).filter(([id]) => cuenta(id));
    return l.length ? l.map(([id, n]) => quita(id, n)) : duda;
  }
  if ((m = va(`${E} quita`)) && cuenta(caja(m[1]))) return [quita(caja(m[1]), 0)];
  if ((m = va('quita (\\d+)(?: mas)?'))) return unico ? [quita(unico, +m[1])] : duda;
  if (va('quita (?:ultim[ao]|esa|eso)')) return unico || /ultim|esa/.test(y) ? [quita(unico || Pedido.ultimo, /ultim|esa/.test(y) ? 1 : 0)] : duda;

  /* ── cambiar una cosa por otra ── */
  const A = '(?:dame |deja |pon |sean |mejor )*';
  m =
    va(`(?:mejor |no )*cambia (?:(\\d+) )?(?:eso )?(?:${E} )?(?:con )?(?:${M} )?(?:por|a|con|en) ${A}(?:(\\d+) )?${E}(?: (?:con |diga |dice )*§ ?\\d+)?`) ||
    ((m = va(`en (?:vez|lugar) (?:(\\d+) )?${E}(?: con ${M})? ${A}(?:(\\d+) )?${E}`)) && m) ||
    ((m = va(`${A}(?:(\\d+) )?${E} en (?:vez|lugar) (?:(\\d+) )?${E}`)) && [m[0], m[3], m[4], undefined, m[1], m[2]]);
  /* «las Rosa mejor que sean Plata», «una de las cajas que sea con plata», «que la caja sea personalizada» */
  if (!m && (m = va(`(?:(\\d+) )?${E} (?:mejor |sean |cambia |con |por |a )+(?:(\\d+) )?${E}`))) m = [m[0], m[1], m[2], undefined, m[3], m[4]];
  if (m) {
    const [, n1, crudo, con, n2, a] = m;
    const de = crudo ? caja(crudo) : null;
    return cambiaUna({ n1: +n1 || 0, de, con, n2: +n2 || 0, a, todo: /\b(mi pedido|todo)\b/.test(p.s), cajaDicha: /\b(botella|caja)\b/.test(p.s) });
  }
  /* «mejor plata», «mejor personalizada», «que sea personalizada» */
  if ((m = va(`(?:no |mejor |sean |con |cambia (?:eso )?(?:a |por )?)+${E}`)) || (/\b(perdon|digo|era|espera\w*|equivo\w*)\b/.test(p.s) && (m = va(`(?:no )?${E}`)))) {
    const a = m[1];
    if (cuenta(a) && lleva.length > 1) return duda;
    return cambiaUna({ n1: 0, de: null, n2: 0, a });
  }

  /* ── «ponle caja a la Plata», «mete la Oro en caja personalizada» ── */
  if ((m = va(`(?:pon|mete\\w*|cambia) (?:1 )?@(caja|pers) (?:a )?${M}`))) return enCaja(`@${m[1]}`, m[2]);
  if ((m = va(`(?:pon|mete\\w*|deja) (?:1 )?${M} en (?:1 )?@(caja|pers)`))) return enCaja(`@${m[2]}`, m[1]);
  /* ── «la quiero en caja», «ponla en caja personalizada» ── */
  if (/^((pon\w*|deja|mete\w*|mejor|sean|cambia|eso|vaya|venga) )*en (1 )?@(caja|pers)$/.test(y)) return enCaja(y);

  /* agregar algo más no es un cambio, aunque diga «mejor» o «perdón» */
  if (/\b(agrega\w*|suma\w*|anade\w*|tambien|ademas|otr[ao]s?|mas)\b/.test(p.s) && !/\b(quita|cambia|menos|vez|lugar)\b/.test(y)) return null;
  /* habla de otra cosa: ni producto ni cantidad */
  if (!/@|\beso\b|\bnormal\b/.test(y) && !/(^| )\d+( |$)/.test(y)) return null;
  return p.renglones.length || /\b(quita|cambia|menos)\b/.test(y) ? duda : null;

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
        return [`Listo, ${van.length > 1 ? `${van.length == l.length ? 'las' : van.length} cajas van` : l.length > 1 ? 'una caja va' : 'la caja va'} con la ${producto(a).n}.`];
      }
      van.forEach((c) => {
        if (a == 'pers' && p.textos[0]) c.texto = p.textos[0];
        c.tipo = a;
        if (a == 'caja') c.texto = '';
      });
      return [`Listo, ${van.length > 1 ? `${van.length} cajas ahora son` : 'ahora es'} ${a == 'pers' ? `personalizada${van.length > 1 ? 's' : ''}${p.textos[0] ? ` y ${van.length > 1 ? 'dicen' : 'dice'} «${p.textos[0]}»` : ''}` : 'de regalo, sin nombre'}.`];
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
    return ed ? [`Listo, la ${producto(ed).n} va en ${tipo == 'pers' ? 'caja personalizada' : 'caja de regalo'}.`] : duda;
  }
}

/* letras que comparten al principio y al final: para saber cuál nombre están corrigiendo */
function parecido(a, b) {
  const x = limpia(a),
    y = limpia(b);
  let i = 0;
  while (i < x.length && x[i] == y[i]) i++;
  return i + (y.includes(x) || x.includes(y) ? 5 : 0) + x.split(' ').filter((q) => y.split(' ').includes(q)).length * 3;
}
