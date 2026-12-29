/* ───────── 8e. Señala: habla de UNA de sus cajas ─────────
   «a la del abuelo ponle Oro», «la de Plata hazla personalizada que diga Mariana», «la primera con Rosa y la otra sin nombre».
   Primero se busca de cuál habla (por su nombre, su botella, su tipo o su lugar) y luego qué le toca. Solo se cambia esa.
   Si algo no cabe en la frase, devuelve null y siguen las demás reglas; si puede ser más de una, pregunta cuál. */
const S_PRE =
  /^[\s¡¿,.]*(?:(?:ok(?:ay)?|va|sale|bueno|ay|ah|oye|oiga|perd[oó]n|disculp[ae]|mira|f[ií]jate|no|s[ií]|pues|y|pero|entonces|ahora|mejor|porfa(?:vor)?|por\s+favor|espera|m[aá]s\s+bien|sabes\s+qu[eé]|solo\s+que|nom[aá]s\s+que|c[aá]mbi[ae](?:le|me)?(?:\s+la\s+botella)?(?=\s+(?:a|de|en|la|las)\s))(?!\p{L})[\s,.]*)*/iu;
const S_ART = /^(?:(?:a|en|de|para)\s+)?(la|las)\s+/iu;
const S_NADA =
  /^[\s,]*(?:(?:mejor|ahora|que|y|tambi[eé]n|s[ií]|entonces|la\s+quiero|qui[eé]rola|quiero|siempre|va|vaya|sea|fuera|lleve|traiga|tenga|venga|es|ponl[ea]s?|ponme(?:la|le)?|p[oó]nganle|pon|c[aá]mbi[ae](?:las?|le|mela|me)?|p[aá]sal[ae]|hazlas?|h[aá]zmela|d[eé]jala|[eé]ch[ae]le|m[eé]tele|dale|porfa(?:vor)?|por\s+favor|la\s+botella|botella)(?!\p{L})[\s,]*)*/iu;
const S_COLA =
  /^[\s,]*(?:(?:y\s+)?(?:la\s+otra|las\s+otras|las?\s+dem[aá]s|lo\s+dem[aá]s|el\s+resto|todo\s+lo\s+dem[aá]s)\s+(?:(?:se\s+queda|d[eé]jala|d[eé]jalas|qu[eé]date|que\s+siga|quedan?|sigue|siguen)\s+)?(?:igual|as[ií]|como\s+est[aá]n?|normal)?|porfa(?:vor)?|por\s+favor|gracias|mejor|entonces|tambi[eé]n|si\s+se\s+puede|nada\s+m[aá]s|nom[aá]s|y\s+ya|24\s*k)?[\s,.!]*$/iu;
const sPalabras = (x) =>
  limpia(x)
    .split(/[^\p{L}\d]+/u)
    .filter((w) => w && !/^(?:de|del|la|las|el|los|mi|mis|don|dona|sr|sra|lic|ing|y)$/.test(w));
const sParecen = (a, b) =>
  a == b || a == `${b}s` || b == `${a}s` || (Math.min(a.length, b.length) > 3 && seParece(a, b));
/* «del abuelo», «de plata», «personalizada», «segunda» → cuáles de sus cajas; null si no es ninguna */
function sCuales(dice, ya, plural) {
  const cs = Pedido.cajas,
    libres = cs.filter((c) => !ya.includes(c));
  let t = limpia(dice)
      .replace(/^[\s,"“«]+|[\s,"”»]+$/g, '')
      .replace(/\s+/g, ' '),
    van = libres,
    dijo = false,
    m;
  if (/^cajas?$/.test(t)) return cs.length == 1 || ya.length ? libres : null;
  if (/^(?:otras?|otras? cajas?|demas|restantes?)$/.test(t)) return ya.length ? libres : null;
  if ((m = /^(dos|tres|cuatro|cinco|\d{1,2})(?: cajas?)?$/.exec(t)) && plural)
    return mNum(m[1]) == cs.length ? cs : null;
  t = t.replace(/^cajas? (?=\S)/, '');
  if ((m = /^(?:(primera|1a?)|(segunda|2a?)|(tercera|3a?)|(cuarta|4a?)|(quinta|5a?)|(ultima))(?: cajas?)?$/.exec(t))) {
    const i = m[6] ? cs.length - 1 : m.slice(1, 6).findIndex(Boolean);
    return cs[i] ? [cs[i]] : null;
  }
  for (;;) {
    t = t.replace(
      /^(?:(?:de la|de el|del|de|que dice|que diga|que lleva|que trae|que es|que va|que iba|con|para|en|y|,) )+/,
      '',
    );
    if ((m = /^(?:personalizadas?|grabadas?|(?:el )?nombre|letras)(?= |$)/.exec(t))) {
      van = van.filter((c) => c.tipo == 'pers');
    } else if ((m = /^(?:regalo|normal(?:es)?|sencillas?|sin nombre|lisas?)(?= |$)/.exec(t))) {
      van = van.filter((c) => c.tipo == 'caja');
    } else if ((m = /^(?:oro rosa|rosa|oro|plata|dorada|plateada)(?: 24 ?k)?(?= |$)/.exec(t))) {
      const k = kEd(m[0]);
      if (!dijo && !/\bcaja/.test(limpia(dice)) && Pedido.cuenta(k)) return null; // también lleva esa botella suelta
      van = van.filter((c) => c.botella == k);
    } else break;
    dijo = true;
    t = t.slice(m[0].length).trim();
    if (!t) return van.length ? van : null;
  }
  const suyas = sPalabras(t);
  if (!suyas.length || suyas.length > 4) return null;
  const con = van.filter((c) => {
      const tiene = sPalabras(`${c.texto || ''} ${c.para || ''}`);
      return suyas.every((w) => tiene.some((q) => sParecen(w, q)));
    }),
    justo = con.filter((c) => limpia(c.texto || '') == t);
  return justo.length ? justo : con.length ? con : null;
}
/* «con Oro y que diga Mariana» → { botella, texto, tipo } o { fuera }; null si sobra algo */
function sQueCambia(dice) {
  const r = {};
  let x = dice;
  if (
    /^[\s,]*(?:mejor\s+)?(?:qu[ií]t[ae](?:la|las|mela)|ya\s+no(?:\s+(?:la\s+)?(?:quiero|va))?|siempre\s+no|no\s+la\s+quiero|canc[eé]l[ae](?:la|mela)|b[oó]rr[ae](?:la|mela)|elim[ií]n[ae]la)[\s.!,]*(?:porfa(?:vor)?|por\s+favor)?[\s.!]*$/iu.test(
      x,
    )
  )
    return { fuera: true };
  for (let i = 0; i < 4; i++) {
    if (i && S_COLA.test(x)) return r;
    let m = /^[\s,]*(?:mejor\s+)?(?:qu[ií]tale|b[oó]rrale)\s+(?:el\s+|las\s+)?(?:nombre|texto|grabado|letras)/iu.exec(
      x,
    );
    if (m) {
      Object.assign(r, { tipo: 'caja', texto: '' });
      x = x.slice(m[0].length);
      continue;
    }
    m =
      /^[\s,]*(?:y\s+)?(?:(?:mejor|ahora|tambi[eé]n|hazla|h[aá]zmela|ponla|que\s+(?:sea|vaya)|c[aá]mbiala|la\s+quiero|a|en|con|por|una)\s+)*((?:personalizada|grabada|con\s+(?:su\s+)?nombre)(?!\s+de\s)|(?:de\s+regalo|normal|sencilla|sin\s+(?:nombre|letras|grabar|grabado|texto|nada)))(?!\p{L})/iu.exec(
        x,
      );
    if (m && !(r.tipo || /^\s*(?::|["“«])/.test(x.slice(m[0].length)))) {
      const pers = /^(?:person|grab|con)/i.test(m[1]);
      Object.assign(r, pers ? { tipo: 'pers' } : { tipo: 'caja', texto: '' });
      x = x.slice(m[0].length);
      continue;
    }
    m =
      /^[\s,]*(?:(?:y|mejor|ahora|tambi[eé]n|pero)\s+)*(?:que\s+(?:diga|lleve(?=\s+(?:el\s+)?nombre)|tenga(?=\s+(?:el\s+)?nombre))|diga|(?:ponle|p[oó]nganle|gr[aá]bale|c[aá]mbiale|con|lleva|a|personalizada|grabada)(?=\s+(?:con\s+)?(?:el\s+|su\s+)?nombre|\s*["“«])|(?:ponle|p[oó]nganle|gr[aá]bale|personalizada|grabada)(?=\s*:?\s+\p{Lu}))\s*:?\s*(?:con\s+)?(?:(?:el\s+|su\s+)?nombre\s*(?:de\s+|a\s+|por\s+|:\s*)?)?/iu.exec(
        x,
      );
    const q = m && r.texto == undefined && kTexto(x.slice(m[0].length)),
      esEd = q && new RegExp(`^(?:la\\s+)?${K_ED}`, 'iu').test(q.texto);
    if (q && !esEd) {
      Object.assign(r, { tipo: 'pers', texto: q.texto });
      x = x.slice(m[0].length + q.largo);
      continue;
    }
    x = x.replace(S_NADA, '');
    m = new RegExp(`^\\s*(?:(?:con|de|a|por|en|la|una?)\\s+)*(${K_ED})(?:\\s+24\\s*k)?`, 'iu').exec(x);
    if (!m || r.botella) return null;
    r.botella = kEd(m[1]);
    r.laOtra = /\bla\s/iu.test(m[0].slice(0, -m[1].length)); // «con la Rosa»: la que ya nombró
    x = x.slice(m[0].length);
  }
  return S_COLA.test(x) ? r : null;
}
/* «la del abuelo» + «con Oro»: el corte que se entiende de los dos lados; si hay varios, el que nombra con más palabras */
function sParte(trozo, ya) {
  const art = S_ART.exec(trozo);
  if (!art) return null;
  const resto = trozo.slice(art[0].length),
    cortes = [...resto.matchAll(/[\s,]+/g)].map((m) => m.index).slice(0, 7);
  let mejor = null;
  for (const i of cortes) {
    const cuales = sCuales(resto.slice(0, i), ya, /^las$/i.test(art[1]));
    if (!cuales) continue;
    const que = sQueCambia(resto.slice(i));
    if (que) mejor = { cuales, que, plural: /^las$/i.test(art[1]) };
  }
  return mejor;
}
/* «ponle Oro a la del abuelo» → «la del abuelo con Oro» */
const S_VOLTEA = new RegExp(
  `^(?:(?:p[oó]n(?:le|lo)?|p[oó]nganle|[eé]ch[ae]le|m[eé]tele|dale|quiero|c[aá]mbi[ae]le(?:\\s+la\\s+botella)?\\s+(?:a|por))\\s+)?(?:(?:con|la|el)\\s+)?(${K_ED}|(?:nombre\\s+(?:de\\s+)?)?["“«]?\\p{Lu}[\\p{L}.]*(?:\\s+\\p{Lu}[\\p{L}.]*){0,2}["”»]?)\\s+(?:a|en|para)\\s+(la\\s+.+)$`,
  'iu',
);
const S_UNA_CON_NOMBRE =
  /^(?:p[oó]n(?:le|gan?le|er|erle)?\s+(?:un\s+|el\s+)?nombre\s+(?:a|en)\s+una(?:\s+(?:de\s+(?:ellas|esas|las\s+cajas)|caja))?|a\s+una(?:\s+(?:de\s+(?:ellas|esas|las\s+cajas)|caja))?\s+(?:ponle|que\s+lleve|que\s+tenga)\s+(?:un\s+|el\s+)?nombre|una\s+(?:que\s+sea|hazla|mejor|que\s+vaya)\s+(?:con\s+nombre|personalizada)|(?:haz|que\s+sea)\s+una\s+personalizada)$/iu;
const sLaCaja = (c) =>
  c.texto ? `la caja «${c.texto}»` : `la caja ${c.tipo == 'pers' ? 'personalizada' : 'de regalo'}`;
function senala(orig) {
  if (!Pedido.cajas.length || /[?¿]/.test(orig) || orig.length > 160) return null;
  const casa = domicilio(escritura(orig)).resto;
  let x = casa.replace(S_PRE, '').replace(/[\s.!]+$/, ''),
    m;
  if ((m = /^qu[ií]ta(?:me|le)?\s+(?:(el\s+nombre|el\s+texto|las\s+letras)\s+(?:a|de)\s+)?(la\s+.+)$/iu.exec(x)))
    x = `${m[2]} ${m[1] ? 'quítale el nombre' : 'quítala'}`;
  else if ((m = S_VOLTEA.exec(x)) && !S_ART.test(x))
    x = `${m[2]} ${new RegExp(`^${K_ED}$`, 'iu').test(m[1]) ? 'con' : 'que diga'} ${m[1].replace(/^nombre\s+(?:de\s+)?/iu, '')}`;
  /* «ponle nombre a una», «a una que lleve nombre»: esa pasa a personalizada y falta el texto */
  const sin = Pedido.cajas.filter((c) => c.tipo == 'caja');
  if (S_UNA_CON_NOMBRE.test(x) && sin.length) {
    sin[0].tipo = 'pers';
    const mas = producto('pers').$ - producto('caja').$;
    const r = tarjetaPedido(
      [
        `Va, una de las cajas${sin[0].botella ? ` con ${producto(sin[0].botella).n}` : ''} pasa a personalizada: ${$(mas)} más.`,
      ],
      leido || lee(orig, limpia(orig)),
    );
    return r && { ...r, claro: true };
  }
  /* «a una ponle Lupita» */
  if (
    (m = /^a\s+una(?:\s+(?:de\s+(?:ellas|esas|las\s+cajas)|caja))?\s+(.+)$/iu.exec(x)) &&
    new Set(Pedido.cajas.map((c) => kFirma([kItem(c.tipo, c.botella, c.texto)]))).size == 1
  )
    x = `la primera ${m[1]}`;
  if (!S_ART.test(x)) return null;
  const ya = [],
    cambios = [];
  for (const trozo of x.split(
    /\s*(?:[,;]\s*(?:y\s+)?|\s+y\s+)(?=(?:(?:a|en|de)\s+)?(?:la|las)\s+(?!dem[aá]s\s+(?:igual|as[ií])|otras?\s+(?:igual|as[ií]|se\s+queda|d[eé]jala)|botella))/iu,
  )) {
    const p = sParte(trozo, ya);
    if (!p) return null;
    let { cuales } = p;
    if (!p.plural && cuales.length > 1) {
      if (new Set(cuales.map((c) => kFirma([kItem(c.tipo, c.botella, c.texto)]))).size > 1)
        return cambios.length ? null : sPreguntaCual(cuales, p.que);
      cuales = cuales.slice(0, 1);
    }
    /* dos cajas, una Oro y una Rosa: «la de mi mamá con la Rosa» es cruzarlas, no dos Rosas */
    if (
      p.que.laOtra &&
      Pedido.cajas.length == 2 &&
      cuales.length == 1 &&
      cuales[0].botella != p.que.botella &&
      Pedido.cajas.some((c) => c != cuales[0] && c.botella == p.que.botella)
    )
      return null;
    ya.push(...cuales);
    cambios.push({ cuales, que: p.que });
  }
  const era = Pedido.piezas(),
    hizo = [];
  let subio = 0;
  cambios.forEach(({ cuales, que }) =>
    cuales.forEach((c) => {
      const antes = { ...c },
        nombre = sLaCaja(c) + (!c.texto && c.botella && Pedido.cajas.length > 1 ? ` de ${producto(c.botella).n}` : '');
      if (que.fuera) {
        Pedido.sacaCaja(c);
        return hizo.push(`Quité ${nombre}.`);
      }
      if (que.botella) c.botella = que.botella;
      if (que.texto != undefined) c.texto = que.texto ? comoNombre(que.texto) : '';
      if (que.tipo) c.tipo = que.tipo;
      if (antes.tipo != c.tipo) subio += c.tipo == 'pers' ? 1 : -1;
      const dice = [
        antes.tipo != c.tipo && (c.tipo == 'pers' ? 'ahora es personalizada' : 'ahora es de regalo, sin nombre'),
        c.texto && antes.texto != c.texto && `${antes.texto ? 'ahora ' : ''}dice «${c.texto}»`,
        que.botella && `${antes.botella && antes.botella != c.botella ? 'ahora ' : ''}lleva ${producto(c.botella).n}`,
      ].filter(Boolean);
      hizo.push(
        dice.length
          ? `${nombre[0].toUpperCase()}${nombre.slice(1)} ${juntaY(dice)}.`
          : `${nombre[0].toUpperCase()}${nombre.slice(1)} ya va así.`,
      );
    }),
  );
  /* varias de una vez: se lee cómo quedaron todas */
  if (hizo.length > 1 && !hizo.some((h) => /^Quité/.test(h)))
    hizo.splice(
      0,
      hizo.length,
      `Listo: ${describe(cosasDe({ botellas: { plata: 0, oro: 0, rosa: 0 }, cajas: Pedido.cajas }))}.`,
    );
  if (subio)
    hizo.push(
      `${subio > 0 ? 'Son' : 'Baja'} ${$(Math.abs(subio) * (producto('pers').$ - producto('caja').$))} ${subio > 0 ? 'más' : 'menos'}.`,
    );
  if (Pedido.piezas() == era && !/^(?:Quité|Listo)/.test(hizo[0])) hizo[0] = `Listo. ${hizo[0]}`;
  const r = tarjetaPedido(hizo, leido || lee(orig, limpia(orig)));
  return r && { ...r, claro: true };
}
/* «a la personalizada ponle Oro», y lleva dos */
function sPreguntaCual(cuales, que) {
  const con = que.fuera
    ? 'quítala'
    : [
        que.botella && `con ${producto(que.botella).n}`,
        que.texto ? `que diga ${que.texto}` : que.tipo == 'caja' ? 'sin nombre' : que.tipo && 'personalizada',
      ]
        .filter(Boolean)
        .join(' ');
  const l = [
    ...new Set(
      cuales.map((c) =>
        c.texto
          ? `La de ${c.texto}`
          : c.botella
            ? `La caja ${c.tipo == 'pers' ? 'personalizada' : 'de regalo'} de ${producto(c.botella).n}`
            : '',
      ),
    ),
  ].filter(Boolean);
  if (l.length < 2 || l.length > 4) return null;
  return { t: ['¿Cuál de ellas?'], q: l.map((q) => `${q} ${con}`), claro: true };
}
