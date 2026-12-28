/* ───────── 5c. Partes: un mensaje que trae varias cosas ─────────
   La gente escribe todo junto: quién es, para cuándo, qué quiere y una pregunta al final. Aquí se separa la oración que pide de
   lo que la rodea, y se lee sola. Los datos (nombre, ciudad, dirección, fecha) los toma interprete.js del mensaje completo.
   Con pedido hecho, «la de Mateo a Plata y en vez de Santiago ponle Santi» son dos órdenes: se hacen una por una, o ninguna. */

/* abreviaturas y títulos llevan punto y no acaban la oración */
const NO_ACABA =
  /(?<!\p{L})(?:Mr|Mrs|[Ss]rt?as?|[Ss]re?s?|[Ii]ng|[Ll]ic|[Dd]ra?|[Aa]rq|[Mm]tr[oa]|[Pp]rofa?|[Aa]v|[Cc]ol|[Dd]epto|[Ee]dif|[Ee]sq|[Nn][uú]m|[Nn]o|[Ii]nt|[Ee]xt|[Cc]alz|[Bb]lvd|[Cc]d|[Tt]el|[Gg]to|[Jj]al|[Pp]za|Ma|Fco|Gral|Cap|\p{Lu}|p|pag)$/u;
const oraciones = (t) => {
  const l = [];
  let desde = 0;
  for (const m of t.matchAll(/[.!\n]+|\?+|(?=¿)/g)) {
    const hasta = m.index + m[0].length,
      dicho = t.slice(desde, m.index);
    if (/^\.+$/.test(m[0]) && (NO_ACABA.test(dicho) || /^[\d\p{L}]/u.test(t.slice(hasta)))) continue; // «Dr. Barrera», «1.5»
    if ((dicho.match(/["“”«»]/g) || []).length % 2) continue; // adentro de las comillas
    if (dicho.trim()) l.push({ t: dicho.trim().replace(/^¿/, ''), pregunta: /^\?/.test(m[0]) });
    desde = hasta;
  }
  if (t.slice(desde).trim()) l.push({ t: t.slice(desde).trim().replace(/^¿/, ''), pregunta: false });
  return l.filter((x) => /[\p{L}\d]/u.test(x.t));
};
const P_COSA = new RegExp(
  `(?<!\\p{L})(?:caj(?:a|as|ita|itas)|botell\\p{L}*|estuches?|personali[sz]ad[ao]s?|${M_EDICION})(?!\\p{L})`,
  'iu',
);
const P_PIDE =
  /(?<!\p{L})(?:quiero|quisiera|quer[ií]a|queremos|quisi[eé]ramos|necesito|necesitamos|ocupo|ocupamos|encargo|me\s+llevo|voy\s+a\s+querer|voy\s+a\s+llevar|vamos\s+a\s+querer|(?:m[aá]nd|d|p[oó]ng?|ap[aá]rt|an[oó]t|ap[uú]nt|env[ií]|prep[aá]r)[ae]n?(?:me|nos|le|les)|(?:me|nos)\s+(?:mandas?|das?|apartas?)|ser[ií]an?|van\s+a\s+ser|quedamos\s+en|pensamos\s+en|pens[eé]\s+en|me\s+interesan?|regalarl[ea]s?|llevarl[ea]s?|m[eé]t[ae]nle|nos\s+alcanza(?:\s+justo)?\s+para|alcanza(?:\s+justo)?\s+para|pedido\s*:)(?!\p{L})/iu;
const P_YA_PASO =
  /(?<!\p{L})(?:compr[eé]|compramos|ped[ií]|pedimos|lleg[oó]|prob[eé]|probamos|regalaron|tom[eé]|tomamos|vi|vimos|conoc[ií]|llev[eé]|a[ñn]o\s+pasado|otra\s+vez\s+pasada)(?!\p{L})/iu;
/* sigue hablando de lo que acaba de pedir: «Que diga…», «Las dos con Oro», «Una para mi mamá» */
const P_SIGUE =
  /^\s*(?:y\s+)?(?:que\s+(?:digan?|lleven?|sean?|vayan?)|con\s|las?\s+(?:dos|tres|de|otra|primera|cajas?|botellas?)|l[ao]s\s|ambas|todas|una\s|otra|a\s+mi\s|para\s|se\s+llama|el\s+nombre|nombres?\s*:|texto\s*:|sin\s+(?:nombre|grab|letras))/iu;

/* de una oración que pide, la parte que empieza en el pedido */
function desdeQuePide(t) {
  const cosa = P_COSA.exec(t);
  if (!cosa) return t;
  const pide = [...t.slice(0, cosa.index).matchAll(new RegExp(P_PIDE.source, 'giu'))].pop();
  const cuenta = new RegExp(`(?<![\\p{L}\\d])(?:${M_CUANTOS})(?![\\p{L}\\d])[^,.;]{0,30}$`, 'iu').exec(
    t.slice(0, cosa.index),
  );
  /* «quiero que le llegue a mi papá… una caja»: empieza en «una caja» */
  const enMedio = pide && cuenta ? t.slice(pide.index + pide[0].length, cuenta.index).trim() : '';
  if (pide && enMedio.split(/\s+/).length < 4 && !/:/.test(enMedio))
    return `quiero ${t.slice(pide.index + pide[0].length).replace(/^\s*(?:que\s+)?/, '')}`;
  return `quiero ${t.slice(cuenta ? cuenta.index : cosa.index)}`;
}
/* marcoDeParte(mensaje) → el pedido que trae dentro, o null. Lo que no se pudo leer cancela todo: no se anota la mitad */
function marcoDeParte(orig) {
  const l = oraciones(orig);
  if (orig.trim().split(/\s+/).length < 5) return null;
  const van = [],
    preguntas = [];
  let sigue = false,
    duda = false;
  for (const x of l) {
    const cosa = P_COSA.test(x.t.replace(/bodas\s+de\s+(?:oro|plata)/giu, ' '));
    if (
      x.pregunta ||
      /^[\s,]*(?:(?:y|oye|oiga|hola|bueno|a\s+ver)\s*,?\s+)*(?:en\s+|a\s+)?(?:cu[aá]nt[oa]s?|cu[aá]l|qu[eé]|c[oó]mo|d[oó]nde|tienen|hacen|hay|manejan|aceptan)(?!\p{L})/iu.test(
        x.t,
      )
    ) {
      preguntas.push(x.t);
      sigue = false;
    } else if (cosa && P_PIDE.test(x.t) && !/^\s*si\s/iu.test(x.t)) {
      van.push(desdeQuePide(x.t));
      sigue = true;
    } else if (
      sigue &&
      P_SIGUE.test(x.t) &&
      !/(?<!\p{L})(?:recibe|entreg|direcci|calle|col|van\s+a|oficina|lleg|env[ií]|mand[ae]n?\s+a|av\.?(?!\p{L}))/iu.test(
        x.t,
      )
    )
      van.push(x.t);
    else if (cosa && !P_YA_PASO.test(x.t)) {
      /* sin «quiero»: si sigue de lo que pidió o empieza por el pedido, «5 cajas de regalo…», «a mi jefa una caja…» */
      const N_ = `(?<![\\p{L}\\d])(?:${M_CUANTOS})(?![\\p{L}\\d])`;
      const pideAsi =
        new RegExp(
          `^\\s*(?:(?:y|son|ser[ií]an?|van|de\\s+parte\\s+de[^:]*:|(?:a|para)\\s+(?:mi|mis|el|la|los|las)\\s+\\p{Ll}+\\s*,?)\\s*)*(?:${M_CUANTOS})(?![\\p{L}\\d])`,
          'iu',
        ).test(x.t) ||
        (sigue && new RegExp(N_, 'iu').test(x.t));
      if (pideAsi) {
        van.push(desdeQuePide(x.t));
        sigue = true;
      } else {
        duda =
          duda ||
          new RegExp(
            `${N_}\\s+(?:cajas?|botellas?\\s+(?:de\\s+)?(?:oro|plata|rosa)|(?:de\\s+)?(?:oro|plata|rosa))`,
            'iu',
          ).test(x.t);
        sigue = false;
      }
    } else sigue = false;
  }
  /* si casi todo el mensaje es el pedido, ya lo leyó el intérprete completo */
  const resto = l.reduce((a, x) => a + x.t.split(/\s+/).length, 0) - van.join(' ').split(/\s+/).length;
  if (!van.length || duda || van.length > 5 || (!preguntas.length && resto < 6)) return null;
  const lee_ = (t) => {
    const bien = escritura(A_LO_LLANO.reduce((q, [dicho, llano]) => q.replace(dicho, llano), t)),
      m = leeMarco(bien, undefined, lugares(bien.replace(RE_FECHA, (q) => ' '.repeat(q.length))).resto);
    return m && m.cabeza && !m.dudoso && !m.preguntando && m.renglones.every((r) => r.claro) && m.extra.length < 3
      ? m
      : null;
  };
  /* completo; si no, quitando de atrás hacia adelante lo que ya no habla del pedido */
  const texto = van.join('. ');
  let m = lee_(texto);
  if (!m) {
    const trozos = texto.split(/(?<=[,;])\s+/);
    while (!m && trozos.length > 1 && !P_COSA.test(trozos[trozos.length - 1])) {
      trozos.pop();
      m = lee_(trozos.join(' ').replace(/[,;]\s*$/, ''));
    }
  }
  if (!m) return null;
  return Object.assign(m, { parte: true, preguntas });
}

/* ── dos órdenes en un mensaje, con pedido hecho ── */
const P_OTRA_ORDEN =
  /\s*;\s+(?:y\s+)?|\s*,?\s+y\s+(?=(?:a\s+(?:la|el|\p{Lu})|en\s+(?:vez|lugar)|la\s+(?:de|botella|caja|otra)|l[ao]s\s|ponle|qu[ií]ta|c[aá]mbia|agr[eé]ga|s[uú]ma|que\s+(?:la|diga)|p[oó]n))/iu;
const P_MANDA =
  /(?<!\p{L})(?:qu[ií]ta\p{L}*|s[aá]ca\p{L}*|c[aá]mbia\p{L}*|p[oó]n\p{L}*|agr[eé]ga\p{L}*|s[uú]ma\p{L}*|b[oó]rra\p{L}*|cancela\p{L}*|en\s+(?:vez|lugar)\s+de|que\s+digan?|que\s+sean?|mejor|ya\s+no)(?!\p{L})/iu;
/* «borra eso, empecemos de cero: dos cajas…» */
function deCero(orig) {
  const m =
    /^(?:[^:]{0,40}?(?<!\p{L})(?:borra|olvida|cancela|quita)\p{L}*\s+(?:eso|todo|lo\s+anterior)\s*[.,:;]\s*)?(?:[^:.]{0,30}?(?<!\p{L})(?:empe\p{L}+|empie\p{L}+|de\s+nuevo|otra\s+vez)\s*(?:de\s+(?:cero|nuevo))?\s*[:.,]\s*)?(.{8,})$/iu.exec(
      orig,
    );
  if (
    !Pedido.piezas() ||
    !m ||
    m[1] == orig ||
    !P_COSA.test(m[1]) ||
    !/borra|olvida|cancela|quita|cero|nuevo/iu.test(orig.slice(0, -m[1].length))
  )
    return null;
  const era = Pedido.foto(),
    guarda = hilo;
  Pedido.vacia();
  hilo = {};
  const r = responder(m[1]);
  if (!Pedido.piezas()) {
    Pedido.restaura(era);
    hilo = guarda;
    return null;
  }
  anterior = era;
  recienCambio = true;
  return { ...r, t: [`Empezamos de cero. ${r.t[0]}`, ...r.t.slice(1)], q: [...(r.q || []), 'Deshacer'] };
}
function dosOrdenes(orig) {
  if (!Pedido.piezas() || /[?¿"“«\n]/.test(orig) || orig.length > 220) return null;
  const partes = oraciones(orig)
    .flatMap((x) => x.t.split(P_OTRA_ORDEN))
    .map((x) => x.trim())
    .filter(Boolean);
  if (partes.length != 2 || !partes.every((x) => P_MANDA.test(x) && x.split(/\s+/).length > 2)) return null;
  const era = {
    foto: Pedido.foto(),
    hilo,
    anterior,
    recienCambio,
    cajaTocada,
    deQuien: { ...deQuien },
    datos: { ...datos },
  };
  const hechas = [];
  for (const x of partes) {
    const antes = JSON.stringify(Pedido.foto()),
      r = responder(x);
    if (JSON.stringify(Pedido.foto()) == antes) break;
    hechas.push(r);
  }
  if (hechas.length == 2) {
    anterior = era.foto;
    const [a, b] = hechas,
      corta = (t) => String(t).replace(/\s*(?:En|El) total(?: de tu pedido)?,.*$/s, '');
    return { ...b, t: [`${corta(a.t[0])} ${b.t[0]}`, ...b.t.slice(1)] };
  }
  Pedido.restaura(era.foto);
  ({ hilo, anterior, recienCambio, cajaTocada, deQuien } = era);
  Object.assign(datos, era.datos);
  return null;
}
