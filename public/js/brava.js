/* ───────── 8. Brava: lleva la plática ─────────
   `responder(frase)` devuelve { t, c, q, d } (ver temas.js). Motor local, sin red: para conectar un modelo, sustituye esta función.
   Tres reglas: una pregunta nunca cambia el pedido, un cambio solo se aplica si se entiende completo, y todo cambio se puede deshacer. */

/* de qué hablábamos en el turno anterior:
   { renglones } algo que cotizó o miró · { sueltas } piezas sin elegir · { cajas } estaba viendo las cajas · { texto } falta el nombre */
let hilo = {};
let anterior = null; // el pedido antes del último cambio, para «Deshacer»
/* los botones de las tarjetas también se pueden deshacer, y una plática nueva empieza sin memoria (el pedido se conserva) */
const recuerda = () => (anterior = Pedido.foto());
const olvida = () => {
  hilo = {};
  anterior = null;
};
const uno = (id, n = 1) => ({ id, n, claro: true, botellas: [], textos: [] });

const PIDE =
  /\b(quiero|quisiera|dame|deme|damelas?|agrega\w*|pon(me|ga|gan|er)?|anade\w*|llevo|mandame|mande?n?me?|necesito|ocupo|apart\w+|encarg\w+|suma\w*|me (das|da|vendes?|apartas?|pones?|mandas?|manda|surtes?)|ordenar|van?|seria\w*)\b/;
const TOMALO =
  /^(ok|okay|si|va|dale|sale|bueno|perfecto|pues|entonces|y|,| )*(la|lo|las|los|esa|ese|eso|esas|esos)? ?(quiero|llevo|me l[ao]s? llevo|agregal[ao]s?|agrega|apuntal[ao]s?|ponl[ao]s?|dal[ao]s?|damel[ao]s?|esas?|esos?|ese)( (la|lo|esa|ese|eso|las|los|asi))?( por favor| porfa| gracias)?$/;
/* palabras de quien platica, no de quien dicta un nombre */
const NO_ES_NOMBRE = frases(
  String.raw`cambi\w*|dej\w*|esper\w*|pens\w*|piens\w*|mejor|luego|despues|regres\w*|gracias|hola|quit\w*|cancel\w*|agreg\w*`,
  String.raw`sum\w*|regal\w*|normal|sencill\w*|cajas?|botellas?|pedido|envi\w*|pag\w*|cuant\w*|cual\w*|como|donde|cuando`,
  String.raw`quien\w*|porque|favor|segur\w*|creo|pued\w*|quier\w*|quisier\w*|necesit\w*|teng\w*|tien\w*|sirv\w*|gust\w*|verdad`,
  String.raw`momento|rato|tantito|ahorita|manana|hoy|dudas?|pregunt\w*|nada|ningun\w*|todavia|aun|no|si`,
  String.raw`ok|va|sale|dale|listo|perfecto|bueno|bien|mal|error|equivo\w*|perdon|corri\w*|ayud\w*`,
  String.raw`habl\w*|whats\w*|numero|direccion|ciudad|fecha|asi|eso|esto|ese|esa|mism[oa]|igual\w*|tod[oa]s?`,
  String.raw`que|se|personaliz\w*|letras?|nombres?|caro|barat\w*|precio\w*`,
);

const YA_COMPRO =
  /(?<!\p{L})(?:(?:les?\s+)?(?:compr[eé]|ped[ií]|encargu[eé]|llev[eé])(?!\p{L})[\s\S]*(?:pasad[ao]|antes|anterior)|(?:vez|a[ñn]o|mes|semana)\s+pasad[ao][\s\S]*(?:compr|ped[ií]|llev|encarg|prob|tom)|ya\s+(?:les?\s+)?(?:compr[eé]|hab[ií]a\s+comprado|he\s+comprado)(?!\p{L}))/iu;
/* parecen plática, pero son dedicatorias */
const DEDICATORIA =
  /^(gracias por (tu|su|todo|ser|estar)|con (mucho )?(carino|amor|aprecio)|para (el|la) mejor|feliz|felicidades|te quiero|te amo)\b/;

const conEnvio = () =>
  `con envío${datos.ciudad && !/ y /.test(datos.ciudad) ? ` a ${esc(datos.ciudad)}` : ''}, es <b>${$(Pedido.total())}</b>.`;
const cierra = (dicho) => ({ t: [`${dicho} El total de tu pedido, ${conEnvio()}`], c: ['pedido'], q: [] });
const agrega = (p, renglones) => {
  const nuevo = !Pedido.piezas();
  return tarjetaPedido(Pedido.aplica({ ...p, renglones, otra: 0 }), p, [], nuevo);
};

/* ── lo que se entiende por el turno anterior ── */
function sigueElHilo(orig, p, tm, antes) {
  const { s, renglones: l } = p;
  /* después de un precio: «¿y 4?», «¿y con nombre?», «¿y en caja?» */
  const visto = antes.renglones && antes.renglones.length == 1 && antes.renglones[0];
  if (visto) {
    const n = +(numeros(s)
      .trim()
      .match(/^y (?:si (?:son|llevo|quiero) |por |serian )?(\d+)(?: de es[ao]s?)?$/) || [])[1];
    if (n && n <= TOPE)
      return cotiza({
        ...p,
        renglones: [
          { ...visto, n, botellas: visto.botellas.length ? Array(n).fill(visto.botellas[0]) : [], textos: [] },
        ],
      });
    if (
      /^y (si )?(la quiero |lo quiero |va |es )?(con (el |su |mi )?(nombre|letras|iniciales)|la personalizada|personalizada|@pers)$/.test(
        s,
      ) &&
      (antes.cajas || esCaja(visto.id))
    )
      return cotiza({ ...p, renglones: [{ ...uno('pers'), botellas: visto.botellas }] });
    if (/^y (en|con) (su |la |una )?caja( de regalo)?$/.test(s) && METAL.includes(visto.id))
      return cotiza({ ...p, renglones: [{ ...uno('caja', visto.n), botellas: Array(visto.n).fill(visto.id) }] });
  }
  if (p.pregunta || /\b(cuanto|precio|cuesta|vale)\b/.test(s)) return null;

  /* «¿cuánto cuesta la Oro?» → «la quiero», «dame 2» */
  if (antes.renglones && !l.length) {
    if (
      TOMALO.test(s) ||
      (antes.cotizo && /^(si|ok|okay|va|dale|sale|claro|perfecto|ok va|si por favor|esta bien)$/.test(s))
    )
      return agrega(p, antes.renglones);
    if (p.texto && antes.renglones.length == 1 && esCaja(antes.renglones[0].id))
      return agrega(p, [{ ...uno('pers'), botellas: antes.renglones[0].botellas, textos: [p.texto] }]);
    const n = p.sueltas || p.otra;
    if (n && antes.renglones.length == 1 && n <= TOPE) return agrega(p, [{ ...antes.renglones[0], n, claro: true }]);
  }
  /* viendo una caja → «con oro» */
  if (
    antes.renglones &&
    antes.renglones.length == 1 &&
    esCaja(antes.renglones[0].id) &&
    l.length == 1 &&
    METAL.includes(l[0].id) &&
    !l[0].claro &&
    !l[0].quita &&
    !Pedido.sinBotella().length
  )
    return agrega(p, [{ ...uno(antes.renglones[0].id), botellas: [l[0].id] }]);
  /* «quiero 2 botellas» → «de oro» */
  if (antes.sueltas && l.length == 1 && METAL.includes(l[0].id) && !l[0].claro && !l[0].quita)
    return agrega(p, [uno(l[0].id, antes.sueltas)]);
  /* viendo las cajas → «la personalizada», «quiero una», «con oro» */
  if (antes.cajas && !tm.some((k) => DUROS.includes(k))) {
    if (l.length == 1 && esCaja(l[0].id) && !l[0].quita && !hueleACambio(s))
      return agrega(p, [{ ...l[0], claro: true }]);
    if (!l.length && (p.sueltas || p.otra || TOMALO.test(s))) {
      hilo = { cajas: true };
      return { t: ['¿Cuál de las dos?'], c: ['regalo'], q: ['Quiero la caja de regalo', 'Quiero la personalizada'] };
    }
    if (l.length == 1 && METAL.includes(l[0].id) && !l[0].claro && !l[0].quita && !Pedido.sinBotella().length) {
      const ed = producto(l[0].id).n;
      return {
        t: [`Con la ${ed}. ¿En qué caja?`],
        c: ['regalo'],
        q: [`Una caja de regalo con ${ed}`, `Una caja personalizada con ${ed}`],
      };
    }
  }
  if (!Pedido.piezas()) return null;
  if (/^(mejor |siempre |ya |pues )*no( gracias| siempre)?$/.test(s))
    return { t: ['¿Quito tu pedido o lo dejamos como está?'], q: ['Vacía mi pedido', 'Déjalo así'] };
  if (/^deja(lo|la|las|los)? asi$/.test(s)) return { t: ['Va, se queda igual.'], q: ['Ver mi pedido'] };
  /* «una es para Ana y la otra para Beto»: ya están en el pedido */
  if (!l.length && /\bun[ao] (es |va |seria )?para\b.*\botr[ao]\b/.test(s)) {
    const nombres = [...orig.matchAll(/para\s+([A-ZÁÉÍÓÚÑ][\p{L}]+(?:\s+[A-ZÁÉÍÓÚÑ][\p{L}]+)*)/gu)].map((m) => m[1]);
    const vacias = Pedido.cajas.filter((k) => k.tipo == 'pers' && !k.texto);
    if (nombres.length && vacias.length >= nombres.length) {
      nombres.forEach((x, i) => (vacias[i].texto = x));
      return cierra('Listo, un nombre en cada caja.');
    }
    const r = cierra('Va, tu pedido sigue igual.');
    if (Pedido.cuenta('caja'))
      r.t.push(`Si quieres que cada caja lleve el nombre, es la personalizada, ${px(producto('pers'))}.`);
    return r;
  }
  /* «una con oro para Ana y otra con plata para Luis»: botella y nombre para las personalizadas que ya pidió */
  const van = l.flatMap((r) => (METAL.includes(r.id) && !r.quita ? Array(r.n).fill(r.id) : [null]));
  const sinLlenar = Pedido.cajas.filter((c) => c.tipo == 'pers' && !c.botella && !c.texto);
  /* «Ana y Luis con oro, Beto y Carla con plata» */
  const NOM = "\\p{Lu}[\\p{L}'’]+";
  const repartidas = [
    ...orig.matchAll(
      new RegExp(
        `(${NOM}(?:(?:\\s*,\\s*|\\s+y\\s+)${NOM})*)\\s+(?:con|lleva|llevan|quiere|de)\\s+(?:(?:la|una|botella|de)\\s+)*(oro\\s+rosa|oro|plata|rosa)(?!\\p{L})`,
        'gu',
      ),
    ),
  ].flatMap((m) =>
    m[1].split(/\s*,\s*|\s+y\s+/).map((texto) => ({ texto, botella: /rosa/.test(m[2]) ? 'rosa' : m[2] })),
  );
  if (repartidas.length > 1 && repartidas.length <= sinLlenar.length) {
    repartidas.forEach((r, i) => Object.assign(sinLlenar[i], r));
    return cierra('Listo, cada caja con su botella y su nombre.');
  }
  /* «una que diga Ana y la otra sin nombre» */
  const lisas = Pedido.cajas.filter((c) => !c.texto);
  if (
    !l.length &&
    p.textos.length &&
    /\b(sin nombre|normal|sin nada|sencilla|sin letras)\b/.test(s) &&
    p.textos.length < lisas.length &&
    lisas.length == Pedido.cajas.length
  ) {
    lisas.forEach((c, i) => Object.assign(c, { tipo: p.textos[i] ? 'pers' : 'caja', texto: p.textos[i] || '' }));
    return cierra(
      `Listo, ${p.textos.map((x) => `una dice «${esc(x)}»`).join(', ')} y ${lisas.length - p.textos.length > 1 ? 'las demás van' : 'la otra va'} sin nombre.`,
    );
  }
  if (van.length && van.every(Boolean) && van.length <= sinLlenar.length && !/\b(agrega|suma)/.test(s)) {
    const dichos = p.textos.length
      ? p.textos
      : [...orig.matchAll(/(?<!\p{L})para\s+(\p{Lu}\p{L}+(?:\s+(?:y\s+)?\p{Lu}\p{L}+)*)/gu)]
          .map((m) => m[1])
          .filter((x) => !esLugar(x));
    if (dichos.length == van.length) {
      van.forEach((id, i) => Object.assign(sinLlenar[i], { botella: id, texto: dichos[i] }));
      return cierra(
        van.length > 1
          ? 'Listo, cada caja con su botella y su nombre.'
          : `Listo, la caja lleva ${producto(van[0]).n} y dice «${esc(dichos[0])}».`,
      );
    }
  }
  /* se le ofreció cambiar su caja por la personalizada */
  if (antes.propone && !l.length) {
    if (/\b(no|asi)\b/.test(s)) return { t: ['Va, tu caja se queda como está.'], q: ['Ver mi pedido'] };
    if (/^(si|ok|va|dale|claro|sale|por favor|si por favor|cambiala)\b/.test(s) || !NO_ES_NOMBRE.test(s))
      Pedido.cambiaCaja('pers');
    if (/^(si|ok|va|dale|claro|sale|por favor|si por favor|cambiala)$/.test(s)) {
      hilo = { texto: true };
      return cierra('Listo, ahora es la personalizada. ¿Qué nombre o letras lleva?');
    }
    antes = { texto: true };
  }
  /* «Ana, Beto y Caro»: un nombre en cada caja que lo espera */
  const sinNombre = Pedido.cajas.filter((c) => c.tipo == 'pers' && !c.texto);
  if (sinNombre.length > 1 && !l.length && !p.ciudad && !p.nombre && !p.fecha && (p.texto || antes.texto)) {
    const partes = (
      p.texto ||
      orig
        .trim()
        .replace(/^(?:con\s+)?(?:los\s+)?(?:nombres?|para|que digan|son)\s*:?\s+/i, '')
        .replace(/[.!]+$/, '')
    )
      .split(/\s*,\s*(?:y\s+)?|\s+y\s+/)
      .filter(Boolean);
    if (
      partes.length > 1 &&
      partes.length <= sinNombre.length &&
      partes.every((x) => /^\p{Lu}/u.test(x) && x.split(/\s+/).length <= 4 && x.length <= 40)
    ) {
      partes.forEach((x, i) => (sinNombre[i].texto = x));
      hilo = { texto: sinNombre.length > partes.length };
      return cierra('Listo, un nombre en cada caja.');
    }
  }
  /* contestó el nombre que va en la caja: «Ana», «para Ana», «Feliz cumpleaños, Ana» */
  const espera = Pedido.cajas.filter((c) => c.tipo == 'pers' && !c.texto);
  const seLlamaRosa =
    /^\s*(?:(?:para|es|que diga|se llama)\s+)?Rosa(?:\s+[A-ZÁÉÍÓÚÑ]\p{L}+)*[.!\s]*$/u.test(orig) &&
    !Pedido.sinBotella().length;
  if (
    antes.texto &&
    espera.length &&
    (!l.length || seLlamaRosa) &&
    !p.texto &&
    !p.ciudad &&
    !p.fecha &&
    !p.otra &&
    !p.nombre
  ) {
    const dicho = orig
      .trim()
      .replace(/^(?:que diga|ponle|pon|es|dice|solo|se llama)\s+/i, '')
      .replace(/^(?:[Pp]ara|[Cc]on)\s+(?=\p{Lu}|\p{Ll}+$)/u, '')
      .replace(/[.!]+$/, '')
      .trim();
    const palabras = dicho.split(/\s+/).length;
    if (
      dicho.length <= 40 &&
      palabras <= 5 &&
      /\p{L}/u.test(dicho) &&
      (DEDICATORIA.test(limpia(dicho)) || !NO_ES_NOMBRE.test(limpia(dicho))) &&
      !tm.some((k) => !['regalo', 'fiestas'].includes(k))
    ) {
      if ((palabras > 3 && !/[A-ZÁÉÍÓÚÑ]/.test(dicho)) || /^gracias/i.test(dicho)) {
        hilo = antes;
        return { t: [`¿La caja dice «${esc(dicho)}»?`], q: [`Que diga "${dicho}"`, 'No, otra cosa'] };
      }
      const partes = espera.length > 1 ? dicho.split(/\s*,\s*(?:y\s+)?|\s+y\s+/) : [dicho];
      partes.slice(0, espera.length).forEach((x, i) => (espera[i].texto = x));
      hilo = { texto: espera.length > partes.length };
      return cierra(partes.length > 1 ? 'Listo, un nombre en cada caja.' : `Listo, la caja dice «${esc(dicho)}».`);
    }
  }
  /* «no, Jorge Luis Pérez»: corrige su nombre */
  const corregido = (orig.match(/^\s*no\s*,?\s+(?:soy\s+|es\s+)?(\p{Lu}\p{L}+(?:\s+\p{Lu}\p{L}+)*)[.\s]*$/u) || [])[1];
  if (antes.nombre && corregido && !p.ciudad) {
    datos.nombre = corregido;
    return cierra(`Corregido: ${esc(corregido)}.`);
  }
  /* solo dio sus datos */
  const soloDatos =
    !tm.length ||
    ((p.direccion || p.cp) &&
      tm.every((k) => ['entrega', 'humano', 'hola', 'gracias', 'pedido', 'regalo'].includes(k)));
  if (!l.length && soloDatos && (p.ciudad || p.nombre || p.direccion || p.cp) && !p.fecha) {
    const partes = [
      p.nombre && `mucho gusto, ${esc(p.nombre)}`,
      p.ciudad && !p.varias && `va a ${esc(p.ciudad)}`,
      (p.direccion || p.cp) && 'tu dirección ya va en el pedido',
    ].filter(Boolean);
    hilo = { nombre: !!p.nombre };
    const r = cierra(`Anotado: ${partes.join('; ') || esc(p.ciudad)}.`);
    if (p.varias) r.t.push(DOS_CIUDADES());
    return r;
  }
  return null;
}

const DOS_CIUDADES = () =>
  `Van a más de una ciudad y el total trae un solo envío de ${$(N.envio)}. Confirma por WhatsApp cuánto sería: ${dato('variosEnvios', 'costo con varios destinos')}.`;

/* ── respuesta con la tarjeta del pedido y lo que falta por decir ── */
function tarjetaPedido(hechos, p, tm = [], nuevo = false) {
  if (!hechos.length) return null;
  if (!Pedido.piezas())
    return {
      t: [hechos.map(esc).join(' '), /vacío/.test(hechos.join()) ? '' : 'Tu pedido quedó vacío.'],
      c: ['precios'],
    };
  const t = [`${hechos.map(esc).join(' ')} ${nuevo ? 'En total' : 'El total de tu pedido'}, ${conEnvio()}`];
  const sinBot = Pedido.sinBotella().length,
    sinTexto = Pedido.cajas.filter((c) => c.tipo == 'pers' && !c.texto).length;
  if (sinBot) t.push(`¿Qué botella quieres en ${sinBot > 1 ? 'cada' : 'la'} caja? Elígela aquí abajo.`);
  else if (sinTexto)
    t.push(`¿Qué nombre o letras ${sinTexto > 1 ? 'llevan las cajas' : 'lleva la caja'}? Escríbelo abajo.`);
  hilo = { texto: sinTexto > 0, sueltas: p.faltan || 0 };
  /* «3 cajas para Ana, Luis y Pedro»: ¿las quiere con el nombre? */
  if (p.paraQuien && Pedido.cuenta('caja') && !Pedido.cuenta('pers'))
    t.push(`Si quieres que cada caja diga el nombre, es la personalizada: ${px(producto('pers'))}.`);
  if (p.faltan)
    t.push(
      `¿Y ${p.faltan > 1 ? `las ${p.faltan} botellas sueltas` : 'la botella suelta'}? Hay Plata, Oro 24K y Oro Rosa.`,
    );
  if (p.fecha) t.push(alcanza(p.fecha, p.s));
  if (p.varias) t.push(DOS_CIUDADES());
  if (Pedido.piezas() > 5)
    t.push(`Por ser varias piezas, confirma el costo de envío y el mayoreo: ${dato('mayoreo', 'precio por volumen')}.`);
  const extra = tm.find(
    (k) =>
      DUROS.includes(k) &&
      !['cual', 'maguey', 'diferencia', 'cajas_dif', 'caja_o_botella', 'dos_en_caja', 'mayoreo'].includes(k),
  );
  if (extra) t.push(...R[extra](p.st, p).t);
  return { t, c: ['pedido'], q: sinBot ? METAL.map((k) => 'Con ' + producto(k).n) : [] };
}
/* no se entendió el cambio: el pedido no se toca */
const preguntaCambio = () => ({
  t: [
    'No te quiero cambiar lo que no es, así que tu pedido sigue igual. Ajústalo aquí con + y −, o dímelo así: «quita 1 Oro», «cambia 1 Oro por Plata».',
  ],
  c: ['pedido'],
});
/* «¿cuánto queda si quito la Plata?», «¿cuánto sería sin la Plata?»: hace la cuenta y regresa el pedido como estaba */
function hipotesis(orig, p) {
  if (!Pedido.piezas() || !/\b(cuanto|cuantos|total|precio|en que (queda|sale))\b|^y (si|sin)\b/.test(p.s)) return null;
  const HAGO = {
    quit: 'Quita',
    sac: 'Quita',
    cambi: 'Cambia',
    agreg: 'Agrega',
    sum: 'Agrega',
    pong: 'Agrega',
    pon: 'Agrega',
    anad: 'Agrega',
    añad: 'Agrega',
  };
  let orden;
  if (
    /\bsi (?:le |les |la |lo |las |los )*(pong\w*|agreg\w*|personali\w*|llev\w*|quiero) ?(con )?(un |el |su |mi )?(nombre|letras|iniciales)?\b/.test(
      p.s,
    ) &&
    /nombre|letras|iniciales|personali/.test(p.s) &&
    Pedido.cuenta('caja')
  )
    orden = 'Cambia la caja por personalizada';
  if (Pedido.cuenta('pers') && /\b(quit\w*|sin|sac\w*) (el |su |las )?(nombre|letras|iniciales)\b/.test(p.s))
    orden = 'Cambia la caja personalizada por caja de regalo';
  const cuantos =
    !/@/.test(p.x) &&
    (numeros(p.s)
      .replace(/ +/g, ' ')
      .match(/\b(?:si (?:son|fueran|mejor|llevo|quiero|pido)|por|con) (\d{1,2})\b/) || [])[1];
  if (!orden && cuantos && N.prod.filter((q) => Pedido.cuenta(q.id)).length == 1) orden = `Que sean ${cuantos}`;
  const si =
    !orden &&
    /(?<!\p{L})si\s+(?:(?:le|la|lo|me|les)\s+)*(quit|sac|cambi|agreg|sum|pong|pon|a[ñn]ad)\p{L}*\s+(.+)$/iu.exec(orig);
  if (si) orden = `${HAGO[si[1].toLowerCase()]} ${si[2]}`;
  else if (!orden && /\bsin (?:(?:la|el|las|los) )?(?:\d+ )?@/.test(p.x))
    orden = `Quita ${/(?<!\p{L})sin\s+(.+)$/iu.exec(orig)[1]}`;
  else if (!orden && /\bcon otr[ao]s?\b/.test(p.s))
    orden = `Agrega ${/(?<!\p{L})con\s+(otr[ao]s?.*)$/iu.exec(orig)[1]}`;
  if (!orden) return null;
  orden = orden
    .replace(/,?\s*(?:(?:y\s+)?(?:en\s+)?cu[aá]nto|qu[eé]\s+total).*$/iu, '')
    .replace(/[?¿!.\s]+$/, '')
    .replace(/\botra(s?)\b/iu, (_, s) => (s ? 'otras' : 'una'))
    .trim();
  const foto = Pedido.foto(),
    q = interpreta(orden);
  let hizo = cambia(q, orden);
  if (!hizo && q.renglones.length) hizo = Pedido.aplica(q);
  const total = Pedido.total(),
    queda = Pedido.resumen().map((r) => `${r.n} × ${r.nombre}`),
    piezas = Pedido.piezas();
  Pedido.restaura(foto);
  if (!Array.isArray(hizo) || !hizo.length) return null;
  return {
    t: [
      piezas
        ? `Quedaría en <b>${$(total)}</b> con envío: ${queda.join(' y ')}. Por ahora tu pedido sigue igual.`
        : 'Sin eso no te queda nada en el pedido. Por ahora sigue igual.',
    ],
    q: [orden, 'Déjalo así'],
  };
}
/* precio de algo concreto, sin tocar el pedido */
function cotiza(p) {
  const l = p.renglones.filter((r) => !r.quita),
    sub = l.reduce((a, r) => a + r.n * producto(r.id).$, 0);
  const solo = l.length == 1 && l[0].n == 1;
  hilo = { renglones: l.map((r) => ({ ...r, claro: true })), cotizo: true };
  return {
    t: [
      solo
        ? `<b>${producto(l[0].id).n}</b>: ${px(producto(l[0].id))}. ${producto(l[0].id).d}`
        : lista(...l.map((r) => `${r.n} × ${producto(r.id).n}: ${px(producto(r.id), r.n)}`)),
      Pedido.piezas()
        ? `Sumado a lo que ya llevas, con envío: <b>${$(Pedido.total() + sub)}</b>.`
        : `Con envío${p.ciudad ? ` a ${esc(p.ciudad)}` : ' a todo México'} (${$(N.envio)}): <b>${$(sub + N.envio)}</b>.`,
    ],
    q: [`Quiero ${l.map((r) => `${r.n} ${producto(r.id).n}`).join(' y ')}`, '¿Cómo se paga?'],
  };
}
/* «tengo 2000 pesos», «$900», «¿qué me alcanza con 1,500?» */
function presupuesto(p) {
  const s = numeros(p.s).replace(/ +/g, ' ');
  const igual = +(s.match(/(?:\bde |\$ ?)(\d{3,4})\b/) || [])[1];
  const mismos = N.prod.filter((q) => q.$ == igual);
  if (mismos.length > 1 && !/alcanza|presupuesto|tengo/.test(s)) {
    hilo = { sueltas: 1 };
    return {
      t: [`De ${$(igual)} hay ${mismos.length}. ¿Cuál quieres?`],
      c: ['precios'],
      q: mismos.map((q) => `Quiero una ${q.n}`),
    };
  }
  const tope = +(s.match(
    /^(?:y )?(?:con|tengo|traigo|solo tengo|si tengo) (\d{3,6})\b(?! (?:botell|caja|pieza|anos))/,
  ) ||
    s.match(/\$ ?(\d{3,6})\b/) ||
    s.match(/\b(\d{3,6}) pesos\b/) ||
    (/alcanza|presupuesto|menos de|maximo|hasta/.test(s) && s.match(/\b(\d{3,6})\b/)) ||
    [])[1];
  if (!tope) return null;
  const caben = N.prod.filter((q) => q.$ + N.envio <= tope);
  if (!caben.length)
    return {
      t: [`Lo de menor precio es la <b>Plata, ${px(producto('plata'))}</b>, más ${$(N.envio)} de envío.`],
      q: ['¿Cuánto cuesta?'],
    };
  return {
    t: [
      `Con ${$(tope)}, ya con envío, te alcanza para:`,
      lista(
        ...caben.map((q) => {
          const n = Math.min(TOPE, Math.floor((tope - N.envio) / q.$));
          return `${n} × <b>${q.n}</b>: ${$(n * q.$ + N.envio)}`;
        }),
      ),
    ],
    q: caben.slice(0, 3).map((q) => `Quiero una ${q.n}`),
  };
}

/* ── qué contestar ── */
function responder(orig) {
  const s = limpia(orig);
  if (esMenor(s) && !esMayor(s)) bloqueo = true;
  if (bloqueo) {
    if (!esMayor(s)) return R.menor();
    bloqueo = false;
    return {
      t: ['Gracias por aclararlo. Seguimos.'],
      q: Pedido.piezas() ? ['Ver mi pedido'] : ['¿Cuánto cuesta?', '¿Cómo lo hacen?'],
    };
  }
  if (
    anterior &&
    /^(deshacer|deshaz\w*|undo)$|como estaba|^(no )?(mejor )?(si )?dej(ala|alo|alas|alos)$/.test(s.replace(/ ?,/g, ''))
  ) {
    Pedido.restaura(anterior);
    anterior = null;
    hilo = {};
    return Pedido.piezas()
      ? cierra('Listo, tu pedido quedó como estaba.')
      : { t: ['Listo, tu pedido quedó como estaba: vacío.'], c: ['precios'] };
  }
  if (/^(deshacer|deshaz\w*|undo)$/.test(s))
    return Pedido.piezas()
      ? { t: ['No hay otro cambio que deshacer. Así va tu pedido.'], c: ['pedido'], q: [] }
      : { t: ['No hay nada que deshacer: tu pedido está vacío.'], c: ['precios'] };
  const foto = Pedido.foto();
  const r = contesta(orig, s);
  if (JSON.stringify(foto) != JSON.stringify(Pedido.foto())) {
    anterior = foto;
    if (foto.piezas) r.q = [...(r.q || []), 'Deshacer'];
  }
  return r;
}

function contesta(orig, s) {
  const p = interpreta(orig, hilo.sueltas),
    l = p.renglones;
  if (p.otra && !Pedido.ultimo && !l.length) p.sueltas = p.otra;
  if (p.ciudad) datos.ciudad = p.ciudad;
  if (p.direccion) datos.direccion = p.direccion;
  if (p.cp) datos.direccion = [datos.direccion, `C.P. ${p.cp}`].filter(Boolean).join(', ');
  if (/^(feliz|felices) /.test(s)) p.fecha = undefined;
  if (p.fecha) datos.fecha = p.fecha;
  if (p.nombre) datos.nombre = p.nombre;
  const tm = TEMAS.filter(([k, re]) => re.test(p.st) && !(p.direccion && k == 'ubicacion')).map(([k]) => k);
  for (const f of ['ingles', 'posventa', 'salud', 'paramenor', 'manejar', 'cuanto_tomar', 'comestible', 'privacidad'])
    if (tm.includes(f)) return R[f](p.st, p);

  const claro = l.some((r) => r.claro),
    precio = /\bcuanto\b|\bprecio|\bcuesta|\bvale\b|\bcosto|\bcotiz/.test(s),
    duro = tm.some((k) => DUROS.includes(k));
  /* pedir de verdad: «quiero…», «¿me das 2?». «¿Puedo pedir…?» es una pregunta */
  p.pregunta = esPregunta(orig);
  p.paraQuien =
    l.some((r) => r.id == 'caja' && !r.quita) &&
    [...orig.matchAll(/(?:\bpara|cajas?:|,|\by)\s+(\p{Lu}\p{L}+)/gu)].filter((m) => !esLugar(m[1])).length > 1;
  const pide =
    PIDE.test(s) &&
    !/\b(por que|saber|se puede|puedo|podria|pregunt\w*)\b/.test(s) &&
    (!p.pregunta || /\b(quiero|dame|me (das|da|vendes?|apartas?|pones?|mandas?|manda|puedes? \w+))\b/.test(s));

  const antes = hilo;
  hilo = {};
  const sigue = sigueElHilo(orig, p, tm, antes);
  if (sigue) return sigue;

  if (p.mitades && !p.pregunta) {
    hilo = antes;
    return {
      t: ['¿Cuántas botellas serían en total? Con eso saco la mitad de cada una.'],
      q: ['6 botellas', '10 botellas'],
    };
  }
  if (p.cero && !p.pregunta && !l.some((r) => r.claro))
    return { t: ['Vendemos botellas completas de 750 ml, de una en adelante. ¿Cuántas quieres?'], c: ['precios'] };

  /* «¿puedo cambiar una por plata?»: sí, y se lo dejo a un toque */
  const permiso =
    Pedido.piezas() &&
    orig
      .trim()
      .match(
        /^[¿\s]*(?:y\s+)?(?:se\s+|me\s+|te\s+|la\s+|lo\s+)?(?:(?:puedo|puedes?|pueden|podr[ií]a[sn]?|podemos)\s+)?(cambiar|quitar|agregar|sumar|(?<=me\s)(?:cambias|quitas|agregas|sumas))(?!\p{L})(.*?)\??\s*$/iu,
      );
  if (permiso) {
    const orden = { c: 'Cambia', q: 'Quita', a: 'Agrega', s: 'Suma' }[permiso[1][0].toLowerCase()] + permiso[2];
    return {
      t: ['Claro, hasta que mandes tu pedido puedes cambiar lo que quieras.'],
      c: ['pedido'],
      q: /@|\d/.test(p.x) ? [orden] : [],
    };
  }

  const cuenta = hipotesis(orig, p);
  if (cuenta) return cuenta;
  /* «la vez pasada compré 3 Oro»: lo cuenta, no lo pide */
  if (
    l.length &&
    YA_COMPRO.test(orig) &&
    !/\b(quiero|quisiera|dame|manda\w*|agrega\w*|necesito|otr[ao]s?|lo mismo|igual|repet\w*)\b/.test(s)
  ) {
    const mismo = l
      .filter((r) => !r.quita)
      .map((r) => `${r.n} ${producto(r.id).n}`)
      .join(' y ');
    return { t: ['Qué gusto que regreses. ¿Te preparo lo mismo?'], q: [`Quiero ${mismo}`, 'Ver las botellas'] };
  }

  /* cambios al pedido que ya lleva */
  if (!p.pregunta && !(precio && !l.length)) {
    const hizo = cambia(p, orig);
    if (Array.isArray(hizo)) return tarjetaPedido(hizo, p);
    if (hizo && hizo.duda && !(duro && !l.length)) return preguntaCambio();
  }
  if (
    !Pedido.piezas() &&
    /\b(borra|vacia|cancela|quita|elimina)\w*\b/.test(s) &&
    !l.some((r) => !r.quita) &&
    !p.pregunta
  )
    return R.pedido();
  if (tm.includes('regateo') && l.length && !pide) return R.regateo();
  if (l.some((r) => r.n > TOPE) || (p.sueltas > TOPE && /botell|pieza|mezcal|caja/.test(s)))
    return {
      t: [`Más de ${TOPE} piezas se cotizan aparte.`, ...R.mayoreo().t],
      c: ['pregunta'],
      q: ['¿Cuánto cuesta?'],
    };
  if (p.ambiguo) {
    const nombres = p.ambiguo.ids.map((k) => producto(k).n),
      n = p.ambiguo.n;
    return {
      t: [`¿Cuántas de cada una? Son ${n} entre ${nombres.join(' y ')}.`],
      c: ['precios'],
      q:
        nombres.length == 2 && n < 5
          ? [...Array(n - 1)].map((_, i) => `${n - 1 - i} ${nombres[0]} y ${i + 1} ${nombres[1]}`)
          : [],
    };
  }

  /* el texto de la caja, dicho aparte: «que diga Luis» */
  if (
    !p.pregunta &&
    !l.length &&
    Pedido.cuenta('caja') &&
    !Pedido.cuenta('pers') &&
    (p.texto || /\b(ponle|pon|con|lleva\w*|grab\w*) (un |el |su )?(nombre|letras)\b/.test(s))
  ) {
    hilo = { propone: true };
    return {
      t: [
        `El nombre va en la caja personalizada, ${px(producto('pers'))}: son ${$(producto('pers').$ - producto('caja').$)} más. ¿Cambio la tuya?`,
      ],
      q: [`Cambia la caja por personalizada${p.texto ? ` que diga "${p.texto}"` : ''}`, 'Déjala así'],
    };
  }
  if (p.texto && !p.otra && !l.length && !duro && !p.pregunta) {
    if (Pedido.cuenta('pers')) return tarjetaPedido(Pedido.aplica(p), p);
    if (/nombre|letras|iniciales|diga|caja/.test(s))
      return {
        t: [`Eso va en la caja personalizada, ${px(producto('pers'))}: ¿la quieres con «${esc(p.texto)}»?`],
        c: ['regalo'],
        q: [`Quiero una caja personalizada con el nombre "${p.texto}"`],
      };
  }
  /* «otra igual», «dame otras dos» */
  if (p.otra && !l.length && Pedido.ultimo && !p.pregunta && !duro) return tarjetaPedido(Pedido.aplica(p), p);

  /* preguntas sobre productos: contestan, no agregan */
  for (const k of ['rinde', 'cajas_dif', 'dos_en_caja', 'incluye_botella', 'caja_o_botella', 'logo'])
    if (tm.includes(k) && !(pide && claro && !p.pregunta)) return R[k](p.st, p);
  if (tm.includes('grabar_botella') && !l.some((r) => esCaja(r.id))) return R.grabar_botella();
  if (tm.includes('contenido') && !pide && !(claro && !p.pregunta) && (!l.length || l.some((r) => esCaja(r.id)))) {
    hilo = { cajas: true };
    return R.contenido(p.st);
  }
  if (tm.includes('diferencia') && !tm.includes('tequila')) return R.diferencia();
  if (/@\w+ o (la |de |una? )*@/.test(p.x) && !pide && !claro)
    return l.some((r) => esCaja(r.id)) ? R.cajas_dif() : R.diferencia();
  const vistos = l.filter((r, i) => !r.quita && l.findIndex((q) => q.id == r.id) == i);
  if (vistos.length == 1) hilo = { renglones: [uno(vistos[0].id)] };
  if (tm.includes('hojuelas') && !tm.includes('porque_oro') && !(l.length && (pide || claro)))
    return R.hojuelas(p.st, p);
  if (
    /\bver\b|como (son|es|se ve)|ensena|muestra|detalle/.test(s) &&
    l.length &&
    l.every((r) => METAL.includes(r.id)) &&
    !claro &&
    !pide
  )
    return R.hojuelas(p.st, p);
  if (tm.includes('juego') && !l.length) return R.juego(p.st);

  if (l.length) {
    /* contestó cuál botella va en la caja */
    if (
      l.length > 1 &&
      l.length <= Pedido.sinBotella().length &&
      l.every((r) => METAL.includes(r.id) && !r.quita) &&
      !precio &&
      !duro &&
      !p.pregunta
    )
      return tarjetaPedido(Pedido.aplica(p), p);
    if (
      Pedido.sinBotella().length &&
      l.length == 1 &&
      METAL.includes(l[0].id) &&
      !l[0].claro &&
      !precio &&
      !duro &&
      !p.pregunta
    )
      return tarjetaPedido(Pedido.aplica(p), p);
    if (
      !pide &&
      tm.includes('entrega') &&
      (!precio || /tarda|llega|dias/.test(s)) &&
      !(claro && !p.pregunta && !/tarda|llega/.test(s))
    )
      return R.entrega(p.st, p);
    if (precio && !duro && vistos.length && (p.pregunta || !/\b(quiero|dame|agrega\w*|ponme|mandame)\b/.test(s)))
      return cotiza(p);
    const completo = l.some((r) => r.claro || r.botellas.length || r.textos.length);
    if (p.pregunta ? pide && completo : completo || (pide && !precio) || (p.ciudad && !duro)) {
      const nuevo = !Pedido.piezas();
      const r = tarjetaPedido(Pedido.aplica(p), p, tm, nuevo);
      if (r) return r;
    }
    if (!duro && p.pregunta && completo && vistos.length) return cotiza(p);
    if (!duro && !tm.some((k) => ['entrega', 'regalo', 'quienes'].includes(k)))
      return {
        t: vistos.map((r) => `<b>${producto(r.id).n}</b>: ${px(producto(r.id))}. ${producto(r.id).d}`),
        q: vistos
          .map((r) => `Quiero una ${producto(r.id).n}`)
          .concat('¿Hacen envíos?')
          .slice(0, 3),
      };
  }
  if (p.sueltas > 1 && !l.length) hilo = { sueltas: p.sueltas };
  if (
    p.sueltas &&
    !duro &&
    !(p.pregunta && !pide) &&
    !/gratis/.test(s) &&
    !tm.includes('comopido') &&
    !p.direccion &&
    (pide || p.otra || /^\d+$|botella|mezcal/.test(s))
  ) {
    hilo = { sueltas: p.sueltas };
    return {
      t: [`¿${p.sueltas} de cuál? Elige y te hago la cuenta.`],
      c: ['precios'],
      q: METAL.map((k) => `${p.sueltas} ${producto(k).n}`),
    };
  }
  if (/\btengo (1[89]|[2-9]\d) anos\b/.test(s) && !tm.some((k) => !['pedido', 'precios'].includes(k)))
    return { t: ['Sí, vendemos a mayores de 18 años.'], q: ['¿Cuánto cuesta?', '¿Cuál me recomiendas?'] };
  if (!l.length && !duro && !tm.includes('entrega')) {
    const r = presupuesto(p);
    if (r) return r;
  }
  /* «le gusta el rosa» */
  if (p.gusta && !l.length && METAL.includes(p.gusta)) {
    const q = producto(p.gusta);
    return {
      t: [
        `Entonces la <b>${q.n}</b>, ${px(q)}. ${q.d}. Para regalar también va en caja, desde ${px(producto('caja'))}.`,
      ],
      c: [`hojuelas:${q.id}`],
      q: [`Quiero una ${q.n}`, `Una caja de regalo con ${q.n}`],
    };
  }
  /* risas, caritas y despedidas */
  if (/^((ja|je|ji|ha|xd)+ ?)+$/.test(s) || (!s && /\p{Extended_Pictographic}/u.test(orig)) || /\bchistes?\b/.test(s))
    return {
      t: [
        /chiste/.test(s)
          ? 'Para chistes no soy buena; para mezcal, sí. Si quieres distraerte, hay un juego.'
          : 'Salud. ¿Qué te sirvo?',
      ],
      c: /chiste/.test(s) ? ['juego'] : [],
      q: Pedido.piezas() ? ['Ver mi pedido'] : ['¿Cuánto cuesta?', 'Quiero regalarlo', '¿Cómo lo hacen?'],
    };
  if (/^no$/.test(s)) return { t: ['Va. Si se te antoja, aquí sigo.'], q: ['¿Cuánto cuesta?', '¿Cómo lo hacen?'] };
  if (/^(es )?para mi$|\bes para mi$/.test(s)) return R.cual();
  if (/^y (la|el|las|los) (otr|dem)[aeo]\w*$/.test(s)) return R.precios(p.st, p);
  if (/^(si|claro|dale|va|simon|sip|por favor)( por favor| quiero| gracias)?$/.test(s))
    return Pedido.sinBotella().length
      ? { t: ['¿Con qué botella va la caja?'], c: ['pedido'], q: METAL.map((k) => 'Con ' + producto(k).n) }
      : R.pedido();
  return porTema(tm, p);
}

/* si hay varios temas, lo específico gana a lo general: { tema: lo que deja fuera } */
const GANA = {
  nollega: 'garantia pago confianza entrega',
  garantia: 'entrega',
  exterior: 'entrega',
  ubicacion: 'entrega',
  extremo: 'caro cual',
  caro: 'pago precios',
  regateo: 'mayoreo caro extremo',
  conservar: 'garantia',
  cancelar: 'pago garantia',
  letras: 'contenido regalo',
  rinde: 'mayoreo regalo',
  material: 'contenido',
  viene_en_caja: 'contenido entrega',
  mi_telefono: 'humano',
  nombre_marca: 'quienes',
  moneda: 'precios pago',
  sin_envio: 'entrega precios pedido',
  anticipo: 'pago',
  incluye_botella: 'pago contenido',
  titular: 'pago redes',
  renders: 'redes documentos pureza confianza',
  confianza: 'pago documentos quienes garantia',
  tequila: 'diferencia quienes proceso',
  clase: 'quienes',
  edad_maguey: 'maguey entrega proceso',
  destila: 'proceso',
  porque_oro: 'hojuelas pureza caro',
  acompana: 'sabor contenido',
  perlas: 'sabor',
  entrega: 'regalo',
  proceso: 'quienes maguey sabor',
  ia: 'quienes humano',
  redes: 'quienes humano',
  comopido: 'precios pedido pago',
  regalo: 'cual',
  lo_pienso: 'pedido precios',
};
const GENERALES = ['precios', 'gracias', 'pedido', 'hola', 'humano', 'informes'];

function porTema(todos, p) {
  let tm = todos.filter((k) => k != 'contenido' || todos.length == 1);
  if (p.direccion && !p.pregunta && tm.every((k) => ['entrega', 'humano', 'hola', 'gracias'].includes(k))) tm = [];
  if (Pedido.piezas() && tm.includes('pago')) tm = tm.filter((k) => k != 'comopido');
  if (Pedido.piezas() && tm.includes('pedido')) tm = tm.filter((k) => k != 'precios');
  for (const k of [...tm]) if (tm.includes(k) && GANA[k]) tm = tm.filter((x) => !GANA[k].split(' ').includes(x));
  if (tm.some((k) => !GENERALES.includes(k))) tm = tm.filter((k) => !GENERALES.includes(k));
  for (const k of ['hola', 'gracias', 'humano']) if (tm.length > 1) tm = tm.filter((x) => x != k);
  if (tm[0] == 'regalo') hilo = { cajas: true };
  if (!tm.length) {
    if (p.fecha)
      return { t: [alcanza(p.fecha, p.s) + ' La fecha va en tu pedido.'], c: [Pedido.piezas() ? 'pedido' : 'regalo'] };
    if (p.nombre)
      return {
        t: [`Mucho gusto, ${esc(p.nombre)}. ¿El mezcal es para ti o para regalar?`],
        q: ['Para mí', 'Quiero regalarlo'],
      };
    if (p.direccion) return { t: ['Anotada tu dirección: va en el mensaje cuando mandes tu pedido.'], c: ['precios'] };
    if (p.ciudad) return R.entrega(p.st, p);
    if (/\b(joven(es)?|reposad\w*|anej\w*|espadin|tobala|cerveza|pechuga|ensamble|crema)\b/.test(p.s))
      return { t: ['Eso no lo tenemos. Las botellas son Plata, Oro 24K y Oro Rosa.'], c: ['precios'] };
    if (!/ /.test(p.s))
      return {
        t: ['No te entendí. Prueba con algo como «2 Oro a Monterrey» o hazme una pregunta.'],
        q: ['¿Cuánto cuesta?', '¿Cómo lo hacen?', '¿Hacen envíos?'],
      };
    return R.nada(p.st, p);
  }
  const a = R[tm[0]](p.st, p);
  if (tm[1]) {
    const b = R[tm[1]](p.st, p);
    a.t = a.t.concat(b.t);
    a.d = (a.d || []).concat(b.d || []);
    a.c = [...new Set([...(a.c || []), ...(b.c || [])])];
    a.q = [...new Set([...(b.q || []), ...(a.q || [])])].slice(0, 3);
  }
  return a;
}

/* ── mensaje de WhatsApp ── */
function textoPedido() {
  return [
    'Hola, La Ingobernable. Quiero hacer este pedido:',
    '',
    ...Pedido.resumen().map((r) => `• ${r.n} × ${r.nombre}${r.detalle ? `, ${r.detalle}` : ''}: ${$(r.importe)}`),
    '',
    `Productos: ${$(Pedido.subtotal())}`,
    `Envío${datos.ciudad && !/ y /.test(datos.ciudad) ? ' a ' + datos.ciudad : ''}: ${$(N.envio)}`,
    `Total: ${$(Pedido.total())} MXN`,
    '',
    `Nombre: ${datos.nombre || '(lo confirmo aquí)'}`,
    `Ciudad: ${datos.ciudad || '(la confirmo aquí)'}`,
    `Dirección: ${datos.direccion || '(la confirmo aquí)'}`,
    ...(datos.fecha ? [`Lo necesito para: ${datos.fecha}`] : []),
    'Pago: transferencia',
    ...(datos.mayor ? ['Soy mayor de 18 años.'] : []),
  ].join('\n');
}
