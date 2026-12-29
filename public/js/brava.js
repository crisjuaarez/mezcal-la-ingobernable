/* ───────── 8. Brava: lleva la plática ─────────
   `responder(frase)` devuelve { t, c, q, d } (ver temas.js). Motor local, sin red: para conectar un modelo, sustituye esta función.
   Tres reglas: una pregunta nunca cambia el pedido, un cambio solo se aplica si se entiende completo, y todo cambio se puede deshacer. */

const PIDE =
  /\b(quiero|quisiera|dame|deme|damelas?|agrega\w*|pon(me|ga|gan|er)?|anade\w*|llevo|mandame|mande?n?me?|necesito|ocupo|apart\w+|encarg\w+|suma\w*|me (das|da|vendes?|apartas?|pones?|mandas?|manda|surtes?)|ordenar|van?|seria\w*|me urgen?|ha(gamos|zme|z|cemos)|me quedo con|escojo|elijo|prefiero)\b/;
/* palabras de quien platica, no de quien dicta un nombre */
const NO_ES_NOMBRE = frases(
  String.raw`cambi\w*|dej\w*|esper\w*|pens\w*|piens\w*|mejor|luego|despues|regres\w*|gracias|hola|quit\w*|cancel\w*|agreg\w*`,
  String.raw`sum\w*|regal\w*|normal|sencill\w*|cajas?|botellas?|pedido|envi\w*|pag\w*|cuant\w*|cual\w*|como|donde|cuando`,
  String.raw`quien\w*|porque|favor|segur\w*|creo|pued\w*|quier\w*|quisier\w*|necesit\w*|teng\w*|tien\w*|sirv\w*|gust(?:a|an|e|en|o|os|aria)|verdad`,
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

/* ── qué contestar ── */
const CONTESTA_Y_PIDE =
  /^\s*((?:con\s+)?(?:la\s+)?(?:de\s+)?(?:oro\s+rosa|oro|plata|rosa))\s*[,.]?\s*(?:y|pero)?\s+((?:tambi[eé]n|adem[aá]s|aparte|agr[eé]ga|a[ñn][aá]de|s[uú]ma|ponme|quiero|dame|m[aá]ndame).{4,})$/iu;
/* ── leer de vuelta ──
   Lo que se lee de una sola manera se anota; lo demás se lee en voz alta y espera el «sí» (clara.js decide cuál es cuál).
   Si en vez de contestar sigue con su pedido («a Mérida», «y una Plata»), lo leído se da por bueno. */
let leeDeVuelta = true; // las pruebas de comprensión lo apagan para ver qué se entendió
let hondo = 0; // una frase puede partirse en varias: la regla es para la frase completa
let ofrecidas = []; // los botones de la última respuesta: tocar uno es decir exactamente eso
const PALABRAS_NO = new Set(
  'no nel nop nah nones nanai que claro por supuesto para nada mejor asi gracias muchas mil siempre ya pues ay uy eh ah bueno ok quiero lo la las los eso esa ese hagas hagan le pongas anotes anoten cambies cambien dejalo dejala dejalas dejalos deja igual como esta estaba estaban estan queda quedo quedate tal cual todavia aun ni de loco loca chiste broma en absoluto obvio jaja jajaja jeje porfa favor perdon disculpa es correcto asi tampoco nunca negativo'.split(
    ' ',
  ),
);
const esUnNo = (orig) => {
  if (/[?¿]/.test(orig)) return false;
  const s = pliega(
    orig.replace(/👎|❌|🚫/gu, ' no ').replace(/\p{Extended_Pictographic}|\uFE0F|[\u{1F3FB}-\u{1F3FF}]/gu, ' '),
  )
    .replace(/[^\p{L}\d ]+/gu, ' ')
    .replace(/(\p{L})\1{2,}/gu, '$1')
    .replace(/\s+/g, ' ')
    .trim();
  return (
    s.split(' ').every((w) => PALABRAS_NO.has(w)) &&
    /(?:^| )(?:no|nel|nop|nah|nones|nanai|para nada|tampoco|nunca|negativo|ni de (?:loco|loca|chiste|broma))(?= |$)/.test(
      s,
    )
  );
};
const DICE_QUE_NO =
  /^(?:(?:no|nel|nop|nah|ya no|mejor no|asi no|gracias|,) ?)+$|^(?:no ?,? )?(?:deja\w*|esta bien) (?:asi|como (?:esta|estaba))$|^no,? te lo digo de otra forma$/;
/* Un «sí» es un «sí» entero: «claro que no», «va a Pachuca», «sale muy caro» y «está bien caro» empiezan parecido y no lo son */
const PALABRAS_SI = new Set(
  'si sip sipi simon va vale ok okay oki okey sale claro dale exacto correcto perfecto excelente asi es mero esta bien eso todo seria listo adelante hecho jalo arre orale andale fierro sobres super genial muy de acuerdo me parece late confirmo confirmado confirmada por supuesto desde luego favor porfa porfis porfavor gracias muchas mil pues bueno ya ahi queda quedo quedaria quiero lo la las los que claramente obvio ey aja anotalo anotala anotalas anotalos ponlo ponla con gusto cierto acepto aceptado trato entonces nada mas nomas solo eso pa delante venga eh jaja jajaja jeje ese esa y tambien m mm'.split(
    ' ',
  ),
);
const SI_DE_VERDAD =
  /(?:^| )(?:si+|sip|sipi|simon|va|vale|ok|okay|oki|okey|sale|claro|dale|exacto|correcto|perfecto|excelente|asi es|asi mero|asi esta bien|asi queda|asi quedo|esta bien|eso es|eso mero|eso es todo|es todo|seria todo|nada mas|nomas eso|listo|adelante|hecho|jalo|arre|orale|andale|fierro|sobres|super|genial|muy bien|de acuerdo|me parece|me late|confirmo|confirmado|confirmada|por supuesto|desde luego|gracias|ya quedo|ya|eso|asi|obvio|aja|ey|acepto|aceptado|trato|cierto)(?= |$)/;
const esUnSi = (orig) => {
  if (/[?¿]/.test(orig)) return false;
  const s = pliega(
    orig
      .replace(/👍|👌|✅|🙌|💯|🤝/gu, ' ok ')
      .replace(/\p{Extended_Pictographic}|\uFE0F|[\u{1F3FB}-\u{1F3FF}]/gu, ' '),
  )
    .replace(/[^\p{L}\d ]+/gu, ' ')
    .replace(/(\p{L})\1{2,}/gu, '$1')
    .replace(/\s+/g, ' ')
    .trim();
  return !!s && s.split(' ').every((w) => PALABRAS_SI.has(w)) && SI_DE_VERDAD.test(s);
};
/* «sí, pero la de Ana con Plata», «va, y agrega 2 Oro»: dice que sí y además algo. «va a Pachuca» y «sale muy caro», no */
const SI_Y_ALGO =
  /^\s*(?:(?:s[ií]+|sim[oó]n|correcto|exacto|as[ií]\s+es)(?!\p{L})[\s,.!]*|(?:va|sale|claro|dale|ok(?:ay)?|perfecto|excelente|eso(?:\s+es)?|est[aá]\s+bien|bueno|listo|[oó]rale|[aá]ndale)(?!\p{L})(?:\s*[,.!]+\s*|\s+(?=(?:y|pero|nom[aá]s\s+que|solo\s+que)\s)))(?:(?:pero|nom[aá]s\s+que|solo\s+que|y)\s+)?(.+)$/iu;
/* un sí limpio, o un «sí» claro seguido de otra cosa: «sí, a Mérida», «sí, ¿cómo pago?» */
const aceptaDeVeras = (orig) =>
  esUnSi(orig) ||
  (/^\s*(?:s[ií]+|sim[oó]n|correcto|exacto|as[ií]\s+es)(?!\p{L})(?!\s*,?\s*pero)/iu.test(orig) && !LO_FRENA.test(orig));
const LO_FRENA =
  /(?<!\p{L})(?:no|nel|nop|ni|nunca|tampoco|jam[aá]s|todav[ií]a|a[uú]n|luego|despu[eé]s|d[eé]ja(?:me|nos)\s+(?:pens|ver|chec)\p{L}*|lo\s+pienso|car[oa]s?|mucho\s+dinero)(?!\p{L})/iu;
const CIERRA_Y_YA =
  /^(?:(?:ok|perfecto|excelente|gracias|muchas gracias|listo|eso es todo|es todo|seria todo|nada mas|super|genial|muy bien|correcto|exacto|todo bien|asi esta bien|eso|asi mero|asi|asi quedo|asi queda|ya|ya quedo|,|\.) ?)+$/;
/* lo que sí puede mover un pedido: una cosa, un cambio, una cuenta, o «échamelas» */
const MUEVE =
  /(?<!\p{L})(?:quit\p{L}*|agreg\p{L}*|a[nñ]ad\p{L}*|sum[ae]\p{L}*|pon(?!\s+atenci)\p{L}*|camb\p{L}*|cancel\p{L}*|borr\p{L}*|elimin\p{L}*|sac[aoe]\p{L}*|regres\p{L}*|deshac\p{L}*|deshaz\p{L}*|vuelv\p{L}*|vaci\p{L}*|dame|deme|damel\p{L}*|mand[ae]\p{L}*|ech[ae]\p{L}*|apart\p{L}*|anot\p{L}*|apunt\p{L}*|grab\p{L}*|quiero|kiero|quisiera|queremos|llevo|pido|compro|encargo|necesito|ocupo|tomo|escojo|elijo|prefiero|proced\p{L}*|otr[ao]s?|menos|igual|mejor|solo|nomas|todas|todos|ambas|ambos|esas?|es[eo]s?|cualquiera|la\s+(?:primera|segunda|tercera|ultima)|como\s+estaba|siempre\s+(?:si|no)|ya\s+no|haz(?:lo|la|me)\p{L}*|diga|dice|llam[ae]n?|nombres?|escrib\p{L}*|letras?|apellidos?|textos?|corrig\p{L}*|correccion|equivoq\p{L}*|dej[aeo](?!(?:me|nos)\s+(?:lo\s+|l[ao]s?\s+)?(?:pens|ver|veo|chec|pregunt|consult|platic|revis))\p{L}*|(?:de|la)\s+regalo|la\s+fecha|envi[ae]n?(?:me|nos|le|les)?l[ao]s?|barat\p{L}*|economic\p{L}*|olvid\p{L}*|reinici\p{L}*|empec\p{L}*|empez\p{L}*|duplic\p{L}*|al\s+reves|24\s*k|(?:\d+)k)(?!\p{L})/iu;
/* «claro que no», «sale muy caro», «¿y la garantía?», «va a Pachuca»: ni es un sí ni pide nada */
function noPideNada(orig, antes, iba) {
  if (encaminada || esUnSi(orig) || aceptaDeVeras(orig)) return false;
  const t = escritura(orig),
    sinFecha = pliega(t.replace(RE_FECHA, ' ')).replace(/\d{3,}/g, ' ');
  if (P_COSA.test(t) || MUEVE.test(sinFecha)) return false;
  if (
    /(?<![\p{L}\d])(?:\d{1,2}|x\s?\d|una?|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|doce)(?![\p{L}\d])/iu.test(
      sinFecha,
    )
  )
    return false;
  const pregunta = /[?¿]/.test(orig),
    frena = LO_FRENA.test(orig.replace(/(?<=\S\s)\p{Lu}\p{L}+/gu, ' ')), // «Ana, Beto, Caro…»: Caro es su nombre
    /* da un dato suyo: ciudad, fecha, nombre, teléfono, domicilio */
    dato =
      !!lugares(orig).ciudad ||
      new RegExp(RE_FECHA.source, 'iu').test(orig) ||
      /\d{5,}|(?<!\p{L})(?:soy|me\s+llamo|recibe|a\s+nombre|tel[eé]fono|cel|calle|col(?:onia)?)(?!\p{L})/iu.test(orig),
    debil =
      /^\s*(?:a+h+|o+h+|m+|ok(?:ay)?|va|sale|claro|dale|perfecto|excelente|bueno|listo|[oó]rale|[aá]ndale|est[aá]\s+bien)(?!\p{L})/iu.test(
        orig,
      );
  /* contesta algo que se le preguntó: el nombre de la caja, la fecha que va grabada */
  if (!pregunta && (antes.fechaEnCaja || antes.otroRenglon)) return false;
  if (
    !pregunta &&
    (!dato ||
      (antes.texto &&
        !lugares(orig).ciudad &&
        !/\d{5,}|(?<!\p{L})(?:soy|me\s+llamo|recibe|tel[eé]fono)(?!\p{L})/iu.test(orig))) &&
    (antes.texto || antes.nombres || antes.dosNombres || iba.cajas.some((c) => c.tipo == 'pers' && !c.texto)) &&
    (!frena || /^\s*no\s*,/iu.test(orig))
  )
    return false;
  /* «no, Anita», «perdón, es Martina» */
  if (!pregunta && !dato && iba.cajas.some((c) => c.texto) && /\p{Lu}/u.test(orig.trim().slice(1))) return false;
  /* primer pedido, ya con su precio enfrente: «ok, a Toluca» sí lo está pidiendo; «va a Toluca» solo dice a dónde */
  if (
    !iba.piezas &&
    !pregunta &&
    !frena &&
    /^\s*(?:ok(?:ay)?|va|sale|claro|dale|perfecto|excelente|bueno|listo|[oó]rale|[aá]ndale)\s*,/iu.test(orig)
  )
    return false;
  if (!iba.piezas && debil && dato && !pregunta && !frena && !/^\s*(?:va|sale)\s+(?:a|para|hasta)\s/iu.test(orig))
    return false;
  return pregunta || frena || dato || debil;
}
let encaminada = false; // la frase se reconoció como pedido y se escribió más directa
/* primero se aparta lo de la entrega; lo demás es del pedido */
function responder(frase) {
  if (hondo) return conNombreRosa(frase, unTurno);
  const orig = quitaCaso(guardaPuntos(frase.normalize('NFC'))),
    iba = Pedido.foto(),
    sabia = { ...datos },
    e = apartaEntrega(orig);
  if (e && !e.queda) return conSusPuntos(soloEntrega(e));
  const r = pasaEnLimpio(
    quitaDestino(orig, iba) ||
      reparteLoSuyo(orig, iba) ||
      soloCaso(orig, iba) ||
      atiende(paraElPedido(e ? e.queda : orig)),
    iba,
    orig,
  );
  if (e) {
    anotaEntrega(e);
    const dice = diceEntrega({ pon: e.pon, dicho: e.dicho.filter((k) => k != 'cd') });
    if (dice.length && Pedido.piezas() + (hilo.queda || hilo.lecturas ? 1 : 0))
      r.t = [...r.t, `Anoté también: ${dice.join('; ')}.`];
  }
  const dos = sumaDestino(orig, iba, sabia);
  if (dos) r.t = [...r.t, dos];
  return conSusPuntos(r);
}
/* «en minúsculas», de la caja que ya lleva */
function soloCaso(orig, iba) {
  if (orig.trim() || !caso) return null;
  const c = Pedido.cajas.filter((q) => q.texto);
  c.forEach((q) => (q.texto = caso == 'min' ? q.texto.toLowerCase() : q.texto.toUpperCase()));
  caso = '';
  return c.length
    ? {
        ...cierra(
          `Listo, ${c.length > 1 ? 'las cajas dicen' : 'la caja dice'} ${juntaY(c.map((q) => `«${esc(q.texto)}»`))}.`,
        ),
        q: ['Deshacer'],
      }
    : null;
}
function atiende(orig) {
  hondo++;
  encaminada = false;
  try {
    const iba = Pedido.foto(),
      antes = hilo,
      sabia = { ...datos },
      toco = ofrecidas.some((q) => limpia(q) == limpia(orig));
    turnoNum++;
    const directo = (!toco || /^Mejor sin nombre$/i.test(orig)) && leeDeVuelta && cambiaDirecto(orig, iba);
    if (directo) {
      const h = hilo;
      hilo = {};
      leido = lee(orig, limpia(orig)); // la ciudad, la fecha y el nombre que venga diciendo
      hilo = h;
      if (datos.ciudad != sabia.ciudad && datos.ciudad && !/ y /.test(datos.ciudad) && Pedido.piezas())
        directo.t = [
          directo.t[0].replace(/con envío(?! a )/, `con envío a ${esc(datos.ciudad)}`),
          ...directo.t.slice(1),
        ];
    }
    let r =
      directo ||
      (hilo.lecturas && eligeLectura(orig)) ||
      (hilo.queda && leeDeVuelta ? conPropuesta(orig) : conLectura(orig, iba));
    /* «claro que no», «sale muy caro», «¿y la garantía?», «va a Pachuca»: ni es un sí ni pide nada. No mueve el pedido, diga lo que diga la regla que contestó */
    if (!toco && !r.claro && !mismoPedido(iba, Pedido.foto()) && noPideNada(orig, antes, iba)) {
      Pedido.restaura(iba);
      Object.assign(datos, sabia);
      hilo = {};
      r = conLectura(orig, iba);
      if (!mismoPedido(iba, Pedido.foto()) || hilo.queda || hilo.lecturas) {
        Pedido.restaura(iba);
        hilo = {};
        r = {
          t: [iba.piezas ? 'Va, tu pedido sigue igual.' : 'Va, no anoté nada.'],
          c: [],
          q: iba.piezas ? ['Ver mi pedido'] : ['¿Cuánto cuesta?'],
        };
      }
    }
    /* «¿y sin las platas?» pregunta cómo quedaría: se le enseña, y no se cambia hasta que diga que sí */
    if (
      leeDeVuelta &&
      !toco &&
      iba.piezas &&
      /¿|\?\s*$/.test(orig) &&
      !mismoPedido(iba, Pedido.foto()) &&
      !/(?<!\p{L})(?:quit[ae](?:l[ao]s?|me|le)?|agr[eé]g[au]\p{L}*|p[oó]n(?:me|le|l[ao]s?|gan\p{L}*)|c[aá]mbi[ae](?:l[ao]s?|me|n?me)|dame|m[aá]nda\p{L}*|(?:me|le)\s+(?:das|pones|agregas|quitas|cambias|mandas)|puedes?|podr[ií]as?|quiero|mejor)(?!\p{L})/iu.test(
        orig,
      )
    ) {
      const q = Pedido.foto();
      Pedido.restaura(iba);
      Pedido.restaura(q);
      const pide = q.piezas ? proponerlo(iba) : null;
      Pedido.restaura(iba);
      if (pide) r = { ...pide, c: [], d: [] };
      else {
        hilo = {};
        r = {
          t: ['Tu pedido quedaría vacío. ¿Lo quito todo o lo dejamos como está?'],
          c: [],
          q: ['Vacía mi pedido', 'Déjalo así'],
        };
      }
    }
    if (hilo.queda && /¿|\?\s*$|(?<!\p{L})cu[aá]nto(?!\p{L})/iu.test(orig)) hilo.deDuda = true;
    /* «es para mi papá» no es lo que dice la caja, casi nunca: se pregunta sin proponer la frase entera */
    const paraMi = /^¿La caja dice «(?:es )?(?:para )?(?:mi|mis|su|nuestr[oa]s?) ([^»]{2,30})»\?$/i.exec(r.t[0] || '');
    if (paraMi) {
      const x = titulo(paraMi[1]);
      hilo = { texto: true };
      r = { ...r, t: [`¿Y qué dice la caja? Su nombre, o «${esc(x)}» si así lo quieres.`], q: [`Que diga "${x}"`] };
    }
    if (!mismoPedido(iba, Pedido.foto())) {
      pasado = [...pasado.slice(-7), cosasDeFoto(iba)];
      turnoDeCambio = turnoNum;
    }
    /* «una caja para mi mamá y una para mi suegra»: de quién es cada una */
    if (!iba.piezas && Pedido.cajas.length > 1 && Pedido.cajas.every((c) => !c.para)) {
      const l = [
        ...orig.matchAll(
          /(?<!\p{L})(?:una?|la|otr[ao])\s+(?:otra\s+)?(?:caja\s+)?(?:es\s+)?para\s+(?:mi|la|el|mis)\s+(\p{L}{3,})/giu,
        ),
      ].map((m) => m[1]);
      if (l.length == Pedido.cajas.length) Pedido.cajas.forEach((c, i) => (c.para = l[i]));
    }
    ofrecidas = r.q || [];
    anotaPlatica(orig);
    recuerdaPrecio();
    /* «una Oro a Monterrey y una Plata a mi mamá en Puebla»: qué va a dónde llega tal como lo dijo */
    if (
      !/[?¿]/.test(orig) &&
      (Pedido.piezas() || hilo.queda || hilo.lecturas) &&
      P_COSA.test(orig) &&
      lugares(orig).varias &&
      !datos.destinos
    )
      datos.destinos = orig.trim().slice(0, 160);
    /* le enseñó una sola botella: de ésa se está hablando */
    const una = (r.q || []).map((q) => /^Quiero (?:una|1) (Plata|Oro 24K|Oro Rosa)$/.exec(q)).filter(Boolean);
    if (una.length == 1) platica.ed = kEd(una[0][1]);
    return r;
  } finally {
    hondo--;
  }
}
const BOTELLAS_SIN_DECIR = new RegExp(
  `(?<![\\p{L}\\d])(${K_NUM})\\s+botellas?(?:\\s+suelt[ao]s?)?(?!\\s+(?:(?:de|con|en|que|sin)\\s|suelt|oro|plata|rosa|dorad|platead))(?=\\s*(?:,|y|m[aá]s|\\+)\\s+(?:(?:tambi[eé]n|otr[ao])\\s+)?(?:${K_NUM})\\s+cajas?)\\s*(?:,|y|m[aá]s|\\+)?|\\s*(?:,|y|m[aá]s|\\+)\\s*(?<=cajas?(?:\\s+(?:de\\s+regalo|personalizadas?|con\\s+nombre))?\\s*(?:,|y|m[aá]s|\\+)\\s*)(?:tambi[eé]n\\s+)?(${K_NUM})\\s+botellas?(?:\\s+suelt[ao]s?)?(?=\\s*(?:[.!]|,(?!\\s*(?:una?|otra|las?|con|de|todas?|ambas)(?!\\p{L}))|$|a\\s|para\\s|porfa))`,
  'iu',
);
const ponPiezas = (van) =>
  van.forEach((x) =>
    x.tipo == 'suelta'
      ? Pedido.pon(x.botella, Pedido.cuenta(x.botella) + 1)
      : Pedido.cajas.push({ tipo: x.tipo, botella: x.botella || null, texto: x.texto }),
  );
/* «2 cajas y 1 personalizada»: ¿tres, o una de las dos? */
const DOS_LECTURAS = new RegExp(
  `(?<!\\p{L})cajas?\\s*(?:,|y|,\\s*y)\\s*(?:${K_NUM})\\s+(?:personalizad|grabad|con\\s+nombre)`,
  'iu',
);
/* solo lo que ve el cliente: las marcas internas de cada caja no cuentan */
const vistaDe = (f) =>
  regresaPuntos(
    JSON.stringify([
      METAL.map((k) => f.botellas[k] || 0),
      f.cajas.map((c) => [c.tipo, c.botella || '', c.texto || '']),
    ]),
  );
const mismoPedido = (a, b) => vistaDe(a) == vistaDe(b);
/* ── la segunda lectura (lector.js) ── */
let pasado = []; // cómo iba el pedido antes de cada cambio: «vuelve a poner la de Rosa»
let sueltasDe = []; // de quién es cada botella suelta: «la de mi tío mejor Plata»
const conQuien = (l) => {
  const quedan = sueltasDe.slice();
  return l.map((q) => {
    if (q.tipo != 'suelta') return q;
    const i = quedan.findIndex((x) => x.botella == q.botella);
    return i < 0 ? q : { ...q, para: quedan.splice(i, 1)[0].para };
  });
};
const cosasDeFoto = (f) =>
  conQuien([
    ...kPiezas({ ...f, cajas: [] }),
    ...f.cajas.map((c) => ({ ...kItem(c.tipo, c.botella, c.texto), para: c.para })),
  ]);
/* de qué se viene platicando antes de pedir: «¿la rosa es la más suave?» → «échame una de ésa» */
let platica = { ed: null, tipo: null, dos: [] };
function anotaPlatica(orig) {
  const s = limpia(escritura(orig)),
    eds = METAL.filter((k) =>
      (k == 'oro'
        ? /(?:^| )(?:oro|dorad[ao])(?! ?rosa| de rosa)(?= |$)/
        : k == 'rosa'
          ? /(?:^| )(?:rosa|rosit[ao]|rosad[ao])(?= |$)/
          : /(?:^| )(?:plata|platead[ao])(?= |$)/
      ).test(s),
    );
  if (
    /oro (?:de )?rosa/.test(s) &&
    eds.length == 2 &&
    !/(?:^| )(?:plata|platead[ao]|dorad[ao]|oro 24|la de oro(?! ?rosa| de rosa)|el oro(?! ?rosa| de rosa)) ?/.test(s)
  )
    eds.splice(eds.indexOf('oro'), 1); // «¿la de oro rosa trae oro?»
  if (eds.length) platica.ed = eds.length == 1 ? eds[0] : null;
  /* antes de pedir: para quiénes es y si va con su nombre */
  if (!Pedido.piezas()) {
    const l = nombresDichos(orig);
    if (l.length) platica.nombres = l;
    if (/(?<!\p{L})(?:nombres?|personaliz\p{L}+|grab\p{L}+)(?!\p{L})/iu.test(orig)) platica.conNombre = true;
  }
  const cajas =
    /(?:^| )(\d{1,2}|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|doce|quince|veinte) cajas?(?= |$)/.exec(s);
  if (cajas) platica.n = mNum(cajas[1]);
  if (/(?<!\p{L})(?:cu[aá]nto|precio|cuesta|vale|costo)(?!\p{L})/iu.test(orig)) platica.precio = turnoNum;
  if (eds.length == 2) platica.juntas = turnoNum;
  eds.forEach((k) => (platica.dos = [...platica.dos.filter((x) => x != k), k].slice(-2)));
  if (/(?:^| )(?:cajas?|cajitas?)(?= |$)/.test(s)) platica.tipo = /personaliz|nombre|grab/.test(s) ? 'pers' : 'caja';
  else if (/(?:^| )(?:botellas?|sueltas?)(?= |$)/.test(s)) platica.tipo = null;
}
function otraLectura(orig, foto) {
  const vio = (hilo.renglones || []).length == 1 ? hilo.renglones[0] : null;
  let sin;
  try {
    const esPersona = sinRosaPersona(orig) != orig,
      pone = (l) =>
        esPersona
          ? l.map((q) => ({ ...q, texto: aRosaura(q.texto), ...(q.para ? { para: aRosaura(q.para) } : {}) }))
          : l;
    const otraCuenta =
        !foto.piezas &&
        hilo.cotizo &&
        vio &&
        /(?:^|[.,;!]\s*)¿?\s*y\s+(?:si\s+(?:es|son|llevo|quiero|fueran?)\s+)?(?:solo\s+|nom[aá]s\s+)?(\d{1,2}|una?|dos|tres|cuatro|cinco|seis|diez|doce)\s*\?\s*$/iu.exec(
          orig,
        ),
      cuantas = otraCuenta && mNum(limpia(otraCuenta[1]));
    if (cuantas && cuantas <= TOPE) {
      const una = cosasCotizadas([{ ...vio, n: 1 }])[0],
        items = Array.from({ length: cuantas }, () => ({ ...una }));
      return { items, cosas: [{ n: cuantas, base: {}, val: {} }], raras: 0, largo: 2, cotiza: true, precio: true };
    }
    const limpio = domicilio(escritura(sinRosaPersona(orig))).resto;
    sin = Lector.pide(limpio);
    /* «¿cuánto me saldrían 2 de Plata y una caja?», «si quiero 10, ¿hay descuento?»: es un precio, no un pedido */
    const supone = /^\s*y\s+si\s+(?:quiero|compro|llevo|pido|encargo|son|fueran)(?!\p{L})/iu.test(orig);
    if (
      !foto.piezas &&
      (supone || /[?¿]/.test(orig)) &&
      (supone ||
        /(?<!\p{L})(?:cu[aá]nto(?!\s+(?:se\s+)?(?:tard|tiemp|demor|dur|mid|pesa|alcohol|falta|llega))|precio|costo)(?!\p{L})/iu.test(
          orig,
        ) ||
        /^\s*(?:y\s+)?si\s+(?:quiero|compro|llevo|pido|encargo|son|fueran)(?!\p{L})/iu.test(orig)) &&
      !QUIERE_YA.test(orig.replace(/^\s*(?:y\s+)?si\s+quiero/iu, ' '))
    ) {
      const c = Lector.lee(limpio.replace(/[?¿]/g, ' '), [], {
        historia: [],
        vista: supone && vio ? vio.id : null,
        pide: true,
      });
      if (
        c &&
        !c.malo &&
        c.items.length &&
        c.items.length <= TOPE * 2 &&
        (supone || c.cosas.some((x) => x.n && (x.base.ed || x.base.caja || x.base.tipo)))
      )
        return { ...c, cotiza: true, precio: true };
    }
    if (!/[\p{L}\d]/u.test(sin)) return null;
    const r = Lector.lee(sin, pone(cosasDeFoto(foto)), {
      historia: pasado,
      tocada: cajaTocada ? kItem(cajaTocada.tipo, cajaTocada.botella, cajaTocada.texto) : null,
      vista: vio ? vio.id : hilo.vio || (hilo.cajas ? 'caja' : null),
      vistaEd: vio && (vio.botellas || [])[0],
      platica: foto.piezas ? null : platica,
    });
    if (!r || r.malo || r.items.length > TOPE * 2) return null;
    if (esPersona)
      r.items = r.items.map((q) => ({
        ...q,
        texto: vuelveRosa(q.texto),
        ...(q.para ? { para: vuelveRosa(q.para) } : {}),
      }));
    return r;
  } catch (error) {
    console.error(error);
    return null;
  }
}
const ponCosas = (l) => {
  Pedido.vacia();
  l.forEach((x) =>
    x.tipo == 'suelta'
      ? Pedido.pon(x.botella, Pedido.cuenta(x.botella) + 1)
      : Pedido.cajas.push({
          tipo: x.tipo,
          botella: x.botella || null,
          texto: x.texto,
          ...(x.para ? { para: x.para } : {}),
        }),
  );
  sueltasDe = l.filter((x) => x.tipo == 'suelta' && x.para);
};
/* le cotizó 2 Oro y una caja, y dice «sí, la caja con Rosa»: va todo lo cotizado y encima el ajuste */
const LO_PIENSA =
  /\b(?:deja(?:me)? (?:lo|la|los|las|ver|checo|pienso|pregunto|platico)|platic\w*|lo pienso|pensar\w*|luego|despues|al rato|(?:te|les) (?:aviso|digo|confirmo|marco|escribo)|consult\w*|a que hora|horario)\b/;
const DICE_VA =
  /(?<!\p{L})(?:s[ií]+|va|autorizad[oa]|proced\p{L}+|ok(?:ay)?|sale|claro|dale|perfecto|excelente|s[uú]per|[aá]ndale|[oó]rale|arre|fierro|jalo|sim[oó]n|hecho|trato|de\s+acuerdo|est[aá]\s+bien|muy\s+bien|me\s+parece|me\s+late|me\s+encanta|me\s+animo|acepto|adelante|listo|vale|an[oó]t\p{L}*|ap[uú]nt\p{L}*|(?:l[ao]s?\s+)(?:quiero|llevo)|m[aá]ndal\p{L}*|m[aá]ndem?el\p{L}*)(?!\p{L})/iu;
/* las cosas que cotizó, como lista */
const cosasCotizadas = (l) =>
  l.flatMap((x) =>
    Array.from({ length: x.n }, (_, i) =>
      METAL.includes(x.id)
        ? kItem('suelta', x.id)
        : kItem(x.id, (x.botellas || [])[i] || (x.botellas || [])[0], (x.textos || [])[i] || (x.textos || [])[0]),
    ),
  );
const comoRenglones = (items) => {
  const l = [];
  items.forEach((q) => {
    const id = q.tipo == 'suelta' ? q.botella : q.tipo,
      ya = l.find((x) => x.id == id);
    if (ya) {
      ya.n++;
      if (esCaja(id)) {
        ya.botellas.push(q.botella);
        ya.textos.push(q.texto);
      }
    } else l.push({ ...uno(id), n: 1, botellas: esCaja(id) ? [q.botella] : [], textos: esCaja(id) ? [q.texto] : [] });
  });
  return l.map((x) => ({
    ...x,
    botellas: x.botellas.some(Boolean) ? x.botellas : [],
    textos: x.textos.some(Boolean) ? x.textos : [],
  }));
};
function aceptaCotizacion(orig, foto) {
  const l = hilo.cotizo && hilo.renglones;
  if (!l || esPregunta(orig) || LO_PIENSA.test(limpia(orig)) || DICE_QUE_NO.test(limpia(orig))) return null;
  const S = cosasCotizadas(l),
    si = DICE_VA.test(orig.split(/\s+/).slice(0, 8).join(' '));
  let otra = null;
  try {
    otra = Lector.lee(Lector.pide(domicilio(escritura(orig)).resto), S, { historia: pasado, vista: null });
  } catch (error) {
    console.error(error);
  }
  const cambia = otra && kFirma(otra.items) != kFirma(S);
  /* «arre, échamelas» */
  const laQuiere =
    !foto.piezas &&
    /(?<!\p{L})(?:l[ao]s?\s+(?:quiero|llevo|pido|compro|encargo)|(?:[eé]ch|ap[aá]rt|m[aá]nd|an[oó]t|ap[uú]nt|p[oó]n|d[aá])\p{L}*l[ao]s?)(?!\p{L})/iu.test(
      orig,
    );
  if (
    !cambia &&
    ((si && S.length > 1) || laQuiere) &&
    (!otra || (!otra.raras && !otra.cosas.length)) &&
    S.every((x) => x.tipo != 'suelta' || x.botella)
  ) {
    hilo = {};
    comoLoDijo = orig;
    leido = lee(orig, limpia(orig));
    ponCosas([...cosasDeFoto(foto), ...S]);
    const r = tarjetaPedido([`Agregué ${describe(cosasDe(Pedido.foto()))}.`], leido, [], !foto.piezas);
    if (foto.piezas) r.t[0] = r.t[0].replace(/^Agregué/, 'Ahora llevas');
    return r;
  }
  if (!cambia) return null;
  /* «ok, agrega 4 de Oro»: pide otra cosa, no lo que se le cotizó */
  if (
    otra.cosas.every((x) => x.numero && !x.otra && (x.base.ed || x.base.tipo)) &&
    /^\s*(?:\p{L}+[\s,]+){0,2}(?:agr[eé]g|p[oó]n|s[uú]m|dame|m[aá]nd|quiero|ap[uú]nt|an[oó]t)/iu.test(orig) &&
    !/(?<!\p{L})(?:tambi[eé]n|tmb|adem[aá]s|aparte|y|m[aá]s|esa?s?|l[ao]s?)(?!\p{L})/iu.test(orig)
  )
    return null;
  /* sin un «va», solo cuenta si habla de lo que se le cotizó: «la caja con Plata» */
  if (!si && !otra.cosas.every((x) => x.det || x.verbo || x.modo == 'fija' || x.op)) return null;
  if (
    S.length < 2 &&
    (!si || otra.malo || otra.cosas.some((x) => x.n && !x.otra && !x.mas && x.modo != 'suma' && !x.op))
  )
    return null;
  if (otra.malo || otra.raras > 4) {
    if (!si) return null;
    Pedido.restaura(foto);
    ponCosas([...cosasDeFoto(foto), ...S]);
    const pide = proponerlo(foto);
    return { ...pide, t: [...pide.t, 'Lo que me dijiste después no lo entendí; dímelo aparte.'], c: [] };
  }
  const van = [...cosasDeFoto(foto), ...otra.items];
  if (!van.length) return null;
  hilo = {};
  comoLoDijo = orig;
  leido = lee(orig, limpia(orig)); // la ciudad y la fecha que venga diciendo
  Pedido.restaura(foto);
  ponCosas(van);
  return { ...proponerlo(foto), c: [], d: [] };
}
/* un turno normal; `foto` es el pedido que vale mientras no diga que sí */
function conLectura(orig, foto) {
  /* «¿La cambio en tu pedido?» → «la de Plata» */
  const cual = new RegExp(
      `^\\s*(?:(?:s[ií]|va|ok|mejor|c[aá]mbiala|por|a|con|la|una|de)[\\s,]+)*(${K_ED})[\\s.!]*$`,
      'iu',
    ).exec(orig),
    cambio = cual && ofrecidas.find((q) => new RegExp(`^Cambia .+ por ${producto(kEd(cual[1])).n}$`).test(q));
  if (cambio) orig = cambio;
  /* «¿Agrego 1 Oro Rosa a tu pedido?» → «mejor 2» */
  const ofrece = ofrecidas.map((q) => /^S[ií], agrega (?:1|una) (.+)$/u.exec(q)).find(Boolean),
    cuantas =
      ofrece &&
      new RegExp(
        `^\\s*(?:(?:s[ií]|va|ok|pero|mejor|que\\s+sean|dame|ponme|agrega)[\\s,]*)*(${K_NUM})(?:\\s+(?:mejor|porfa|por\\s+favor|de\\s+esas))*[\\s.!]*$`,
        'iu',
      ).exec(orig);
  if (cuantas && kN(cuantas[1]) <= TOPE) {
    hilo = {};
    ofrecidas = [`Agrega ${kN(cuantas[1])} ${ofrece[1]}`];
    orig = ofrecidas[0];
  }
  /* con el pedido ya armado, «dale, es para Salamanca» solo dice a dónde */
  const dale =
    foto.piezas &&
    !hilo.accion &&
    !hilo.orden &&
    /^\s*(?:dale|ok(?:ay)?|va|sale|s[ií]+|perfecto|excelente|muy\s+bien|[oó]rale|bueno|listo)[\s,.!]+(?=(?:es|va|ser[ií]a|m[aá]nd\p{L}+|env[ií]\p{L}+|para|a|hasta)\s)/iu.exec(
      orig,
    );
  if (dale && lugares(orig).ciudad && !P_COSA.test(orig)) orig = orig.slice(dale[0].length);
  const cotizado = leeDeVuelta && aceptaCotizacion(orig, foto);
  if (cotizado) return cotizado;
  if (leeDeVuelta) {
    const suelto = nombraLaMuda(orig) || sumaAlTexto(orig) || letraPorLetra(orig, foto);
    if (suelto) return suelto;
    const e = encamina(orig, foto);
    if (e && e.r) return e.r;
    if (e) {
      encaminada = true;
      const r = conLectura(e.orig, foto);
      if (e.ciudad) {
        datos.ciudad = e.ciudad;
        datos.destinos = e.destinos;
        r.t = [
          ...r.t,
          `Van a más de una ciudad (${esc(e.destinos)}) y el total trae un solo envío de ${$(N.envio)}. Confirma por WhatsApp cuánto sería: ${dato('variosDestinos', 'costo con varios destinos')}.`,
        ];
      }
      if (e.antes) r.t = [`${e.antes} ${r.t[0]}`, ...r.t.slice(1)];
      return r;
    }
  }
  /* «dos botellas y una caja»: la caja se anota y falta saber de cuál son las botellas */
  const sinDecir =
    leeDeVuelta && !/[?¿]|(?<!\p{L})al\s+(?:contrario|rev[eé]s)(?!\p{L})/iu.test(orig) && BOTELLAS_SIN_DECIR.exec(orig);
  if (sinDecir) {
    const r = conLectura(orig.replace(sinDecir[0], ' '), foto),
      n = mNum(limpia(sinDecir[1] || sinDecir[2]));
    if (Pedido.cajas.length > foto.cajas.length && !hilo.queda) {
      hilo = { sueltas: n };
      return {
        ...r,
        t: [r.t[0], `${n > 1 ? `¿Y las ${n} botellas sueltas` : '¿Y la botella suelta'}, de cuál?`],
        q: METAL.map((k) => `${n} ${producto(k).n}`),
      };
    }
    Pedido.restaura(foto);
    hilo = {};
  }
  const era = Pedido.foto(),
    antes = hilo,
    toco = ofrecidas.some((q) => limpia(q) == limpia(orig)),
    otra = leeDeVuelta && !toco && !bloqueo ? otraLectura(orig, era) : null,
    r = conNombreRosa(orig, unTurno);
  /* preguntó cuál, y la otra lectura sí sabe */
  const sabeCual =
    r.claro &&
    /^¿Cuál/.test(r.t[0] || '') &&
    otra &&
    !otra.raras &&
    otra.items.length &&
    mismoPedido(era, Pedido.foto()) &&
    kFirma(otra.items) != kFirma(kPiezas(era));
  if (sabeCual) {
    ponCosas(otra.items);
    return { ...proponerlo(foto), c: [], d: [] };
  }
  if (!leeDeVuelta || toco || r.claro) return r;
  const dos = compara(orig, era, foto, antes, r, otra);
  /* habla de una caja que ya lleva («la de Sofi…») y la única lectura agrega otra: no la entendió */
  if (
    !dos &&
    !otra &&
    era.cajas.length &&
    !/(?<!\p{L})(?:otr[ao]s?(?!\s+(?:igual|que))|agreg\p{L}*|s[uú]m\p{L}*|m[aá]s|tambi[eé]n|adem[aá]s|quiero|dame)(?!\p{L})/iu.test(
      orig,
    )
  ) {
    const suyas = era.cajas.filter(
      (q) =>
        q.texto &&
        new RegExp(`(?<!\\p{L})(?:l[ao]|a|en) de ${pliega(q.texto).replace(/[^a-z0-9ñ ]/g, '.')}(?!\\p{L})`, 'u').test(
          pliega(orig),
        ),
    );
    const queda = hilo.queda || Pedido.foto();
    if (suyas.length && queda.piezas > era.piezas) {
      Pedido.restaura(era);
      hilo = {};
      return {
        t: [
          'No supe qué cambiar, así que tu pedido sigue igual. Toca una opción, usa + y −, o dímelo por partes: primero una caja y luego la otra.',
        ],
        c: ['pedido'],
        q: [],
      };
    }
  }
  if (dos) return dos;
  if (mismoPedido(era, Pedido.foto()) && !hilo.queda && !hilo.lecturas) {
    const van =
      !bloqueo &&
      (NO_ENTENDIO.test(r.t[0] || '') || VACILA.test(r.t[0] || '') || !otra || otra.raras) &&
      recapacita(orig, era);
    if (van && van.length) {
      ponCosas(van);
      return { ...proponerlo(foto), c: [], d: [] };
    }
    if (van) Pedido.restaura(era);
  }
  if (mismoPedido(era, Pedido.foto())) return ultimaLectura(orig, era, foto, r) || r;
  /* la gramática corta leyó otra cuenta en un primer pedido: vale esa, y se lee en voz alta */
  const van =
    !era.piezas && !(leido && leido.pregunta) && !antes.sueltas && !antes.cajas && kPedido(kFrase(orig, era) || '');
  if (van && kFirma(van) != kFirma(kPiezas(Pedido.foto()))) {
    Pedido.restaura(foto);
    ponPiezas(van);
    const pide = proponerlo(foto);
    return { ...r, ...pide, c: (r.c || []).filter((k) => k != 'pedido') };
  }
  if (seAnotaDirecto(orig, era, antes, r)) return r;
  const otras = r.t.slice(1).filter((t) => t && !DEL_ANOTADO.test(t));
  const pide = proponerlo(foto);
  return pide ? { ...r, ...pide, t: [...pide.t, ...otras], c: (r.c || []).filter((k) => k != 'pedido') } : r;
}
/* «dame 2 Oro, ¿cuánto es?» sí está pidiendo */
const QUIERE_YA =
  /(?<!\p{L})(?:qu?iero|kiero|dame|me\s+(?:mandas?|das|pones|apartas|env[ií]as)|m[aá]nda(?:me|nos)|ap[aá]rta(?:me)?|p[oó]n(?:me)?|an[oó]ta(?:me)?|ap[uú]nta(?:me)?|me\s+llevo|encargo)(?!\p{L})(?!\s+(?:saber|cotizar|(?:un\s+|el\s+)?(?:precio|costo|total)))/iu;
/* «mándame una foto», «quiero devolver una botella», «el oro me da alergia»: habla del producto y no lo está comprando */
const NO_ES_COMPRA =
  /(?<!\p{L})(?:tom[oó]|prob[oó]|(?:re)?vend\p{L}+|distribu\p{L}+|fotos?|videos?|cat[aá]logos?|devol\p{L}+|devuelv\p{L}+|equivocad\p{L}+|rot[oa]s?|alergi\p{L}*|dolor|duele|reg[aá]lame|trabaj\p{L}+|soy\s+de|visit\p{L}+|conocer)(?!\p{L})/iu;
/* «mi vecino compró 2», «uno de mis amigos ya les compró»: cuenta algo */
const YA_COMPRARON =
  /(?<!\p{L})(?:compr[oó]|compraron|pidi[oó]|pidieron|encarg[oó]|encargaron|impresi[oó]n|recomend(?:[oó]|aron))(?!\p{L})/iu;
const CANCELALO = /(?<!\p{L})(?:canc[eé]l[ae]n?(?:me)?l(?:o|as|os)|canc[eé]l[ae]n?(?:me)?\s+tod[oa]s?)(?!\p{L})/iu;
/* «no me gusta la Plata», «se ve padre la Rosa»: opina, no cambia su pedido */
const OPINA =
  /(?<!\p{L})(?:(?:me|le|les|nos)\s+(?:gust|encant|convenc|lat|agrad)\p{L}+|se\s+ven?\s+(?:bien|padre|bonit|chid|muy|m[aá]s))/iu;
/* de dos listas que solo difieren en botellas que a una le faltan, la que las trae todas */
function masCompleta(a, b) {
  const orden = (l) =>
      l
        .slice()
        .sort((x, y) =>
          `${x.tipo}${limpia(x.texto || '')}${x.botella}`.localeCompare(
            `${y.tipo}${limpia(y.texto || '')}${y.botella}`,
          ),
        ),
    [x, y] = [orden(a), orden(b)];
  if (
    x.length != y.length ||
    x.some((q, i) => q.tipo != y[i].tipo || limpia(q.texto || '') != limpia(y[i].texto || ''))
  )
    return null;
  const cabe = (p, q) => p.every((z, i) => !z.botella || z.botella == q[i].botella);
  return cabe(x, y) ? b : cabe(y, x) ? a : null;
}
/* dos lecturas independientes de la misma frase. Si coinciden, se anota; si no, se lee en voz alta la que mejor cabe */
function compara(orig, era, foto, antes, r, otra) {
  if (!otra || bloqueo) return null;
  /* pregunta el precio: se le cotiza y no se le anota nada */
  if (
    otra.cotiza &&
    !era.piezas &&
    otra.raras < 6 &&
    otra.items.length &&
    otra.items.every((x) => x.tipo != 'suelta' || x.botella)
  ) {
    const yaCotizo =
      hilo.cotizo &&
      mismoPedido(era, Pedido.foto()) &&
      kFirma(cosasCotizadas(hilo.renglones || [])) == kFirma(otra.items);
    if (yaCotizo || (!otra.precio && QUIERE_YA.test(orig))) return null;
    Pedido.restaura(era);
    const dice = cotiza({ s: limpia(orig), st: limpia(orig), renglones: comoRenglones(otra.items) });
    return { ...dice, c: [] };
  }
  /* la otra pudo anotarlo o dejarlo en una propuesta */
  const propuso = hilo.queda || null,
    dudaba = !propuso && (hilo.accion || hilo.orden),
    suya = kFirma(otra.items),
    mia = kFirma(kPiezas(propuso || Pedido.foto())),
    antesDe = kFirma(kPiezas(era)),
    pregunta = leido && leido.pregunta;
  /* «híjole, cancélalas, se pospone la fiesta» */
  if (era.piezas && !otra.items.length && CANCELALO.test(orig) && !P_COSA.test(orig)) {
    Pedido.vacia();
    return { ...proponerlo(foto), c: [], d: [] };
  }
  if (suya == antesDe) return null;
  const corrige =
    !!era.piezas &&
    /^\s*(?:no(?!\s+(?:me|nos|le|les)\s)|espera\p{L}*|perd[oó]n|ups|mejor|siempre|ay|oye)(?!\p{L})|(?<!\p{L})correcci[oó]n(?!\p{L})/iu.test(
      orig,
    );
  if (suya == mia) {
    if (otra.raras > 2) return null;
    if (propuso) {
      Pedido.restaura(propuso);
      hilo = {};
      r = { ...cierra(`Listo: ${describe(cosasDe(propuso))}.`), q: foto.piezas ? ['Deshacer'] : [] };
    }
    pasaQuien(otra.items);
    return r;
  }
  const claro =
      !!era.piezas &&
      !OPINA.test(orig) &&
      otra.raras < 3 &&
      otra.cosas.length &&
      otra.cosas.every((x) => x.op || x.modo == 'fija' || (x.det && Object.keys(x.val).length)),
    aguanta = Math.max(corrige ? 4 : 2, Math.min(9, Math.floor(otra.largo / 5)));
  if (otra.raras > aguanta || !otra.items.length) return null;
  if (!claro && !corrige && (YA_COMPRARON.test(orig) || OPINA.test(orig)) && otra.raras < 3 && !(mia != antesDe))
    return null;
  if (mia != antesDe && !dudaba) {
    if (!propuso && seLeeClaro(orig, era)) return null;
    /* la gramática corta lee lo mismo que ésta: son dos contra una */
    const van = !era.piezas && !pregunta && !antes.sueltas && !antes.cajas && kPedido(kFrase(orig, era) || '');
    if (van && kFirma(van) == suya) {
      Pedido.restaura(foto);
      ponCosas(otra.items);
      hilo = {};
      return tarjetaPedido([`Agregué ${describe(cosasDe(Pedido.foto()))}.`], leido, [], true);
    }
    /* repartió las botellas entre sus cajas y la cuenta da exacta: no hay otra manera de leerlo */
    if (otra.seguro) {
      Pedido.restaura(foto);
      ponCosas(otra.items);
      hilo = {};
      return { ...cierra(`Listo: ${describe(cosasDe(Pedido.foto()))}.`), q: ['Deshacer'] };
    }
    /* «y la otra, Mamá» habla de una que ya lleva: la lectura que agrega otra no es */
    if (
      !otra.raras &&
      /(?<!\p{L})l[ao]s?\s+otr[ao]s?(?!\p{L})/iu.test(orig) &&
      otra.items.length == era.piezas &&
      (propuso || Pedido.foto()).piezas > era.piezas
    ) {
      Pedido.restaura(foto);
      ponCosas(otra.items);
      return { ...r, ...proponerlo(foto), c: [], d: [] };
    }
    /* lo mismo, pero una sí sabe qué botella lleva cada caja: se lee en voz alta la completa */
    const completa = masCompleta(kPiezas(propuso || Pedido.foto()), otra.items);
    if (completa) {
      Pedido.restaura(foto);
      ponCosas(completa);
      return { ...r, ...proponerlo(foto), c: [], d: [] };
    }
    /* las dos cambiaron algo y no es lo mismo: que elija */
    const unaDe = propuso || Pedido.foto();
    Pedido.restaura(foto);
    ponCosas(otra.items);
    const dosDe = Pedido.foto();
    Pedido.restaura(foto);
    if (!unaDe.piezas || !dosDe.piezas) return null;
    return ofreceDos(foto, [dosDe, unaDe], r);
  }
  /* faltaba la botella de la caja y la dijo con otras palabras: «botella plata, que es bien clásico el señor» */
  if (
    era.piezas &&
    !propuso &&
    !/[?¿]/.test(orig) &&
    !OPINA.test(orig) &&
    !NO_ES_COMPRA.test(orig) &&
    masCompleta(kPiezas(era), otra.items) == otra.items
  ) {
    Pedido.restaura(foto);
    ponCosas(otra.items);
    return { ...r, ...proponerlo(foto), c: [], d: [] };
  }
  /* «está muy largo, ¿verdad? Mejor que solo diga Papá» sí pide un cambio */
  const cambiaAlgo =
    !!era.piezas &&
    otra.raras < 2 &&
    otra.cosas.length &&
    otra.cosas.every((x) => x.modo == 'fija' || x.op || x.cambia);
  const pideClaro =
    otra.pide && otra.raras < 2 && !YA_COMPRARON.test(orig) && !/[?¿]/.test(orig) && otra.cosas.some((x) => x.numero);
  if (
    (pregunta && !cambiaAlgo && !pideClaro) ||
    (soloPlatica(limpia(orig)) && !claro && !corrige && !(otra.pide && otra.raras < 2))
  )
    return null;
  /* «mi vecino compró 2 de Oro»: cuenta algo, no pide */
  if (
    !pideClaro &&
    NO_ES_PEDIDO.test(orig) &&
    otra.cosas.some((x) => x.n && !x.op && x.modo != 'fija') &&
    !P_PIDE.test(orig)
  )
    return null;
  /* primer pedido, y las demás reglas creyeron que platicaba: solo si de verdad está pidiendo */
  const tolera = antes.cotizo || /^¿Agrego /.test(r.t[0] || '') ? 2 : otra.pide ? 1 : 0;
  if (
    !era.piezas &&
    (otra.items.some((x) => x.tipo == 'suelta' && !x.botella) ||
      NO_ES_COMPRA.test(orig) ||
      (!pideClaro && NO_ES_PEDIDO.test(orig)))
  )
    return null;
  if (
    !era.piezas &&
    !(
      otra.raras <= tolera &&
      (otra.pide ||
        otra.cosas.some((x) => (x.numero && (!otra.raras || (antes.cotizo && DICE_VA.test(orig)))) || x.modo == 'fija'))
    )
  )
    return null;
  if (
    !dudaba &&
    !VACILA.test(r.t[0] || '') &&
    !(otra.pide || otra.cosas.some((x) => x.op || x.modo == 'fija' || (x.det && Object.keys(x.val).length)))
  )
    return null;
  Pedido.restaura(foto);
  ponCosas(otra.items);
  const pide = proponerlo(foto);
  return { ...r, ...pide, c: [], d: [] };
}
/* de quién es cada cosa: solo lo sabe el Lector */
function pasaQuien(items) {
  const quedan = items.filter((x) => x.para);
  sueltasDe = quedan.filter((x) => x.tipo == 'suelta');
  Pedido.cajas.forEach((c) => {
    const i = quedan.findIndex((x) => x.tipo == c.tipo && x.botella == (c.botella || '') && x.texto == c.texto);
    if (i >= 0) c.para = quedan.splice(i, 1)[0].para;
  });
}
/* «¿Cuál de las dos?»: cada lectura es un botón */
/* «Lucy con y griega», «Doña Cuca pero», o una caja repetida que nadie pidió: esa lectura no es */
const TEXTO_RARO =
  /^(?:esa?|pero|tambi[eé]n|despu[eé]s|luego|los\s+(?:dos|tres)\s+nombres)(?:\s|$)|(?:^|\s)quiero(?:\s|$)|(?:^|\s)(?:pero|ponemos|tambi[eé]n|porfa|est[aá]\s+bien|sin\s+caja|(?:sin|con)\s+\S*\s*(?:acento|h|y\s+griega|doble\s+\S+|z|s)|en\s+(?:min|may)[uú]sculas?)$|\sno\s+\p{L}+$/iu;
const TEXTO_RARO_2 = /^(?:a|al|que\s+sea|que\s+diga|le\s+ponemos|ponle)\s+\p{Lu}\p{L}+$/u;
const lecturaRara = (f, foto) => {
  const era = foto.cajas.map((c) => limpia(c.texto || '')),
    van = f.cajas.map((c) => limpia(c.texto || ''));
  return (
    f.cajas.some(
      (c, i) => c.texto && !era.includes(van[i]) && (TEXTO_RARO.test(c.texto) || TEXTO_RARO_2.test(c.texto)),
    ) ||
    (foto.piezas &&
      van.some(
        (t, i) =>
          t &&
          van.indexOf(t) != i &&
          era.filter((q) => q == t).length < van.filter((q) => q == t).length &&
          era.includes(t),
      ))
  );
};
function ofreceDos(foto, lecturas, r) {
  /* si una de las dos no tiene pies ni cabeza, o le falta un nombre que la otra sí trae, se lee en voz alta la buena */
  if (lecturas.length == 2) {
    const [a, b] = lecturas,
      nom = (f) => new Set(f.cajas.map((c) => limpia(c.texto || '')).filter(Boolean)),
      trae = (p, q) =>
        p.piezas == q.piezas &&
        p.cajas.length == q.cajas.length &&
        nom(p).size > nom(q).size &&
        [...nom(q)].every((t) => nom(p).has(t)) &&
        p.cajas.every(
          (c) =>
            !c.texto ||
            nom(q).has(limpia(c.texto)) ||
            (/^\p{Lu}/u.test(c.texto) &&
              pareceNombre(c.texto) != 'no' &&
              !/^(?:Ser[ií]an?|Son|Quiero|Las?|Los?|El|Una?|Con|Para|Que|Mejor|Todas?)$/u.test(c.texto)),
        ),
      buena =
        lecturaRara(a, foto) != lecturaRara(b, foto)
          ? lecturaRara(a, foto)
            ? b
            : a
          : trae(a, b)
            ? a
            : trae(b, a)
              ? b
              : null;
    if (buena) {
      Pedido.restaura(buena);
      const pide = proponerlo(foto);
      if (pide) return { ...r, ...pide, c: [], d: [] };
    }
  }
  const hoy = Pedido.foto(),
    van = lecturas.map((f) => {
      Pedido.restaura(f);
      return `${describe(cosasDe(f))}, ${$(datos.exterior ? Pedido.subtotal() : Pedido.total())}`;
    });
  Pedido.restaura(hoy);
  hilo = { lecturas: lecturas.map((queda, i) => ({ queda, van: van[i] })) };
  return {
    ...r,
    t: ['Te entendí de dos maneras. ¿Cómo queda tu pedido?'],
    c: [],
    d: [],
    q: [...van.map(mayuscula), 'Ninguna, te lo digo de otra forma'],
    dos: lecturas,
  };
}
const mayuscula = (x) => x[0].toUpperCase() + x.slice(1);
function eligeLectura(orig) {
  const l = hilo.lecturas,
    s = limpia(orig).replace(/[.!¡]/g, '').trim(),
    i = l.findIndex((x) => limpia(x.van) == limpia(orig)),
    n =
      i >= 0
        ? i
        : /^(?:(?:si|es|la|el|que|sea|como) )*(?:primer[ao]?|1|de arriba|una)$/.test(s)
          ? 0
          : /^(?:(?:si|es|la|el|que|sea|como) )*(?:segund[ao]|2|de abajo|ultima|otra)$/.test(s)
            ? 1
            : -1,
    foto = Pedido.foto();
  if (n < 0) {
    /* «agrégala también» → la que suma; «no, agrega una Rosa» → de lo que de verdad lleva */
    if (
      foto.piezas &&
      /^(?:(?:ok|va|si|bueno|pues|,) )*(?:agregal[ao]s?|sumal[ao]s?|las dos|ambas|tambien)(?: tambien)?$/.test(s)
    ) {
      const k = l.filter((x) => x.queda.piezas > foto.piezas);
      if (k.length == 1) return eligeLectura(mayuscula(k[0].van));
    }
    if (foto.piezas && /^\s*(?:no|nel|nop|mejor\s+no)(?!\p{L})/iu.test(orig)) {
      const suyo = desdeLoSuyo(orig, foto, []);
      if (suyo) return suyo;
    }
    const ninguna =
      /^ninguna|^no$|^(?:no )?(?:mejor )?(?:asi )?(?:dejal[ao]s? |quedate )?(?:asi )?(?:como|igual que) (?:estaban?|iban?|antes)$|^(?:no )?dejal[ao]s? (?:asi|igual)$/.test(
        s,
      );
    /* no escogió y siguió pidiendo: lo nuevo se lee sobre cada una de las dos */
    if (!ninguna && !/[?¿]/.test(orig)) {
      const sigue = [];
      for (const x of l) {
        const o = otraLectura(orig, x.queda);
        if (!o || o.raras > 2 || !o.items.length || kFirma(o.items) == kFirma(kPiezas(x.queda))) continue;
        Pedido.restaura(x.queda);
        ponCosas(o.items);
        const queda = Pedido.foto();
        if (!sigue.some((y) => mismoPedido(y, queda))) sigue.push(queda);
      }
      Pedido.restaura(foto);
      if (sigue.length == 2) return ofreceDos(foto, sigue, { t: [] });
      if (sigue.length == 1) {
        hilo = {};
        Pedido.restaura(sigue[0]);
        return { ...proponerlo(foto), c: [], d: [] };
      }
    }
    hilo = {};
    if (ninguna)
      return {
        t: ['Va, no anoté nada. Dímelo por partes, por ejemplo «2 Oro» y luego «una caja con Plata que diga Ana».'],
        c: foto.piezas ? ['pedido'] : [],
        q: [],
      };
    /* «sí», «va»: ¿cuál de las dos? */
    const otraVez = (r) => {
      hilo = { lecturas: l };
      return {
        ...r,
        q: [...l.map((x) => mayuscula(x.van)), 'Ninguna, te lo digo de otra forma'],
        dos: l.map((x) => x.queda),
      };
    };
    if (
      /^(?:(?:si+|va|ok|sale|claro|dale|correcto|exacto|asi es|esa?|ese|perfecto|listo|por favor|gracias) ?)+$/.test(s)
    )
      return otraVez({ t: ['¿Cuál de las dos? Toca la que es.'], c: [], d: [] });
    /* preguntó o dijo otra cosa: se le atiende y la duda sigue ahí */
    const r = conLectura(orig, foto);
    if (!mismoPedido(Pedido.foto(), foto) || hilo.queda || hilo.lecturas || hilo.accion) return r;
    return otraVez({ ...r, d: [...(r.d || []), 'Y de tu pedido, ¿cuál de las dos es?'] });
  }
  Pedido.restaura(l[n].queda);
  hilo = {};
  anterior = foto;
  recienCambio = true;
  return cierra('Listo, así queda.');
}
/* lo que contesta cuando no entendió el cambio */
/* con un cambio propuesto y sin aceptar, pide otra cosa: «no, agrega una Rosa» parte de lo que de verdad lleva;
   sin ese «no» puede ser de cualquiera de las dos maneras, y se pregunta */
function desdeLoSuyo(orig, foto, pend) {
  if (!foto.piezas || !leeDeVuelta || /¿|\?\s*$/.test(orig)) return null;
  const { x, niega, sigue } = cPela(orig),
    era = hilo;
  if (
    (sigue && !niega) ||
    (!niega && !MUEVE.test(orig) && !/(?<!\p{L})(?:otr[ao]s?|m[aá]s)(?!\p{L})/iu.test(x)) ||
    !x ||
    /^(?:(?:es|son|quiero|dame|dije|te\s+dije)\s)/iu.test(x)
  )
    return null;
  hilo = {};
  const r = conLectura(x, foto),
    una = hilo.queda || (hilo.lecturas ? null : Pedido.foto());
  if (!hilo.lecturas && mismoPedido(una, foto)) {
    Pedido.restaura(foto);
    hilo = era;
    return null;
  }
  if (niega || era.deDuda || hilo.lecturas || !pend.length) return r;
  const o = otraLectura(x, pend[0]);
  const suyo = hilo;
  Pedido.restaura(pend[0]);
  if (o && o.raras < 3 && o.items.length) ponCosas(o.items);
  else {
    hilo = {};
    conLectura(x, pend[0]);
    if (hilo.lecturas) Pedido.restaura(pend[0]);
    else if (hilo.queda) Pedido.restaura(hilo.queda);
  }
  const dos = Pedido.foto();
  Pedido.restaura(foto);
  if (mismoPedido(dos, una) || mismoPedido(dos, pend[0])) {
    if (!suyo.queda) Pedido.restaura(una);
    hilo = suyo;
    return r;
  }
  return ofreceDos(foto, [una, dos], { t: [] });
}
const VACILA =
  /^(?:Buen regalo|Sin prisa|Te entiendo, pero el precio|<b>|Va, sin la|No supe|¿Cuál|No te|Por si solo|Eso no lo sé|El nombre va|A ti|Depende|Sí, en la caja|Aquí sigo|¿\d|Sin nombre es|¿|Eso va en)/;
/* nadie supo qué hacer con la frase, pero parece un pedido o un cambio: se arma lo que se alcanzó a leer y se pregunta */
function ultimaLectura(orig, era, foto, r) {
  if (hilo.accion || hilo.queda || hilo.orden || bloqueo || !leido) return null;
  const pregunta = /[?¿]/.test(orig) || leido.pregunta;
  if (!era.piezas) {
    if ((r.q || []).some((q) => /^Quiero \d/.test(q)) && pregunta) return null; // ya le cotizó
    /* «no agregué nada por si solo me platicabas»: mejor se lo lee */
    if (!pregunta && !NO_ES_PEDIDO.test(orig) && /^Por si solo/.test(r.t[0] || '') && (hilo.renglones || []).length) {
      agrega({ ...leido, textos: [], texto: '' }, hilo.renglones);
      if (!Pedido.piezas()) return null;
      return { ...r, ...proponerlo(foto), c: [], d: [] };
    }
    const van = pedidoEnHistoria(orig);
    if (!van) return null;
    ponPiezas(van);
    const pide = proponerlo(foto);
    return { ...r, ...pide, t: [...pide.t, ...(pregunta ? r.t : [])], c: [], d: [] };
  }
  if (
    pregunta ||
    !(NO_ENTENDIO.test(r.t[0] || '') || SE_FUE_POR_OTRO_LADO.test(r.t[0] || '') || CHARLA_DE_MAS.test(r.t[0] || ''))
  )
    return null;
  const queda = adivina(era, orig, leido);
  if (!queda) return null;
  Pedido.restaura({ ...queda, piezas: undefined });
  const pide = proponerlo(foto);
  return { ...r, ...pide, c: [], d: [] };
}
const CHARLA_DE_MAS = /^(?:Buen regalo|Sin prisa|Te entiendo, pero el precio|<b>|Va, sin la|No supe|¿Cuál te quito)/;
/* frases de «ya lo anoté» que no caben en una pregunta */
const DEL_ANOTADO =
  /^(?:¿Qué (?:botella|nombre)|Por ser varias|Si quieres que|Son las de regalo|El total|Listo|Agregué|Quité|Quedan?\b|En total|Revisa la ortografía)/;
function seAnotaDirecto(orig, foto, antes, r) {
  if (/^(?:Listo, tu pedido (?:quedó|quedo) (?:como estaba|vacío)|No (?:hay|supe))/.test(r.t[0] || '')) return true;
  const palabras = orig.trim().split(/\s+/).length,
    p = leido;
  /* contesta lo que se le preguntó: «con Plata», «la segunda», «Ana» */
  const contestaba =
    [
      'sueltas',
      'cuantas',
      'texto',
      'cajas',
      'orden',
      'propone',
      'nombres',
      'opciones',
      'renglones',
      'accion',
      'sugiere',
      'vio',
    ].some((k) => antes[k]) || foto.cajas.some((c) => !c.botella || (c.tipo == 'pers' && !c.texto));
  /* acaba de ver otra y dice «2 mejor»: ¿de la que vio o de la que lleva? */
  if (
    palabras <= 4 &&
    foto.piezas &&
    (antes.renglones || []).length == 1 &&
    !Pedido.cuenta(antes.renglones[0].id) &&
    !(p && /@/.test(p.x))
  )
    return false;
  if (contestaba && (palabras <= 5 || (p && ['si', 'va'].includes(acepta(p))))) return true;
  if (seLeeClaro(orig, foto)) return true;
  /* el pedido completo, leído de una vez y sin nada antes */
  return (
    !foto.piezas &&
    !!p &&
    !!p.marco &&
    !p.marco.parte &&
    !p.marco.dudoso &&
    palabras <= 18 &&
    !faltaCuenta(orig, foto) &&
    !DOS_LECTURAS.test(orig)
  );
}
/* el pedido se queda en `foto` y se pregunta si queda como se leyó */
function proponerlo(foto) {
  const queda = Pedido.foto();
  if (queda.piezas) return quedariaAsi(foto);
  Pedido.restaura(foto);
  hilo = {
    accion: () => {
      Pedido.vacia();
      return 'Listo, tu pedido quedó vacío.';
    },
  };
  return { t: ['¿Cancelo todo tu pedido?'], q: ['Sí, cancélalo', 'No, déjalo como está'] };
}
/* ya se le leyó cómo quedaría */
function conPropuesta(orig) {
  const pendiente = hilo,
    { queda } = pendiente,
    foto = Pedido.foto(),
    s = limpia(orig),
    acepto = (r, dicho = 'Listo, así queda.') => {
      anterior = foto;
      recienCambio = true;
      return { ...r, t: [dicho, ...r.t] };
    };
  if (DICE_QUE_NO.test(s) || esUnNo(orig) || /^no\b.*\bde otra (?:forma|manera)$/.test(s)) {
    hilo = {};
    return {
      t: [
        foto.piezas
          ? `Va, tu pedido sigue igual: ${esc(describe(cosasDe(foto)))}. ¿Qué le cambio?`
          : 'Va, no anoté nada. Dímelo por partes, por ejemplo «2 Oro» y luego «una caja con Plata que diga Ana».',
      ],
      c: foto.piezas ? ['pedido'] : [],
      q: foto.piezas ? [] : ['¿Cuánto cuesta?'],
    };
  }
  /* «así déjalo»: en un primer pedido es que sí; si se le propuso un cambio, es que lo deje como estaba */
  if (pendiente.deDuda && /^(?:ah|oh|mm+|hm+|aja)\b(?!.*\b(?:cambi|agreg|dale|hazl))/.test(s))
    return conPropuesta('no');
  const dejalo =
    /^(?:(?:no|ok|bueno|mejor|ya|pues) )*(?:asi )?dejal[ao]s?(?: (?:asi|igual|como (?:esta|estaba)n?))?(?: (?:mejor|porfa|por favor|gracias|pues))*$/.test(
      s,
    ) && /asi|igual|como|dejal/.test(s);
  if (dejalo && foto.piezas) return conPropuesta('no');
  if (esUnSi(orig) || (dejalo && !/^no/.test(s))) {
    Pedido.restaura(queda);
    hilo = {};
    anterior = foto;
    recienCambio = true;
    return cierra(pendiente.hecho || 'Listo, así queda.');
  }
  /* «ok, cámbialas», «agrégala también», «esa mejor»: es que sí, si habla de lo mismo que se le propuso */
  const hazlo =
    /^(?:(?:ok|va|si|bueno|pues|entonces|mejor|orale|dale|sale|,) )*(?:(cambial[ao]s?|cambia|hazl[ao]s?|metel[ao]s?|ponl[ao]s?(?: en (?:la )?caja)?)(?: (?:las dos|todas|los dos))?|(agregal[ao]s?)(?: tambien)?|(quital[ao]s?)|(esa|eso|asi))(?: mejor| porfa| por favor)*$/.exec(
      s,
    );
  if (
    hazlo &&
    foto.piezas &&
    !/^no/.test(s) &&
    (!hazlo[2] || queda.piezas > foto.piezas) &&
    (!hazlo[3] || queda.piezas < foto.piezas)
  )
    return conPropuesta('sí');
  const suyo = desdeLoSuyo(orig, foto, [queda]);
  if (suyo) return suyo;
  const si = SI_Y_ALGO.exec(orig);
  /* «no, quiero 2 Oro y una caja»: empieza de nuevo */
  const no = /^\s*(?:no|nel|nop)(?!\p{L})[\s,.]*(.+)$/iu.exec(orig),
    sigue = si ? si[1] : no ? no[1] : orig,
    deNuevo =
      no &&
      /^(?:quiero|dame|son|ser[ií]an?|es|ped[ií]|dije|te\s+dije)(?!\p{L})/iu.test(no[1]) &&
      kPedido(no[1].replace(/^(?:ped[ií]|(?:te\s+)?dije|es)\s+(?:que\s+)?/iu, ''));
  hilo = {};
  if (deNuevo) return conLectura(no[1].replace(/^(?:ped[ií]|(?:te\s+)?dije|es)\s+(?:que\s+)?/iu, 'quiero '), foto);
  /* lo que diga ahora habla del pedido que se le acaba de leer */
  const sabia = JSON.stringify(datos);
  Pedido.restaura(queda);
  const habia = pasado;
  pasado = [...pasado, cosasDeFoto(foto)]; // «no, regrésame la caja»: la que todavía lleva
  const r = conLectura(sigue, foto);
  pasado = habia;
  if (hilo.queda || hilo.lecturas) {
    hilo.sencillo = false;
    return r;
  }
  if (!mismoPedido(Pedido.foto(), queda)) {
    anterior = queda; // «Deshacer» regresa a lo que se le leyó, no al pedido de antes
    return r;
  }
  /* «sí, a Mérida», «sí, ¿cuánto tarda?»: ya dijo que sí. «sí, pero no me gusta» no */
  if (
    si &&
    /^\s*(?:s[ií]+|sim[oó]n|correcto|exacto|as[ií]\s+es)(?!\p{L})/iu.test(orig) &&
    !LO_FRENA.test(si[1]) &&
    !/^\s*\S+[\s,.!]*pero(?!\p{L})/iu.test(orig)
  )
    return acepto(r);
  /* dio la ciudad o su nombre: se anotan, y lo leído sigue esperando su «sí» */
  if (sabia != JSON.stringify(datos)) {
    r.t = [(r.t[0] || '').replace(/\s*El total de tu pedido[\s\S]*$/, '')].filter(Boolean);
    r.d = [];
  }
  /* «1», cuando lo leído es una sola: es ésa */
  if (
    /^(?:(?:solo|nomas|nada mas|si|,) )*(?:1|una?)(?: nomas| nada mas| sola)?$/.test(s) &&
    queda.piezas - foto.piezas == 1
  )
    return acepto({ ...cierra(''), t: [cierra('').t[0].trim()] });
  /* no se entendió el ajuste: no se le repite «tu pedido sigue igual» */
  if (NO_ENTENDIO.test(r.t[0] || '') || /^No supe/.test(r.t[0] || '')) {
    r.t = ['No te entendí ese cambio.'];
    r.d = [];
  }
  /* «¿cuánto quedó?»: de lo que se le acaba de leer */
  if (
    /^(?:(?:y|ok|entonces|,|en) ?)*(?:cuanto (?:quedo|queda|quedaria|seria|es|sale|me sale|va|voy|llevo|debo|es todo|sale todo|seria todo)|(?:el |mi )?total)(?: (?:en total|todo|total|con envio))*$/.test(
      s.replace(/[¿?]/g, '').trim(),
    )
  ) {
    const era = Pedido.foto();
    Pedido.restaura(queda);
    r.t = [enTotal().trim()];
    r.d = [];
    Pedido.restaura(era);
  }
  /* preguntó otra cosa: se le contesta y lo leído sigue pendiente */
  Pedido.restaura(foto);
  hilo = pendiente;
  return {
    ...r,
    c: (r.c || []).filter((k) => k != 'pedido'),
    d: [...(r.d || []), `Y tu pedido, ¿queda así? <b>${pendiente.van}</b>.`],
    q: ['Sí, así es', 'No, te lo digo de otra forma'],
  };
}
function unTurno(orig) {
  const dos = deCero(orig) || dosOrdenes(orig);
  if (dos) return dos;
  /* «sí, pero la primera con Oro»: acepta lo propuesto y encima ajusta */
  const siPero =
    hilo.accion &&
    /^\s*(?:s[ií]|va|ok|okay|sale|claro|dale|exacto|correcto|perfecto|as[ií]\s+(?:es|est[aá]\s+bien))(?!\p{L})\s*[,.!]*\s+(?!(?:no|nada|ninguna|mejor\s+no|cu[aá]l|as[ií])(?!\p{L}))(?:(?:pero|nom[aá]s\s+que|solo\s+que|y)\s+)?(.{4,})$/iu.exec(
      orig,
    );
  if (siPero && acepta(interpreta(orig)) != 'si') {
    const foto = Pedido.foto(),
      hizo = hilo.accion();
    hilo = {};
    const r = responder(siPero[1]);
    anterior = foto;
    return { ...r, t: [hizo, ...r.t] };
  }
  comoLoDijo = orig;
  orig = enLlano(orig);
  /* «con Rosa, y agrégale dos Plata»: contesta y además pide */
  const dosCosas = Pedido.sinBotella().length && CONTESTA_Y_PIDE.exec(orig);
  if (dosCosas) {
    const foto = Pedido.foto(),
      a = responder(dosCosas[1]),
      b = responder(dosCosas[2]);
    anterior = foto;
    return { ...b, t: [a.t[0], ...b.t] };
  }
  if (hiloPropone() && esUnNo(orig)) orig = 'no';
  else if (hiloPropone() && DICE_QUE_SI.test(limpia(orig))) orig = 'sí';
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
    (/^(deshacer|deshaz\w*|undo)(?: (?:eso|esto|el ultimo cambio|lo ultimo|el cambio))?$|^(?:(?:no|mejor|bueno|ok|ay|pues|siempre|todo|a|,) ?|(?:deja|regresa|vuelve|vuelva|pon|devuelve)\w* )*como estaba$/.test(
      s,
    ) ||
      /* «déjalas» solo deshace si se acaba de cambiar algo; después de «¿y si quito…?» es dejar todo igual */
      (recienCambio && /^(no )?(mejor )?(si )?dej(ala|alo|alas|alos)$/.test(s.replace(/ ?,/g, ''))) ||
      /* canceló todo y se arrepintió: «no, sí la quiero» */
      (!Pedido.piezas() &&
        /^(?:(?:no|ay|siempre|perdon|espera|mejor|bueno|,) ?)*(?:ya |jaja |que )?(?:si|siempre si) (?:(?:la|las|lo|los) quiero|mand[ae](?:me)?l[ao]s?|mandemel[ao]s?|envi[ae]mel[ao]s?)(?: ?,? ?perdon| ?,)*$/.test(
          s,
        )) ||
      (recienCambio &&
        /^(?:(?:no|ay|mejor|bueno|siempre si|,) ?)*(?:olvidal[ao]s?|regresal[ao]s?|devuelvel[ao]s?|vuelvel[ao]s? a poner|ponl[ao]s? (?:otra vez|de nuevo|de vuelta))$/.test(
          s,
        )))
  ) {
    recienCambio = false;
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
  const foto = Pedido.foto(),
    antes = hilo;
  letraDudosa = false;
  leido = null;
  const suya = !hilo.accion && senala(comoLoDijo),
    r = suya || revisaTurno(contesta(orig, s), { foto, orig, s, p: leido, antes });
  if (letraDudosa && grabados().length) r.t.push('Revisa la ortografía en la tarjeta: se graba tal como se lee ahí.');
  /* qué caja estaba viendo: si preguntó por una, «dame dos» habla de esa */
  if (
    !hilo.vio &&
    !(hilo.renglones || []).length &&
    (hilo.cajas || (leido && leido.pregunta && /\bcajas?\b|personaliz|\b2100\b|\b1800\b/.test(s)))
  ) {
    const [una, otra] = [
      /\bcajas? (?:de regalo|normal\w*|sencill\w*)\b/.test(s) || /\b1800\b/.test(s),
      /personaliz|nombre|grab|letras|\b2100\b/.test(s),
    ];
    if (una != otra) hilo.vio = una ? 'caja' : 'pers';
  }
  nombroAntes = leido ? [...new Set([...leido.x.matchAll(/@(plata|oro|rosa)\b/g)].map((m) => m[1]))] : [];
  if (leido && leido.pregunta) {
    const vistas = [...new Set([...leido.x.matchAll(/@(plata|oro|rosa)\b/g)].map((m) => m[1]))];
    if (vistas.length) dosVistas = vistas.length == 2 ? vistas : null;
  }
  recienCambio = JSON.stringify(foto) != JSON.stringify(Pedido.foto());
  if (recienCambio) {
    anterior = foto;
    if (Pedido.piezas() > foto.piezas) recuerdaDeQuien(orig);
    else if (Pedido.cajas.length < foto.cajas.length)
      cajasIdas.push(
        ...foto.cajas.filter((c) => !Pedido.cajas.some((x) => x.texto == c.texto && x.botella == c.botella)),
      );
    if (cambiaDeQuien && Pedido.piezas() <= foto.piezas) Object.assign(deQuien, cambiaDeQuien);
    const tocadas = Pedido.cajas.filter((c, i) => {
      const era = foto.cajas[i];
      return !era || era.tipo != c.tipo || era.botella != c.botella || era.texto != c.texto;
    });
    cajaTocada = tocadas.length == 1 && Pedido.cajas.length >= foto.cajas.length ? tocadas[0] : null;
    /* cambió la Oro por la Rosa: por si dice «bueno, las dos» */
    const [sale, entra] = [1, -1].map((v) =>
      METAL.filter((k) => Math.sign((foto.botellas[k] || 0) - Pedido.cuenta(k)) == v),
    );
    if (sale.length == 1 && entra.length == 1) dosDudas = [sale[0], entra[0]];
    /* sumó una Plata a lo que llevaba: por si dice «no, de oro» */
    if (foto.piezas && !sale.length && entra.length == 1 && Pedido.cajas.length == foto.cajas.length)
      hilo.sumo = {
        id: entra[0],
        n: Pedido.cuenta(entra[0]) - (foto.botellas[entra[0]] || 0),
        sinDecir: /^(?:(?:y|agrega\w*|dame|quiero|sumale|,) )*otr[ao]$/.test(s), // «y otro» → «de plata»
      };
    if (foto.piezas) r.q = [...(r.q || []), 'Deshacer'];
  } else if (!Object.keys(hilo).some((k) => k != 'dosCajas') && (antes.lejos || 0) < 3) {
    /* preguntó otra cosa en medio: «¿cuánto cuesta la Oro?», «¿y tarda mucho?», «mándame 2» */
    const sigue = ['renglones', 'previo', 'cajas', 'vio', 'cuantas', 'sueltas', 'texto', 'dosCajas'].filter(
      (k) => antes[k],
    );
    if (sigue.length)
      hilo = { ...hilo, ...Object.fromEntries(sigue.map((k) => [k, antes[k]])), lejos: (antes.lejos || 0) + 1 };
  }
  /* «ocupo 2 botellas para el sábado, ¿alcanzan a llegar?»: contesta, y falta saber de cuál */
  const sinCual =
    !Pedido.piezas() &&
    leido &&
    !(hilo.renglones || []).length &&
    !hilo.sueltas &&
    !/@/.test(leido.x) &&
    /\b(?:ocupo|necesito|quiero|quisiera|busco|me urgen?|voy a (?:querer|necesitar)|serian|me llevo) (\d+|una?|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|doce) (?:botell\w*|mezcal\w*)\b/.exec(
      s,
    );
  if (sinCual) {
    const n = mNum(sinCual[1]);
    if (n && n <= TOPE) {
      hilo = { sueltas: n };
      r.t.push(n > 1 ? `¿De cuál las ${n}?` : '¿De cuál?');
      r.q = METAL.map((k) => `${n} ${producto(k).n}`);
    }
  }
  /* miró la Oro y luego la Plata: por si dice «dame las dos» */
  const [ahora] = hilo.renglones || [],
    [vio] = antes.renglones || [];
  if (ahora && vio && ahora.id != vio.id && hilo.renglones.length == 1) hilo.previo = vio.id;
  return r;
}

/* si una frase rompiera algo, la plática sigue y el pedido queda como estaba */
function contestaSinCaer(texto) {
  const foto = Pedido.foto(),
    antes = hilo;
  try {
    return responder(texto);
  } catch (error) {
    console.error(error);
    Pedido.restaura(foto);
    hilo = antes;
    return {
      t: ['Esa frase no la pude leer; tu pedido sigue igual. Dímela en corto, por ejemplo «2 Oro a Monterrey».'],
      q: Pedido.piezas() ? ['Ver mi pedido'] : ['¿Cuánto cuesta?', '¿Cómo lo hacen?'],
    };
  }
}

/* cada paso recibe el turno `c` y contesta, o no devuelve nada y pasa al siguiente. El orden importa:
   primero lo que venía del turno anterior, luego los cambios, luego las preguntas y al final lo general */
/* «unas dos o tres de Plata», «las Plata que creas»: falta saber cuántas */
function dosOTres({ orig, p, s }) {
  if (p.pregunta || p.textos.length) return null;
  const m =
      /\b(\d{1,2}|una?|dos|tres|cuatro|cinco|seis|siete|ocho|diez) o (\d{1,2}|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|doce)\b/.exec(
        limpia(orig),
      ),
    tuDi =
      /\b(?:las|los|l[ao]s \w+|botellas?|cajas?|\w+) que (?:tu )?(?:creas|consideres|digas|hagan falta|hagan|alcancen|sean necesarias)\b/.test(
        s,
      );
  const ids = [...new Set([...p.x.matchAll(/@(plata|oro|rosa|caja|pers)\b/g)].map((q) => q[1]))];
  if ((!m && !tuDi) || ids.length != 1) return null;
  const nums = m ? [m[1], m[2]].map(mNum) : [2, 4, 6];
  if (nums.some((n) => !n || n > TOPE)) return null;
  return {
    t: [
      m
        ? `¿${nums[0]} o ${nums[1]}? Toca una y la anoto.`
        : 'Una botella de 750 ml rinde unos 16 caballitos de 45 ml. ¿Cuántas te anoto?',
    ],
    q: nums.map((n) => `Agrega ${n} ${enPlural(ids[0], n)}`),
  };
}

/* «que dos de esas sean Oro Rosa»: no son dos más */
const algunasCambian = ({ p }) => {
  const hizo = Pedido.piezas() && (unaDeEllas(p) || unaDeMisCajas(p));
  return hizo ? tarjetaPedido(hizo, p) : null;
};

/* «quiero una caja»: se anota la de regalo y se dice que hay otra, porque cambia el precio */
function cualCaja({ p, l, antes }) {
  if (
    p.pregunta ||
    l.length != 1 ||
    l[0].id != 'caja' ||
    l[0].quita ||
    l[0].botellas.length ||
    l[0].textos.length ||
    p.textos.length ||
    p.paraQuien ||
    antes.vio ||
    antes.renglones ||
    Pedido.piezas() ||
    !/^(?:(?:hola|buenas?|buenos|dias|tardes|noches|quiero|quisiera|ocupo|necesito|dame|deme|mandame|me|das|llevo|ponme|una?|\d+|cajas?|cajitas?|estuches?|por|favor|porfa|pls|plis|xfa|gracias|pues|ok|,) ?)+$/.test(
      limpia(comoLoDijo),
    )
  )
    return null;
  const r = tarjetaPedido(Pedido.aplica(p), p, [], true),
    varias = l[0].n > 1;
  if (!r) return null;
  r.t.splice(
    1,
    0,
    `${varias ? 'Son las' : 'Es la'} de regalo. Con nombre o letras grabadas ${varias ? 'son las personalizadas' : 'es la personalizada'}: ${cobraMas(l[0].n)}.`,
  );
  r.q = [...r.q, varias ? 'Que sean con nombre' : 'Mejor con nombre'];
  return r;
}
/* «¿cuál te quito?» → «de las rosas» */
function quitaEsa({ p, antes }) {
  const m = antes.quitaCual && /^(?:(?:de|la|las|una|1|el|los) )*@(plata|oro|rosa)$/.exec(p.x);
  if (!m || !Pedido.cuenta(m[1])) return null;
  Pedido.pon(m[1], Pedido.cuenta(m[1]) - 1);
  return tarjetaPedido([`Quité 1 × ${producto(m[1]).n}.`], p);
}
/* acaba de agregar varias cosas y dice «échame una más»: falta saber de cuál */
function otraDeCual({ p, s }) {
  /* lleva botellas y cajas, y dice «ponme dos más» */
  const mas = /^(?:(?:y|ok|va|pon\w*|dame|agrega\w*|echa\w*|quiero|suma\w*|,) )*(\d+) mas$/.exec(p.x),
    lleva = [...METAL.filter((k) => Pedido.cuenta(k)), ...['caja', 'pers'].filter((k) => Pedido.cuenta(k))];
  if (mas && !p.pregunta && lleva.length > 1 && +mas[1] <= TOPE)
    return {
      t: [`¿${mas[1]} más de cuál?`],
      q: lleva.slice(0, 4).map((k) => `Agrega ${mas[1]} ${enPlural(k, +mas[1])}`),
    };
  if (
    p.pregunta ||
    !recienCambio ||
    !anterior ||
    !/^(?:(?:y|ok|va|pon\w*|dame|agrega\w*|echa\w*|quiero|suma\w*|,) )*(?:otra|otra mas|una mas|1 mas)$/.test(s)
  )
    return null;
  const antes_ = anterior,
    nuevas = CLASES.filter((k) => cuantosLleva(Pedido.foto(), k) > cuantosLleva(antes_, k));
  if (nuevas.length < 2) return null;
  return {
    t: ['¿Otra de cuál?'],
    q: nuevas.map((k) => (k == 'caja' ? 'Otra caja igual' : `Agrega 1 ${producto(k).n}`)),
  };
}

/* vio la Oro y toca «Quiero regalarlo»: lo que sigue son las cajas, no otra botella */
function quiereRegalar({ p, s, antes }) {
  const [vista] = antes.renglones || [];
  if (
    !vista ||
    !METAL.includes(vista.id) ||
    Pedido.piezas() ||
    !/^(?:(?:ok|si|ah|,) )*(?:quiero |es para |lo quiero para )?regalar(?:lo|la|los|las|selo|sela)?$/.test(s)
  )
    return null;
  const r = R.regalo(s, p),
    con = producto(vista.id).n;
  hilo = { cajas: true };
  return {
    ...r,
    q: [
      `1 Caja de regalo con ${con}`,
      `1 Caja personalizada con ${con}`,
      ...(r.q || []).filter((x) => !/personalizada/.test(x)),
    ].slice(0, 3),
  };
}

const TURNO = [
  quiereRegalar,
  otraDeCual,
  aCualCaja,
  cualDeLasDos,
  dosOTres,
  cualCaja,
  quitaEsa,
  algunasCambian,
  pedidoCompleto,
  textoPendiente,
  cambioDeUnaLectura,
  completa,
  deLasCajas,
  respondePropuesta,
  platicaAntes,
  sigueElHilo,
  mitadYMitad,
  preguntaDelPedido,
  nombreParaSuCaja,
  corrigePedido,
  preguntaDeProducto,
  pideProducto,
  sinProducto,
];
/* «lo pido», «quiero hacer el pedido», «¿cómo sigo?»: ya decidió */
const CIERRA_PEDIDO = (() => {
  const antes =
      '(?:(?:ok|va|si|sale|listo|bueno|perfecto|excelente|esta bien|asi esta bien|asi|ya|y|entonces|pues|ahora|porfa|por favor|gracias|muy bien|de acuerdo|dale|orale|claro|,|\\.) ?)*',
    cosa = '(?:pedido|compra|orden|encargo|carrito|cuenta)',
    hacer =
      '(?:hacer|pedir|cerrar|finalizar|completar|confirmar|terminar|concretar|realizar|levantar|mandar|enviar|comprar|ordenar|encargar|proceder|continuar|avanzar)(?:l[ao]s?)?',
    nucleo = [
      '(?:me )?l[ao]s? (?:pido|compro|encargo|ordeno|aparto|tomo)',
      `(?:quiero|quisiera|me gustaria|deseo|voy a|vamos a|puedo|podemos|necesito|(?:como|que) (?:le |se )?(?:hago|hacemos|hace) para|como puedo|donde puedo|para) (?:ya )?${hacer}(?: (?:ya )?(?:con )?(?:el|mi|este|la|un|lo)? ?(?:${cosa}|eso|esto)?)?`,
      `(?:hacer|cerrar|cierra|cierro|cerramos|finaliza|finalizar|finalizo|terminar|termina|termino|confirmar|confirma|confirmo|completar|completa|completo|manda|mandame|mandenme|envia|enviame|procesa|levanta|levantame|haz|hazme|hagamos|tramita|pasa|pasame|prepara|preparame|genera|pide|pido) (?:ya )?(?:el|mi|este|la|un)? ?${cosa}`,
      `proced(?:e|er|a|an|amos|emos|o)(?: con (?:el|mi|la) ${cosa})?`,
      `(?:como|que) (?:le )?(?:sigo|sigue|seguimos|procedo|procedemos|hago|hacemos|pido|compro|cierro|termino|finalizo|confirmo|continuo|le sigo)(?: (?:ahora|ya|para (?:pedir|pedirl[ao]s?|comprar|comprarl[ao]s?|cerrar|terminar)|(?:el|mi|la) ${cosa}|l[ao]s?))?`,
      '(?:que|cual) (?:sigue|es el siguiente paso|hay que hacer|falta)|siguiente(?: paso)?|ahora que(?: sigue)?|y ahora',
      '(?:quedo|ya quedo|ya esta|ya estuvo|quedo listo|quedo anotado|si quedo)(?: (?:el|mi) pedido)?',
      'continuar|continua|continuemos|seguimos|sigamos|avancemos|trato hecho|cerrado|cerramos|cerremos|checkout|check out|(?:ver |ir al? )?carrito',
    ].join('|');
  return new RegExp(
    `^${antes}(?:${nucleo})(?: (?:ya|porfa|por favor|gracias|entonces|asi|ahora|hoy|de una vez|pues|,|\\.))*$`,
  );
})();
function cierraPedido(p, s) {
  const q = s
    .replace(/[¿?¡!]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!CIERRA_PEDIDO.test(q) || p.renglones.length || p.textos.length) return null;
  if (!Pedido.piezas())
    return /\bqued|\besta\b|estuvo/.test(q)
      ? { ...R.pedido(''), t: ['Todavía no: tu pedido está vacío. Elige y te hago la cuenta.'] }
      : null;
  hilo = {};
  const falta = Pedido.sinBotella().length
    ? 'Solo falta la botella de la caja: elígela en la tarjeta.'
    : Pedido.cajas.some((c) => c.tipo == 'pers' && !c.texto)
      ? 'Solo falta el nombre de la caja: escríbelo en la tarjeta.'
      : '';
  if (falta && Pedido.cajas.some((c) => c.tipo == 'pers' && !c.texto)) hilo = { texto: true };
  return {
    t: [
      `${falta || 'Va.'} Tu pedido, ${conEnvio()}`,
      'Toca «Pedir por WhatsApp» y sale ya escrito. Ahí te dan la cuenta para la transferencia.',
    ],
    c: ['pedido'],
    q: [],
  };
}
/* «¿se le puede poner nombre a la caja?», «¿la caja lleva iniciales?» */
const PREGUNTA_NOMBRE = (p, s) =>
  !p.textos.length &&
  p.renglones.every((r) => esCaja(r.id) && !r.quita && r.n == 1) &&
  /\b(?:nombres?|apellidos?|mensajes?|letras|iniciales|dedicatorias?|textos?|frases?)\b/.test(s) &&
  /\b(?:pon\w*|puede\w*|pued\w*|grab\w*|escrib\w*|llev\w*|viene\w*|trae\w*|incluye\w*|personaliz\w*|imprim\w*|hacen)\b/.test(
    s,
  ) &&
  !/\b(?:cuant\w*|larg\w*|caracter\w*|cambi\w*|corri\w*|tard\w*|cuest\w*|precio|cobr\w*|extra|mas car\w*|sin nombre|botellas?|etiqueta|vidrio|logo|tipo de letra|letra es|color|quien|por que|marca|diferencia)\b/.test(
    s,
  ) &&
  (p.pregunta ||
    /^(?:(?:y|oye|hola|buenas?|disculpa|una pregunta|si compro la caja|,) ?)*(?:(?:se )?(?:les?|la)?s? ?(?:ponen|pueden|puede|graban|escriben)|la caja|las cajas)\b/.test(
      s,
    ));
/* «rosa no, la normal», y no lleva ninguna Rosa */
function niegaLoQueNoLleva(p) {
  const m =
    /^(?:(?:pero|y|ah|ay|oye|no|,) )*(?:(?:la|de|en) )*@(plata|oro|rosa) no(?: ?,? (?:la |el |en |de )*(?:normal|amarill[ao]|dorad[ao]|clasic[ao]|otr[ao]|de siempre|que te dije|es[ae]|gracias|eh|porfa))*$/.exec(
      p.x,
    ) ||
    /^(?:(?:pero|y|ah|ay|oye|,) )*(?:que )?no (?:sea|es|era|quiero|quise|dije|pedi) (?:(?:la|de|en) )*@(plata|oro|rosa)(?: ?,? (?:la |el |en |de )*(?:normal|amarill[ao]|dorad[ao]|clasic[ao]|que te dije|gracias|eh|porfa))*$/.exec(
      p.x,
    );
  if (!m || p.pregunta || !Pedido.piezas() || Pedido.cuenta(m[1]) || Pedido.cajas.some((c) => c.botella == m[1]))
    return null;
  return cierra(`Tranquilo, no lleva ${producto(m[1]).n}. Llevas ${esc(describe(cosasDe(Pedido.foto())))}.`);
}
/* «a Tijuana ¿cuánto me sale?», con pedido */
function totalAlla(p, s) {
  if (!Pedido.piezas() || p.renglones.length || p.textos.length || !/\bcuant[oa]\b|\btotal\b/.test(s)) return null;
  /* pregunta por el envío, o por el total sin él */
  if (/\bsin\b/.test(s) || (/\benvi[oa]\b/.test(s) && !/\bcon (?:el |todo y )?envio\b/.test(s))) return null;
  const sobra = numeros(limpia(domicilio(lugares(comoLoDijo).resto).resto))
    .replace(/[¿?¡!,.]/g, ' ')
    .replace(
      /\b(?:y|ok|va|entonces|bueno|pues|en|por|a|al|hasta|para|cuanto|me|nos|te|se|cuesta|costaria|vale|sale|saldria|seria|serian|es|queda|quedo|quedaria|todo|total|el|la|mi|puest[ao]s?|ya|con|envio|incluid[ao]|mandad[ao]s?|enviad[ao]s?|entregad[ao]s?|llegando|gto|jal|bc|bcs|nl|edo|mex|cdmx|gro|ver|pue|qro|mich|oax|son|sin|chih|coah|tamps|slp|ags|nay|col|mor|hgo|tlax|tab|camp|yuc|qroo|dgo|zac|debo|pago|asi|en total|de)\b/g,
      ' ',
    )
    .trim();
  if (sobra || /\b(?:cuesta|cobran?|vale|sale) (?:el |de |por )?(?:el )?envio\b/.test(s)) return null;
  return { t: [`Tu pedido, ${conEnvio()}`], c: ['pedido'], q: [] };
}
/* 25 cajas personalizadas sin texto y dice «Sofía y Mateo»: es lo mismo en todas, no dos nombres sueltos */
function lasDosPalabras(orig) {
  const vacias = Pedido.cajas.filter((c) => c.tipo == 'pers' && !c.texto),
    m =
      /^\s*["“«]?(\p{Lu}[\p{L}.]*(?:\s+\p{Lu}[\p{L}.]*)?\s+(?:y|&)\s+\p{Lu}[\p{L}.]*(?:\s+\p{Lu}[\p{L}.]*)?)["”»]?[\s.!]*$/u.exec(
        orig,
      );
  if (!m || vacias.length < 3) return null;
  vacias.forEach((c) => (c.texto = m[1]));
  return tarjetaPedido([`Listo, las ${vacias.length} cajas dicen «${m[1]}».`], leido);
}
/* «¿para cuándo llegaría si pago hoy?» */
function siPagoHoy(p, s) {
  if (
    !/\bcuando\b.*\b(?:lleg\w*|tendria\w*|tengo|recib\w*|entreg\w*)\b.*\bsi\b.*\b(?:pag\w*|pid\w*|compr\w*|deposit\w*|transfier\w*)\b|\bsi\b.*\b(?:pag\w*|pid\w*|compr\w*|deposit\w*|transfier\w*)\b.*\bcuando\b.*\b(?:lleg\w*|tendria\w*|tengo|recib\w*|entreg\w*)\b/.test(
      s,
    )
  )
    return null;
  p.fecha = '';
  return {
    t: [
      `La entrega tarda ${dato('entrega', 'días de entrega')} a partir de tu pago.${Pedido.cuenta('pers') ? ` La caja personalizada puede sumar ${dato('tiempoPers', 'días para poner el nombre')}.` : ''}`,
      'Si la necesitas para un día exacto, dímelo y lo pongo en tu pedido.',
    ],
    q: Pedido.piezas() ? ['Ver mi pedido', '¿Cómo se paga?'] : ['¿Cuánto cuesta?', '¿Cómo se paga?'],
  };
}
/* «su teléfono es 998 123 4567»: el de quien recibe */
function suTelefono(s) {
  const m =
    /^(?:(?:y|ah|el|la|numero|tel|telefono|cel|celular|whats\w*|contacto|de|del|quien|persona|que|ella|es|su|recibe|mi|herman[oa]|mama|papa|abuel[oa]|prim[oa]|ti[oa]|amig[oa]|espos[oa]|novi[oa]|:|,) ?)*((?:\+?52 ?)?(?:\d[ -]?){10})$/.exec(
      s,
    );
  if (!m || !/\b(?:su|quien|recibe|ella|de (?:mi|la|el))\b/.test(s)) return null;
  const tel = m[1].trim();
  datos.indica = [
    ...(datos.indica || '').split('; ').filter((x) => x && !/^teléfono de quien/.test(x)),
    `teléfono de quien recibe ${tel}`,
  ].join('; ');
  return {
    t: [`Anotado: el teléfono de quien recibe es <b>${esc(tel)}</b>. Va en el mensaje de tu pedido.`],
    q: verPedido(),
  };
}
function contesta(orig, s) {
  const p = (leido = lee(orig, s)),
    l = p.renglones;
  const yaDecidio =
    cierraPedido(p, s) ||
    niegaLoQueNoLleva(p) ||
    totalAlla(p, s) ||
    lasDosPalabras(orig) ||
    siPagoHoy(p, s) ||
    suTelefono(s);
  if (yaDecidio) return yaDecidio;
  if (!Pedido.cuenta('pers') && PREGUNTA_NOMBRE(p, s)) {
    hilo = p.renglones.some((r) => r.id == 'pers')
      ? { renglones: [uno('pers')] }
      : hilo.renglones || hilo.vio
        ? {}
        : { vio: 'pers' };
    return R.graban(p.st, p);
  }
  const tm = TEMAS.filter(
    ([k, re]) =>
      re.test(p.st) &&
      !(k == 'ubicacion' && (p.direccion || /\bdirecciones\b|(?:mand|envi|entreg)\w* .*\bdireccion/.test(s))),
  ).map(([k]) => k);
  if (p.deOtroLado)
    return {
      t: [`No: es de Zihuaquio, en la sierra de Guerrero. A ${esc(p.deOtroLado)} sí te lo mandamos.`],
      q: ['¿Quiénes son?', '¿Cómo lo hacen?'],
    };
  /* «soy de Guatemala» */
  if (
    !p.ciudad &&
    !tm.includes('exterior') &&
    (lugarFuera(orig) || /\bno (?:soy|vivo|estoy) (?:de|en) mexico\b/.test(s))
  )
    tm.push('exterior');
  /* «¿graban nombres?», «¿puedo poner un mensaje?» */
  if (
    p.pregunta &&
    !l.length &&
    !p.textos.length &&
    !tm.some((k) => ['letras', 'cambiar_nombre', 'grabar_botella', 'logo', 'cambiar_despues'].includes(k)) &&
    /\bgraba(?:n|do|dos|r|s)?\b|\b(?:pon(?:er|en|es|erle)?|escrib\w*|llev\w*|lleva)\b.*\b(?:nombres?|mensaje|letras|iniciales|dedicatoria|texto|frase)\b/.test(
      s,
    )
  )
    tm.unshift('graban');
  /* va manejando y pide: se le toma el pedido y se le dice */
  if (leido && leido.marco && !leido.pregunta && /\bmanej/.test(s)) {
    const r = pedidoCompleto({ p: leido, antes: {} });
    if (r) return { ...r, t: [...r.t, 'Y si vas manejando, contesta cuando te estaciones. Aquí sigue tu pedido.'] };
  }
  if (p.marco && p.marco.parte && tm.includes('posventa')) tm.splice(tm.indexOf('posventa'), 1); // cuenta de otra compra, y pide
  /* «mi hijo tiene 15 y se la quiero regalar a su maestro»: quien la recibe es un adulto */
  if (
    tm.includes('paramenor') &&
    /\b(?:a|para) (?:su|el|la|mi|un|una) (?:maestr[oa]|profesora?|profe|director\w*|entrenador\w*|coach|doctora?|padrino|madrina|abuel\w*|papa|mama|jef[ea]|suegr[oa])\b/.test(
      s,
    )
  )
    tm.splice(tm.indexOf('paramenor'), 1);
  for (const f of ['ingles', 'posventa', 'salud', 'paramenor', 'manejar', 'cuanto_tomar', 'comestible', 'privacidad'])
    if (tm.includes(f)) {
      hilo = f == 'posventa' ? { queja: true } : {};
      return R[f](p.st, p);
    }

  /* «no me convence, está muy caro»: es una objeción, no una queja */
  if (tm.includes('caro') && tm.includes('queja')) tm.splice(tm.indexOf('queja'), 1);
  /* «regalo de graduación» no pregunta por los grados */
  if (
    /\bgradua(?:cion)?\b/.test(s) &&
    !/\bgrados?\b|alcohol|\bcual es\b|\bque graduacion\b/.test(s) &&
    tm.includes('grados')
  )
    tm.splice(tm.indexOf('grados'), 1);
  /* «quiero hacer un pedido de 2 oro y 1 rosa»: ya lo está haciendo */
  if (!p.pregunta && tm.includes('comopido') && l.some((r) => r.claro)) tm.splice(tm.indexOf('comopido'), 1);
  const claro = l.some((r) => r.claro),
    precio = /\bcuanto\b(?! (?:tarda|tiempo|se tarda|dura|demora))|\bprecio|\bcuesta|\bvale\b|\bcosto|\bcotiz/.test(
      p.textos.length ? p.st : s,
    ),
    duro = tm.some((k) => DUROS.includes(k) && !(k == 'cancelar' && /\bcancel(?:a|e|en)?l[ao]s?\b/.test(s)));
  /* pedir de verdad: «quiero…», «¿me das 2?». «¿Puedo pedir…?» es una pregunta */
  p.paraQuien =
    l.some((r) => r.id == 'caja' && !r.quita) &&
    [...p.limpio.matchAll(/(?:\bpara|cajas?:|,|\by)\s+(\p{Lu}\p{L}+)/gu)].filter((m) => !esLugar(m[1])).length > 1;
  /* «Caja personalizada, botella Oro, texto: "…", envío a Zamora»: el pedido en forma de ficha */
  const ficha =
    !p.pregunta &&
    /^[\s,]*(?:\d+ )?@/.test(p.x) &&
    l.some((x) => esCaja(x.id) && !x.quita && (x.textos.length || x.botellas.length)) &&
    (p.ciudad || p.nombre || p.direccion || p.fecha);
  const pide =
    ficha ||
    (PIDE.test(s) &&
      !/\b(por que|saber|se puede|puedo|podria|pregunt\w*)\b/.test(s) &&
      (!p.pregunta || /\b(quiero|dame|me (das|da|vendes?|apartas?|pones?|mandas?|manda|puedes? \w+))\b/.test(s)));

  if (p.noExiste && !l.length) return { t: [NO_EXISTE(p.noExiste)], q: verPedido() };
  /* «quiero 2 oro y quiero saber cuánto tarda»: el pedido está dicho completo, aunque pregunte algo más */
  const directo =
    /\b(?:quiero|quisiera|dame|mandame|necesito|ocupo|agrega\w*|ponme|llevo|apartame) \d+ (?:\w+ ){0,2}@|\b(?:quiero|quisiera|dame|mandame|necesito|ocupo|ponme) \d+ botellas? (?:de )?(?:la|las) (?:de )?@/.test(
      p.x,
    ) && !/\bsi (?:me )?(?:quiero|llevo|necesito|ocupo)\b/.test(s);
  const antes = (p.antes = hilo);
  hilo = {};
  /* «-3 platas»: no se sabe si quita o pide */
  if (/^\s*-\d/.test(orig) && claro) return confirmaPieza(l.filter((r) => !r.quita));
  const c = { orig, p, s, l, tm, antes, claro, precio, duro, pide, directo };
  c.vistos = l.filter((r, i) => !r.quita && l.findIndex((q) => q.id == r.id) == i);
  for (const paso of TURNO) {
    const r = paso(c);
    if (r) {
      if (c.tema || (tm.length && !l.length)) ultimoTema = c.tema || tm[0];
      return r;
    }
  }
  return porTema(tm, p);
}

/* lee la frase: qué pidió, qué preguntó y qué datos dio (los datos se guardan de una vez) */
function lee(orig, s) {
  const p = interpreta(orig, hilo.sueltas),
    l = p.renglones;
  p.pregunta = !p.marco && esPregunta(orig);
  /* si sobra algo que no es de un pedido, «otra» y los números sueltos hablan de otra cosa */
  p.orig = orig;
  p.sobra = sobra(p.x, p.propios);
  if (p.otra && !pideOtra(p.x, p.propios)) p.otra = 0;
  /* «somos 6 y cada quien quiere una» */
  const somos =
    !l.length &&
    /\b(?:somos|son) (\d{1,2})\b.*\b(?:cada (?:quien|uno|una|cual)|una por|una para cada)\b/.exec(
      numeros(s).replace(/ +/g, ' '),
    );
  if (p.sobra.length && !/\d+ (?:de )?(?:botell|mezcal|caja|pieza)/.test(p.x)) p.sueltas = 0;
  if (somos) p.sueltas = +somos[1];
  /* «quiero 2 botellas, una para mí y otra para regalar»: son 2 */
  const reparte2 = !l.length && /\b(\d+) (?:botellas?|mezcales|piezas)\b.*\b1\b.*\botr[ao]s?\b/.exec(p.x);
  if (reparte2 && +reparte2[1] <= TOPE) {
    p.sueltas = +reparte2[1];
    p.otra = 0;
  }
  /* «dos de plata y una de oro, no, al revés» */
  if (/\b(?:al ?reves|viceversa)\b/.test(s) && l.length == 2 && l.every((r) => METAL.includes(r.id) && !r.quita))
    [l[0].n, l[1].n] = [l[1].n, l[0].n];
  const suelto = l.every((r) => !r.claro && !r.botellas.length && !r.textos.length && !r.quita);
  p.dudoso =
    (l.length > 0 || p.textos.length > 0) &&
    !p.pregunta &&
    !/\b(cuanto|precio|cuesta|vale|costo|cotiz\w*|a como)\b/.test(s) &&
    (!hablaDePedir(p.x, p.propios) ||
      (l.length > 0 &&
        suelto &&
        p.sobra.some((w) => !(DICE_SI.test(s) && DE_CERRAR.has(w))) &&
        !PIDE.test(p.x.split('@')[0]) &&
        !hueleACambio(s)));
  if (
    p.otra &&
    !l.length &&
    (!Pedido.ultimo || (esCaja(Pedido.ultimo) && /\b(?:botellas?|mezcal(?:es)?)\b/.test(s) && !/\bcajas?\b/.test(s)))
  ) {
    p.sueltas = p.otra;
    if (Pedido.ultimo) p.otra = 0;
  }
  /* «¿es de Oaxaca?» pregunta por el mezcal, no dice a dónde va */
  if (
    p.ciudad &&
    p.pregunta &&
    /^\W*(?:y\s+)?(?:(?:el|este|su)\s+mezcal\s+)?(?:es|son|viene|vienen)\s+de\s/i.test(orig)
  ) {
    p.deOtroLado = p.ciudad;
    p.ciudad = '';
  }
  /* «en Oaxaca cuesta menos»: compara precios, no dice a dónde va */
  if (
    p.ciudad &&
    !p.renglones.length &&
    /\ben \w.*\b(?:cuestan?|valen?|venden|sale)\b.*\b(?:menos|mas barat\w*|a \d+)\b/.test(s)
  )
    p.ciudad = '';
  if (p.ciudad) datos.ciudad = p.ciudad;
  /* «colonia Roma, CDMX» y luego «Orizaba 45 depto 3»: es la misma dirección, en partes */
  if (p.direccion) {
    const ya = datos.direccion;
    datos.direccion =
      ya && !/\d/.test(ya) && /\d/.test(p.direccion)
        ? `${p.direccion}, ${ya}`
        : ya &&
            /\d/.test(ya) &&
            /^(?:col(?:onia)?\b|fracc|c\.?p\b|barrio)/i.test(p.direccion) &&
            !ya.includes(p.direccion)
          ? `${ya}, ${p.direccion}`
          : p.direccion;
  }
  if (p.cp) datos.direccion = [datos.direccion, `C.P. ${p.cp}`].filter(Boolean).join(', ');
  if (/^(feliz|felices) /.test(s)) p.fecha = undefined;
  const noExiste = p.fecha && fechaImposible(p.fecha) && p.fecha;
  if (noExiste) p.fecha = undefined;
  /* «pónganle también la fecha» → «31 de diciembre»: va en la caja, no es cuándo lo quiere */
  if (hilo.fechaEnCaja && p.fecha) {
    p.fechaEnCaja = (RE_FECHA.exec(orig) || [])[0] || p.fecha;
    p.fecha = undefined;
  }
  if (p.persona) paraQuien = p.persona;
  const gente = /\bsomos (?:como |unos |unas |mas o menos )?(\d{1,3})\b|\b(\d{1,3}) (?:personas|invitados)\b/.exec(
    numeros(s).replace(/ +/g, ' '),
  );
  if (gente) cuantosSon = +(gente[1] || gente[2]);
  /* «te pago el viernes» no es cuándo lo quiere */
  if (
    p.fecha &&
    /\b(?:te |les )?(?:pag(?:o|a|ar|as|ue|ues|amos|aria|are|aremos|ando)?\b|deposit\w*|transfier\w*|transfer\w*)/.test(
      s,
    )
  )
    p.fecha = undefined;
  if (p.fecha) datos.fecha = p.fecha;
  const [una] = l;
  if (
    l.length == 1 &&
    esCaja(una.id) &&
    una.n == 1 &&
    !una.textos.length &&
    !una.quita &&
    /\bsu nombre\b/.test(s) &&
    !SIN_GRABAR.test(s) &&
    paraQuien
  )
    Object.assign(una, { id: 'pers', textos: [paraQuien] });
  const fuera = !p.ciudad && lugarFuera(orig);
  if (
    fuera &&
    (l.length || Pedido.piezas()) &&
    !esPregunta(orig) &&
    !/\b(mandan|envian|hacen|llegan?|entregan)\b/.test(s)
  )
    datos.exterior = fuera;
  else if (p.ciudad) datos.exterior = '';
  if (p.nombre) datos.nombre = p.nombre;
  if (p.nota) datos.grabado = p.nota;
  p.noExiste = noExiste;
  p.somos = !!somos;
  return p;
}

/* se le preguntó qué dice la caja → «Para el mejor jefe», «Te amo», «Gracias por todo» */
/* se dicen con mayúscula, pero no son nombres */
const M_EXCLAMA =
  /^(?:excelente|genial|super|ahorita|claro|orale|chido|padre|wow|jaja\w*|oye|disculpa|saludos|adios|bye|buenisimo|increible|exacto|entendido|enterad[ao]|oro|plata|rosa|maravilloso|magnifico|felicidades|simon|correcto|cierto|nel|ninguno|cualquiera|vamos|mira|sorpresa)\b/;
function textoPendiente({ orig, p, s, l, antes }) {
  const falta = Pedido.cajas.filter((c) => c.tipo == 'pers' && !c.texto);
  /* «nombres: Ana, Luis» */
  const lista = falta.length > 1 && /^\s*(?:los\s+)?nombres?\s*:\s*(.+)$/iu.exec(orig);
  const cada = lista ? parteNombres(lista[1]) : [];
  if (cada.length && cada.length == falta.length) {
    falta.forEach((c, i) => (c.texto = cada[i]));
    return cierra(`Listo, un nombre en cada caja: ${juntaY(cada.map((x) => `«${esc(x)}»`))}.`);
  }
  if (!antes.texto || falta.length != 1 || l.length || p.pregunta || p.textos.length || p.ciudad || p.fecha)
    return null;
  const dice = orig
    .trim()
    .replace(
      /^(?:(?:y|ya|ok|okay|va|pues|mmm+|a\s+ver|este|es|ser[ií]a|que\s+diga|di(?:ga)?|p[oó]n(?:le|gale)?|el\s+nombre\s+es|(?:grabado|texto|nombre|letras|letrero|leyenda|mensaje)(?=\s*:))\s*[,:]?\s+)+(?=\p{Lu})/iu,
      '',
    )
    .replace(
      /\s*,\s*(?:as[ií]\s+le\s+(?:decimos|dicen)|as[ií]|tal\s+cual|por\s+favor|porfa|gracias|ese|es\s+todo)\s*$/iu,
      '',
    )
    .replace(/[.!]+$/, '');
  if (dice.length > 40) return null;
  /* «ya, Mauricio», «Checo, así le decimos», «Papá 60 años» */
  if (
    /^\p{Lu}/u.test(dice) &&
    !esLugar(dice) &&
    ((dice != orig.trim().replace(/[.!]+$/, '') && pareceNombre(dice) != 'no') ||
      /^\p{Lu}[\p{L} ]{2,20} \d{1,4}(?: años)?$/u.test(dice) ||
      /* se le acaba de preguntar qué nombre lleva y contesta «Bulmaro» */
      (/^\p{Lu}\p{Ll}{2,}(?: \p{Lu}\p{Ll}+){0,2}$/u.test(dice) &&
        pareceNombre(dice) != 'no' &&
        !M_EXCLAMA.test(limpia(dice))))
  ) {
    falta[0].texto = dice;
    return cierra(`Listo, la caja dice «${esc(dice)}».`);
  }
  if (/^(?:para (?:el|la) mejor|con (?:mucho )?(?:carino|amor|aprecio))\b/.test(s)) {
    falta[0].texto = dice;
    return cierra(`Listo, la caja dice «${esc(dice)}».`);
  }
  /* cualquier otra frase corta que empieza con mayúscula y no habla del pedido: «Compañero de vida» */
  const w = dice.split(/\s+/);
  if (
    /^\p{Lu}/u.test(dice) &&
    w.length > 1 &&
    w.length < 7 &&
    !/,|\sy\s+ya\s/.test(dice) &&
    limpiaGrabado(dice).texto == dice &&
    !/[?¿\d]/.test(orig) &&
    !M_EXCLAMA.test(limpia(dice)) &&
    !DEL_PEDIDO.test(orig) &&
    !TEMAS.some(([, re]) => re.test(p.st)) &&
    !/^(?:no|si|ya|pues|bueno|ok|esta|est[ea]|que|como|cuando|donde|cuanto|quien|cual|hola|buen\w*|gracias|quiero|dame|deja\w*|me|te|le|lo|la|se|mi|es|son|para|luego|despues|todavia|aun|ahorita|dejame|manda\w*|envia\w*|ayud\w*|necesit\w*|puede\w*|tiene\w*|hay)\b/.test(
      limpia(dice),
    )
  ) {
    falta[0].texto = dice;
    return cierra(`Listo, la caja dice «${esc(dice)}».`);
  }
  if (!/^(?:te (?:amo|quiero|adoro|extrano)|gracias por|felicidades|amor\b|por siempre|siempre)\b/.test(s)) return null;
  hilo = antes;
  return { t: [`¿La caja dice «${esc(dice)}»?`], q: [`Que diga "${dice}"`, 'No, otra cosa'] };
}

/* pidió y además preguntó: el pedido queda anotado y la pregunta también se contesta */
function loQuePregunta(preguntas) {
  const era = [leido, hilo, letraDudosa],
    foto = Pedido.foto(),
    t = [];
  for (const q of preguntas.slice(0, 2)) {
    const frase = `¿${q}?`;
    if (/(?<!\p{L})cu[aá]nto\s+(?:ser[ií]a|es|queda|sale|les?\s+(?:transfiero|debo|deposito|pago))(?!\p{L})/iu.test(q))
      continue; // el total ya va arriba
    const r = contesta(frase, limpia(frase));
    Pedido.restaura(foto);
    t.push(...(r.t || []).filter((x) => typeof x == 'string' && x).slice(0, 1));
  }
  [leido, hilo, letraDudosa] = era;
  return t;
}

/* se leyó el pedido completo, palabra por palabra: se anota tal cual */
function pedidoCompleto({ p, antes }) {
  const m = p.marco;
  if (!m || p.pregunta || (p.varias && !m.parte)) return null;
  if (!m.renglones.every((r) => r.claro)) return null;
  /* cuenta algo de unas cajas, pero no las pide */
  const conDetalle = m.piezas.length > 1 || m.piezas.some((q) => q.ed && (q.dice || q.tipo != 'suelta'));
  if (m.extra.length > 2 && !conDetalle && !PIDE.test(p.s) && !M_LO_PIDE.test(p.orig)) return null;
  /* «va, y una Plata también», después de cotizar otra cosa; «con el nombre de Regina», de la que cotizó */
  const [vio] = antes.renglones || [];
  const laMisma = vio && m.renglones.length == 1 && vio.id == m.renglones[0].id && vio.n == m.renglones[0].n;
  if (!m.cabeza || (vio && !laMisma && M_SUMA.test(p.orig))) return null;
  if ((antes.eds || antes.cuantas) && !m.piezas.some((q) => q.ed)) return null;
  if (!Pedido.piezas()) {
    /* «una con Oro» después de ver las dos cajas: falta saber cuál */
    if (antes.cajas && !antes.vio && !m.piezas.some((q) => q.tipo != 'suelta')) return null;
    const para = m.piezas.filter((q) => q.tipo != 'suelta').map((q) => q.para);
    p.paraQuien = para.some(Boolean);
    const r = agrega(p, m.renglones);
    r.t[0] = r.t[0].replace(/^Agregué .*?\.(?= (?:En|El) total)/, `Agregué ${esc(describe(m.piezas))}.`);
    if (m.parte && m.preguntas.length) r.t.push(...loQuePregunta(m.preguntas));
    if (para.length == Pedido.cajas.length)
      Pedido.cajas.forEach((c, i) => c.tipo == 'caja' && para[i] && (c.para = para[i]));
    return r;
  }
  /* ya lleva algo y dice, completo, qué más: «aparte una caja normal con Plata» (ver esSuma) */
  const r = agrega(p, m.renglones);
  r.t[0] = r.t[0].replace(/^Agregué .*?\.(?= (?:En|El) total)/, `Agregué ${esc(describe(m.piezas))}.`);
  const nuevas = m.piezas.filter((q) => q.tipo != 'suelta');
  Pedido.cajas
    .slice(-nuevas.length)
    .forEach((c, i) => nuevas[i] && c.tipo == 'caja' && nuevas[i].para && (c.para = nuevas[i].para));
  return r;
}

/* cambios que se entienden solos: «ponlas en cajas», «una que diga Mamá» */
function cambioDeUnaLectura({ orig, p }) {
  /* «quiero 1 pero no sé si la Plata o la Oro»: todavía no elige */
  const duda = p.renglones.filter((r) => !r.quita);
  if (duda.length > 1 && /\bno (?:se|sabemos|estoy segur\w*|me decido)\b.*(?:\bo\b|\bentre\b|\bcual\b)/.test(p.s)) {
    const r = R.cual();
    hilo = { sueltas: Math.max(1, +(/\b(\d{1,2})\b/.exec(p.x.split(/\bno se\b/)[0]) || [])[1] || 1) };
    return { ...r, q: duda.slice(0, 3).map((x) => `Quiero ${hilo.sueltas} ${producto(x.id).n}`) };
  }
  const directo = cambioDirecto(p, orig);
  if (directo && directo.cuales)
    return {
      t: ['¿Cuáles van en caja? Cada una va en la suya.'],
      q: directo.cuales.map((k) => `Pon ${Pedido.cuenta(k)} ${producto(k).n} en caja`),
    };
  if (directo) return tarjetaPedido(directo, p);
  /* lleva de varias → «quita una»: ¿cuál? */
  const hay = METAL.filter((k) => Pedido.cuenta(k));
  /* lleva 6 Oro → «4»: ¿son en total o son más? */
  const solo =
    hay.length == 1 &&
    !Pedido.cajas.length &&
    !p.pregunta &&
    !p.antes.renglones &&
    !p.antes.sueltas &&
    !p.antes.texto &&
    /^(?:(?:bueno|mejor|no|ok|entonces|pues|,) )*(\d{1,2})$/.exec(p.x);
  if (solo && +solo[1] && +solo[1] != Pedido.cuenta(hay[0]) && +solo[1] <= TOPE) {
    const n = +solo[1],
      era = Pedido.cuenta(hay[0]);
    if (/^\W*(?:bueno|mejor|no|ok|entonces|pues)(?!\p{L})/iu.test(comoLoDijo)) {
      Pedido.pon(hay[0], n);
      return cierra(`${n > 1 ? 'Quedan' : 'Queda'} ${n} × ${producto(hay[0]).n}, en lugar de ${era}.`);
    }
    return {
      t: [`¿Dejo ${n} en lugar de ${era}, o sumo ${n}?`],
      q: [`Deja ${n} ${producto(hay[0]).n}`, `Agrega ${n} ${producto(hay[0]).n}`],
    };
  }
  if (
    !p.pregunta &&
    hay.length + Pedido.cajas.length > 1 &&
    /^(?:(?:mejor|ok|y|pero|bueno|,) )*(?:quita\w*|elimina\w*|saca\w*|borra\w*) 1(?: botella)?$/.test(p.x)
  )
    return {
      t: [((hilo = { quitaCual: true }), '¿Cuál te quito?')],
      q: [
        ...hay.map((k) => `Quita 1 ${producto(k).n}`),
        ...(/botella$/.test(p.x) || Pedido.cajas.length != 1 ? [] : ['Quita la caja']),
      ].slice(0, 4),
    };
}

/* lo que falta en la frase, según lo que se estaba viendo */
function completa(c) {
  const { orig, p, s, l, antes } = c;
  /* cotizó 2 cajas con Oro → «dame dos con caja»: la botella ya la había dicho */
  const [vista0] = antes.renglones || [];
  if (
    vista0 &&
    antes.renglones.length == 1 &&
    (vista0.botellas || []).length &&
    l.length == 1 &&
    l[0].id == vista0.id &&
    !l[0].botellas.length &&
    !l[0].quita
  )
    l[0].botellas = Array(Math.min(l[0].n, TOPE)).fill(vista0.botellas[0]);
  /* «¿la quieres con «Compadre Lalo»?» → «con la dorada» */
  if (
    vista0 &&
    vista0.id == 'pers' &&
    vista0.n == 1 &&
    (vista0.textos || []).length &&
    !(vista0.botellas || []).length &&
    !p.pregunta &&
    l.length == 1 &&
    METAL.includes(l[0].id) &&
    /^(?:(?:ok|va|si|pues|y|,) )*con (?:la |el )?(?:de )?@\w+$/.test(p.x)
  )
    return agrega(p, [{ ...vista0, botellas: [l[0].id] }]);
  /* «dos de las de 900» → «una y una» */
  if (
    antes.eds &&
    antes.sueltas == 2 &&
    !l.length &&
    !p.pregunta &&
    /^(?:(?:ok|va|si|pues|,) )*(?:1 y 1|1 de cada (?:1|una)|1 y otra|una y una|las (?:2|dos)|ambas)$/.test(p.x)
  )
    return agrega(
      p,
      antes.eds.map((k) => uno(k)),
    );
  /* «¿la Oro es más cara que la Plata?» */
  if (p.pregunta && l.length == 2 && l[0].id != l[1].id && /\bmas (?:car|barat|economic)\w*\b/.test(s)) {
    const [a, b] = l.map((r) => producto(r.id));
    return {
      t: [
        a.$ == b.$
          ? `Cuestan lo mismo: la ${a.n} y la ${b.n}, ${px(a)} cada una.`
          : `La ${a.n} cuesta ${px(a)} y la ${b.n}, ${px(b)}: ${$(Math.abs(a.$ - b.$))} de diferencia.`,
      ],
      q: ['¿Qué diferencia hay?', `Quiero una ${a.n}`, `Quiero una ${b.n}`],
    };
  }
  /* viendo la Oro → «serían 2 y una de Plata» */
  const esasY =
    !p.pregunta &&
    /^(?:(?:serian?|son|quiero|dame|mandame|ponme|ok|si|va|,) )*(\d+)(?: de es[ao]s)? (?:y|mas|con) (\d+) (?:de )?@(plata|oro|rosa)$/.exec(
      p.x,
    );
  if (esasY && +esasY[1] <= TOPE && l.length == 1) {
    if (vista0 && METAL.includes(vista0.id) && vista0.id != esasY[3])
      return agrega(p, [uno(vista0.id, +esasY[1]), uno(esasY[3], +esasY[2])]);
    const r = agrega(p, [uno(esasY[3], +esasY[2])]);
    hilo = { sueltas: +esasY[1] };
    r.t.push(`¿Y ${+esasY[1] > 1 ? `las otras ${esasY[1]}` : 'la otra'}, de cuál?`);
    r.q = METAL.filter((k) => k != esasY[3]).map((k) => `Agrega ${esasY[1]} ${producto(k).n}`);
    return r;
  }
  /* lleva cajas → «y una más con Plata, con su nombre: Ing. Mónica» */
  if (
    p.textos.length == 1 &&
    l.length == 1 &&
    METAL.includes(l[0].id) &&
    l[0].n == 1 &&
    !l[0].quita &&
    !p.pregunta &&
    Pedido.cajas.length &&
    !METAL.some((k) => Pedido.cuenta(k)) &&
    /\b(?:1 mas|otra(?: mas)?) con (?:la )?(?:de )?@/.test(p.x)
  )
    return agrega(p, [{ ...uno('pers'), botellas: [l[0].id], textos: p.textos }]);
  /* «un regalo para mi mamá, Oro Rosa, con su nombre Guadalupe»: con nombre es en caja */
  if (
    p.textos.length == 1 &&
    l.length == 1 &&
    METAL.includes(l[0].id) &&
    l[0].n == 1 &&
    !l[0].quita &&
    !p.pregunta &&
    !Pedido.cajas.length &&
    /\bregal\w*/.test(s)
  )
    return agrega(p, [{ ...uno('pers'), botellas: [l[0].id], textos: p.textos }]);
  /* «quiero algo especial con su nombre: Don Eusebio» */
  if (
    p.texto &&
    p.textos.length == 1 &&
    !l.length &&
    !Pedido.piezas() &&
    !p.pregunta &&
    !antes.renglones &&
    !antes.cuantas &&
    !/\bcada\b/.test(s) &&
    !p.sueltas &&
    /\b(?:nombre|letras|frase|leyenda|iniciales)\b/.test(s) &&
    c.tm.every((k) => ['cual', 'regalo', 'fiestas', 'pedido'].includes(k))
  ) {
    hilo = { renglones: [{ ...uno('pers'), textos: [p.texto] }], cotizo: true };
    return {
      t: [
        `Eso va en la caja personalizada, ${px(producto('pers'))}: la botella que elijas, llavero, caballitos y botana, con «${esc(p.texto)}» en la caja. ¿Con cuál botella?`,
      ],
      q: METAL.map((k) => 'Con ' + producto(k).n),
    };
  }
  /* cotizó 40 cajas personalizadas → «agrega 40 con la Plata que digan Grupo Norte» */
  const deEsas =
    vista0 &&
    esCaja(vista0.id) &&
    !p.pregunta &&
    l.length == 1 &&
    METAL.includes(l[0].id) &&
    !l[0].quita &&
    /^(?:(?:ok|va|si|pues|y|agrega\w*|dame|quiero|ponme|mandame|,) )*(\d+) con (?:la |el )?(?:de )?@\w+(?: ?,? (?:y )?(?:con )?texto § ?\d+)?$/.exec(
      p.x,
    );
  if (deEsas && +deEsas[1] <= TOPE) {
    const n = +deEsas[1];
    return agrega(p, [
      {
        ...uno(p.texto ? 'pers' : vista0.id, n),
        botellas: Array(n).fill(l[0].id),
        textos: p.texto ? Array(n).fill(p.texto) : [],
      },
    ]);
  }
  /* cotizó 12 cajas (o una con su nombre) → «con Plata todas» */
  if (
    vista0 &&
    esCaja(vista0.id) &&
    antes.renglones.length == 1 &&
    (vista0.n > 1 || (vista0.textos || []).length) &&
    !(vista0.botellas || []).length &&
    !p.pregunta &&
    l.length == 1 &&
    METAL.includes(l[0].id) &&
    !l[0].quita &&
    /^(?:(?:ok|va|si|pues|y|todas|que sean|quiero|,) )*(?:con|de) (?:la )?(?:de )?@\w+(?: (?:todas|cada 1|para todas|en todas))?$/.test(
      p.x,
    )
  )
    return agrega(p, [{ ...vista0, botellas: Array(vista0.n).fill(l[0].id) }]);
  /* cotizó 12 cajas con el nombre de la empresa → «Constructora Halcón» */
  if (
    vista0 &&
    vista0.id == 'pers' &&
    vista0.n > 1 &&
    antes.renglones.length == 1 &&
    !(vista0.textos || []).length &&
    !l.length &&
    !p.pregunta &&
    !p.ciudad &&
    !p.sueltas &&
    /^[^\p{L}]*\p{Lu}[\p{L}\d.&'’ ]{2,40}[.!\s]*$/u.test(orig) &&
    pareceNombre(orig.trim()) != 'no'
  ) {
    const dice = p.texto || orig.trim().replace(/[.!]+$/, '');
    hilo = { renglones: [{ ...vista0, textos: Array(vista0.n).fill(dice) }], cotizo: true };
    if ((vista0.botellas || []).length) return agrega(p, hilo.renglones);
    return {
      t: [
        `${vista0.n} cajas personalizadas, todas con «${esc(dice)}»: ${$(vista0.n * producto('pers').$ + N.envio)} con envío. ¿Con cuál botella?`,
      ],
      q: METAL.map((k) => `Con ${producto(k).n} todas`),
    };
  }
  /* viendo la caja → «¿y puedo escoger la Oro?» */
  if (
    vista0 &&
    esCaja(vista0.id) &&
    antes.renglones.length == 1 &&
    p.pregunta &&
    l.length == 1 &&
    METAL.includes(l[0].id) &&
    /\b(?:escog\w*|eleg\w*|elij\w*|ser|poner\w*|pedir\w*|venir|llevar|traer|con)\b/.test(s) &&
    !/\bcuanto|precio|cuesta\b/.test(s)
  ) {
    hilo = { renglones: [{ ...vista0, botellas: Array(vista0.n).fill(l[0].id) }], cotizo: true };
    return {
      t: [
        `Sí, la ${producto(vista0.id).n.toLowerCase()} va con la botella que tú elijas, también la ${producto(l[0].id).n}. Cuesta lo mismo: ${px(producto(vista0.id))}.`,
      ],
      q: [`Quiero 1 ${producto(vista0.id).n.toLowerCase()} con ${producto(l[0].id).n}`, '¿Qué trae la caja?'],
    };
  }
  /* viendo la Oro → «¿y si compro la caja con esa misma?» */
  if (
    vista0 &&
    METAL.includes(vista0.id) &&
    l.length == 1 &&
    esCaja(l[0].id) &&
    !l[0].botellas.length &&
    !l[0].quita &&
    /\bcon es[ae]\b/.test(s)
  )
    l[0].botellas = Array(Math.min(l[0].n, TOPE)).fill(vista0.id);
  /* «¿de qué es el llavero?» → «¿los puedo comprar aparte?» */
  if (ultimoTema == 'contenido' && !l.length && p.pregunta && /\b(?:aparte|por separado|suelt[ao]s?)\b/.test(s))
    return R.contenido('llavero aparte', p);
  /* «¿son caballitos de vidrio?» → «¿cuántos trae?» */
  if (ultimoTema == 'contenido' && /^(?:y )?cuant[oa]s (?:trae|traen|son|vienen|incluye|incluyen|lleva)$/.test(s)) {
    c.tema = 'contenido';
    return R.contenido('caballitos', p);
  }
  /* «¿la personalizada tarda más?» → «¿cuánto más?» */
  if (/^(?:y )?(?:como )?cuanto mas$/.test(s) && ultimoTema == 'entrega')
    return R.entrega('personalizada tarda mas', p);
  /* lleva 2 Plata y 1 Oro → «al revés» */
  const dosEd = METAL.filter((k) => Pedido.cuenta(k));
  if (
    /^(?:(?:no|es|era|mejor|digo|perdon|,) )*(?:al ?reves|viceversa)$/.test(s) &&
    dosEd.length == 2 &&
    !Pedido.cajas.length
  ) {
    const [a, b] = dosEd.map((k) => Pedido.cuenta(k));
    Pedido.pon(dosEd[0], b);
    Pedido.pon(dosEd[1], a);
    return cierra(`Listo, al revés: ${b} × ${producto(dosEd[0]).n} y ${a} × ${producto(dosEd[1]).n}.`);
  }
  /* «súmale otra» → «no, de oro»: cambia la que acaba de sumar, no todas */
  const deOtra =
    antes.sumo &&
    (antes.sumo.sinDecir
      ? /^(?:(?:no|perdon|digo|mejor|pero|y|,) )*(?:(?:que|sea|esa|esta|la|ese|otra|de|con|era|es) )*@(plata|oro|rosa)$/
      : /^(?:(?:no|perdon|digo|mejor|pero|,) )+(?:(?:que|sea|esa|la|otra|de|con|era|es) )*@(plata|oro|rosa)$/
    ).exec(p.x);
  if (deOtra && deOtra[1] != antes.sumo.id && !p.pregunta) {
    const { id, n } = antes.sumo;
    Pedido.pon(id, Pedido.cuenta(id) - n);
    Pedido.pon(deOtra[1], Pedido.cuenta(deOtra[1]) + n);
    return cierra(`Cambié ${n} × ${producto(id).n} por ${n} × ${producto(deOtra[1]).n}.`);
  }
  /* las cajas ya van con Oro → «con oro» */
  const conEsa = /^(?:(?:si|ok|va|,) )*con (?:la )?(?:de )?@(plata|oro|rosa)$/.exec(p.x);
  if (conEsa && !antes.renglones && Pedido.cajas.length && Pedido.cajas.every((c) => c.botella == conEsa[1]))
    return {
      t: [`Así va: ${Pedido.cajas.length > 1 ? 'tus cajas llevan' : 'tu caja lleva'} la ${producto(conEsa[1]).n}.`],
      c: ['pedido'],
      q: [],
    };
  /* se le ofreció la personalizada → «¿cuánto más es?» */
  if (antes.propone && !l.length && p.pregunta && /\bcuanto\b/.test(s)) {
    hilo = antes;
    const mas = producto('pers').$ - producto('caja').$;
    return {
      t: [`Son ${$(mas)} más: tu pedido quedaría en <b>${$(Pedido.total() + mas)}</b> con envío. ¿La cambio?`],
      q: ['Sí, cámbiala', 'Déjala así'],
    };
  }
  /* «quiero mandar 2 botellas a mi hermano a Tijuana y 1 a mi casa» */
  const reparto2 =
    !l.length &&
    !Pedido.piezas() &&
    /^(?:(?:quiero|quisiera|necesito|ocupo|para) .*?)?\b(\d{1,2})(?: botellas?| piezas?| mezcales)? (?:a|para) .*\by (\d{1,2}) (?:a|para) /.exec(
      p.x,
    );
  if (reparto2 && !p.pregunta) {
    const n = [+reparto2[1], +reparto2[2]];
    hilo = { partes: n };
    return {
      t: [`Son ${n[0] + n[1]} botellas: ${n[0]} y ${n[1]}. ¿De cuáles?`, p.varias ? DOS_CIUDADES() : ''],
      q: [
        ['oro', 'plata'],
        ['plata', 'oro'],
        ['oro', 'rosa'],
      ].map(([a, b]) => `${n[0]} ${producto(a).n} y ${n[1]} ${producto(b).n}`),
    };
  }
  /* lleva 10 → «¿y si son 12?» */
  const masDe = Pedido.piezas() > 1 && !l.length && /^y si (?:son|fueran|serian|llevo|quiero) (\d{1,2})$/.exec(p.x);
  if (masDe && +masDe[1] > Pedido.piezas() && METAL.filter((k) => Pedido.cuenta(k)).length > 1) {
    const faltan = +masDe[1] - Pedido.piezas();
    hilo = { sueltas: faltan };
    return {
      t: [`Llevas ${Pedido.piezas()}. ¿De cuál ${faltan > 1 ? `agrego las otras ${faltan}` : 'agrego la otra'}?`],
      q: METAL.map((k) => `Agrega ${faltan} ${producto(k).n}`),
    };
  }
  /* «serían 12 y 12» */
  const partes = !l.length && /^(?:(?:serian|son|quiero|van|mejor|,) )*(\d{1,2}) y (\d{1,2})$/.exec(p.x);
  if (partes && !Pedido.piezas()) {
    const [a, b] = [+partes[1], +partes[2]];
    hilo = { partes: [a, b] };
    return {
      t: [`¿${a} y ${b} de cuáles?`],
      q: [
        ['oro', 'plata'],
        ['oro', 'rosa'],
        ['plata', 'rosa'],
      ].map(([x, z]) => `${a} ${producto(x).n} y ${b} ${producto(z).n}`),
    };
  }
  /* «¿me das 2 cajas de esas?», viendo la personalizada */
  if (
    antes.renglones &&
    antes.renglones.length == 1 &&
    antes.renglones[0].id == 'pers' &&
    l.length == 1 &&
    l[0].id == 'caja' &&
    /\b(?:de|como) es[ao]s?\b|\biguales\b/.test(s)
  )
    l[0].id = 'pers';
  /* «y una para mi comadre Lety con plata», después de una caja */
  /* «agrega "Tío Memo" con oro», cuando ya lleva cajas con nombre */
  if (
    p.textos.length == 1 &&
    !p.pregunta &&
    Pedido.cuenta('pers') &&
    l.length == 1 &&
    METAL.includes(l[0].id) &&
    l[0].n == 1 &&
    !l[0].quita &&
    /\b(?:agreg\w*|sum[ae]\w*|otra|tambien|anad\w*|falta)\b/.test(s)
  )
    return agrega(p, [{ ...uno('pers'), botellas: [l[0].id], textos: [p.textos[0]] }]);
  const suyo = p.persona || (/(?<!\p{L})para\s+(\p{Lu}\p{L}+(?:\s+\p{Lu}\p{L}+)*)/u.exec(orig) || [])[1];
  if (
    suyo &&
    !esLugar(suyo) &&
    !p.pregunta &&
    esCaja(Pedido.ultimo) &&
    l.length == 1 &&
    METAL.includes(l[0].id) &&
    l[0].n == 1 &&
    !l[0].quita &&
    /^(?:(?:y|tambien|agrega\w*|suma\w*|quiero|,) )*(?:otra|una) para\b.*\bcon\b/.test(s)
  ) {
    const tipo = Pedido.ultimo,
      r = agrega(p, [{ ...uno(tipo), botellas: [l[0].id], textos: tipo == 'pers' ? [suyo] : [] }]);
    if (tipo == 'caja') Pedido.cajas[Pedido.cajas.length - 1].para = suyo;
    return r;
  }
}

/* se le propuso algo con precio y contestó */
function respondePropuesta(c) {
  const { orig, p, s, l, antes, claro } = c;
  if (antes.mismoTexto && Pedido.cuenta('caja') > 1 && !l.length && !p.pregunta && !p.ciudad) {
    const dice = p.texto || orig.trim().replace(/[.!]+$/, '');
    if (dice.length < 60 && pareceNombre(dice) != 'no') return subeConNombre(Array(Pedido.cuenta('caja')).fill(dice));
  }
  /* «¿y si las quiero en caja?» → «no, puras botellas» */
  if (
    Pedido.piezas() &&
    !p.pregunta &&
    !Pedido.cajas.length &&
    /^(?:(?:no|mejor|ok|va|,) )*(?:puras|solo|nomas|nada mas|solamente) (?:las )?botellas?$/.test(s)
  )
    return { t: ['Va, puras botellas. Así queda tu pedido.'], c: ['pedido'], q: [] };
  /* «no, déjalas con nombre» */
  if (
    Pedido.cuenta('pers') &&
    !p.pregunta &&
    !l.length &&
    /^(?:(?:no|mejor|ok|va|,) )*dejal[ao]s? (?:asi )?con (?:el |su |los )?nombres?$/.test(s)
  )
    return { t: ['Va, se queda con nombre.'], c: ['pedido'], q: [] };
  /* con su presupuesto le di una lista → «la segunda opción» */
  if (antes.opciones && !l.length && !p.pregunta) {
    const m = /\b(?:la|el|opcion|numero) ?(primera|segunda|tercera|cuarta|quinta|ultima|[1-5])\b/.exec(numeros(s));
    const k = m && (/\d/.test(m[1]) ? +m[1] - 1 : ['primera', 'segunda', 'tercera', 'cuarta', 'quinta'].indexOf(m[1]));
    const cual = m && antes.opciones[m[1] == 'ultima' ? antes.opciones.length - 1 : k];
    if (cual) return agrega(p, cual);
  }
  if (
    antes.dosNombres &&
    Pedido.cajas.length == 1 &&
    !p.pregunta &&
    !l.length &&
    parteNombres(orig).length > 1 &&
    parteNombres(orig).every((x) => /^\p{Lu}/u.test(x))
  ) {
    Pedido.cajas[0].texto = orig
      .trim()
      .replace(/[.!]+$/, '')
      .slice(0, LETRAS);
    return cierra(`Listo, la caja dice «${esc(Pedido.cajas[0].texto)}».`);
  }
  /* «Salud, compadre, Rogelio» → «mejor nomás el nombre» */
  if (
    antes.soloEso &&
    !p.pregunta &&
    !l.length &&
    Pedido.cajas.includes(antes.enEsa) &&
    /\b(?:solo|nomas|nada mas|unicamente)\b.*\b(?:nombre|eso|ese)\b/.test(s)
  ) {
    antes.enEsa.texto = antes.soloEso;
    return cierra(`Listo, la caja dice solo «${esc(antes.soloEso)}».`);
  }
  /* «¿le caben dos renglones?» → «Jubilación 2027» */
  const conTextoYa = Pedido.cajas.filter((c) => c.texto);
  if (antes.otroRenglon && conTextoYa.length == 1 && !p.pregunta && !l.length && !p.ciudad) {
    const mas = (p.texto || orig.trim().replace(/[.!]+$/, '')).slice(0, 40);
    if (/^(?:\p{Lu}|\d)/u.test(mas) && !FRENA.test(s)) {
      p.fecha = undefined;
      conTextoYa[0].texto = `${conTextoYa[0].texto}, ${mas}`.slice(0, LETRAS);
      hilo = { soloEso: mas, enEsa: conTextoYa[0] };
      return cierra(`Listo, la caja ahora dice «${esc(conTextoYa[0].texto)}».`);
    }
  }
  /* quitó algo y se arrepiente: «siempre sí ponla» */
  if (recienCambio && anterior && !p.pregunta && !l.length && /^(?:(?:no|ay|mejor|,) )*siempre si\b.{0,20}$/.test(s)) {
    Pedido.restaura(anterior);
    anterior = null;
    recienCambio = false;
    return cierra('Listo, tu pedido quedó como estaba.');
  }
  /* 2 cajas → «que diga Ana» → ¿en las dos o en una? */
  if (antes.cuantasDicen && Pedido.cuenta('caja') > 1 && !p.pregunta) {
    if (/\b(?:solo|nomas|nada mas|una|1)\b/.test(s) && !/\bcada\b/.test(s) && !l.length)
      return subeConNombre([antes.cuantasDicen]);
    if (/\b(?:dos|2|ambas|todas|cada una|si|va|ok)\b/.test(s) && !l.length && !FRENA.test(s))
      return subeConNombre(Array(Pedido.cuenta('caja')).fill(antes.cuantasDicen));
  }
  /* se le propusieron cajas con nombre → «todas de oro» */
  if (antes.orden && antes.cajas && !p.pregunta && l.length == 1 && METAL.includes(l[0].id) && !l[0].quita) {
    contesta(antes.orden, limpia(antes.orden));
    Pedido.sinBotella().forEach((c) => (c.botella = l[0].id));
    return tarjetaPedido([`Agregué ${antes.cajas} × ${producto('pers').n} con ${producto(l[0].id).n}.`], p);
  }
  if (antes.orden && antes.cajas && /\bsin (?:nombre|letras|texto)/.test(s)) {
    const n = antes.cajas,
      cuesta = producto('caja').$ * n;
    hilo = { orden: `${n} cajas de regalo` };
    return {
      t: [`Sin nombre son ${n} cajas de regalo: ${$(cuesta)}, más ${$(N.envio)} de envío. ¿Las agrego?`],
      q: [`Quiero ${n} cajas de regalo`, 'Déjalo así'],
    };
  }
  if (
    antes.accion &&
    !p.pregunta &&
    !l.length &&
    (['si', 'va'].includes(acepta(p)) || /\bcambial/.test(s)) &&
    !FRENA.test(s)
  )
    return cierra(antes.accion());
  /* se le ofreció cambiar sus cajas por personalizadas, con los nombres que dijo */
  if (antes.nombres && !p.pregunta) {
    const van = antes.nombres.every((x) => ` ${s} `.includes(` ${limpia(x)} `));
    /* «la de Moni mejor en rosa», «la del abuelo con rosa y las otras con oro»: ya las da por hechas */
    const yaLasNombra =
      l.length &&
      l.every((r) => METAL.includes(r.id)) &&
      antes.nombres.some((x) => ` ${s} `.includes(` ${limpia(x)} `));
    if (yaLasNombra) {
      const foto = Pedido.foto();
      Pedido.cajas
        .filter((x) => !x.texto)
        .forEach((x, i) => antes.nombres[i] && Object.assign(x, { tipo: 'pers', texto: antes.nombres[i] }));
      const hizo = cambioDirecto(p, orig) || cambia(p, orig);
      if (Array.isArray(hizo)) return tarjetaPedido(hizo, p);
      Pedido.restaura(foto);
    }
    if (van || /^(?:(?:si|va|ok|dale|sale|claro|perfecto|esta bien|de acuerdo|por favor) ?,? ?)+$|\bcambial/.test(s)) {
      Pedido.cajas
        .filter((c) => !c.texto)
        .forEach((c, i) => antes.nombres[i] && Object.assign(c, { tipo: 'pers', texto: antes.nombres[i] }));
      if (!van || !l.length)
        return cierra(`Listo, cada caja con su nombre: ${juntaY(antes.nombres.map((x) => `«${esc(x)}»`))}.`);
    }
  }
  /* «y si agrego una caja, ¿cuánto?» → «va» */
  if (
    antes.orden &&
    ((['si', 'va'].includes(acepta(p)) && !/^(?:pon|grab|escrib)\w* \w+ a \w+/.test(s)) ||
      /^(?:(?:va|si|ok|dale|sale|claro|por favor|mejor|,) )*(?:cambi|haz|pon|agreg|quit|sum)(?:a|e)?(?:me|le)?(?:l[ao]s?)?(?: asi| por favor| porfa| pues)?$/.test(
        s,
      ))
  )
    return contesta(antes.orden, limpia(antes.orden));
}

/* esperar, quejarse, pedir una foto: platica, no compra */
function platicaAntes(c) {
  const { orig, p, s, l, tm, antes } = c;
  /* «mándalo a nombre de Iván» */
  if (p.nombre && Pedido.piezas() && /^(?:(?:ok|si|va|,) )*(?:mand|envi|pon|qued)\w*$/.test(p.x))
    return cierra(`Anotado, a nombre de ${esc(p.nombre)}.`);
  /* esperar, quejarse, pedir una foto: platica, no compra */
  if (!(p.ciudad && l.length) && !(antes.texto && pareceNombre(orig.trim()) == 'si')) {
    const r = charla(ANTES, p, orig);
    if (r) {
      if (!Object.keys(hilo).length && (antes.texto || antes.cotizo)) hilo = antes;
      return r;
    }
  }
  /* «¿con cuál botella me la recomiendas?» → «va con esa» */
  if (
    antes.sugiere &&
    Pedido.sinBotella().length &&
    !p.pregunta &&
    !l.length &&
    !FRENA.test(s) &&
    (DICE_SI.test(s) || /\bes[ae]\b|\bque (?:tu )?(?:digas|quieras|sea|prefieras|recomiendes)\b/.test(s))
  ) {
    Pedido.sinBotella().forEach((c) => (c.botella = antes.sugiere));
    return cierra(`Listo, va con la ${producto(antes.sugiere).n}.`);
  }
  /* «una en caja», con dos ediciones en el pedido */
  const enCajaCual =
    p.x.match(/^(?:(?:y|pero|mejor|pon|quiero|,) )*(\d+) en (?:su |1 )?@(caja|pers)$/) ||
    p.x.match(/^(?:(?:y|pero|,) )*a (1) (?:de ellas )?(?:le |me )?(?:pon|agreg|quier)\w* (?:1 |la |su )?@(caja|pers)$/);
  const sueltas_ = METAL.filter((k) => Pedido.cuenta(k));
  if (enCajaCual && sueltas_.length > 1 && !Pedido.cajas.length && +enCajaCual[1] < Pedido.piezas())
    return {
      t: ['¿Cuál va en caja?'],
      q: sueltas_.map(
        (k) => `Pon una ${producto(k).n} en ${enCajaCual[2] == 'pers' ? 'caja personalizada' : 'caja de regalo'}`,
      ),
    };
  /* «2 botellas, una para mi hermano» → «y la mía plata» */
  const suyaSola =
    (antes.partes ? antes.partes.length == l.length : antes.sueltas && l.length == 1) &&
    l.every((r) => METAL.includes(r.id)) &&
    METAL.includes(l[0].id) &&
    !l[0].quita &&
    !p.pregunta &&
    /\bl[ao]s? mi[ao]s?\b/.test(s);
  if (p.dudoso && !suyaSola) return platicaDeProducto(p, tm, antes);
}

/* «mitad y mitad», «media botella», «quisiera cotizar 40 cajas» */
function mitadYMitad(c) {
  const { p, s, l, antes, precio } = c;
  if (p.mitades && !p.pregunta) {
    hilo = antes;
    return {
      t: ['¿Cuántas botellas serían en total? Con eso saco la mitad de cada una.'],
      q: ['6 botellas', '10 botellas'],
    };
  }
  if (
    p.cero &&
    !p.sobra.filter((w) => w != 'media' && w != 'copeo' && w != 'copas').length &&
    !p.pregunta &&
    !l.some((r) => r.claro)
  )
    return { t: ['Vendemos botellas completas de 750 ml, de una en adelante. ¿Cuántas quieres?'], c: ['precios'] };

  /* «quisiera cotizar 40 cajas para una boda»: hace la cuenta, no la agrega */
  if (l.length && l.every((r) => !r.quita && r.n <= TOPE) && /\bcotiz\w*|\bpresupuesto\b/.test(s)) {
    const r = cotiza(p);
    if (p.fecha) r.t.push(alcanza(p.fecha, s));
    if (l.reduce((a, q) => a + q.n, 0) > 5) r.t.push(`Precio por volumen: ${dato('mayoreo', 'precio por volumen')}.`);
    return r;
  }
  /* «¿mitad Oro Rosa y mitad Plata?», con las cajas que ya lleva */
  const mitades = p.mitades && [...p.x.matchAll(/@(plata|oro|rosa)/g)].map((m) => m[1]);
  const [visto1] = antes.renglones || [];
  if (mitades && mitades.length == 2 && !Pedido.piezas() && visto1 && visto1.n > 1) {
    const a = Math.ceil(visto1.n / 2),
      van = Array.from({ length: visto1.n }, (_, i) => mitades[i < a ? 0 : 1]);
    const r = cotiza({
      ...p,
      renglones: esCaja(visto1.id)
        ? [{ ...visto1, botellas: van }]
        : [uno(mitades[0], a), uno(mitades[1], visto1.n - a)],
    });
    if (esCaja(visto1.id)) {
      r.t.unshift(
        `Sí: ${a} con ${producto(mitades[0]).n} y ${visto1.n - a} con ${producto(mitades[1]).n}. El precio es el mismo.`,
      );
      r.q = [`Sí, agrégalas`, '¿Cómo se paga?'];
    }
    return r;
  }
  const deCuantas = Pedido.cajas.length ? Pedido.cajas.length : Pedido.piezas();
  if (
    mitades &&
    mitades.length == 2 &&
    deCuantas > 1 &&
    !(Pedido.cajas.length && Pedido.cajas.length != Pedido.piezas())
  ) {
    const a = Math.ceil(deCuantas / 2),
      b = deCuantas - a;
    if (p.pregunta) {
      hilo = { orden: `mitad ${producto(mitades[0]).n} y mitad ${producto(mitades[1]).n}` };
      return {
        t: [`Sí: ${a} con ${producto(mitades[0]).n} y ${b} con ${producto(mitades[1]).n}. ¿Las cambio?`],
        q: ['Sí, cámbialas', 'Déjalas así'],
      };
    }
    if (Pedido.cajas.length) Pedido.cajas.forEach((c, i) => (c.botella = mitades[i < a ? 0 : 1]));
    else {
      METAL.forEach((k) => Pedido.pon(k, 0));
      Pedido.pon(mitades[0], a);
      Pedido.pon(mitades[1], b);
    }
    return cierra(`Listo: ${a} con ${producto(mitades[0]).n} y ${b} con ${producto(mitades[1]).n}.`);
  }
}

/* preguntas sobre lo que lleva o podría llevar: «¿y si quito una?», «¿le cabe…?» */
function preguntaDelPedido(c) {
  const { orig, p, s, l, tm, antes, precio } = c;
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
    if (/@|\d/.test(p.x)) hilo = { orden };
    return {
      t: ['Claro, hasta que mandes tu pedido puedes cambiar lo que quieras.'],
      c: ['pedido'],
      q: /@|\d/.test(p.x) ? [orden] : [],
    };
  }

  /* «¿puedo cambiarla a personalizada después?» */
  if (
    p.pregunta &&
    Pedido.cuenta('caja') == 1 &&
    !Pedido.cuenta('pers') &&
    !p.textos.length &&
    /\bcambi\w*(?:l[ao])? .*@pers\b/.test(p.x)
  ) {
    const suya = Pedido.cajas.find((x) => x.tipo == 'caja');
    hilo = { propone: true, pide: true };
    return {
      t: [
        `Sí, aquí mismo y cuando quieras antes de mandar tu pedido: son ${$(producto('pers').$ - producto('caja').$)} más. ¿La cambio ya?${suya.para ? ` Podría decir «${esc(suya.para)}».` : ''}`,
      ],
      q: ['Cambia la caja por personalizada', 'Déjala así'],
    };
  }
  /* lleva 20 botellas → «¿y si las quiero en caja?» */
  const sueltas_ = METAL.reduce((n, k) => n + Pedido.cuenta(k), 0);
  if (
    p.pregunta &&
    sueltas_ > 1 &&
    !Pedido.cajas.length &&
    l.length == 1 &&
    esCaja(l[0].id) &&
    !l[0].claro &&
    !p.textos.length &&
    /\b(?:las|los|todas|todos) (?:quiero |pongo |mando |llevo |pido |quisiera )?(?:todas )?(?:en|con) (?:su |1 )?@(?:caja|pers)\b/.test(
      p.x,
    )
  ) {
    const q = producto(l[0].id);
    hilo = { orden: 'Ponlas todas en cajas' };
    return {
      t: [
        `Las ${sueltas_}, cada una en su ${q.n.toLowerCase()}: ${$(sueltas_ * q.$ + N.envio)} con envío. Así como van son ${$(Pedido.total())}. ¿Las paso a caja?`,
      ],
      q: ['Ponlas todas en cajas', 'Déjalas así'],
    };
  }
  /* «¿me das el total con envío a Toluca?» */
  if (
    p.pregunta &&
    p.ciudad &&
    Pedido.piezas() &&
    !l.length &&
    !p.textos.length &&
    /\btotal\b|\bcuanto (?:seria|es|sale|queda|quedaria) todo\b/.test(s) &&
    !/\btotal de (?:cajas|botellas|piezas)\b/.test(s)
  )
    return cierra(`Anotado: va a ${esc(p.ciudad)}.`);
  /* la caja dice «Don Eusebio» → «¿puede decir también 70 años?» */
  const suTexto = Pedido.cajas.filter((c) => c.texto);
  const tambien =
    p.pregunta &&
    suTexto.length == 1 &&
    /(?<!\p{L})(?:decir|diga|poner\p{L}*|agregar\p{L}*|llevar|pong\p{L}*|grab\p{L}*)(?!\p{L}).*?(?:tambi[eé]n|adem[aá]s)\s+([\p{L}\d][^?]{1,30}?)[\s?]*$/iu.exec(
      orig,
    );
  if (tambien && !l.length && !/^(?:la|el|una?|su|mi|algo|otr[ao]|m[aá]s|de|en)(?!\p{L})/iu.test(tambien[1])) {
    const [caja] = suTexto,
      queda = `${caja.texto}, ${tambien[1]}`.slice(0, LETRAS);
    hilo = {
      accion: () => {
        caja.texto = queda;
        return `Listo, la caja dice «${esc(queda)}».`;
      },
    };
    return { t: [`Sí. Quedaría «${esc(queda)}». ¿Lo dejo así?`], q: ['Sí, así', 'No, como estaba'] };
  }
  /* «¿los textos quedaron bien?», «¿cómo quedaron los nombres?» */
  if (
    p.pregunta &&
    suTexto.length &&
    !l.length &&
    !p.textos.length &&
    /\b(?:textos?|nombres?|letras|ortografia)\b.*\b(?:bien|quedar\w*|quedo|correct\w*|van)\b|\b(?:como|asi) (?:quedaron|quedo|van|va)\b.*\b(?:textos?|nombres?|letras)\b/.test(
      s,
    )
  )
    return {
      t: [
        `Se graba${suTexto.length > 1 ? 'n' : ''} tal como se lee: ${juntaY([...new Set(suTexto.map((x) => `«${esc(x.texto)}»`))])}. Revisa acentos y mayúsculas.`,
      ],
      c: ['pedido'],
      q: [],
    };
  /* «¿cuánto me ahorro si van sin nombre?» */
  const conNombre_ = Pedido.cuenta('pers');
  if (
    p.pregunta &&
    conNombre_ &&
    !l.length &&
    /\bsin (?:nombres?|letras|personalizar)\b/.test(s) &&
    /\b(?:cuanto|ahorr\w*|menos|baja|sale)\b/.test(s)
  ) {
    const mas = producto('pers').$ - producto('caja').$;
    return {
      t: [
        `Sin nombre son ${$(mas)} menos por caja${conNombre_ > 1 ? `, ${$(mas * conNombre_)} en total` : ''}: tu pedido quedaría en ${$(Pedido.total() - mas * conNombre_)} con envío. Por ahora sigue igual.`,
      ],
      q: ['Déjalas con nombre', 'Mejor sin nombre'],
    };
  }
  /* la caja dice «Salud, compadre» → «¿le puedes poner también su nombre?» */
  if (
    p.pregunta &&
    suTexto.length == 1 &&
    Pedido.cajas.length == 1 &&
    !l.length &&
    !p.textos.length &&
    /\btambien\b.*\bnombre\b|\bnombre\b.*\btambien\b/.test(s)
  ) {
    hilo = { otroRenglon: true };
    return { t: [`Sí, junto a «${esc(suTexto[0].texto)}». ¿Qué nombre va?`], q: [] };
  }
  /* la caja dice «Ernesto» → «¿y si quiero dos nombres?» */
  if (
    p.pregunta &&
    Pedido.cajas.length == 1 &&
    Pedido.cajas[0].tipo == 'pers' &&
    !l.length &&
    !p.textos.length &&
    /\b(?:dos|2|mas|varios|otro) nombres?\b/.test(s)
  ) {
    hilo = { dosNombres: true };
    return {
      t: [
        `Los dos caben en la misma caja, por ejemplo «Ernesto y Sofía» (largo máximo: ${dato('maxLetras', 'cuántas letras caben')}), o una caja para cada quien: otros ${$(producto('pers').$)}. ¿Qué nombres van?`,
      ],
      q: ['Ver mi pedido'],
    };
  }
  /* lleva una caja → «¿la caja puede decir "70 años"?»: es la suya, no otra */
  if (
    p.pregunta &&
    p.textos.length == 1 &&
    l.length == 1 &&
    esCaja(l[0].id) &&
    /(?:^|[^\d] ?)(?:la|mi|esa|esta) @(?:caja|pers)\b/.test(p.x) &&
    Pedido.cuenta('caja') == 1 &&
    !Pedido.cuenta('pers')
  ) {
    hilo = { propone: true, dice: p.textos[0] };
    return {
      t: [
        `Sí, en la caja personalizada, ${px(producto('pers'))}: son ${$(producto('pers').$ - producto('caja').$)} más y diría «${esc(p.textos[0])}». ¿Cambio la tuya?`,
      ],
      q: [`Cambia la caja por personalizada que diga "${p.textos[0]}"`, 'Déjala así'],
    };
  }
  /* lleva una caja sin nombre → «¿y con nombre?», «¿cuánto sale personalizada?»: es la suya */
  if (
    (p.pregunta || precio) &&
    !p.textos.length &&
    Pedido.cuenta('caja') == 1 &&
    !Pedido.cuenta('pers') &&
    /^(?:(?:y|si|va|es|fuera|sale|la quiero|lleva|cuanto|mas|cuesta|seria|queda|vale|sube|cuanto (?:mas )?(?:es|sale|cuesta)) )*(?:1 |la )?(?:@pers|con (?:el |su |mi |un )?nombre|con (?:mis |sus )?(?:letras|iniciales)|grabad[ao])$/.test(
      p.x,
    )
  ) {
    const mas = producto('pers').$ - producto('caja').$;
    hilo = { propone: true, pide: true };
    return {
      t: [
        `Con nombre son ${$(mas)} más: tu caja pasa de ${$(producto('caja').$)} a ${px(producto('pers'))} y tu pedido queda en ${$(Pedido.total() + mas)} con envío. ¿La cambio?`,
      ],
      q: ['Cambia la caja por personalizada', 'Déjala así'],
    };
  }
  /* «¿cuánto cuesta otra igual pero con Oro?» */
  if (
    (p.pregunta || precio) &&
    Pedido.cajas.length == 1 &&
    /\botr[ao] (?:caja )?(?:igual|asi|como esa)\b/.test(s) &&
    l.length < 2 &&
    l.every((r) => METAL.includes(r.id))
  ) {
    const suya = Pedido.cajas[0];
    return cotiza({
      ...p,
      renglones: [{ ...uno(suya.tipo), botellas: [l.length ? l[0].id : suya.botella].filter(Boolean) }],
    });
  }
  /* «son 80 invitados» → «¿en cuánto me saldría todo de plata?» */
  if (cuantosSon > 15 && precio && l.length == 1 && METAL.includes(l[0].id) && /\btod[ao]s?\b/.test(s)) {
    const q = producto(l[0].id),
      cuantas = [1, 2].map((k) => Math.ceil((cuantosSon * k) / 16)).filter((n) => n <= TOPE);
    if (cuantas.length) {
      hilo = { renglones: [uno(q.id, cuantas[0])], cotizo: true };
      return {
        t: [
          `Para ${cuantosSon} personas, todo de ${q.n} y con envío:`,
          lista(
            ...cuantas.map(
              (n, i) =>
                `${n} botellas, ${i ? 'dos caballitos' : 'un caballito'} por persona: <b>${$(n * q.$ + N.envio)}</b>`,
            ),
          ),
          `Precio por volumen: ${dato('mayoreo', 'precio por volumen')}.`,
        ],
        q: cuantas.map((n) => `Quiero ${n} ${q.n}`),
      };
    }
  }
  /* «¿cuánto te deposito?» */
  if (
    Pedido.piezas() &&
    !l.length &&
    /^(?:(?:y|ok|va|entonces|,) )*cuanto (?:te |les |le |hay que )?(?:deposit|transfier|transfer|pag)\w*$/.test(s)
  )
    return { t: [`Tu pedido, ${conEnvio()}`, ...R.pago(s, p).t], c: ['pedido'], q: [] };
  /* «el evento es el 7 de marzo en Tequisquiapan»: es la fecha y a dónde va, no una pregunta de mayoreo */
  if (
    p.fecha &&
    !p.pregunta &&
    !l.length &&
    !p.sueltas &&
    !p.textos.length &&
    tm.length &&
    tm.every((k) => ['mayoreo', 'pedido', 'entrega', 'regalo', 'fiestas'].includes(k)) &&
    /\b(?:evento|boda|fiesta|cumple\w*|aniversario|es el|sera el)\b/.test(s)
  )
    return {
      t: [`${p.ciudad ? `Anotado: va a ${esc(p.ciudad)}. ` : ''}${alcanza(p.fecha, s)} La fecha va en tu pedido.`],
      c: [Pedido.piezas() ? 'pedido' : 'regalo'],
      q: [],
    };
  /* «¿y si lo quiero para el viernes?» */
  if (
    p.fecha &&
    p.pregunta &&
    !l.length &&
    !precio &&
    !tm.some((k) => !['pedido', 'entrega', 'regalo', 'fiestas'].includes(k))
  )
    return {
      t: [alcanza(p.fecha, s) + ' La fecha va en tu pedido.'],
      c: [Pedido.piezas() ? 'pedido' : 'precios'],
      q: [],
    };
  /* cotizó → «¿y a eso le sumas el envío?» */
  if (
    antes.cotizo &&
    !l.length &&
    !Pedido.piezas() &&
    /\b(?:suma\w*|mas|aparte|incluy\w*|incluid\w*|ya con|falta)\b.*\benvio\b/.test(s)
  )
    return cotiza({ ...p, renglones: antes.renglones });
  /* «¿cuánto es?», «total», «¿cuánto queda?» */
  if (
    Pedido.piezas() &&
    !l.length &&
    /^(?:(?:y|ok|va|entonces|bueno|en|por|,) )*(?:cuanto(?: (?:es|seria|queda|quedaria|sale|va|voy|llevo|te debo|debo|pago|serian?|me sale|me queda))?|cuanto (?:me |nos )?(?:cuesta|costaria|vale|sale|saldria|seria|es|queda) (?:por )?todo|(?:me )?(?:sale|queda) en(?: cuanto)?|cuanto (?:me )?(?:sale|queda)|(?:el |mi )?total|precio total)(?: (?:en total|todo|total|por todo|a pagar|ya|con (?:el )?envio(?: a)?))*$/.test(
      p.x,
    )
  )
    return { t: [`Tu pedido, ${conEnvio()}`], c: ['pedido'], q: [] };

  /* «¿le pueden poner Licenciada Patricia?» */
  const pondria =
    p.pregunta &&
    !l.some((r) => METAL.includes(r.id)) &&
    (/^[^\p{Lu}]*(?<!\p{L})(?:pon|grab|escrib|dig|llev|dec)\p{L}*\s+(?:que\s+diga\s+|(?:el\s+)?nombre\s+(?:de\s+)?)?["“«]?(\p{Lu}[\p{L}.]*(?:\s+(?:(?:de|del|la|y|e)\s+)*\p{Lu}[\p{L}.]*)*(?:\s+\d{1,4}(?:\s+a[ñn]os)?)?)["”»]?(?:\s+(?:a|en)\s+(?:la|mi)\s+caja)?\s*\?*\s*$/u.exec(
      orig.replace(/^\s*[¿"]?\s*\p{Lu}/u, (x) => x.toLowerCase()),
    ) || [])[1];
  if (pondria && !esLugar(pondria) && !p.ciudad && pareceNombre(pondria.replace(/\s+\d.*$/, '')) != 'no') {
    const vacia = Pedido.cajas.some((c) => c.tipo == 'pers' && !c.texto);
    if (!vacia && Pedido.cuenta('caja') == 1 && !Pedido.cuenta('pers')) {
      hilo = { propone: true, dice: pondria };
      return {
        t: [
          `Sí, en la caja personalizada, ${px(producto('pers'))}: son ${$(producto('pers').$ - producto('caja').$)} más y diría «${esc(pondria)}». ¿Cambio la tuya?`,
        ],
        q: [`Cambia la caja por personalizada que diga "${pondria}"`, 'Déjala así'],
      };
    }
    hilo = vacia ? { texto: true } : { renglones: [{ ...uno('pers'), textos: [pondria] }], cotizo: true };
    return {
      t: [
        vacia
          ? `Sí. ¿La caja dice «${esc(pondria)}»?`
          : `Sí, en la caja personalizada, ${px(producto('pers'))}: diría «${esc(pondria)}». ¿La agrego?`,
      ],
      q: vacia
        ? [`Que diga "${pondria}"`, 'Otro nombre']
        : [`Quiero una caja personalizada que diga "${pondria}"`, '¿Qué trae la caja?'],
    };
  }
  /* «¿le cabe algo como "Feliz aniversario, mi amor"?» */
  if (p.pregunta && p.textos.length == 1 && !l.length && !precio && /["“«]/.test(orig)) {
    const dice = p.textos[0],
      suya = Pedido.cajas.filter((c) => c.tipo == 'pers');
    const cual = suya.find((c) => !c.texto) || suya[suya.length - 1];
    hilo = cual
      ? {
          accion: () => {
            cual.texto = dice;
            return `Listo, la caja dice «${esc(dice)}».`;
          },
        }
      : { renglones: [{ ...uno('pers'), textos: [dice] }], cotizo: true };
    return {
      t: [
        `Largo máximo: ${dato('maxLetras', 'cuántas letras caben')}. Lo dejo escrito y te lo confirman por WhatsApp antes de grabar. ¿La caja dice «${esc(dice)}»?`,
      ],
      q: cual ? ['Sí, ponle eso', 'No, otra cosa'] : [`Quiero ${comoOrden(hilo.renglones)}`, '¿Qué trae la caja?'],
    };
  }
  /* vio la Oro → «¿cuánto con todo y envío a Tlaxcala?» */
  if (
    antes.renglones &&
    !l.length &&
    !Pedido.piezas() &&
    /\bcuanto\b|\btotal\b|\ben cuanto\b/.test(s) &&
    /\bcon (?:todo|el|su)?(?: y)? ?envio|\btotal\b|\ben total\b|\bcon todo\b|\bpuest[ao]s? en\b|\bya (?:con|puest)|cuanto (?:me )?(?:seria|es|sale|queda|saldria|quedaria)(?: todo)?(?: a| hasta| para|$)/.test(
      s,
    ) &&
    !/cuanto (?:cuesta|es|sale|cobran|vale|cobras) (?:el|de|por) (?:el )?envio/.test(s)
  )
    return cotiza({ ...p, renglones: antes.renglones });

  /* «un regalo para 15 clientes» → «¿cuánto sería en total?» */
  if (
    antes.cuantas &&
    !l.length &&
    !Pedido.piezas() &&
    /\bcuanto|\btotal|\bprecio/.test(s) &&
    !/envio|tarda|llega/.test(s)
  ) {
    const n = antes.cuantas;
    hilo = { cajas: true, cuantas: n };
    return {
      t: [
        `Para ${n}, ya con envío:`,
        lista(
          ...['caja', 'pers', 'plata', 'oro'].map(
            (k) =>
              `<b>${n} × ${k == 'oro' ? 'Oro 24K u Oro Rosa' : producto(k).n}</b>: ${$(producto(k).$ * n + N.envio)}`,
          ),
        ),
        `Precio por volumen: ${dato('mayoreo', 'precio por volumen')}.`,
      ],
      c: ['regalo'],
      q: [`${n} cajas de regalo`, `${n} cajas personalizadas`],
    };
  }
  const varias = cuentaDeVarias(p, antes);
  if (varias) return varias;

  const completa = cajasConNombre(p);
  if (completa) return completa;
  const cuenta = hipotesis(orig, p);
  if (cuenta) {
    hilo = { orden: cuenta.orden };
    /* «¿y si la caja lleva iniciales?» → «JR» */
    if (/^Cambia la caja por personalizada$/.test(cuenta.orden) && !p.textos.length)
      Object.assign(hilo, { propone: true, pide: true });
    return cuenta;
  }
  /* «compré una la semana pasada y me encantó» */
  if (!l.length && YA_COMPRO.test(orig) && !Pedido.piezas() && !p.pregunta) {
    hilo = { sueltas: 1 };
    return {
      t: ['Qué gusto que regreses. ¿Cuál fue? Te preparo otra.'],
      q: METAL.map((k) => `Quiero una ${producto(k).n}`),
    };
  }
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
}

/* dijo qué nombre va en su caja de regalo: pasa a personalizada de una vez, diciendo cuánto más es (y se puede deshacer).
   Antes se preguntaba, y si la persona seguía con otra cosa el nombre se perdía. */
function subeConNombre(nombres) {
  const mas = producto('pers').$ - producto('caja').$;
  Pedido.cajas
    .filter((x) => x.tipo == 'caja')
    .slice(0, nombres.length)
    .forEach((x, i) => Object.assign(x, { tipo: 'pers', texto: nombres[i] }));
  const dice = juntaY(nombres.map((x) => `«${esc(x)}»`));
  const iguales = nombres.length > 1 && nombres.every((x) => x == nombres[0]);
  const r = cierra(
    iguales
      ? `Listo, tus ${nombres.length} cajas dicen «${esc(nombres[0])}». Ahora son personalizadas: ${$(mas)} más cada una.`
      : nombres.length > 1
        ? `Listo, ${dice}, una por caja. Ahora son personalizadas: ${$(mas)} más cada una.`
        : `Listo, tu caja dice ${dice}. Ahora es la personalizada: ${$(mas)} más.`,
  );
  if (Pedido.sinBotella().length) r.q = METAL.map((k) => 'Con ' + producto(k).n);
  return r;
}

/* el nombre de una caja que ya lleva y que va sin nombre */
function nombreParaSuCaja(c) {
  const { orig, p, s, l } = c;
  /* «ponle nombre a la rosa: Fer» */
  const aCual =
    !p.pregunta &&
    /\b(?:nombre|letras|texto)\b.* a (?:la|el) (?:@caja )?(?:(?:de|con|que lleva) )*@(plata|oro|rosa)\b/.exec(p.x);
  const suCaja = aCual && Pedido.cajas.find((c) => c.tipo == 'caja' && c.botella == aCual[1]);
  if (suCaja) {
    const dice = p.texto || (/:\s*(\p{Lu}[\p{L} .&]{1,38}?)[.\s]*$/u.exec(p.limpio) || [])[1] || '';
    hilo = {
      accion: () => {
        Object.assign(suCaja, { tipo: 'pers', texto: dice });
        return `Listo, la caja con ${producto(suCaja.botella).n} es personalizada${dice ? ` y dice «${esc(dice)}»` : ''}.`;
      },
    };
    return {
      t: [
        `El nombre va en la caja personalizada, ${px(producto('pers'))}: son ${$(producto('pers').$ - producto('caja').$)} más. ¿Cambio la caja con ${producto(suCaja.botella).n}${dice ? ` y le pongo «${esc(dice)}»` : ''}?`,
      ],
      q: ['Sí, cámbiala', 'Déjala así'],
    };
  }
  /* «es para Memo y Lulú» → «ponle los dos nombres» */
  /* lleva una caja sin nombre → «con mi apellido» */
  if (
    !p.texto &&
    !l.length &&
    !p.pregunta &&
    Pedido.cuenta('caja') == 1 &&
    !Pedido.cuenta('pers') &&
    /^(?:(?:y|pero|quiero|la quiero|que (?:lleve|diga|vaya)|,) )*con (?:mi|el|nuestro|su) (?:apellido|nombre)s?$/.test(
      s,
    ) &&
    !paraQuien
  ) {
    hilo = { propone: true, pide: true };
    return {
      t: [
        `El nombre va en la caja personalizada, ${px(producto('pers'))}: son ${$(producto('pers').$ - producto('caja').$)} más. ¿Qué diría?`,
      ],
      q: ['Déjala así'],
    };
  }
  /* la caja dice «Los Compadres» → «pónganle también la fecha» */
  const conTexto = Pedido.cajas.filter((x) => x.texto);
  if (c.antes.fechaEnCaja && p.fechaEnCaja && conTexto.length) {
    const cual = conTexto[conTexto.length - 1];
    cual.texto += ` ${p.fechaEnCaja.trim()}`;
    return cierra(`Listo, la caja ahora dice «${esc(cual.texto)}».`);
  }
  if (
    conTexto.length == 1 &&
    !p.fecha &&
    !l.length &&
    /\b(?:pon|agreg|anad|grab|escrib)\w* (?:tambien )?(?:la )?fecha$/.test(s)
  ) {
    hilo = { fechaEnCaja: true };
    return { t: ['Va. ¿Qué fecha? Escríbela tal como quieres que quede.'], q: [] };
  }
  /* lleva 2 cajas sin nombre → «con sus nombres» */
  const lisas = Pedido.cuenta('caja');
  /* lleva 2 cajas → «las dos con el mismo nombre» → «Familia Aguirre» */
  if (
    lisas > 1 &&
    !l.length &&
    !p.texto &&
    !p.pregunta &&
    /\bmism[oa]s? (?:nombre|texto|frase|letras|leyenda)\b/.test(s)
  ) {
    hilo = { mismoTexto: true };
    return { t: ['Va, el mismo en todas. ¿Qué dice?'], q: [] };
  }
  /* ya había dicho para quién es cada una → «no, con nombre mejor» */
  const paraQuienes = Pedido.cajas.filter((c) => c.tipo == 'caja').map((c) => c.para);
  if (
    lisas > 1 &&
    !l.length &&
    !p.texto &&
    !p.pregunta &&
    paraQuienes.every((q) => q && !PARIENTE.test(limpia(q)) && /\p{Lu}/u.test(q)) && // «mi suegra» no es su nombre
    /\bcon (?:su |sus |el |los )?nombres?\b/.test(s) &&
    s.split(' ').length < 7
  )
    return subeConNombre(paraQuienes);
  if (
    lisas > 1 &&
    !l.length &&
    !p.texto &&
    !p.pregunta &&
    /^(?:(?:y|pero|va|ok|quiero|ponles?|que (?:vayan|lleven|sean)|que cada (?:una|1) (?:lleve|vaya|sea)|cada (?:una|1)|l[ao]s (?:otr[ao]s )?(?:dos|tres|2|3)|l[ao]s otr[ao]s|ambas|todas|,) )*(?:con )?(?:sus |los |el |su |un )?(?:nombres?|iniciales)(?: de cada (?:una|uno|1)| (?:en|a) cada (?:una|1)| a (?:l[ao]s (?:dos|2)|ambas|todas))?$/.test(
      s,
    ) &&
    /\bcon\b|\bpon|\bllev/.test(s)
  ) {
    hilo = { cuantas: lisas, cambiaNombres: true };
    return {
      t: [
        `Con nombre es la caja personalizada: ${$(producto('pers').$ - producto('caja').$)} más por caja, ${$((producto('pers').$ - producto('caja').$) * lisas)} en total. Dime los ${lisas} nombres, separados por comas.`,
      ],
      q: ['Déjalas así'],
    };
  }
  /* lleva 3 Oro Rosa sueltas → «los nombres son Gaby, Lore y Tania»: con nombre van en caja */
  const sinCaja = METAL.flatMap((k) => Array(Pedido.cuenta(k)).fill(k));
  if (sinCaja.length > 1 && !Pedido.cajas.length && !l.length && !p.pregunta && !p.ciudad && /\bnombres?\b/.test(s)) {
    const lista_ = /nombres?\s*(?::|son|ser[ií]an)?\s*(\p{Lu}.*?)[.!\s]*$/u.exec(orig);
    const van = p.textos.length > 1 ? p.textos : lista_ ? parteNombres(lista_[1]) : [];
    if (van.length == sinCaja.length) {
      const dicen = juntaY(van.map((x) => `«${esc(x)}»`));
      hilo = {
        accion: () => {
          sinCaja.forEach((k, i) => {
            Pedido.metela('pers', k);
            Pedido.cajas[Pedido.cajas.length - 1].texto = van[i];
          });
          return `Listo, ${dicen}, cada quien con su caja.`;
        },
      };
      return {
        t: [
          `Con nombre van en caja personalizada: ${dicen}, ${van.length} × ${$(producto('pers').$)}, ${$(van.length * producto('pers').$ + N.envio)} con envío. ¿Las paso a caja?`,
        ],
        q: ['Sí, pásalas a caja', 'Déjalas así'],
      };
    }
  }
  /* lleva 4 cajas sin nombre → «Beto, Raúl, Memo y Chano»; lleva una → «Gonzalo» */
  if (
    lisas &&
    !Pedido.cuenta('pers') &&
    !l.length &&
    !p.pregunta &&
    !p.texto &&
    !p.ciudad &&
    !p.nombre &&
    !p.fecha &&
    /^\W*(?:[Dd]on|[Dd]o[ñn]a|\p{Lu})/u.test(orig)
  ) {
    const dicen = parteNombres(orig.trim().replace(/[.!]+$/, ''));
    const soloNombres = dicen.every(
      (x) => /^\p{Lu}\p{L}+(?: (?:de |la |del )*\p{Lu}[\p{L}.]+){0,3}$/u.test(x) && pareceNombre(x) == 'si',
    );
    if (soloNombres && dicen.length > 1 && dicen.length == lisas) return subeConNombre(dicen);
    if (soloNombres && dicen.length == 1 && lisas == 1) {
      hilo = { propone: true, dice: dicen[0] };
      return {
        t: [
          `¿Le pongo «${esc(dicen[0])}» a la caja? Pasa a ser la personalizada, ${px(producto('pers'))}: son ${$(producto('pers').$ - producto('caja').$)} más.`,
        ],
        q: [`Sí, que diga "${dicen[0]}"`, 'Déjala así'],
      };
    }
  }
  /* lleva una caja sin nombre → «ponle Karla» */
  const ponle =
    lisas == 1 &&
    !Pedido.cuenta('pers') &&
    l.every((r) => r.id == 'caja' && !r.claro && !r.quita) &&
    !p.texto &&
    (/^\s*(?:(?:y|pero|mejor|entonces|bueno|s[ií]|ok)\s*,?\s+)*(?:a\s+(?:la|mi)\s+caja\s+)?(?:le\s+)?(?:p[oó]n(?:le|er|es|en|gas|gan|gale|ganle)?|gr[aá]b\p{L}*|escr[ií]b\p{L}*)\s+(\p{Lu}[\p{L}.]*(?:\s+(?:(?:de|del|la|y|e)\s+)*\p{Lu}[\p{L}.]*)*)[.!\s]*$/iu.exec(
      orig,
    ) || [])[1];
  if (ponle && /^\p{Lu}/u.test(ponle) && pareceNombre(ponle) != 'no') return subeConNombre([ponle]);
  const susNombres = /\b(?:los (?:dos|2) nombres|sus? nombres?|esos nombres|ambos nombres)\b/.test(s);
  if (susNombres && !p.texto && paraQuien && Pedido.cuenta('caja') == 1) {
    p.textos = [paraQuien];
    p.texto = paraQuien;
  }
  /* el texto de la caja, dicho aparte: «que diga Luis» */
  if (
    !p.pregunta &&
    l.every((r) => r.id == 'caja' && !r.claro && !r.quita && !r.botellas.length) &&
    Pedido.cuenta('caja') &&
    !Pedido.cuenta('pers') &&
    !/\bsin nombre/.test(s) &&
    (p.texto ||
      /\b(ponle|pon|con|lleva\w*|grab\w*) (un |el |su )?(nombre|letras)\b/.test(s) ||
      (Pedido.cuenta('caja') > 1 && !l.length && (nombresPorCaja(p.limpio, true) || []).length > 1))
  ) {
    const juntos = p.textos.length == 1 && Pedido.cuenta('caja') > 1 ? parteNombres(p.textos[0]) : p.textos;
    const dichos = (nombresPorCaja(p.limpio, true) || juntos.map((texto) => ({ texto }))).map((d) => d.texto);
    if (dichos.length > 1 && dichos.length <= Pedido.cuenta('caja')) return subeConNombre(dichos);
    const lisas = Pedido.cuenta('caja');
    /* 6 cajas iguales → «que digan Despacho Ibarra»: todas. Con dos no se adivina */
    if (
      p.texto &&
      (lisas == 1 || lisas > 2 || /\b(?:digan|lleven|todas|ambas|las (?:dos|2)|iguales|cada una)\b/.test(s))
    )
      return subeConNombre(Array(lisas).fill(p.texto));
    if (p.texto) {
      hilo = { cuantasDicen: p.texto };
      return {
        t: [
          `«${esc(p.texto)}» va en la caja personalizada: ${$(producto('pers').$ - producto('caja').$)} más por caja. ¿En las dos o solo en una?`,
        ],
        q: ['En las dos', 'Solo en una', 'Déjalas así'],
      };
    }
    hilo = { propone: true, dice: p.texto || '', pide: !p.texto };
    return {
      t: [
        `El nombre va en la caja personalizada, ${px(producto('pers'))}: son ${$(producto('pers').$ - producto('caja').$)} más. ¿Cambio la tuya?`,
      ],
      q: [`Cambia la caja por personalizada${p.texto ? ` que diga "${p.texto}"` : ''}`, 'Déjala así'],
    };
  }
}

/* cambios al pedido que ya lleva, y pedidos que no quedan claros */
function corrigePedido(c) {
  const { orig, p, s, l, tm, antes, precio, duro, pide } = c;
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
    return /\bcancel/.test(s) ? R.cancelar() : R.pedido();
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
      t: [`¿Cuántas de cada una? Son ${n} entre ${juntaY([...new Set(nombres)])}.`],
      c: ['precios'],
      q:
        nombres.length == 2 && n < 5
          ? [...Array(n - 1)].map((_, i) => `${n - 1 - i} ${nombres[0]} y ${i + 1} ${nombres[1]}`)
          : [],
    };
  }

  if (p.texto && !p.otra && !l.length && !duro && !p.pregunta) {
    if (Pedido.cuenta('pers')) return tarjetaPedido(Pedido.aplica(p), p);
    /* «con nombre cada uno: Beto, Chuy y Nacho»: es una caja por nombre */
    const varios = p.textos.length > 1 ? p.textos : parteNombres(p.texto);
    if (varios.length > 1 && (antes.cuantas == varios.length || /\bcada\b|\bel de \w+ \w+ con\b/.test(s)))
      return proponCajas(varios);
    if (/nombre|letras|iniciales|diga|caja/.test(s)) {
      if (!Object.keys(hilo).length) hilo = { renglones: [{ ...uno('pers'), textos: [p.texto] }], cotizo: true };
      return {
        t: [`Eso va en la caja personalizada, ${px(producto('pers'))}: ¿la quieres con «${esc(p.texto)}»?`],
        c: ['regalo'],
        q: [`Quiero una caja personalizada con el nombre "${p.texto}"`],
      };
    }
  }
  if (
    /^(?:(?:asi|va|si|ok|mejor|,) )*sin (?:nombre|letras|nada|texto)$/.test(s) &&
    Pedido.cuenta('caja') &&
    !Pedido.cuenta('pers')
  )
    return { t: ['Así va: la caja de regalo es sin nombre.'], c: ['pedido'], q: [] };
  /* «con los nombres de mis hijos»: falta que los diga */
  const sinNombre = Pedido.cajas.filter((c) => c.tipo == 'pers' && !c.texto).length;
  if (
    sinNombre &&
    !l.length &&
    !p.texto &&
    !p.pregunta &&
    !duro &&
    /\b(?:con|son|van|lleven?|pon\w*|quiero) .*\b(?:nombres?|iniciales|apellidos?)\b/.test(s) &&
    !/\bsin nombre/.test(s)
  ) {
    hilo = { texto: true };
    return {
      t: [
        sinNombre > 1
          ? `Va. Dime los ${sinNombre} nombres, tal como quieres que queden escritos.`
          : 'Va. Dime el nombre, tal como quieres que quede escrito.',
      ],
      q: [],
    };
  }
  /* «mejor que no diga nada» */
  if (p.sinTexto && Pedido.cuenta('pers') && !l.length)
    return {
      t: [`Sin nombre es la caja de regalo, ${px(producto('caja'))}. ¿La cambio?`],
      q: ['Cambia la caja personalizada por caja de regalo', 'Déjala así'],
    };
  /* «otra igual, pero sin nombre» */
  if (p.otra && !l.length && Pedido.ultimo == 'pers' && !p.pregunta && /\bsin (?:nombre|letras|texto)\b/.test(s)) {
    const con = Pedido.cajas.filter((c) => c.tipo == 'pers').pop();
    return agrega(p, [{ ...uno('caja', p.otra), botellas: con && con.botella ? Array(p.otra).fill(con.botella) : [] }]);
  }
  /* «otra igual», «dame otras dos» */
  if (p.otra && !l.length && Pedido.ultimo && !p.pregunta && !duro) return tarjetaPedido(Pedido.aplica(p), p);
}

/* preguntas sobre productos: contestan, no agregan */
function preguntaDeProducto(c) {
  const { p, s, l, tm, antes, claro, pide, vistos } = c;
  /* preguntas sobre productos: contestan, no agregan */
  for (const k of ['rinde', 'cajas_dif', 'dos_en_caja', 'incluye_botella', 'caja_o_botella', 'logo'])
    if (
      tm.includes(k) &&
      (!((pide || l.some((r) => r.n > 1)) && claro && !p.pregunta) ||
        (k == 'dos_en_caja' && /\b(?:misma|una sola) caja\b/.test(s)))
    )
      return R[k](p.st, p);
  if (tm.includes('grabar_botella') && !l.some((r) => esCaja(r.id))) return R.grabar_botella();
  if (
    tm.includes('contenido') &&
    !tm.includes('gusano') &&
    !pide &&
    !(claro && !p.pregunta) &&
    (!l.length || l.some((r) => esCaja(r.id)))
  ) {
    hilo =
      l.length == 1 && (l[0].id == 'pers' || /\bcaja de regalo\b/.test(s))
        ? { renglones: [uno(l[0].id)], cotizo: true }
        : antes.renglones && antes.renglones.length == 1 && esCaja(antes.renglones[0].id)
          ? antes
          : { cajas: true };
    return R.contenido(p.st);
  }
  if (tm.includes('diferencia') && !tm.includes('tequila'))
    /* acaba de ver las dos cajas: pregunta por ellas */
    return (antes.cajas || antes.vio || antes.dosCajas) &&
      !vistos.some((r) => METAL.includes(r.id)) &&
      !/hojuel|plata|oro|botella/.test(p.s)
      ? R.cajas_dif()
      : R.diferencia();
  if (/@\w+ o (la |de |una? )*@/.test(p.x) && !pide && !claro)
    return l.some((r) => esCaja(r.id)) ? R.cajas_dif() : R.diferencia();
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
}

/* nombra un producto: lo agrega si lo pidió; si no, dice cuánto cuesta */
function pideProducto(c) {
  const { orig, p, s, l, tm, claro, precio, duro, pide, directo, vistos } = c;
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
      !directo &&
      tm.includes('entrega') &&
      (!precio || /tarda|llega|dias/.test(s)) &&
      !(claro && !p.pregunta && !/tarda|llega/.test(s))
    )
      return R.entrega(p.st, p);
    if (precio && !duro && vistos.length && (p.pregunta || !/\b(quiero|dame|agrega\w*|ponme|mandame)\b/.test(s)))
      return cotiza(p);
    const completo = l.some((r) => r.claro || r.botellas.length || r.textos.length);
    if (p.pregunta ? (pide || directo) && completo : completo || (pide && !precio) || (p.ciudad && !duro)) {
      const nuevo = !Pedido.piezas();
      const r = tarjetaPedido(Pedido.aplica(p), p, tm, nuevo);
      /* «3 cajas: Ana con oro, Luis con plata…»: van sin nombre, pero se sabe de quién es cada una */
      const quienes = p.paraQuien ? nombresConBotella(orig) : [];
      if (quienes.length > 1)
        quienes.forEach(({ texto, botella }) => {
          const c = Pedido.cajas.find((k) => k.tipo == 'caja' && !k.para && k.botella == botella);
          if (c) c.para = texto;
        });
      if (r) return r;
    }
    if (!duro && p.pregunta && completo && vistos.length) return cotiza(p);
    /* «la caja con su nombre» */
    if (l.length == 1 && l[0].id == 'pers' && !l[0].quita && !duro && !p.pregunta && !Pedido.piezas()) return cotiza(p);
    if (vistos.length && !duro && !tm.some((k) => ['entrega', 'regalo', 'quienes'].includes(k))) {
      if (vistos.length > 1) hilo = { renglones: vistos.map((r) => uno(r.id)) };
      return {
        t: vistos.map((r) => `<b>${producto(r.id).n}</b>: ${px(producto(r.id))}. ${producto(r.id).d}`),
        q: vistos
          .map((r) => `Quiero una ${producto(r.id).n}`)
          .concat('¿Hacen envíos?')
          .slice(0, 3),
      };
    }
  }
}

/* no nombra ningún producto: cantidades sueltas, presupuesto, gustos, risas */
function sinProducto(c) {
  const { orig, p, s, l, tm, claro, duro, pide } = c;
  /* «para una boda» → «somos 60» */
  if (
    !l.length &&
    !p.pregunta &&
    cuantosSon > 9 &&
    /^(?:(?:pues|como|y|,) )*(?:somos|seremos|van a ser|son) (?:como |unos |unas |mas o menos )?\d{2,3}(?: personas| invitados)?$/.test(
      numeros(s).trim(),
    )
  )
    return R.rinde(`${cuantosSon} personas`);
  if (p.sueltas > 1 && !l.length) hilo = { sueltas: p.sueltas };
  if (
    p.sueltas &&
    !duro &&
    !(p.pregunta && !pide) &&
    !/gratis/.test(s) &&
    !tm.includes('comopido') &&
    !p.direccion &&
    (pide || p.otra || p.somos || soloCantidad(p.x) || /^\d+$|botella|mezcal/.test(s))
  ) {
    /* «necesito 3 regalos» */
    if (/\bregal(?:os?|ar\w*|itos?)\b/.test(s) && !/botell|mezcal/.test(s)) {
      const n = p.sueltas;
      hilo = { cajas: true, cuantas: n };
      return {
        t: [
          `${n > 1 ? `${n} regalos` : 'Un regalo'}. ¿En caja o la botella sola? La caja ya trae la botella que elijas, llavero, caballitos y botana. La personalizada lleva además su nombre.`,
        ],
        c: ['regalo'],
        q: n > 1 ? [`${n} cajas personalizadas`, `${n} cajas de regalo`, `${n} botellas`] : ['Quiero la personalizada'],
      };
    }
    hilo = { sueltas: p.sueltas };
    /* «dos de las de 900» */
    if (/\bde (?:las )?(?:de )?(?:a )?\$? ?900\b/.test(s)) {
      const n = p.sueltas;
      hilo.eds = ['oro', 'rosa'];
      return {
        t: [`De ${$(producto('oro').$)} hay dos: Oro 24K y Oro Rosa. ¿Cuál${n > 1 ? 'es' : ''} quieres?`],
        q: [n == 2 ? '1 Oro 24K y 1 Oro Rosa' : '', `${n} Oro 24K`, `${n} Oro Rosa`].filter(Boolean),
      };
    }
    return {
      t: [`¿${p.sueltas} de cuál? Elige y te hago la cuenta.`],
      c: ['precios'],
      q: METAL.map((k) => `${p.sueltas} ${producto(k).n}`),
    };
  }
  if (/\btengo (1[89]|[2-9]\d) anos\b/.test(s) && !tm.some((k) => !['pedido', 'precios'].includes(k)))
    return { t: ['Sí, vendemos a mayores de 18 años.'], q: ['¿Cuánto cuesta?', '¿Cuál me recomiendas?'] };
  const conPresupuesto = /\balgo de (?:unos )?\d{3,6}\b|\b(?:tengo|traigo|presupuesto)\b.*\b\d{3,6}\b/.test(
    numeros(s).replace(/ +/g, ' '),
  );
  if (!l.length && ((!duro && !tm.includes('entrega')) || conPresupuesto)) {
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
  /* «es para tomar yo en mi casa», «nunca he probado mezcal» */
  if (
    !Pedido.piezas() &&
    /\b(?:nunca|primera vez)\b.*\b(?:mezcal|prob\w*|tom\w*)|\bpara (?:tomar\w*|beber\w*|consumo|disfrutar\w*|probar\w*)\b|\bprimera vez\b/.test(
      s,
    )
  ) {
    hilo = { renglones: [uno('plata')], cotizo: true };
    return {
      t: [
        `Entonces la botella sola, sin caja. Para empezar yo iría por la <b>Plata</b>, ${px(producto('plata'))}: a sorbos chicos y con agua a la mano. ¿La agrego?`,
      ],
      q: ['Sí, agrega 1 Plata', '¿Qué diferencia hay?', '¿Cómo se toma?'],
    };
  }
  if (/^(es )?para mi$|\bes para mi$/.test(s)) return R.cual();
  if (/^y (la|el|las|los) (otr|dem)[aeo]\w*$/.test(s)) return R.precios(p.st, p);
  if (/^(si|claro|dale|va|simon|sip|por favor)( por favor| quiero| gracias)?$/.test(s))
    return Pedido.sinBotella().length
      ? { t: ['¿Con qué botella va la caja?'], c: ['pedido'], q: METAL.map((k) => 'Con ' + producto(k).n) }
      : R.pedido();
}

/* si hay varios temas, lo específico gana a lo general: { tema: lo que deja fuera } */
const GANA = {
  graban: 'regalo contenido',
  medida: 'precios',
  diferencia: 'precios caro',
  nollega: 'garantia pago confianza entrega',
  garantia: 'entrega pago',
  exterior: 'entrega',
  ubicacion: 'entrega quienes',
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
  ia: 'quienes humano confianza',
  redes: 'quienes humano',
  comopido: 'precios pedido pago',
  rastreo: 'entrega pedido',
  cambiar_despues: 'ubicacion entrega cambiar_nombre',
  otro_precio: 'precios redes caro',
  regalo: 'cual',
  lo_pienso: 'pedido precios regalo',
  pureza: 'confianza',
};
const GENERALES = ['precios', 'gracias', 'pedido', 'hola', 'humano', 'informes'];

function porTema(todos, p) {
  ultimoTema = todos[0] || '';
  let tm = todos.filter((k) => k != 'contenido' || todos.length == 1);
  if (p.direccion && !p.pregunta && tm.every((k) => ['entrega', 'humano', 'hola', 'gracias'].includes(k))) tm = [];
  if (Pedido.piezas() && tm.includes('pago')) tm = tm.filter((k) => k != 'comopido');
  if (tm.includes('pedido'))
    tm = tm.filter((k) => k != (Pedido.piezas() ? 'precios' : tm.includes('precios') ? 'pedido' : ''));
  /* «¿cuántos días fermenta?», «¿cuánto tarda en hacerse?»: no habla del envío; «¿cuánto pesa el paquete?» no habla de regalar */
  if (tm.includes('proceso') && !/\b(?:envi|entreg|lleg|mand)\w*/.test(p.s)) tm = tm.filter((k) => k != 'entrega');
  if (tm.length > 1 && /\b(?:pesa|peso|mide|medidas?|tamano)\b/.test(p.s)) tm = tm.filter((k) => k != 'regalo');
  for (const k of [...tm]) if (tm.includes(k) && GANA[k]) tm = tm.filter((x) => !GANA[k].split(' ').includes(x));
  /* «vengo de Facebook, ¿precio?», «¿cuál es más suave?» */
  if (tm.includes('redes') && /\b(?:vengo|venimos|vi|vimos|encontre|llegue|salio|salieron|desde) /.test(p.s)) {
    tm = tm.filter((k) => k != 'redes');
    if (!tm.length) return R.hola();
  }
  if (tm.includes('sabor') && /suave|fuerte/.test(p.s)) tm = tm.filter((k) => k != 'cual');
  /* «hola, soy proveedor de botellas» */
  if (tm.length && tm.every((k) => ['hola', 'gracias'].includes(k)) && p.s.split(' ').length > 3) {
    const otra = charla(DESPUES, p, p.orig);
    if (otra) return otra;
  }
  if (tm.some((k) => !GENERALES.includes(k))) tm = tm.filter((k) => !GENERALES.includes(k));
  for (const k of ['hola', 'gracias', 'humano']) if (tm.length > 1) tm = tm.filter((x) => x != k);
  /* «me interesa la Oro para mi compadre Beto»: cómo se la puede llevar */
  const [unica] = p.renglones;
  if (
    tm[0] == 'regalo' &&
    tm.length == 1 &&
    p.renglones.length == 1 &&
    METAL.includes(unica.id) &&
    unica.n == 1 &&
    !unica.quita &&
    !Pedido.piezas()
  ) {
    hilo = { renglones: [uno(unica.id)], cotizo: true };
    if (p.persona) paraQuien = p.persona;
    const n = producto(unica.id).n;
    return {
      t: [
        `Buen regalo${p.persona ? ` para ${esc(p.persona)}` : ''}. La ${n} te la llevas de tres formas:`,
        lista(
          `<b>Sola:</b> ${px(producto(unica.id))}`,
          `<b>En caja de regalo:</b> ${px(producto('caja'))}, con llavero, caballitos y botana`,
          `<b>En caja con su nombre:</b> ${px(producto('pers'))}, con lo mismo`,
        ),
        p.fecha ? alcanza(p.fecha, p.s) : '',
      ].filter(Boolean),
      q: [
        `Quiero 1 ${n}`,
        `Quiero 1 caja de regalo con ${n}`,
        `Quiero 1 caja personalizada con ${n}${p.persona ? ` que diga "${p.persona}"` : ''}`,
      ],
    };
  }
  if (tm[0] == 'regalo') {
    const n = Math.max(
      0,
      ...[
        ...numeros(p.s)
          .replace(/ +/g, ' ')
          .matchAll(
            /\b(\d{1,2}) (?:de mis |de nuestros )?(?:client|person|emplead|invitad|amig|companer|colaborador|socio|padrino|regal|obsequi|prim[oa]|herman|compadr|comadr|jef|doctor|maestr|ti[oa]s|abuel|suegr|cunad|sobrin|ahijad|niet|hij|vecin|familiar)/g,
          ),
      ].map((m) => +m[1]),
      /* «para mis padrinos, son 6» */
      +(/\bson (?:como |unos )?(\d{1,2})\b(?! (?:de|para|pesos))/.exec(numeros(p.s).replace(/ +/g, ' ')) || [])[1] || 0,
    );
    hilo = n > 1 && n <= TOPE ? { cajas: true, cuantas: n } : { cajas: true };
  }
  if (!tm.length) {
    if (p.fecha)
      return { t: [alcanza(p.fecha, p.s) + ' La fecha va en tu pedido.'], c: [Pedido.piezas() ? 'pedido' : 'regalo'] };
    const viendo = p.antes && p.antes.renglones;
    if (viendo && (p.direccion || p.nombre)) {
      hilo = { renglones: viendo, cotizo: true };
      const r = confirmaPieza(viendo);
      r.t.unshift(p.nombre ? `Mucho gusto, ${esc(p.nombre)}.` : 'Anotada tu dirección.');
      return r;
    }
    if (p.nombre)
      return {
        t: [`Mucho gusto, ${esc(p.nombre)}. ¿El mezcal es para ti o para regalar?`],
        q: ['Para mí', 'Quiero regalarlo'],
      };
    if (p.persona)
      return {
        t: [
          `Anotado: es para ${esc(p.persona)}. Si quieres que la caja lleve su nombre, es la personalizada, ${px(producto('pers'))}.`,
        ],
        c: ['regalo'],
        q: [`Quiero una caja personalizada que diga "${p.persona}"`, 'Quiero la caja de regalo'],
      };
    if (p.direccion) return { t: ['Anotada tu dirección: va en el mensaje cuando mandes tu pedido.'], c: ['precios'] };
    if (p.ciudad) return R.entrega(p.st, p);
    if (/\b(joven(es)?|reposad\w*|anej\w*)\b/.test(p.s)) return R.clase();
    if (/\b(espadin|tobala|cerveza|pechuga|ensamble|crema)\b/.test(p.s))
      return { t: ['Eso no lo tenemos. Las botellas son Plata, Oro 24K y Oro Rosa.'], c: ['precios'] };
    const platica = charla(DESPUES, p, p.orig);
    if (platica) return platica;
    if (p.antes && p.antes.queja) return sigueQueja();
    /* está viendo un regalo y dice para quién: «Lic. Emilio Ríos» */
    if (p.antes && p.antes.cajas && !p.pregunta && pareceNombre(p.limpio.replace(/[.!\s]+$/, '')) == 'si') {
      const quien = p.limpio.replace(/[.!\s]+$/, '');
      hilo = { renglones: [{ ...uno('pers'), textos: [quien] }], cotizo: true };
      return {
        t: [`¿La caja personalizada con «${esc(quien)}»? Cuesta ${px(producto('pers'))}, con la botella que elijas.`],
        q: [`Quiero ${comoOrden(hilo.renglones)}`, 'Mejor sin nombre'],
      };
    }
    /* está viendo un regalo y platica: «no toma mucho», «es muy especial» */
    if (p.antes && p.antes.cajas && !p.pregunta && / /.test(p.s)) {
      hilo = { cajas: true, cuantas: p.antes.cuantas };
      return {
        t: ['Entendido. Para regalar, ¿la caja de regalo o la personalizada, que lleva su nombre?'],
        q: ['Quiero la caja de regalo', 'Quiero la personalizada', '¿Cuál me recomiendas?'],
      };
    }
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
