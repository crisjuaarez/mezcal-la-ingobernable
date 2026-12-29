/* ───────── 7g. Cambios sobre lo que ya lleva ─────────
   «quita a Mary y pon a Mimi», «la de Ale mejor sin caja», «las 6 en caja», «Ana y Eva Plata, las demás Rosa».
   Cada regla habla de una pieza que se puede señalar sin duda; si no se puede, no contesta y siguen los demás lectores.
   Trabaja con la lista de piezas ({ tipo, botella, texto, para }) y regresa otra: no toca el pedido. */
const G_ED =
  '(?:oro\\s+(?:de\\s+)?rosa|oro(?:\\s+(?:de\\s+)?24\\s*k?(?:ilates)?)?|24\\s*k|plata|platead[ao]|dorad[ao]|rosad?[ao]?)';
const G_NUM =
  '(?:una?|un[ao]s?|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|quince|veinte|media\\s+docena|\\d{1,2})';
const cEd = (x) => (/(?:^|\s)ros|rosa/i.test(x) ? 'rosa' : /oro|dor|24/i.test(x) ? 'oro' : 'plata');
const cN = (x) => (/media/i.test(x) ? 6 : mNum(limpia(x)));
const C_FIN =
  /(?:[\s,.!]+(?:porfa(?:vor)?|por\s+favor|gracias|xfa|j[aeij]+[jaei]*|(?:mejor|plis|please|pues|s[ií]\?|no\?)))+[\s.!?]*$|[\s.!?,]+$/iu;
const C_ENTRADA =
  /^(?:(?:hola|oye|ok(?:ay)?|ay|ah|oh|uy|bueno|perd[oó]n|es\s+que|mira|pues|espera(?:me)?|este|jaja\p{L}*|disculpa|sabes\s+qu[eé]|fijate\s+que|corrijo|digo|va|sale|entonces|es\s+broma|era\s+broma)[\s,.:]+)+/iu;
const C_NO =
  /^(?:no|nop|nel)(?:\s*[,.?]+\s*|\s+(?=(?:no|as[ií]|mejor|perd[oó]n|solo|nom[aá]s|son|las?|los?|el|a|d[eé]j\p{L}*|agr[eé]g\p{L}*|otr[ao]|una?|dos|tres|\d|pon\p{L}*|quit\p{L}*|c[aá]mbi\p{L}*|en|que|espera|uno)(?!\p{L})))(?:(?:no|as[ií]\s+no|espera|perd[oó]n)[\s,.]+)*/iu;
const cPela = (orig) => {
  let x = orig.replace(/\s+/g, ' ').trim(),
    niega = false,
    sigue = false;
  for (let i = 0; i < 6; i++) {
    const y = x;
    x = x.replace(C_ENTRADA, '');
    if (C_NO.test(x)) {
      niega = true;
      x = x.replace(C_NO, '');
    }
    if (/^(?:y|tambi[eé]n|adem[aá]s|aparte|s[ií])[\s,]+/iu.test(x)) {
      sigue = true;
      x = x.replace(/^(?:y|tambi[eé]n|adem[aá]s|aparte|s[ií])[\s,]+/iu, '');
    }
    x = x.replace(/^(?:siempre\s+no|mejor|siempre)[\s,]+/iu, '');
    if (x == y) break;
  }
  x = x.replace(/[¿¡]/g, '').replace(C_FIN, '').replace(C_FIN, '');
  return { x, niega, sigue };
};
const cClon = (L) => L.map((q) => ({ ...q }));
const cEsCaja = (q) => q.tipo != 'suelta';
const cSuelta = (q, ed) => ({ tipo: 'suelta', botella: ed || q.botella || '', texto: '' });
/* un nombre que el cliente escribió, limpio de «a», «de» y de lo que sigue; null si no parece nombre */
function cNombre(t) {
  const x = (t || '')
    .replace(/["“”«»]/g, '')
    .replace(/^(?:a|al|de|del|la\s+de|el\s+de|(?:que|q|k|ke)\s+diga|el\s+nombre(?:\s+de)?|nombre|con)\s+/iu, '')
    .replace(C_FIN, '')
    .trim();
  if (!x || x.length > 60 || !/\p{L}/u.test(x)) return null;
  if (
    P_COSA.test(x) ||
    /(?<!\p{L})(?:cajas?|botellas?|nombres?|quien|cada|quit\p{L}*|agreg\p{L}*|pon\p{L}*|cambi\p{L}*|igual|todas?|otr[ao]s?|ella|[eé]l|esa|ese|eso|esta|mejor|solo|nada|sin|con|que|dos|tres|misma|una?|despu[eé]s|luego|juntos?|juntas?|env[ií]\p{L}*|cu[aá]nto)(?!\p{L})/iu.test(
      x,
    )
  )
    return null;
  return /\p{Lu}/u.test(x) ? x : titulo(x);
}
/* las que se llaman así: por lo que dice la caja o por quién es */
function cQuienes(L, q) {
  const k = limpia(q || '')
    .replace(/^(?:la de|el de|de|a|al|la|el|mi|mis|su) /, '')
    .replace(/^(?:la de|mi|la|el) /, '');
  if (!k || k.length < 2) return [];
  const van = (f) => L.map((x, i) => (cEsCaja(x) && f(x) ? i : -1)).filter((i) => i >= 0);
  const igual = van((x) => limpia(x.texto || '') == k);
  if (igual.length) return igual;
  const dentro = van((x) => x.texto && ` ${limpia(x.texto)} `.includes(` ${k} `));
  if (dentro.length) return dentro;
  return van((x) => x.para && (limpia(x.para) == k || limpia(x.para).replace(/^(?:mi|mis|la|el) /, '') == k));
}
const cUna = (l) => (l.length == 1 ? l[0] : -1);
/* «la de mi suegra», «la que no tiene nombre», «la otra», «la de Plata», «la mía» → cuál es, si no hay duda */
function cCual(L, t) {
  const s = limpia(t).replace(/^(?:a |al |en )/, ''),
    mudas = L.map((q, i) => (cEsCaja(q) && !q.texto ? i : -1)).filter((i) => i >= 0),
    cajas = L.map((q, i) => (cEsCaja(q) ? i : -1)).filter((i) => i >= 0);
  const primera = (l) => (l.length && new Set(l.map((i) => kFirma([L[i]]))).size == 1 ? l[0] : -1);
  if (
    /^(?:la|el) (?:que )?(?:no (?:tiene|lleva|trae)|sin|va sin) nombre$|^la (?:caja )?(?:de regalo|normal|sin nombre)$/.test(
      s,
    )
  )
    return primera(mudas);
  if (/^(?:la|el) otr[ao](?: caja)?$/.test(s)) {
    const sinNada = mudas.filter((i) => !L[i].botella);
    return primera(mudas) >= 0 ? primera(mudas) : cUna(sinNada);
  }
  if (/^(?:esa|ese|esta|la caja|la|esa caja|la mia|el mio|la que es para mi|la de mi)$/.test(s))
    return cajas.length == 1 ? cajas[0] : /mia|mi|mio/.test(s) ? primera(mudas) : -1;
  const ed = new RegExp(`^(?:la|el|una|esa)(?: caja)?(?: de regalo)? (?:de |con |la )*(${G_ED})$`, 'i').exec(s);
  if (ed) {
    const con = cajas.filter((i) => L[i].botella == cEd(ed[1]));
    return con.length == 1 ? con[0] : primera(con.filter((i) => mudas.includes(i)));
  }
  const ord = /^(?:la|el) (primer[ao]?|segund[ao]|tercer[ao]?|ultim[ao])(?: caja)?$/.exec(s);
  if (ord)
    return cajas[/prim/.test(ord[1]) ? 0 : /seg/.test(ord[1]) ? 1 : /ter/.test(ord[1]) ? 2 : cajas.length - 1] ?? -1;
  const l = cQuienes(L, t.replace(/^(?:a\s+)?(?:la|el)\s+(?:caja\s+)?(?:de|para)\s+/iu, ''));
  return l.length ? l[0] : -1;
}
/* «Ana, Luis y Pedro» → los tres; null si algo no es un nombre */
function cLista(t, L) {
  const l = parteNombres(t.replace(/^\s*(?:de|para|a)\s+/iu, '').replace(C_FIN, '')).map((q) =>
    L && cQuienes(L, q).length ? q.trim() : cNombre(q),
  );
  return l.length && l.every(Boolean) ? l : null;
}
const cMerma = '(?:quit|sac|borr|elimin|cancel)\\p{L}*',
  C_X = '((?:(?!\\s(?:y|e|mejor|por|solo)\\s)[^,;:])+?)',
  C_Y = '([^,;:]+?)';

/* reglas en orden; cada una recibe { x, niega, L, orig } y regresa { L, dicho } o { duda: [L, L] } */
const CAMBIA = [
  /* ── un nombre por otro ── */
  ({ x, L }) => {
    const R = [
      [
        new RegExp(
          `^${cMerma}\\s+(?:a\\s+|al\\s+|la\\s+(?:caja\\s+)?de\\s+|el\\s+nombre\\s+de\\s+)?${C_X}\\s*(?:,|\\s+y|\\s+e)\\s*(?:en\\s+su\\s+lugar\\s+|mejor\\s+)?(?:pon|agr[eé]g|met|a[ñn]ad)\\p{L}*\\s+(?:a\\s+|al\\s+|la\\s+de\\s+|el\\s+de\\s+)?${C_Y}$`,
          'iu',
        ),
        1,
        2,
      ],
      [
        new RegExp(
          `^(?:a\\s+|al\\s+|la\\s+(?:caja\\s+)?de\\s+|el\\s+de\\s+)?${C_X}\\s+(?:ya\\s+no|no\\s+va|no\\s+viene|se\\s+cancela|cancel[oó]|renunci[oó]|se\\s+fue|no\\s+puede)(?:\\s+(?:va|viene|quiere|trabaja|est[aá]|quiso|puede))?\\s*[,;.]?\\s*(?:y\\s+)?(?:en\\s+su\\s+lugar(?:\\s+(?:va|pon\\p{L}*|viene|entra|entr[oó]))?|mejor|pon\\p{L}*|sino|entra|entr[oó]|va|es)\\s+(?:a\\s+|la\\s+de\\s+|para\\s+)?${C_Y}$`,
          'iu',
        ),
        1,
        2,
      ],
      [
        new RegExp(
          `^en\\s+(?:vez|lugar)\\s+de\\s+(?:a\\s+|la\\s+de\\s+)?${C_X}\\s*,?\\s+(?:que\\s+(?:sea|diga|vaya)|pon\\p{L}*|va|vaya|quiero|mejor|es)\\s+(?:a\\s+)?${C_Y}$`,
          'iu',
        ),
        1,
        2,
      ],
      [
        new RegExp(
          `^(?:pon\\p{L}*|que\\s+diga|va|quiero)\\s+(?:a\\s+)?${C_Y}\\s+en\\s+(?:vez|lugar)\\s+de\\s+${C_X}$`,
          'iu',
        ),
        2,
        1,
      ],
      [
        new RegExp(
          `^(?:a\\s+|al\\s+|a\\s+la\\s+de\\s+|la\\s+de\\s+)${C_X}\\s+(?:mejor\\s+)?(?:le\\s+ponemos|p[oó]nle|ponle|que\\s+(?:diga|sea)|ll[aá]mal[ae]|c[aá]mbiale(?:\\s+el\\s+nombre)?\\s+(?:a|por))\\s+${C_Y}$`,
          'iu',
        ),
        1,
        2,
      ],
      [
        new RegExp(
          `^c[aá]mbi\\p{L}*\\s+(?:el\\s+nombre\\s+)?(?:de\\s+|a\\s+|la\\s+de\\s+|al\\s+)?(?:la\\s+de\\s+)?${C_X}\\s*,?\\s*(?:por|a|ponle|que\\s+(?:diga|sea))\\s+${C_Y}$`,
          'iu',
        ),
        1,
        2,
      ],
      [
        new RegExp(
          `^(?:mi\\s+\\p{L}+\\s+|la\\s+\\p{L}+\\s+|el\\s+\\p{L}+\\s+)?no\\s+(?:se\\s+llama|es|dice)\\s+${C_X}\\s*,?\\s*(?:sino|es|se\\s+llama|dice)\\s+${C_Y}$`,
          'iu',
        ),
        1,
        2,
      ],
      [
        new RegExp(
          `^(?:la\\s+(?:primera|segunda|tercera|[uú]ltima|otra)\\s+(?:es|dice)\\s+)?${C_Y}\\s*,?\\s+no\\s+${C_X}$`,
          'iu',
        ),
        2,
        1,
      ],
    ];
    for (const [re, a, b] of R) {
      const m = re.exec(x);
      if (!m) continue;
      const i = cUna(cQuienes(L, m[a])),
        y = cNombre(m[b]);
      if (i < 0 || !y || !L[i].texto || lugares(` a ${y}`).ciudad == y) continue;
      if (cQuienes(L, y).length && limpia(L[i].texto) != limpia(y) && /^cambi/i.test(x)) continue;
      const van = cClon(L),
        era = van[i].texto;
      /* «la de Ana y Beto»: si era parte de un letrero, cambia solo esa parte */
      van[i].texto =
        limpia(era) == limpia(cNombre(m[a]) || '') || parteNombres(era).length < 2
          ? y
          : era.replace(new RegExp(literal(m[a].trim()), 'iu'), y);
      if (van[i].texto == era) van[i].texto = y;
      if (van[i].para) delete van[i].para;
      return { L: van, dicho: `Listo, la caja que decía «${era}» ahora dice «${van[i].texto}».` };
    }
    return null;
  },
  /* ── a uno, sin caja: solo su botella ── */
  ({ x, L }) => {
    const m =
      /(?<!\p{L})(?:(?:sin\s+caja\s*,?\s*)?(?:pur[ao]|sol[ao]|solo|s[oó]lo|nom[aá]s|nada\s+m[aá]s)\s+(?:la\s+|una\s+|el\s+)?botella|(?:una\s+)?botella\s+(?:sola|suelta|nada\s+m[aá]s|nom[aá]s|sin\s+caja)|(?:una\s+)?botella\s+(?:de\s+)?\p{L}+\s+(?:sola|suelta|sin\s+caja)|sin\s+caja)(?!\p{L})/iu.exec(
        x,
      );
    if (!m || !L.some(cEsCaja)) return null;
    const antes = x.slice(0, m.index),
      ed = new RegExp(`botella\\s+(?:de\\s+)?(${G_ED})(?!\\p{L})`, 'iu').exec(x);
    /* el último que nombró antes de decir «botella» */
    let i = -1;
    const cand = [
      ...antes.matchAll(
        /(?<!\p{L})(?:a\s+(?:la\s+de\s+)?|al\s+|la\s+(?:caja\s+)?de\s+|para\s+|la\s+)((?:mi\s+)?[\p{L}.]+(?:\s+[\p{L}.]+){0,3})/giu,
      ),
    ];
    for (const c of cand.reverse()) {
      const w = c[1].split(/\s+/);
      for (let n = w.length; n && i < 0; n--) i = cUna(cQuienes(L, w.slice(0, n).join(' ')));
      if (i < 0) {
        const t = new RegExp(`^(?:la|el)\\s+(?:de\\s+)?(?:m[ií]a|${G_ED})(?!\\p{L})`, 'iu').exec(
          antes.slice(c.index).trim(),
        );
        if (t) i = cCual(L, t[0]);
      }
      if (i >= 0) break;
    }
    if (i < 0 || !(L[i].botella || ed)) return null;
    const van = cClon(L);
    const q = van[i];
    van[i] = cSuelta(q, ed && cEd(ed[1]));
    return { L: van, dicho: `Listo, ${q.texto ? `la de «${q.texto}»` : 'esa'} va en botella suelta, sin caja.` };
  },
  /* ── «quita la caja y deja la botella», «mejor pura botella» ── */
  ({ x, L }) => {
    if (!L.some(cEsCaja)) return null;
    const B = `(?:la|las|el|los|su|sus|una)?\\s*(?:pur[ao]s?\\s+|sol[ao]s?\\s+)?(?:botellas?|mezcal|${G_ED})(?:\\s+(?:de\\s+)?${G_ED})?(?:\\s+(?:sol[ao]s?|suelt[ao]s?|nom[aá]s|nada\\s+m[aá]s))?`;
    if (/^c[aá]mbi\p{L}*\s+una\s+(?:caja\s+)?por\s+(?:una\s+)?(?:pura\s+)?botella(?:\s+(?:sola|suelta))?$/iu.test(x)) {
      const i = L.findIndex((q) => cEsCaja(q) && q.botella && !q.texto),
        van = cClon(L);
      if (i < 0) return null;
      van[i] = cSuelta(van[i]);
      return { L: van, dicho: 'Listo, una va en botella suelta, sin caja.' };
    }
    const uno = new RegExp(
      `^${cMerma}\\s+una\\s+caja\\s*(?:,|y|pero)+\\s*(?:me\\s+)?(?:d[eé]j\\p{L}*|qu[eé]d\\p{L}*)\\s+(?:nom[aá]s\\s+|solo\\s+)?${B}$`,
      'iu',
    ).test(x);
    const todas =
      uno ||
      [
        `^${cMerma}\\s+(?:nom[aá]s\\s+|solo\\s+)?(?:la|las|el|los)\\s+(?:cajas?|estuches?)(?:\\s*,\\s*|\\s+)(?:y\\s+|pero\\s+|,\\s*)*(?:me\\s+|nos\\s+)?(?:d[eé]j\\p{L}*|qu[eé]d\\p{L}*|m[aá]nd\\p{L}*)\\s+(?:nom[aá]s\\s+|solo\\s+)?${B}$`,
        `^c[aá]mbi\\p{L}*\\s+(?:la|las)\\s+cajas?\\s+por\\s+${B}$`,
        `^la\\s+caja\\s+no\\s*,?\\s*(?:pero\\s+)?(?:la|el)\\s+(?:botella|mezcal)\\s+s[ií]$`,
        `^(?:(?:dame|quiero|que\\s+sea|m[aá]ndame|me\\s+llevo|dejame|deja)\\s+)?(?:solo|s[oó]lo|nom[aá]s|nada\\s+m[aá]s|pur[ao]|la\\s+pur[ao])\\s+(?:la\\s+|las\\s+)?(?:pur[ao]s?\\s+)?botellas?(?:\\s+(?:sin\\s+caja|sol[ao]s?))?$`,
        `^(?:la\\s+|una\\s+)?botella\\s+(?:sola|suelta|sin\\s+caja|nada\\s+m[aá]s|nom[aá]s)$`,
        `^(?:p[aá]s\\p{L}*|c[aá]mbi\\p{L}*|haz)\\s+(?:la\\s+)?caja\\s+(?:a|por|en)\\s+(?:una\\s+)?botella(?:\\s+(?:tambi[eé]n|sola|suelta))*$`,
      ].some((r) => new RegExp(r, 'iu').test(x));
    if (!todas) return null;
    let van = cClon(L);
    if (uno) {
      const i = van.findIndex((q) => cEsCaja(q) && q.botella);
      if (i < 0) return null;
      van[i] = cSuelta(van[i]);
      return { L: van, dicho: 'Listo, una va en botella suelta, sin caja.' };
    }
    const sinEd = van.filter((q) => cEsCaja(q) && !q.botella).length;
    if (sinEd) {
      van = van.filter((q) => !cEsCaja(q));
      return { L: van, dicho: 'Va, sin caja.', faltan: sinEd };
    }
    van = van.map((q) => (cEsCaja(q) ? cSuelta(q) : q));
    return { L: van, dicho: 'Listo, sin caja: solo la botella.' };
  },
  /* ── las botellas que ya lleva, en caja ── */
  ({ x, L, pregunta, sigue }) => {
    /* PREGUNTAN */
    const s = L.map((q, i) => (cEsCaja(q) ? -1 : i)).filter((i) => i >= 0);
    if (!s.length) return null;
    const encaja = (cuales, nombre, pers) => {
      const van = cClon(L);
      cuales.forEach(
        (i) => (van[i] = { tipo: nombre || pers ? 'pers' : 'caja', botella: van[i].botella, texto: nombre || '' }),
      );
      return van;
    };
    const iguales = new Set(s.map((i) => L[i].botella)).size == 1,
      CAJA = '(?:su\\s+|la\\s+|una\\s+|otra\\s+)?cajas?(?:\\s+(de\\s+regalo|personalizadas?|con\\s+nombre))?';
    let m = new RegExp(
      `^(?:la\\s+botella|la\\s+suelta|la\\s+(?:de\\s+)?${G_ED}|esa)\\s+(?:sola\\s+)?(?:c[aá]mbi\\p{L}*|p[aá]s\\p{L}*|p[oó]n\\p{L}*|que\\s+(?:vaya|sea))\\s+(?:por|a|en)\\s+${CAJA}(?:\\s*,?\\s*(?:con\\s+(?:el\\s+)?nombre(?:\\s+de)?|que\\s+diga|para)\\s+(.+))?$`,
      'iu',
    ).exec(x);
    const conN = /^(?:la|esa)\b.*con\s+nombre\s+(\p{L}.*)$/iu.exec(x);
    if (m && iguales && (s.length == 1 || /^la\s+botella/i.test(x) == false)) {
      const y = conN ? cNombre(conN[1]) : m[2] ? cNombre(m[2]) : '';
      if (y !== null)
        return {
          L: encaja(s.slice(0, 1), y, /personal|nombre/i.test(m[1] || '')),
          dicho: 'Listo, la botella ahora va en caja.',
        };
    }
    /* «las 6 en caja de regalo», «todas en caja» */
    m = new RegExp(
      `^(?:(?:que\\s+(?:sean|vayan)\\s+|quiero\\s+|pon\\p{L}*\\s+)?(?:las|los)\\s+(${G_NUM})(?:\\s+botellas)?|(?:pon\\p{L}*\\s+)?(tod[ao]s?|ambas|cada\\s+una))(?:\\s+(?:las\\s+)?botellas)?\\s+(?:van\\s+|vayan\\s+)?(?:en|con)\\s+${CAJA}$`,
      'iu',
    ).exec(x);
    if (m && (m[2] || cN(m[1]) == s.length))
      return {
        L: encaja(s, '', /personal|nombre/i.test(m[3] || '')),
        dicho: `Listo, ${s.length > 1 ? `las ${s.length}` : 'la botella'} en caja.`,
      };
    /* «una en caja y la otra sola», «de esas que una vaya en caja», «ponme 2 en caja» */
    m = new RegExp(
      `^(?:de\\s+(?:esas|las\\s+que\\s+(?:ya\\s+)?llevo)\\s*,?\\s*)?(?:que\\s+|pon\\p{L}*\\s+|quiero\\s+)?(una?|uno|dos|tres|cuatro|cinco|seis|\\d{1,2})(?:\\s+de\\s+(?:esas|ellas|ellos|los|las)(?:\\s+que\\s+ya\\s+llevo)?)?\\s+(?:que\\s+)?(?:va(?:ya|yan|n)?\\s+|sea\\s+)?(?:en|con)\\s+${CAJA}(?:\\s*,?\\s*(?:y\\s+)?(?:el|la|los|las)\\s+(?:otr[ao]s?|dem[aá]s|resto)(?:\\s+\\p{L}+)?\\s+(?:sol[ao]s?|suelt[ao]s?|sin\\s+caja|as[ií]))?$`,
      'iu',
    ).exec(x);
    if (m && cN(m[1]) <= s.length) {
      const n = cN(m[1]);
      if (iguales || n == s.length)
        return {
          L: encaja(s.slice(0, n), '', /personal|nombre/i.test(m[2] || '')),
          dicho: `Listo, ${n} en caja${n < s.length ? ' y lo demás suelto' : ''}.`,
        };
      const op = [...new Set(s.map((i) => L[i].botella))].map((k) => s.find((i) => L[i].botella == k));
      if (n == 1 && op.length == 2)
        return { duda: op.map((i) => encaja([i], '', /personal|nombre/i.test(m[2] || ''))) };
      return null;
    }
    /* «mejor en caja», «va, con caja», «¿y con caja de regalo cuánto?», «cuánto por meterla en caja» */
    const mejor = new RegExp(
      `^(?:(?:que\\s+sea|que\\s+vaya|la\\s+quiero|las\\s+quiero|quiero|ponl[ao]s?|m[eé]tel[ao]s?|dame|dame\\s+mejor)\\s+)?(?:en|con|la)?\\s*${CAJA}$`,
      'iu',
    ).exec(x);
    const cuanto = new RegExp(
      `^(?:si\\s+(?:mejor\\s+)?)?(?:cu[aá]nto\\s+(?:cuesta|es|ser[ií]a|sale|me\\s+sale|m[aá]s)?\\s*(?:por\\s+|si\\s+)?)?(?:(?:me\\s+l[ao]s?\\s+(?:llevo|pones?)|meterl[ao]s?|ponerl[ao]s?|l[ao]s?\\s+(?:quiero|pongo|meto|ponen|meten)|con|en|ya)\\s+)+(?:en\\s+|con\\s+)?${CAJA}(?:\\s+(?:cu[aá]nto(?:\\s+(?:sale|es|cuesta|ser[ií]a|queda))?))?$`,
      'iu',
    ).exec(x);
    const g =
      sigue && !/(?<!\p{L})(?:con|en)\s/iu.test(x)
        ? null
        : pregunta || /cu[aá]nto/i.test(x)
          ? cuanto
          : cambioDeVerdad(x) && mejor;
    if (g) {
      const pers = /personal|nombre/i.test(g[1] || '');
      if (s.length == 1) return { L: encaja(s, '', pers), dicho: 'Listo, la botella ahora va en caja.' };
      return iguales || s.length <= 3
        ? { duda: [encaja(s, '', pers), iguales ? encaja(s.slice(0, 1), '', pers) : null] }
        : null;
    }
    return null;
  },
  /* ── varias en una sola caja, o una en dos ── */
  ({ x, L, orig }) => {
    const con = L.filter((q) => q.texto);
    if (con.length > 1) {
      let m =
        /^(?:una\s+sola\s+caja|la\s+misma\s+caja|en\s+una\s+(?:sola\s+)?caja|una\s+caja)\s+(?:con|que\s+diga)\s+(?:los\s+(?:dos|tres|\d)\s+nombres|(.+))$/iu.exec(
          x,
        ) ||
        /^(?:(?:pon\p{L}*|junta\p{L}*)\s+(?:a\s+)?)?(.+?)\s+(?:van?\s+|vayan\s+)?(?:juntos?|juntas?|en)\s+(?:(?:en\s+)?(?:una\s+(?:sola\s+)?|la\s+misma\s+)(?:caja)?)?(?:\s*,.*)?$/iu.exec(
          x,
        );
      if (m && /junt|misma|una\s+sola/i.test(x)) {
        const l = m[1] ? cLista(m[1].replace(/\s*,\s*$/, ''), L) : con.map((q) => q.texto),
          cual = l && l.map((q) => cUna(cQuienes(L, q)));
        if (l && l.length > 1 && cual.every((i) => i >= 0) && new Set(cual).size == l.length) {
          const van = cClon(L),
            texto = juntaY(cual.map((i) => L[i].texto));
          van[cual[0]].texto = texto;
          return {
            L: van.filter((_, i) => i == cual[0] || !cual.includes(i)),
            dicho: `Listo, una sola caja que dice «${texto}».`,
          };
        }
      }
    }
    /* «Isa y Luz son dos cajas» */
    const m =
      /^(.+?)\s+(?:son|van\s+en|en)\s+(dos|tres|cuatro|\d)\s+cajas(?:\s+(?:distintas|aparte|diferentes|separadas))?$/iu.exec(
        x,
      );
    const i = m ? L.findIndex((q) => q.texto && limpia(q.texto) == limpia(m[1])) : -1;
    if (i >= 0) {
      const l = parteNombres(L[i].texto);
      if (l.length == cN(m[2])) {
        const van = cClon(L);
        van.splice(i, 1, ...l.map((texto) => ({ ...L[i], texto: texto.trim() })));
        return { L: van, dicho: `Listo, una caja para cada quien: ${juntaY(l.map((q) => `«${q.trim()}»`))}.` };
      }
    }
    return null;
  },
  /* ── «son 3 cajas: Mari, Cris y Dani juntos, y Alex», «los nombres son Sara, Rodolfo y Gris» ── */
  ({ x, L }) => {
    const pers = L.map((q, i) => (q.tipo == 'pers' ? i : -1)).filter((i) => i >= 0);
    if (!pers.length) return null;
    const m = new RegExp(
      `^(?:(?:son|ser[ií]an|van|quiero|que\\s+sean)\\s+)?(${G_NUM})\\s+cajas(?:\\s+(?:con\\s+nombres?|personalizadas))?\\s*[:,]\\s*(.+)$`,
      'iu',
    ).exec(x);
    if (m) {
      const n = cN(m[1]);
      const grupos = m[2]
        .split(/\s*,\s*/)
        .map((q) => q.replace(/^y\s+/iu, '').trim())
        .flatMap((q) =>
          /junt|en\s+una|misma/i.test(q)
            ? [q.replace(/\s*(?:van\s+)?(?:junt[ao]s|en\s+(?:una|la\s+misma)(?:\s+caja)?).*$/iu, '')]
            : m[2].includes('junt')
              ? [q]
              : parteNombres(q),
        );
      const l = grupos.map((q) => cNombre(q.replace(/\s+y\s+/giu, ' y ')) || (cQuienes(L, q).length ? q : null));
      if (l.length == n && l.every(Boolean) && l.some((q) => parteNombres(q).some((z) => cQuienes(L, z).length))) {
        const van = L.filter((q) => q.tipo != 'pers'),
          eds = [...new Set(pers.map((i) => L[i].botella))];
        l.forEach((texto) => {
          const de = parteNombres(texto)
            .map((z) => cQuienes(L, z)[0])
            .filter((i) => i >= 0);
          van.push({ tipo: 'pers', botella: de.length ? L[de[0]].botella : eds.length == 1 ? eds[0] : '', texto });
        });
        return { L: van, dicho: `Listo, ${n} cajas: ${juntaY(l.map((q) => `«${q}»`))}.` };
      }
    }
    const k =
      /^(?:(?:los\s+)?nombres?\s+(?:son|de\s+verdad\s+son|correctos\s+son)|son|se\s+llaman|las\s+(?:de|con)\s+nombre\s+(?:son|dicen|van\s+para)|(?:las\s+)?(?:de|con)\s+nombre\s*:|para)\s*:?\s+(.+)$/iu.exec(
        x,
      );
    const l = k && cLista(k[1], L);
    if (l && l.length == pers.length && l.length > 1) {
      const van = cClon(L);
      pers.forEach((i, j) => (van[i].texto = l[j]));
      return { L: van, dicho: `Listo, un nombre en cada caja: ${juntaY(l.map((q) => `«${q}»`))}.` };
    }
    return null;
  },
  /* ── tres nombres sin comas para tres cajas; «una para cada una» ── */
  ({ x, L, orig }) => {
    const mudas = L.map((q, i) => (q.tipo == 'pers' && !q.texto ? i : -1)).filter((i) => i >= 0);
    const w = x.split(/\s+/);
    if (
      mudas.length > 1 &&
      w.length == mudas.length &&
      w.every((q) => /^\p{Lu}\p{Ll}+$/u.test(q) && pareceNombre(q) == 'si')
    ) {
      const van = cClon(L);
      mudas.forEach((i, j) => (van[i].texto = w[j]));
      return { L: van, dicho: `Listo, un nombre en cada caja: ${juntaY(w.map((q) => `«${q}»`))}.` };
    }
    if (/^una\s+(?:caja\s+)?para\s+cada\s+(?:una|uno|quien)$/iu.test(x) && mudas.length) {
      const i = L.findIndex(
        (q) =>
          q.texto &&
          (parteNombres(q.texto).length == mudas.length + 1 || q.texto.split(/\s+/).length == mudas.length + 1),
      );
      if (i >= 0) {
        const l =
            parteNombres(L[i].texto).length == mudas.length + 1 ? parteNombres(L[i].texto) : L[i].texto.split(/\s+/),
          van = cClon(L);
        [i, ...mudas].forEach((j, k) => (van[j].texto = l[k].trim()));
        return { L: van, dicho: `Listo, un nombre en cada caja: ${juntaY(l.map((q) => `«${q.trim()}»`))}.` };
      }
    }
    return null;
  },
  /* ── ponerle nombre a una que no lo lleva ── */
  ({ x, L, sigue }) => {
    const reg = L.map((q, i) => (q.tipo == 'caja' ? i : -1)).filter((i) => i >= 0),
      mudas = L.map((q, i) => (cEsCaja(q) && !q.texto ? i : -1)).filter((i) => i >= 0);
    if (!mudas.length) return null;
    const pon = (pares, dicho) => {
      const van = cClon(L);
      pares.forEach(([i, y]) => Object.assign(van[i], { tipo: 'pers', texto: y }));
      return { L: van, dicho };
    };
    /* «una para mi hermana Lola con su nombre», y luego «otra para mi hermano Kike con su nombre» */
    let m =
      /^(?:que\s+)?(una|otra)\s+(?:de\s+(?:esas|ellas)\s+)?(?:es\s+|sea\s+|va\s+)?para\s+(?:(?:mi|la|el|su)\s+\p{Ll}+\s+)?(.+?)\s*,?\s+con\s+su\s+nombre$/iu.exec(
        x,
      );
    if (m && reg.length && cNombre(m[2]) && !/agr[eé]g|m[aá]s/iu.test(x)) {
      const y = cNombre(m[2]);
      return pon([[reg[0], y]], `Listo, una de tus cajas dice «${y}».`);
    }
    /* «a 2 de ellas ponles nombre: Sandra y Miriam» */
    m = new RegExp(
      `^(?:a\\s+(${G_NUM})(?:\\s+de\\s+(?:ellas|esas|las\\s+cajas))?\\s+(?:p[oó]nles?|ponles?|les\\s+pones?|que\\s+lleven)\\s+(?:el\\s+|los\\s+)?nombres?(?:\\s+de)?|p[oó]nles?\\s+(?:el\\s+)?nombre\\s+a\\s+(${G_NUM}))\\s*[:,]?\\s+(.+)$`,
      'iu',
    ).exec(x);
    if (m) {
      const l = cLista(m[3]),
        n = cN(m[1] || m[2]);
      if (l && l.length == n && n <= mudas.length)
        return pon(
          l.map((y, j) => [mudas[j], y]),
          `Listo, ${n > 1 ? `${n} de tus cajas dicen` : 'una de tus cajas dice'} ${juntaY(l.map((y) => `«${y}»`))}.`,
        );
    }
    /* «la otra que diga Doña Irma», «la que no tiene nombre ponle…», «ponle nombre también a la de mi suegra, Doña Irma» */
    const C =
      '((?:la|el|esa|una)(?:\\s+(?:que\\s+no\\s+(?:tiene|lleva|trae)\\s+nombre|sin\\s+nombre|otra|m[ií]a|caja(?:\\s+de\\s+regalo)?|de\\s+[\\p{L} ]{2,30}?))?)';
    m = new RegExp(
      `^(?:.{0,60}?(?:se\\s+queda|d[eé]jala|igual|as[ií])[^,]*,\\s*(?:y\\s+)?)?(?:a\\s+)?${C}(?:\\s+tambi[eé]n)?\\s*,?\\s+(?:(?:mejor\\s+|s[ií]\\s+)?(?:que\\s+(?:diga|lleve|sea)|p[oó]nle|ponle|dice|dir[ií]a|va\\s+a\\s+decir|con\\s+(?:el\\s+)?nombre(?:\\s+de)?|es\\s+para)(?:\\s+(?:el\\s+)?nombre(?:\\s+de)?)?)\\s*:?\\s+(.+)$`,
      'iu',
    ).exec(x);
    if (!m)
      m = new RegExp(
        `^(?:p[oó]nle|ponle|agr[eé]gale)\\s+(?:el\\s+)?nombre\\s+(?:tambi[eé]n\\s+)?a\\s+${C}\\s*[,:]\\s*(.+)$`,
        'iu',
      ).exec(x);
    if (m) {
      const i = cCual(L, m[1]),
        y = cNombre(m[2]);
      if (i >= 0 && y && !L[i].texto) {
        const r = pon([[i, y]], `Listo, la caja dice «${y}».`),
          eds = [...new Set(L.map((q) => q.botella).filter(Boolean))];
        /* «la otra también, con el nombre Ingrid»: también con Rosa */
        if (/tambi[eé]n/iu.test(x) && !L[i].botella && eds.length == 1) r.L[i].botella = eds[0];
        return r;
      }
    }
    return null;
  },
  /* ── qué botella le toca a cada quien ── */
  ({ x, L }) => {
    const cajas = L.map((q, i) => (cEsCaja(q) ? i : -1)).filter((i) => i >= 0);
    if (cajas.length < 2) return null;
    /* «las sin nombre Plata y las con nombre Oro» */
    const RT = new RegExp(
        `(?:las?\\s+(?:(sin\\s+nombre|de\\s+regalo|normales|que\\s+no\\s+llevan\\s+nombre)|(?:con|de|que\\s+llevan)\\s+(nombre)|(personalizadas?)))\\s+(?:van\\s+|en\\s+|con\\s+|de\\s+|la\\s+)*(${G_ED})(?!\\p{L})`,
        'giu',
      ),
      tipos = [...x.matchAll(RT)];
    if (
      tipos.length &&
      !limpia(x.replace(RT, ' '))
        .replace(/\b(?:y|,|que|sean|todas)\b/g, '')
        .replace(/[ ,]/g, '')
    ) {
      const van = cClon(L);
      tipos.forEach((m) => van.forEach((q) => cEsCaja(q) && (q.tipo == 'caja') == !!m[1] && (q.botella = cEd(m[4]))));
      return { L: van, dicho: 'Listo, cada caja con su botella.' };
    }
    if (!L.some((q) => q.texto) && !(platica.nombres || []).length) return null;
    /* «Ana y Eva Plata, Isa y Luz Oro Rosa, las demás Plata», «todas menos la de Chava con Oro» */
    const menos = new RegExp(
      `^(?:todas|todos)\\s+(?:menos|excepto)\\s+(?:la\\s+de\\s+|a\\s+)?(.+?)\\s+(?:van?\\s+)?(?:con|en|de)\\s+(?:la\\s+)?(${G_ED})$`,
      'iu',
    ).exec(x);
    if (menos) {
      const fuera = cQuienes(L, menos[1]);
      if (!fuera.length) return null;
      const van = cClon(L);
      cajas.forEach((i) => !fuera.includes(i) && (van[i].botella = cEd(menos[2])));
      return {
        L: van,
        dicho: `Listo, todas con ${producto(cEd(menos[2])).n} menos la de «${L[fuera[0]].texto || menos[1]}».`,
      };
    }
    const RQ = new RegExp(
      `\\s*(?:,|;|y\\s|e\\s)?\\s*((?:(?!${G_ED}(?!\\p{L}))[^;])+?)\\s*,?\\s+(?:(?:que\\s+)?(?:van?|sean?|lleven?)\\s+)?(?:con|en|de)?\\s*(?:la\\s+)?(${G_ED})(?!\\p{L})`,
      'iuy',
    );
    const van = cClon(L),
      puestas = new Set();
    let i = 0,
      m,
      n = 0;
    while (i < x.length && ((RQ.lastIndex = i), (m = RQ.exec(x)))) {
      const quien = m[1].replace(/^(?:la|las|el|los|caja|cajas|de|a|para|\s)+\s+/iu, '').trim();
      if (/^(?:las\s+|los\s+|el\s+)?(?:dem[aá]s|otr[ao]s?|resto)$/iu.test(m[1].trim()))
        cajas.forEach((j) => !puestas.has(j) && (van[j].botella = cEd(m[2])));
      else {
        const l = parteNombres(quien).map((q) => cQuienes(L, q));
        if (!l.length || l.some((q) => !q.length)) return null;
        l.flat().forEach((j) => {
          van[j].botella = cEd(m[2]);
          puestas.add(j);
        });
      }
      i = RQ.lastIndex;
      n++;
    }
    return n && !limpia(x.slice(i)) && (n > 1 || puestas.size > 1)
      ? { L: van, dicho: 'Listo, cada caja con su botella.' }
      : null;
  },
  /* ── «ok, sin nombre» ── */
  ({ x, L }) => {
    if (
      !/^(?:(?:las|la|hazlas|d[eé]jalas|ponlas|quiero|que\s+sean|que\s+vayan)\s+)*(?:(?:todas|las\s+(?:dos|tres|\d+))\s+)?sin\s+(?:el\s+|los\s+)?nombres?$/iu.test(
        x,
      )
    )
      return null;
    if (!L.some((q) => q.tipo == 'pers')) return null;
    return {
      L: L.map((q) => (q.tipo == 'pers' ? { ...q, tipo: 'caja', texto: '' } : { ...q })),
      dicho: `Listo, sin nombre: ${L.filter((q) => q.tipo == 'pers').length > 1 ? 'son cajas de regalo' : 'es la caja de regalo'}.`,
    };
  },
];
/* «¿y si…?», «cuánto sale con…»: pregunta por un cambio, no lo pide */
const cambioDeVerdad = (x) => !/(?<!\p{L})(?:cu[aá]nto|precio|si\s)/iu.test(x);
/* ── cuentas parejas y por edición ── */
const cCuenta = (L, f) => L.filter(f).length;
/* deja n piezas de cada clase: van = { clave: n } sobre las iguales */
function cPonN(L, i, n) {
  const k = kFirma([L[i]]),
    van = [];
  let ya = 0;
  L.forEach((q) => {
    if (kFirma([q]) != k) return van.push({ ...q });
    if (ya < n) van.push({ ...q });
    ya++;
  });
  for (; ya < n; ya++) van.push({ ...L[i] });
  return van;
}
const cClases = (L) => {
  const vistas = [];
  L.forEach((q, i) => vistas.some((j) => kFirma([L[j]]) == kFirma([q])) || vistas.push(i));
  return vistas;
};
const cDe = (ed) => (q) => q.botella == ed;
CAMBIA.push(
  /* «una más de cada una», «quita una de cada una», «bájale a una de cada una» */
  ({ x, L }) => {
    const cl = cClases(L);
    if (cl.length < 2) return null;
    const N = `(${G_NUM}|otr[ao])`;
    const cuantas = (m) => (/^otr/i.test(m) ? 1 : cN(m));
    let m = new RegExp(
      `^(?:b[aá]j\\p{L}*|d[eé]j\\p{L}*|solo|nom[aá]s|que\\s+sean?|quiero(?:\\s+solo)?)\\s+(?:a\\s+|en\\s+|solo\\s+|nom[aá]s\\s+)*${N}\\s+de\\s+cada\\s+(?:una|uno|cual)$`,
      'iu',
    ).exec(x);
    if (m && /^b[aá]j\p{L}*\s+(?!a\s|en\s)/iu.test(x)) m = null;
    if (m)
      return {
        L: cl.reduce(
          (v, i) =>
            cPonN(
              v,
              v.findIndex((q) => kFirma([q]) == kFirma([L[i]])),
              cuantas(m[1]),
            ),
          L,
        ),
        dicho: 'Listo.',
      };
    m = new RegExp(
      `^(?:(?:agr[eé]g|s[uú]m|pon|d[aá]|quiero|aum[eé]nt|a[ñn]ad|echa)\\p{L}*\\s+)?${N}\\s+(?:m[aá]s\\s+)?de\\s+cada\\s+(?:una|uno|cual)(\\s+m[aá]s)?$`,
      'iu',
    ).exec(x);
    const suma = m && (/agr|s[uú]m|aum|a[ñn]ad|echa|m[aá]s|otr/iu.test(x) ? 1 : 0);
    if (m && suma)
      return {
        L: cl.reduce(
          (v, i) =>
            cPonN(
              v,
              v.findIndex((q) => kFirma([q]) == kFirma([L[i]])),
              cCuenta(L, (q) => kFirma([q]) == kFirma([L[i]])) + cuantas(m[1]),
            ),
          L,
        ),
        dicho: `Listo, ${cuantas(m[1])} más de cada una.`,
      };
    m = new RegExp(`^(?:${cMerma}|b[aá]j\\p{L}*|qu[ií]t\\p{L}*)\\s+${N}\\s+de\\s+cada\\s+(?:una|uno|cual)$`, 'iu').exec(
      x,
    );
    if (m) {
      const n = cuantas(m[1]);
      let v = L;
      for (const i of cl) {
        const k = kFirma([L[i]]),
          h = cCuenta(L, (q) => kFirma([q]) == k) - n;
        const j = v.findIndex((q) => kFirma([q]) == k);
        v = h > 0 ? cPonN(v, j, h) : v.filter((q) => kFirma([q]) != k);
      }
      return v.length ? { L: v, dicho: `Listo, quité ${n} de cada una.` } : null;
    }
    return null;
  },
  /* «quita 1 Plata y 1 Oro»: las dos cosas */
  ({ x, L }) => {
    const m = new RegExp(
      `^${cMerma}\\s+(${G_NUM}|la|el)\\s+(?:de\\s+)?(${G_ED})\\s+y\\s+(${G_NUM}|la|el)\\s+(?:de\\s+)?(${G_ED})$`,
      'iu',
    ).exec(x);
    if (!m || L.some(cEsCaja)) return null;
    let v = cClon(L);
    for (const [n_, e] of [
      [m[1], m[2]],
      [m[3], m[4]],
    ]) {
      const hay = cCuenta(v, cDe(cEd(e))),
        n = /^(?:la|el)$/i.test(n_) ? 1 : cN(n_);
      if (hay < n) return null;
      for (let k = 0; k < n; k++) v.splice(v.findIndex(cDe(cEd(e))), 1);
    }
    return v.length ? { L: v, dicho: 'Listo, quité las dos.' } : null;
  },
  /* «a la mitad, y la otra mitad en Plata» */
  ({ x, L }) => {
    const m = new RegExp(
      `^(?:(?:b[aá]j\\p{L}*|d[eé]j\\p{L}*|pon\\p{L}*|que\\s+sea|c[aá]mbi\\p{L}*)\\s+)?(?:a\\s+)?(?:la\\s+)?mitad(?:\\s+(?:de\\s+)?(${G_ED}))?\\s+(?:y\\s+)?(?:la\\s+)?(?:otra\\s+)?mitad\\s+(?:en|de|con|por|a)?\\s*(${G_ED})$|^c[aá]mbi\\p{L}*\\s+la\\s+mitad\\s+(?:por|a)\\s+(${G_ED})$`,
      'iu',
    ).exec(x);
    if (!m || cClases(L).length != 1 || L.length % 2) return null;
    const v = cClon(L);
    v.forEach((q, i) => {
      if (i >= L.length / 2) q.botella = cEd(m[2] || m[3]);
      else if (m[1]) q.botella = cEd(m[1]);
    });
    return { L: v, dicho: 'Listo, mitad y mitad.' };
  },
  /* «mejor 7 y 5», «7 con Plata y 5 con Oro»: las mismas, repartidas de otra forma */
  ({ x, L }) => {
    const cl = cClases(L);
    if (cl.length != 2 || L.some((q) => q.texto) || L[cl[0]].tipo != L[cl[1]].tipo) return null;
    const m = new RegExp(
      `^(?:que\\s+sean\\s+|son\\s+|quiero\\s+)?(${G_NUM})(?:\\s+(?:cajas\\s+)?(?:con\\s+|de\\s+)?(${G_ED}))?\\s+y\\s+(${G_NUM})(?:\\s+(?:cajas\\s+)?(?:con\\s+|de\\s+)?(${G_ED}))?$`,
      'iu',
    ).exec(x);
    if (!m || cN(m[1]) + cN(m[3]) != L.length || !!m[2] != !!m[4]) return null;
    const [a, b] = m[2] ? [m[2], m[4]].map((e) => L.find(cDe(cEd(e)))) : cl.map((i) => L[i]);
    if (!a || !b || a == b) return null;
    return {
      L: [...Array(cN(m[1])).fill(a), ...Array(cN(m[3])).fill(b)].map((q) => ({ ...q })),
      dicho: 'Listo, repartidas así.',
    };
  },
  /* «nada más quiero dos, la Plata y la Rosa», «solo la Rosa», «quédate nada más con las dos de Oro» */
  ({ x, L }) => {
    if (L.some(cEsCaja) || cClases(L).length < 2) return null;
    const SOLO =
      '(?:(?:ya\\s+)?(?:solo|s[oó]lo|solamente|nom[aá]s|nada\\s+m[aá]s|[uú]nicamente)|qu[eé]d\\p{L}*|d[eé]j\\p{L}*)';
    if (!new RegExp(`(?<!\\p{L})${SOLO}(?!\\p{L})`, 'iu').test(x)) return null;
    /* «Oro 24K» y «Oro Rosa» son de oro: se pregunta cuál */
    const oros = new RegExp(
      `^(?:${SOLO}\\s+)+(?:quiero\\s+)?(?:con\\s+)?las(?:\\s+dos)?\\s+(?:de\\s+)?(?:oro|doradas)$`,
      'iu',
    ).test(x);
    if (oros && L.some(cDe('oro')) && L.some(cDe('rosa'))) {
      const dos = L.filter((q) => q.botella != 'plata'),
        una = L.filter(cDe('oro'));
      return /las\s+dos/i.test(x) ? { L: dos, dicho: 'Listo, solo las de oro.' } : { duda: [dos, una] };
    }
    if (
      new RegExp(
        `^(?:${SOLO}\\s+)+(?:quiero\\s+)?(?:la|una|con\\s+la)\\s+(?:m[aá]s\\s+barata|de\\s+menor\\s+precio)$`,
        'iu',
      ).test(x) &&
      L.some(cDe('plata'))
    )
      return { L: L.filter(cDe('plata')), dicho: 'Listo, solo la Plata, que es la de menor precio.' };
    const eds = [
        ...x.matchAll(new RegExp(`(?<!\\p{L})(?:la|las|una|el)\\s+(?:de\\s+)?(${G_ED})(?!\\p{L})`, 'giu')),
      ].map((m) => cEd(m[1])),
      n = new RegExp(`(?:quiero|en|con|deja|dejame)\\s+(${G_NUM})(?!\\p{L})`, 'iu').exec(x);
    const resto = limpia(x)
      .replace(new RegExp(`\\b(?:la|las|una|el) (?:de )?${G_ED}(?![a-z])`, 'gi'), ' ')
      .replace(
        /\b(?:ya|solo|solamente|nomas|nada|mas|unicamente|quedate|queda|quedan|dejame|deja|dejalo|dejala|dejalas|quiero|en|con|y|dos|las|la|me|a)\b/g,
        ' ',
      )
      .replace(/[ ,]/g, '');
    if (!eds.length || resto || new Set(eds).size != eds.length || !eds.every((e) => L.some(cDe(e)))) return null;
    const v = L.filter((q) => eds.includes(q.botella));
    if (v.length == L.length || (n && !/^una?$/i.test(n[1]) && cN(n[1]) != v.length)) return null;
    return { L: v, dicho: `Listo, solo ${juntaY(eds.map((e) => `la ${producto(e).n}`))}.` };
  },
  /* «quita las de oro», cuando lleva Oro 24K y Oro Rosa */
  ({ x, L }) => {
    if (
      !new RegExp(`^${cMerma}\\s+(?:todas\\s+)?las\\s+(?:de\\s+)?(?:oro|doradas)$`, 'iu').test(x) ||
      L.some(cEsCaja) ||
      !L.some(cDe('oro')) ||
      !L.some(cDe('rosa'))
    )
      return null;
    const sin = L.filter((q) => q.botella == 'plata');
    return sin.length ? { duda: [sin, L.filter((q) => q.botella != 'oro')] } : null;
  },
  /* «quita la más cara»: la de Oro y la Rosa cuestan lo mismo */
  ({ x, L }) => {
    if (!new RegExp(`^${cMerma}\\s+la\\s+m[aá]s\\s+cara$`, 'iu').test(x) || L.some(cEsCaja)) return null;
    const sin = (e) => {
      const v = cClon(L);
      v.splice(v.findIndex(cDe(e)), 1);
      return v;
    };
    const eds = ['oro', 'rosa'].filter((e) => L.some(cDe(e)));
    return eds.length == 2
      ? { duda: eds.map(sin) }
      : eds.length
        ? { L: sin(eds[0]), dicho: `Listo, quité la ${producto(eds[0]).n}.` }
        : null;
  },
  /* «cambia una por Oro», «una la hago de Oro», «si las cambio por Plata», «si mejor son de Oro», «cámbialas» */
  ({ x, L, pregunta }) => {
    /* PREGUNTAN */
    if (new Set(L.map((q) => q.botella)).size != 1 || !L[0].botella) return null;
    const era = L[0].botella,
      OP = '(?:c[aá]mbi\\p{L}*|hag\\p{L}*|haz\\p{L}*|pong\\p{L}*|p[oó]n\\p{L}*|quiero|son|fueran|sean|llevo)';
    const re = [
      `^(?:(?:cu[aá]nto\\s+(?:ser[ií]a|sale|es|cuesta|me\\s+sale)?|si|y|mejor|que)\\s+)*(?:l[ao]s\\s+|me\\s+las\\s+)?${OP}\\s+(?:(l[ao]s|tod[ao]s|las\\s+dos|ambas|${G_NUM}|la|el)\\s+)?(?:botellas?\\s+)?(?:mejor\\s+)?(?:por|a|de|en|con)\\s+(?:la\\s+|las\\s+)?(?:de\\s+)?(${G_ED})(?:\\s+(?:cu[aá]nto(?:\\s+(?:sale|es|cuesta|ser[ií]a|queda|me\\s+sale))?|qu[eé]\\s+(?:precio|tal)))?$`,
      `^(?:(?:cu[aá]nto\\s+(?:ser[ií]a|sale|es|cuesta|me\\s+sale)?|si)\\s+)*(${G_NUM}|las\\s+dos|todas)\\s+(?:de\\s+(?:ellas|esas)\\s+)?(?:la\\s+|las\\s+)?(?:${OP}|es|fuera|va|van)\\s+(?:mejor\\s+)?(?:por|a|de|en|con)\\s+(?:la\\s+)?(${G_ED})(?:\\s+cu[aá]nto(?:\\s+(?:sale|es|cuesta|ser[ií]a))?)?$`,
    ];
    if (!pregunta && !/cu[aá]nto|(?<!\p{L})si\s/iu.test(x) && !/^(?:una?|dos|tres)\s/iu.test(x)) return null; // la orden directa ya la leen los demás
    for (const r of re) {
      const m = new RegExp(r, 'iu').exec(x);
      if (!m || cEd(m[2]) == era) continue;
      const q = m[1] || '',
        n = !q || /^(?:l[ao]s|tod|las|amb)/i.test(q) ? L.length : /^(?:la|el)$/i.test(q) ? 1 : cN(q);
      if (n > L.length) return null;
      return { L: L.map((p, i) => (i >= L.length - n ? { ...p, botella: cEd(m[2]) } : { ...p })), dicho: 'Listo.' };
    }
    return null;
  },
  /* «otra por Rosa», «y 1 por Rosa», después de «cambia una por Oro» */
  ({ x, L }) => {
    const m = new RegExp(
        `^(${G_NUM}|otr[ao])\\s+(?:m[aá]s\\s+)?por\\s+(?:la\\s+|una\\s+)?(?:de\\s+)?(${G_ED})$`,
        'iu',
      ).exec(x),
      era = pasado[pasado.length - 1];
    if (!m || !era || turnoDeCambio < turnoNum - 2 || era.length != L.length) return null;
    const de = METAL.find((k) => cCuenta(era, cDe(k)) > cCuenta(L, cDe(k))),
      n = /^otr/i.test(m[1]) ? 1 : cN(m[1]);
    if (!de || de == cEd(m[2]) || cCuenta(L, cDe(de)) < n) return null;
    const v = cClon(L);
    for (let k = 0; k < n; k++) v[v.findIndex(cDe(de))].botella = cEd(m[2]);
    return { L: v, dicho: `Cambié ${n} × ${producto(de).n} por ${n} × ${producto(cEd(m[2])).n}.` };
  },
  /* «cámbiales las botellas a Plata», «todas con Rosa» */
  ({ x, L }) => {
    const m = new RegExp(
      `^(?:c[aá]mbi\\p{L}*|p[oó]n\\p{L}*|que\\s+(?:sean|vayan))\\s+(?:todas\\s+)?(?:las\\s+)?(?:(?:dos|tres|\\d+)\\s+)?(?:botellas|cajas|todas)\\s+(?:a|por|con|en|de)\\s+(?:la\\s+)?(${G_ED})$`,
      'iu',
    ).exec(x);
    if (!m || !L.some(cEsCaja) || L.some((q) => !cEsCaja(q))) return null;
    return {
      L: L.map((q) => ({ ...q, botella: cEd(m[1]) })),
      dicho: `Listo, todas las cajas con ${producto(cEd(m[1])).n}.`,
    };
  },
  /* «ponle una Plata», y solo lleva botellas */
  ({ x, L }) => {
    const m = new RegExp(
      `^(?:agr[eé]g|p[oó]n|s[uú]m|a[ñn][aá]d|[eé]ch|aum[eé]nt)\\p{L}*\\s+(${G_NUM}|otr[ao])\\s+(?:botellas?\\s+)?(?:de\\s+)?(?:la\\s+)?(${G_ED}s?)(?:\\s+m[aá]s)?$`,
      'iu',
    ).exec(x);
    if (!m || L.some(cEsCaja)) return null;
    const n = /^otr/i.test(m[1]) ? 1 : cN(m[1]);
    return n && n <= TOPE
      ? {
          L: [...L, ...Array.from({ length: n }, () => kItem('suelta', cEd(m[2])))],
          dicho: `Agregué ${n} × ${producto(cEd(m[2])).n}.`,
        }
      : null;
  },
  /* «ya no quiero la Rosa», «ni la Plata» */
  ({ x, L }) => {
    const m = new RegExp(`^ni\\s+(?:l[ao]s?\\s+|el\\s+)(?:de\\s+)?(${G_ED}s?)$`, 'iu').exec(x),
      era = pasado[pasado.length - 1];
    if (!m || !era || turnoDeCambio < turnoNum - 1 || era.length <= L.length || !L.some(cDe(cEd(m[1])))) return null;
    return { L: L.filter((q) => q.botella != cEd(m[1])), dicho: `Quité la ${producto(cEd(m[1])).n}.` };
  },
  /* «entonces uno», cuando lleva dos iguales */
  ({ x, L, orig }) => {
    const m = new RegExp(
      `^(?:(?:pues|entonces|que\\s+sean?|solo|nom[aá]s|dame|d[eé]jame)\\s+)*(${G_NUM})(?:\\s+(?:sol[ao]|nom[aá]s|nada\\s+m[aá]s))?$`,
      'iu',
    ).exec(x);
    if (
      !m ||
      cClases(L).length != 1 ||
      !/(?<!\p{L})(?:entonces|que\s+sean?|solo|nom[aá]s|mejor|nada\s+m[aá]s)(?!\p{L})/iu.test(orig) ||
      cN(m[1]) > L.length ||
      !cN(m[1])
    )
      return null;
    return { L: cPonN(L, 0, cN(m[1])), dicho: `Va, ${cN(m[1])}.` };
  },
  /* «regresa la Plata», aunque la haya quitado hace rato */
  ({ x, L }) => {
    const m = new RegExp(
      `^(?:reg[re]*[eé]s\\p{L}*|devu[eé]lv\\p{L}*|vuelv\\p{L}*\\s+a\\s+(?:poner|agregar|meter)\\p{L}*)\\s+(?:l[ao]s?\\s+|el\\s+)(?:de\\s+)?(${G_ED}s?)$`,
      'iu',
    ).exec(x);
    if (!m) return null;
    const e = cEd(m[1]),
      era = pasado
        .slice()
        .reverse()
        .find((f) => f.filter(cDe(e)).length > L.filter(cDe(e)).length);
    if (!era) return null;
    if (era.length == L.length && era == pasado[pasado.length - 1]) return { L: era, dicho: 'Va, quedó como estaba.' };
    const falta = era.filter(cDe(e)).slice(L.filter(cDe(e)).length);
    return { L: [...L, ...falta.map((q) => ({ ...q }))], dicho: `Va, regresé la ${producto(e).n}.` };
  },
  /* «mejor dos, otra para la jefa» */
  ({ x, L }) => {
    const m = /^dos\s*,?\s+(?:y\s+)?(?:la\s+)?otra\s+(?:es\s+)?para\s+(?:la|el|mi)\s+(\p{L}+)$/iu.exec(x);
    return m && L.length == 1
      ? {
          L: [{ ...L[0] }, { ...L[0], texto: '', tipo: L[0].tipo == 'pers' ? 'caja' : L[0].tipo, para: m[1] }],
          dicho: 'Va, son dos.',
        }
      : null;
  },
  /* «una de cada una mejor», y lleva 3 iguales */
  ({ x, L, orig }) =>
    /^(?:que\s+sean?\s+)?una\s+de\s+cada\s+una$/iu.test(x) &&
    /mejor/iu.test(orig) &&
    L.length == 3 &&
    cClases(L).length == 1 &&
    !cEsCaja(L[0])
      ? { L: METAL.map((k) => kItem('suelta', k)), dicho: 'Listo, una de cada una.' }
      : null,
  /* «son 3 cajas», cuando va leída una sola clase */
  ({ x, L, foto }) => {
    const m = new RegExp(
      `^(?:son|ser[ií]an|van\\s+a\\s+ser|que\\s+sean)\\s+(${G_NUM})(?:\\s+(cajas?|botellas?|piezas))?(?:\\s+en\\s+total)?$`,
      'iu',
    ).exec(x);
    if (!m || cClases(L).length != 1 || foto.piezas || L[0].texto) return null;
    if (/^caja/i.test(m[2] || '') != cEsCaja(L[0]) && m[2]) return null;
    const n = cN(m[1]);
    return n && n <= TOPE ? { L: cPonN(L, 0, n), dicho: `Va, son ${n}.` } : null;
  },
);

/* ── lo que se va juntando antes de pedir: nombres, cuántos son ── */
const C_CADA =
  /(?<!\p{L})(?:una?\s+(?:caja\s+)?(?:(?:con\s+su\s+nombre\s+)?(?:para|a|por)\s+)?cada\s+(?:quien|un[oa]|cual|persona)|cada\s+(?:quien|un[oa]|cual)\s+(?:con\s+su|la\s+suya|una)|con\s+su\s+nombre\s+cada\s+(?:quien|un[oa]))(?!\p{L})/iu;
const C_NOM =
  '(?:(?:Sra?|Dra?|Lic|Ing|Arq|Mtr[oa]|Prof)\\.\\s+|(?:El|La|Don|Doña|Tío|Tía)\\s+)?\\p{Lu}\\p{L}+(?:\\s+\\p{Lu}\\p{L}+)?';
function nombresDichos(orig) {
  const x = orig.replace(/\s+/g, ' ');
  /* «mi maestra Conchita y otro para la directora Elvira» */
  const uno = [
    ...x.matchAll(/(?:para|a)\s+(?:mi|la|el|al|mis)\s+\p{Ll}+\s+(\p{Lu}\p{Ll}+(?:\s+\p{Lu}\p{Ll}+)?)/gu),
  ].map((m) => m[1]);
  if (uno.length > 1) return uno;
  const para = [
    ...x.matchAll(
      /(?:una?|otr[ao])\s+(?:(?:caja|regalo)\s+)?(?:para|a)\s+(\p{Lu}\p{Ll}+(?:\s+\p{Lu}\p{Ll}+)?)(?!\p{L})/gu,
    ),
  ].map((m) => m[1]);
  if (para.length > 1) return para;
  const l = new RegExp(
    `(?:^|[:,]\\s*|\\s(?:para|son|de)\\s+)((?:${C_NOM}\\s*,\\s*)*${C_NOM}\\s+(?:y|e)\\s+${C_NOM})(?!\\p{L})`,
    'u',
  ).exec(x);
  const n = l ? parteNombres(l[1]).map((q) => q.trim().replace(/(?<=\p{L}{3})\.$/u, '')) : [];
  return n.length > 1 && n.every((q) => pareceNombre(q) != 'no' && !P_COSA.test(q) && !lugares(` a ${q}`).ciudad)
    ? n
    : [];
}
/* con el pedido vacío: «una caja con su nombre para cada quien», «10 sin nombre y 5 con nombre» → la lista, o null */
function juntaPedido(orig, L) {
  const { x } = cPela(orig),
    s = limpia(x);
  if (/[?¿]/.test(orig)) return null;
  const ahora = nombresDichos(orig),
    ya = ahora.length ? ahora : platica.nombres || [],
    ed = [...x.matchAll(new RegExp(`(?<!\\p{L})${G_ED}(?!\\p{L})`, 'giu'))].map((m) => cEd(m[0])),
    una = new Set(ed).size == 1 ? ed[0] : '';
  /* «6, tres con nombre y tres sin nombre» */
  const CON = new RegExp(
      `(?<!\\p{L})(${G_NUM})\\s+(?:cajas\\s+)?(?:(con\\s+nombre|personalizadas)|(sin\\s+nombre|normales|de\\s+regalo))(?!\\p{L})`,
      'giu',
    ),
    partes = [...x.matchAll(CON)];
  if (partes.length == 2 && !!partes[0][2] != !!partes[1][2]) {
    const n = partes.map((m) => cN(m[1])),
      total = new RegExp(`(?<!\\p{L})(${G_NUM})(?:\\s+cajas)?(?=\\s*[,:.]|\\s+(?:cajas\\s+)?(?:a|para))`, 'iu').exec(
        x.slice(0, partes[0].index),
      );
    if ((!total || cN(total[1]) == n[0] + n[1]) && (/cajas?/i.test(x) || L.some(cEsCaja)) && ed.length < 2)
      return partes.flatMap((m, i) => Array.from({ length: n[i] }, () => kItem(m[2] ? 'pers' : 'caja', una, '')));
  }
  const nombre = /(?<!\p{L})(?:nombres?|personaliz\p{L}+|grab\p{L}+)(?!\p{L})/iu.test(orig) || platica.conNombre;
  /* «una caja para cada quien», y ya dijo quiénes son */
  const nadie = !ahora.length && /\s\p{Lu}\p{Ll}+/u.test(orig.replace(/(?:Oro|Plata|Rosa)/g, '')); // nombró a alguien y no se entendió a quiénes
  if (C_CADA.test(orig) && !nadie && (/cajas?/i.test(orig) || platica.tipo) && ed.length < 2) {
    const nn =
      /(?<!\p{L})(?:mis?|nuestr[oa]s|las|los)\s+(\d{1,2}|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|doce)\s+\p{L}+/iu.exec(
        orig,
      );
    if (ya.length > 1 && (!nn || cN(nn[1]) == ya.length))
      return ya.map((q) => kItem(nombre ? 'pers' : 'caja', una, nombre ? q : ''));
    if (nn && nombre) return Array.from({ length: cN(nn[1]) }, () => kItem('pers', una, ''));
    const par = /(?<!\p{L})mis\s+(?:pap[aá]s|padres|suegros|abuelos|padrinos)(?!\p{L})/iu.test(orig);
    if (par && nombre) return [kItem('pers', una, ''), kItem('pers', una, '')];
  }
  /* «cajas con nombre para Luis, Pedro y Juan», «una caja para Vicky y otra para Sam, con nombre» */
  const cuantas = new RegExp(`(?<!\\p{L})(${G_NUM})\\s+cajas`, 'iu').exec(x);
  if (
    ahora.length > 1 &&
    nombre &&
    /cajas/i.test(x) &&
    !/["“«]|diga|dice/iu.test(x) &&
    ed.length < 2 &&
    (cuantas
      ? cN(cuantas[1]) == ahora.length
      : /(?:^|\s)cajas\s+(?:con\s+nombre|personalizadas)\s+(?:para|a)\s/iu.test(x)) &&
    !/junt|misma|un[ao]\s+sola/iu.test(x) &&
    limpia(x).split(' ').length < 26
  )
    return ahora.map((q) => kItem('pers', una, q));
  if (ahora.length > 1 && nombre && /(?:^|\s)una\s+caja\s+para\s+\p{Lu}/u.test(x) && ed.length < 2)
    return ahora.map((q) => kItem('pers', una, q));
  /* «cajas con nombre», y antes dijo para quiénes */
  if (
    !ahora.length &&
    ya.length > 1 &&
    /^(?:(?:quiero|dame|mejor|unas|las|dos|son)\s+)*cajas\s+(?:con\s+(?:su\s+)?nombre|personalizadas)$/iu.test(x)
  )
    return ya.map((q) => kItem('pers', '', q));
  /* «¿3 de cuál?» → «de oro» */
  const deCual =
    hilo.sueltas &&
    !L.length &&
    new RegExp(
      `^(?:las\\s+)?(?:(?:tres|dos|todas|\\d+)\\s+)?(?:de\\s+)?(?:la\\s+|las\\s+)?(?:de\\s+)?(${G_ED}s?)$`,
      'iu',
    ).exec(x);
  if (deCual) return Array.from({ length: hilo.sueltas }, () => kItem('suelta', cEd(deCual[1])));
  /* «2 de ésa y 1 de la otra», «dame las dos»: las dos de las que se venía hablando */
  const par = platica.dos || [];
  if (par.length == 2) {
    const esa = new RegExp(`(${G_NUM})\\s+de\\s+es[ao]s?\\s+y\\s+(${G_NUM})\\s+de\\s+l[ao]s?\\s+otr[ao]s?$`, 'iu').exec(
      x,
    );
    if (esa)
      return [...Array(cN(esa[1])).fill(par[1]), ...Array(cN(esa[2])).fill(par[0])].map((k) => kItem('suelta', k));
    if (
      platica.juntas == turnoNum - 1 &&
      /^(?:(?:dame|quiero|me\s+llevo|m[aá]ndame|pues)\s+)*(?:las\s+dos|ambas|una\s+de\s+cada\s+una)$/iu.test(x)
    )
      return par.map((k) => kItem('suelta', k));
  }
  /* «de 800 dame 2 y de 900 dame 1» */
  const px_ = [
    ...x.matchAll(
      new RegExp(
        `(?:de(?:\\s+l[ao]s?\\s+de)?\\s+\\$?(800|900)\\s+(?:dame|quiero|m[aá]ndame|ponme)\\s+(${G_NUM})|(${G_NUM})\\s+de\\s+(?:las\\s+de\\s+|la\\s+de\\s+)?\\$?(800|900))(?!\\p{L})`,
        'giu',
      ),
    ),
  ].map((m) => [m[1] || m[4], cN(m[2] || m[3])]);
  const resto800 =
    px_.length &&
    limpia(
      x.replace(
        new RegExp(
          `(?:de(?:\\s+l[ao]s?\\s+de)?\\s+\\$?(?:800|900)\\s+(?:dame|quiero|m[aá]ndame|ponme)\\s+${G_NUM}|${G_NUM}\\s+de\\s+(?:las\\s+de\\s+|la\\s+de\\s+)?\\$?(?:800|900))(?!\\p{L})`,
          'giu',
        ),
        ' ',
      ),
    ).replace(/\b(?:y|dame|quiero|porfa|por|favor|botellas?|gracias)\b|[ ,]/g, '');
  if (px_.length && !resto800) {
    const arma = (k) =>
      px_.flatMap(([p, n]) => Array.from({ length: n }, () => kItem('suelta', p == '800' ? 'plata' : k)));
    return px_.some(([p]) => p == '900') ? { duda: [arma('oro'), arma('rosa')] } : arma();
  }
  /* «4 cajas, una de Plata, dos de Oro y una de Rosa»: las cuatro, repartidas */
  const total_ = new RegExp(
    `^(?:(?:quiero|dame|necesito|ocupo|m[aá]ndame)\\s+)?(${G_NUM})\\s+cajas(?:\\s+de\\s+regalo)?(?!\\p{L})`,
    'iu',
  ).exec(x);
  if (total_ && !nombre) {
    const resto = x.slice(total_[0].length),
      cu = [
        ...resto.matchAll(
          new RegExp(`(${G_NUM})\\s+(?:van\\s+|es\\s+)?(?:de|con|en)\\s+(?:la\\s+)?(${G_ED})(?!\\p{L})`, 'giu'),
        ),
      ],
      sobra_ = limpia(
        resto.replace(
          new RegExp(`(${G_NUM})\\s+(?:van\\s+|es\\s+)?(?:de|con|en)\\s+(?:la\\s+)?(${G_ED})(?!\\p{L})`, 'giu'),
          ' ',
        ),
      ).replace(/\b(?:y|porfa|por|favor|gracias|k|24k?|24)\b|[ ,]/g, '');
    if (cu.length > 1 && !sobra_ && cu.reduce((a, m) => a + cN(m[1]), 0) == cN(total_[1]))
      return cu.flatMap((m) => Array.from({ length: cN(m[1]) }, () => kItem('caja', cEd(m[2]))));
  }
  /* «3 cajas: una a Lupita con su nombre, otra a mi tío sin nombre y otra al doctor con nombre Dr. Peña» */
  if (/(?:caja|regal)/iu.test(orig) && nombre) {
    const cl = x.split(
        /(?:^|[:,]\s*|\s+y\s+|\s+)(?=(?:una|otra|la\s+otra|la\s+[uú]ltima)\s+(?:caja\s+)?(?:es\s+|sea\s+|va\s+)?(?:para|a|al)\s)/iu,
      ),
      cab = new RegExp(`(${G_NUM})\\s+(?:cajas|regalos)`, 'iu').exec(cl[0]);
    const van = cl.slice(1).map((c) => {
      const m =
        /^(?:una|otra|la\s+otra|la\s+[uú]ltima)\s+(?:caja\s+)?(?:es\s+|sea\s+|va\s+)?(?:para|al?)\s+(.+?)\s*,?\s+(?:(con\s+su\s+nombre)|(sin\s+(?:su\s+)?nombre)|(?:con\s+(?:el\s+)?nombre(?:\s+de)?|que\s+diga)\s+(.+?))[\s,.]*$/iu.exec(
          c.trim(),
        );
      if (!m) return null;
      const quien = m[1].replace(/^(?:mi|la|el|su)\s+(?=\p{Ll}+\s+\p{Lu})\p{Ll}+\s+/u, '');
      if (m[3]) return { ...kItem('caja', ''), para: m[1].replace(/^mi\s+/i, '') };
      const y = cNombre(m[4] || quien);
      return y ? { ...kItem('pers', '', y), ...(m[4] ? { para: m[1].replace(/^mi\s+/i, '') } : {}) } : null;
    });
    if (van.length > 1 && van.every(Boolean) && (!cab || cN(cab[1]) == van.length)) return van;
  }
  /* «3 de cada una menos de la Plata» */
  const m = new RegExp(
    `^(?:quiero\\s+|dame\\s+)?(${G_NUM})\\s+de\\s+cada\\s+(?:una|uno)\\s*,?\\s+(?:menos|excepto|sin)\\s+(?:de\\s+)?(?:la\\s+|las\\s+)?(?:de\\s+)?(${G_ED})$`,
    'iu',
  ).exec(x);
  if (m)
    return METAL.filter((k) => k != cEd(m[2])).flatMap((k) =>
      Array.from({ length: cN(m[1]) }, () => kItem('suelta', k)),
    );
  /* «¿3 de cuál?» → «una de cada una» */
  if (/^una\s+de\s+cada\s+una$/iu.test(x) && hilo.sueltas == 3) return METAL.map((k) => kItem('suelta', k));
  return null;
}
/* ── volver atrás ── */
const C_COMO_ESTABA =
  /^(?:as[ií]\s+)?d[eé]j\p{L}*\s+(?:(?:mi\s+pedido|todo|la|el)\s+)?(?:as[ií]\s+)?(?:como|igual\s+que)\s+(?:estaba|iba|antes|ya\s+estaba)n?(?:\s+antes)?$/iu;
const C_OTRA_VEZ =
  /^(?:(?:reg[rs]*[eé]s\p{L}*|devu[eé]lv\p{L}*|vuelv\p{L}*\s+a\s+(?:poner|agregar|meter)\p{L}*|p[oó]n\p{L}*\s+(?:otra\s+vez|de\s+nuevo|de\s+vuelta)|p[oó]ns\p{L}*(?:\s+(?:otra\s+vez|de\s+nuevo))?|d[eé]jal[ao]s?|d[eé]j\p{L}*\s+(?:l[ao]s\s+dos|ambas|tod[ao]s?)|s[ií]\s+(?:d[eé]jal[ao]s?|l[ao]s?\s+(?:quiero|dejo)))\s*)(?:otra\s+vez|de\s+nuevo|de\s+vuelta)?\s*(?:(?:a\s+)?(?:la\s+de\s+|la\s+caja\s+de\s+|la\s+|el\s+|a\s+)?(.+))?$/iu;
/* regresa lo que se acaba de quitar o cambiar */
function regresaLoDeAntes(x, L, niega) {
  if (!pasado.length || turnoDeCambio < turnoNum - 1) return null;
  const era = pasado[pasado.length - 1];
  if (!era.length || kFirma(era) == kFirma(L)) return null;
  if (C_COMO_ESTABA.test(x)) return { L: era, dicho: 'Va, quedó como estaba.' };
  const quito = era.length > L.length || era.some((q) => q.texto && !L.some((z) => z.texto == q.texto));
  /* 6 → «mejor 12» → «no no, la media docena está bien» */
  const n0 =
    niega &&
    new RegExp(
      `^(?:con\\s+|en\\s+)?(?:l[ao]s?\\s+)?(${G_NUM})(?:\\s+(?:de\\s+)?(?:${G_ED}s?|botellas|cajas))?(?:\\s+(?:est[aá]n?\\s+bien|como\\s+estaban?|nom[aá]s))?$`,
      'iu',
    ).exec(x);
  if (n0 && cN(n0[1]) == era.length && era.length != L.length && cClases(era).length == 1)
    return { L: era, dicho: 'Va, quedó como estaba.' };
  /* «no, sí la caja», después de «mejor pura botella» */
  if (
    (niega || /espera/iu.test(x)) &&
    /^(?:s[ií]\s+)?(?:con\s+|en\s+|quiero\s+)?(?:la\s+|su\s+)?caja(?:\s+(?:y|con)\s+nombre)?(?:\s+s[ií])?$/iu.test(x) &&
    era.some(cEsCaja) &&
    !L.some(cEsCaja)
  )
    return { L: era, dicho: 'Va, quedó como estaba.' };
  if (!quito) return null;
  const m = C_OTRA_VEZ.exec(x);
  if (m) {
    if (!m[1])
      return /^d[eé]jal/iu.test(x) && !niega && !/dos|amb|tod/i.test(x)
        ? null
        : { L: era, dicho: 'Va, quedó como estaba.' };
    const t = m[1];
    const ed = new RegExp(`^(?:de\\s+)?(${G_ED})$`, 'iu').exec(t);
    if (
      ed
        ? era.filter(cDe(cEd(ed[1]))).length > L.filter(cDe(cEd(ed[1]))).length
        : cQuienes(era, t).length && !cQuienes(L, t).length
    )
      return { L: era, dicho: 'Va, la regresé.' };
    return null;
  }
  /* «no, la Plata y el Oro»: lo que llevaba */
  if (niega) {
    const eds = [
      ...x.matchAll(new RegExp(`(?<!\\p{L})(?:la|el|las|los)\\s+(?:de\\s+)?(${G_ED})(?!\\p{L})`, 'giu')),
    ].map((q) => cEd(q[1]));
    if (
      eds.length > 1 &&
      /^(?:(?:la|el|las|los)\s+)/iu.test(x) &&
      [...new Set(era.map((q) => q.botella))].sort().join() == [...new Set(eds)].sort().join() &&
      !/\d|dos|tres/iu.test(x)
    )
      return { L: era, dicho: 'Va, quedó como estaba.' };
    const l = /las\s+(?:dos|tres)$/iu.test(x) && cLista(x.replace(/\s+las\s+(?:dos|tres)$/iu, ''));
    if (l && l.every((q) => cQuienes(era, q).length)) return { L: era, dicho: 'Va, quedó como estaba.' };
  }
  return null;
}

const foto_ = (S) => cFoto(S);
/* ── dice que lo deja, o que luego avisa ── */
function loDejaIgual(x, S, orig, niega) {
  const s = limpia(x);
  if (
    /^(?:(?:yo|si|pues) )*(?:luego|despues|al rato|mas tarde|manana|ahorita) (?:te|les) (?:digo|aviso|confirmo|escribo|marco)|^dejame (?:ver|pensar\w*|checar\w*|preguntar\w*)/.test(
      s,
    )
  ) {
    hilo = {};
    return { t: ['Sin prisa. Tu pedido sigue aquí.'], c: [], q: verPedido() };
  }
  if (/^d[eé]jal[ao]s?(?:\s+as[ií])?$/iu.test(x) && (niega || /espera/iu.test(orig))) return true;
  /* «son 6 cajas», y son justo las que lleva */
  const son = new RegExp(`^(?:son\\s+|ser[ií]an\\s+)?(${G_NUM})\\s+(cajas?|botellas?)$`, 'iu').exec(x);
  if (
    son &&
    cN(son[1]) > 1 &&
    cN(son[1]) == S.length &&
    S.every((q) => cEsCaja(q) == /^c/i.test(son[2])) &&
    (S.some((q) => cEsCaja(q) && (!q.botella || (q.tipo == 'pers' && !q.texto))) || /^(?:son|ser)/iu.test(x))
  )
    return tarjetaPedido([`Sí, van ${S.length} ${/^c/i.test(son[2]) ? 'cajas' : 'botellas'}.`], { s: '', st: '' });
  /* «6 cajas de regalo con Plata», y eso es exactamente lo que ya lleva */
  const pide =
    S.length > 1 &&
    !/(?<!\p{L})(?:otr[ao]s?|m[aá]s|tambi[eé]n|agr[eé]g\p{L}*|s[uú]m\p{L}*|adem[aá]s|aparte)(?!\p{L})/iu.test(orig) &&
    kPedido(x.replace(/^(?:son|ser[ií]an|quiero|ped[ií]|dije)\s+/iu, ''));
  if (pide && pide.length > 1 && kFirma(pide) == kFirma(S)) {
    const uno = describe(cosasDe(cFoto(S)));
    hilo = {};
    return {
      ...cierra(`Ya van así: ${esc(uno)}.`),
      q:
        cClases(S).length == 1
          ? [`Agrega ${uno.replace(' × ', ' ').replace(/^(\d+ )Caja de regalo/, '$1cajas de regalo')}`]
          : [],
    };
  }
  /* lo vuelve a decir completo, con los nombres que ya tenía: «2 cajas con nombre, Raúl y Saúl, y una Plata suelta» */
  if (
    pide &&
    pide.length > 1 &&
    pide.some((q) => q.texto) &&
    pide.filter((q) => q.texto).every((q) => cQuienes(S, q.texto).length) &&
    pide.length <= S.length &&
    !/(?<!\p{L})(?:quit|cambi|la\s+de|las\s+de)/iu.test(x)
  ) {
    ponCosas(pide.map((q) => (q.texto ? { ...q, botella: q.botella || S[cQuienes(S, q.texto)[0]].botella } : q)));
    const r = proponerlo(foto_(S));
    return r ? { ...r, c: [], d: [] } : null;
  }
  /* «déjame los oros», «no, las 2 botellas solas», cuando es justo lo que lleva */
  const m = new RegExp(
    `^(?:(?:me\\s+)?(?:d[eé]j\\p{L}*|qu[eé]d\\p{L}*|quiero)\\s+)?(?:nada\\s+m[aá]s\\s+|nom[aá]s\\s+|solo\\s+|con\\s+)*(?:las?|los|el)\\s+(?:(${G_NUM})\\s+)?(?:(?:botellas?|cajas?)(?:\\s+de)?\\s*)?(?:de\\s+)?(${G_ED}s?)?(?:\\s+(?:sol[ao]s?|suelt[ao]s?|as[ií]|como\\s+estaban?))*$`,
    'iu',
  ).exec(x);
  if (m && (niega || /^(?:me\s+)?(?:d[eé]j|qu[eé]d)/iu.test(x))) {
    const de = m[2] ? S.filter(cDe(cEd(m[2]))) : S;
    const cosa = /cajas?/i.test(x) ? S.every(cEsCaja) : /botellas?/i.test(x) ? S.every((q) => !cEsCaja(q)) : true;
    if (cosa && de.length == S.length && (!m[1] || cN(m[1]) == S.length)) return true;
  }
  if (
    /^(?:d[eé]jal[ao]s?\s+)?con\s+(?:el\s+|su\s+|los\s+)?nombres?(?:\s+est[aá]n?\s+bien)?$/iu.test(x) &&
    S.some((q) => q.texto) &&
    S.filter(cEsCaja).every((q) => q.tipo == 'pers')
  )
    return true;
  /* «quita la botella», y la botella va en su caja */
  if (new RegExp(`^${cMerma}\\s+(?:la\\s+)?botella$`, 'iu').test(x) && S.length == 1 && cEsCaja(S[0])) {
    hilo = {};
    return {
      t: ['La caja siempre lleva una botella, la que tú elijas. ¿La cambio por otra, o quito la caja completa?'],
      c: [],
      q: [...METAL.filter((k) => k != S[0].botella).map((k) => `Con ${producto(k).n}`), 'Quita la caja', 'Déjala así'],
    };
  }
  return null;
}
/* «dame otra», «auméntale una», «quítale una»: con varias clases, se pregunta de cuál y se espera la respuesta */
function cualDeTodas({ x, L, foto }) {
  const s = limpia(x),
    clases = cClases(L);
  if (hilo.cual) {
    const m = new RegExp(
      `^(?:(?:otra|una|la|el|de|las|1|una\\s+de|quita|agrega|s[ií]|que\\s+sea)\\s+)*(?:caja\\s+(?:de\\s+regalo\\s+)?(?:con\\s+|de\\s+)?)?(?:las?\\s+|de\\s+)*(${G_ED}s?)$`,
      'iu',
    ).exec(x);
    if (!m) return null;
    const { op, n } = hilo.cual,
      e = cEd(m[1]),
      de = L.map((q, i) => (q.botella == e ? i : -1)).filter((i) => i >= 0);
    if (op == 'suma') {
      const molde =
        de.length && new Set(de.map((i) => kFirma([L[i]]))).size == 1 && cEsCaja(L[de[0]]) && L.every(cEsCaja)
          ? L[de[0]]
          : kItem('suelta', e);
      return {
        L: [...L, ...Array.from({ length: n }, () => ({ ...molde }))],
        dicho: `Agregué ${n} × ${producto(e).n}.`,
      };
    }
    if (de.length < n) return null;
    const van = L.filter((_, i) => !de.slice(0, n).includes(i));
    return van.length ? { L: van, dicho: `Quité ${n} × ${producto(e).n}.` } : null;
  }
  if (
    clases.length < 2 ||
    L.some((q) => q.texto) ||
    new Set(L.map((q) => q.tipo)).size > 1 ||
    clases.some((i) => !L[i].botella)
  )
    return null;
  const mas =
      /^(?:(?:dame|agrega(?:le|me)?|ponme|ponle|quiero|suma(?:le|me)?|aumenta(?:le|me)?|echa(?:le|me)|manda(?:me)?|y) )*(?:(una|1) mas|otra|otro|(?:una|1)(?= ?$))$/.test(
        s,
      ) && /otr|mas|agreg|sum|aument|echa/.test(s),
    menos = /^(?:quita(?:le|me)?|baja(?:le)?|saca(?:le)?) (?:una|uno|1)$/.test(s);
  if (!mas && !menos) return null;
  hilo = { cual: { op: mas ? 'suma' : 'quita', n: 1 } };
  const eds = mas ? METAL : METAL.filter((k) => L.some(cDe(k)));
  return {
    t: [mas ? '¿Otra de cuál?' : '¿Cuál te quito?'],
    c: [],
    q: eds.map((k) => (mas ? `Otra ${producto(k).n}` : `Quita 1 ${producto(k).n}`)),
  };
}

/* ── el turno: ¿es uno de estos cambios? ── */
let turnoNum = 0;
let turnoDeCambio = -9;
function cambiaDirecto(orig, foto) {
  if ((/["“«]/.test(orig) && !/^\s*(?:la|ponle)/i.test(orig)) || /de otra forma\s*$/i.test(orig)) return null;
  const { x, niega, sigue } = cPela(orig),
    pregunta = /¿|\?\s*$/.test(orig) || /(?<!\p{L})cu[aá]nto(?!\p{L})/iu.test(orig);
  if (!x || x.length > 160) return null;
  const pend = hilo.queda || null,
    dos = hilo.lecturas ? hilo.lecturas.map((q) => q.queda) : null;
  const S = cosasDeFoto(foto);
  const igual = (dicho) => {
    hilo = {};
    return { ...cierra(dicho || `Va, tu pedido sigue igual: ${esc(describe(cosasDe(foto)))}.`), claro: true };
  };
  const muestra = (L, dicho, faltan) => {
    ponCosas(L);
    if (!L.length) {
      hilo = {};
      if (faltan) {
        const r = atiende(`quiero ${faltan} botella${faltan > 1 ? 's' : ''}`);
        return { ...r, t: [`${dicho} ${r.t[0]}`, ...r.t.slice(1)] };
      }
      return null;
    }
    anterior = foto;
    recienCambio = true;
    const r = tarjetaPedido([dicho], { s: '', st: '' }, [], !foto.piezas);
    return { ...r, claro: true, q: [...(r.q || []), ...(foto.piezas ? ['Deshacer'] : [])] };
  };
  const propon = (L) => {
    ponCosas(L);
    const r = proponerlo(foto);
    return r ? { ...r, c: [], d: [] } : null;
  };
  /* con el pedido vacío: se junta quiénes son y cuántas van */
  if (!foto.piezas) {
    const leidas = pend ? [cosasDeFoto(pend)] : dos ? dos.map(cosasDeFoto) : [[]];
    /* preguntó cuánto cuesta la caja, y ahora «y la Plata»: sigue preguntando */
    if (
      !pregunta &&
      !pend &&
      !dos &&
      platica.precio == turnoNum - 1 &&
      new RegExp(
        `^\\s*y\\s+(?:de\\s+)?(?:(?:la|el|las|los)\\s+)?(?:de\\s+)?(?:la\\s+(?:de\\s+)?)?${G_ED}\\s*$`,
        'iu',
      ).test(orig)
    ) {
      hilo = {};
      return conLectura(`¿${orig.trim()}?`, foto);
    }
    const j = !pregunta && juntaPedido(orig, leidas[0]);
    if (j && j.duda) return ofreceDos(foto, j.duda.map(cFoto), { t: [] });
    if (j && j.length <= TOPE) return muestra(j, `Agregué ${describe(cosasDe(cFoto(j)))}.`);
    if (!pend && !dos) return null;
    /* lo que se le acaba de leer, corregido */
    const sale = [];
    for (const L of leidas) {
      const h = L.length && !pregunta && haz({ x, niega, sigue, L, orig, foto, pregunta });
      if (h && h.L && !sale.some((q) => kFirma(q.L) == kFirma(h.L))) sale.push(h);
    }
    if (!sale.length || (dos && sale.length != 1 && sale.length != leidas.length)) return null;
    if (sale.length == 1) return muestra(sale[0].L, `Va: ${describe(cosasDe(cFoto(sale[0].L)))}.`);
    return ofreceDos(
      foto,
      sale.map((h) => cFoto(h.L)),
      { t: [] },
    );
  }
  /* regresar lo de antes; sin cambio reciente, «déjalo como estaba» lo deja como está */
  if (!pregunta) {
    const r = !pend && !dos && regresaLoDeAntes(x, S, niega);
    if (r) return muestra(r.L, r.dicho);
    if (C_COMO_ESTABA.test(x)) return igual();
    const q = loDejaIgual(x, S, orig, niega);
    if (q) return q === true ? igual() : { ...q, claro: true };
  }
  /* preguntó cuánto cuesta otra cosa y dice «ok»: puede ser que ya se enteró, o que la quiere */
  const s = limpia(orig);
  if (
    !pregunta &&
    !pend &&
    !dos &&
    platica.precio == turnoNum - 1 &&
    /^(?:(?:ok|okay|oki|va|ah|oh|aja|sale|bueno|perfecto|esta bien|asi esta bien|asi|muy bien|gracias|enterad[ao]|entiendo|ya|de acuerdo|orale|excelente|super|vale) ?,? ?)+$/.test(
      s,
    )
  ) {
    if (/\b(?:ah|oh|gracias|enterad|entiendo|asi)/.test(s)) return igual();
    const chips = ofrecidas.filter((q) => /^(?:Que sean|Quiero (?:1|una)|S[ií], |Mejor|Cambia)/.test(q)).slice(0, 1);
    if (chips.length) {
      const antes = hilo;
      hilo = { ...antes };
      const que = chips[0].replace(/^Quiero /, 'Agrega ');
      return { t: ['¿Lo cambio en tu pedido o solo preguntabas?'], c: [], q: [que, 'Solo preguntaba'], claro: true };
    }
  }
  /* «dame otra», «quítale una», y lleva de varias: ¿cuál? */
  const c = !pregunta && cualDeTodas({ x, L: S, foto });
  if (c && c.L) return muestra(c.L, c.dicho);
  if (c) return { ...c, claro: true };
  /* «mi esposa quiere la Plata»: ¿además, o en lugar de la que lleva? */
  const suya = new RegExp(
    `^(?:mi|el|la)\\s+\\p{L}+\\s+(?:quiere|prefiere|pide)\\s+(?:la|el|una|un)\\s+(?:de\\s+)?(${G_ED})$`,
    'iu',
  ).exec(x);
  if (suya && S.length == 1 && !cEsCaja(S[0]) && S[0].botella != cEd(suya[1]))
    return ofreceDos(foto, [cFoto([...S, kItem('suelta', cEd(suya[1]))]), cFoto([kItem('suelta', cEd(suya[1]))])], {
      t: [],
    });
  if (pend && !pregunta) {
    const P = cosasDeFoto(pend);
    /* «no, en lugar del Oro»: la caja toma esa botella */
    const enLugar = new RegExp(
      `^(?:que\\s+sea\\s+)?en\\s+(?:lugar|vez)\\s+(?:de\\s+|del\\s+)(?:l[ao]s?\\s+|el\\s+)?(?:de\\s+)?(?:botellas?|${G_ED})$`,
      'iu',
    ).test(x);
    if (enLugar && P.length == S.length + 1 && cEsCaja(P[P.length - 1]) && S.length == 1 && !cEsCaja(S[0]))
      return muestra([{ ...P[P.length - 1], botella: S[0].botella }], 'Listo, la caja va en lugar de la botella.');
    /* ofrecía agregar una cosa, y «no, mejor un Oro»: esa otra */
    const otra = niega && new RegExp(`^(${G_NUM})\\s+(?:de\\s+)?(${G_ED})$`, 'iu').exec(x);
    if (
      otra &&
      P.length > S.length &&
      S.every((q) => cCuenta(P, (z) => kFirma([z]) == kFirma([q])) >= cCuenta(S, (z) => kFirma([z]) == kFirma([q])))
    )
      return muestra(
        [...S, ...Array.from({ length: cN(otra[1]) }, () => kItem('suelta', cEd(otra[2])))],
        `Agregué ${cN(otra[1])} × ${producto(cEd(otra[2])).n}.`,
      );
  }
  /* dijo que no a lo que se le propuso, o pide otra cosa: se parte de lo que de verdad lleva */
  if (dos && !niega && !pregunta) return null; // lo nuevo se lee sobre cada una de las dos
  const bases = pend && sigue && !niega ? [cosasDeFoto(pend)] : pend && !niega ? [S, cosasDeFoto(pend)] : [S];
  for (const L of bases) {
    const h = haz({ x, niega, sigue, L, orig, foto, pregunta });
    if (!h) continue;
    if (h.duda) {
      const l = h.duda.filter(Boolean);
      if (l.length < 2) return pregunta ? propon(l[0]) : null;
      hilo = {};
      return ofreceDos(foto, l.map(cFoto), { t: [] });
    }
    if (kFirma(h.L) == kFirma(S)) return igual(`Así va: ${esc(describe(cosasDe(foto)))}.`);
    hilo = {};
    if (L != S && !pregunta) return propon(h.L);
    if (pregunta) {
      const r = propon(h.L);
      if (r) hilo.deDuda = true;
      return r;
    }
    return muestra(h.L, h.dicho, h.faltan);
  }
  /* acaba de cambiar algo y dice «no, agrega una Plata»: ¿sobre lo de antes o sobre lo de ahora? */
  if (
    niega &&
    !pregunta &&
    !pend &&
    !dos &&
    turnoDeCambio == turnoNum - 1 &&
    pasado.length &&
    pasado[pasado.length - 1].length &&
    /^(?:mejor\s+)?(?:agr[eé]g|s[uú]m|p[oó]n|dame|a[ñn][aá]d)/iu.test(x) &&
    P_COSA.test(x)
  ) {
    const era = cFoto(pasado[pasado.length - 1]),
      l = [era, foto]
        .map((f) => otraLectura(x, f))
        .map((o) => (o && !o.raras && o.items.length ? cFoto(o.items) : null));
    if (l.every(Boolean) && !mismoPedido(l[0], l[1])) return ofreceDos(foto, l, { t: [] });
  }
  return null;
}
const haz = (c) => {
  for (const f of CAMBIA) {
    if (c.pregunta && !f.pregunta) continue;
    const r = f(c);
    if (r) return r;
  }
  return null;
};
/* solo estas reglas saben contestar «¿y si…?» con cómo quedaría */
CAMBIA.forEach((f) => {
  if (/PREGUNTAN/.test(f)) f.pregunta = true;
});
const cFoto = (L) => {
  const f = {
    botellas: Object.fromEntries(METAL.map((k) => [k, L.filter((q) => q.tipo == 'suelta' && q.botella == k).length])),
    cajas: L.filter(cEsCaja).map((q) => ({ ...q, botella: q.botella || null })),
  };
  f.piezas = L.length;
  return f;
};
