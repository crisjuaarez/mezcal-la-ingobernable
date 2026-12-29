/* ───────── 8c. Adivina: la última lectura de un cambio ─────────
   Ya lleva pedido, quiso cambiar algo y ninguna regla supo qué. En lugar de contestar «no te entendí», se junta lo que sí se
   entendió (qué hacer, a cuál, con qué) y se enseña cómo quedaría. Nunca cambia nada sola: siempre pide un sí. */

const A_QUITA =
  /(?<!\p{L})(?:qu[ií]t\p{L}*|s[aá]c[ao]\p{L}*|b[oó]rr\p{L}*|canc[eé]l\p{L}*|elimin\p{L}*|ya\s+no|siempre\s+no|no\s+(?:la|las|lo|los)?\s*(?:quiero|va|van|viene[n]?|mandes?|pongas?)|sin\s+(?:la|las)|tampoco)(?!\p{L})/iu;
const A_SUMA =
  /(?<!\p{L})(?:agr[eé]g\p{L}*|a[ñn][aá]d\p{L}*|s[uú]m\p{L}*|s[uú]b[ea]l[ea]\p{L}*|m[eé]t[ea]\p{L}*|[eé]ch\p{L}*|incl[uú]y\p{L}*|tambi[eé]n|tmb|adem[aá]s|aparte(?=\s+(?:una?|otra|\d|dos|tres))|otr[ao]s?|m[aá]s|segunda|tercera|falt[oó]|olvid\p{L}*|encarg\p{L}*)(?!\p{L})/iu;
const A_CAMBIA =
  /(?<!\p{L})(?:c[aá]mbi\p{L}*|mejor|en\s+(?:vez|lugar)|en\s+ves|que\s+sean?|perd[oó]n|equivoqu\p{L}*|exprés\p{L}*|expres[eé]|no\s*,|nel|era|eran|p[oó]n\p{L}*|h[aá]z\p{L}*|p[aá]s[ae]\p{L}*|corrij\p{L}*|corrige\p{L}*|que\s+(?:mejor\s+|nom[aá]s\s+)?digan?)(?!\p{L})/iu;
const A_SOLO =
  /(?<!\p{L})(?:solo|solamente|s[oó]lo|nom[aá]s|nada\s+m[aá]s|[uú]nicamente|me\s+quedo\s+con|deja\p{L}*|d[eé]ja\p{L}*)(?!\p{L})/iu;
const A_TODO = /(?<!\p{L})(?:todo|todas|todos|ambas|las\s+dos|la\s+caja\s+y\s+las?|completo)(?!\p{L})/iu;

/* platica, opina o pregunta: no está cambiando nada */
function soloPlatica(s) {
  /* preguntar cuánto saldría, o «¿y si…?», no es pedirlo */
  if (/\bcuant[oa]s?\b|\bprecio|\bcuesta|\bcobr|^y si\b/.test(s)) return true;
  /* «deja la Rosa» sin decir «solo»: ya la lleva; no se quita lo demás */
  if (
    /\bdeja\w*\b/.test(s) &&
    !/\b(?:solo|solamente|nada mas|nomas|unicamente|me quedo|quit\w*|en (?:\d+|un[ao]|dos|tres))\b/.test(s)
  )
    return true;
  /* platica u opina: «otro día te escribo», «me late más la de Oro», «el otro día probé la Plata» */
  if (
    /\botr[oa]s? (?:dia|vez|persona|numero|pedido|minuto|momento|rato|duda|pregunta|cosa|lado|ocasion|semana|mes|ano|gente|marca|opcion|informacion|tienda|amig\w*)s?\b/.test(
      s,
    )
  )
    return true;
  if (
    /\bsi (?:me|te|les|nos|le) (?:gusta\w*|late|convence\w*|piden|encanta)\b|\b(?:luego|despues|mas adelante|otro dia)\b.*\b(?:pido|encargo|compro|escribo|aviso)\b/.test(
      s,
    )
  )
    return true;
  if (
    /\b(?:me (?:late|gusta) mas|creo que|es mas|son mas|cuentame|platicame|dime|probe|tom(?:e|o|amos|aron)|compr[eo]|compraron|falto una botella|pasada|metales?)\b/.test(
      s,
    ) &&
    !/\b(?:mejor|cambi\w*|agreg\w*|quit\w*|mand\w*|pon\w*)\b/.test(s)
  )
    return true;
  return (
    /\b(?:no me (?:convence|gusta|late|encanta)|les? gusta\w*|se ven? (?:bien|padre|bonit\w*|chid\w*|muy|mas)|me gusto|ver (?:la|las|el|una|como)|de cerca|es (?:mas|muy|la mas|bien) \w+)\b/.test(
      s,
    ) && !/\b(?:mejor|cambi\w*|agreg\w*|quit\w*|mand\w*|pon\w*)\b/.test(s)
  );
}
function adivina(foto, orig, p) {
  if (!foto.piezas || orig.length > 260) return null;
  const f = JSON.parse(JSON.stringify(foto)),
    t = escritura(orig),
    s = limpia(t),
    l = fichas(t);
  if (soloPlatica(s)) return null;
  const eds = l.filter((x) => x.k == 'edicion').map((x) => x.v),
    nums = l.filter((x) => x.k == 'num' && !/^una?$/i.test(x.t.trim())).map((x) => x.v),
    dichos = l
      .filter((x) => /^(?:nombre|dice|cita|llama)$/.test(x.k) && /\p{L}/u.test(x.v || '') && !P_COSA.test(x.v))
      .map((x) => limpiaGrabado(x.v).texto),
    caja = /\bcaj/.test(s),
    botella = /\bbotell|\bsuelt|\bsol(?:a|as|ita|itas)\b/.test(s),
    lisa = /\b(?:sin (?:nombre|grab\w*|letras|nada|texto)|de regalo|normal|sencilla)\b/.test(s),
    conNombre =
      /\b(?:personali\w*|con (?:su |el )?nombre|grabad\w*|con letras)\b/.test(s) && !/\bsin (?:nombre|grab)/.test(s);
  const quita = A_QUITA.test(t),
    suma = A_SUMA.test(t),
    cambia = A_CAMBIA.test(t),
    solo = A_SOLO.test(t);
  if (!(quita || suma || cambia || solo)) return null;
  const llevaSueltas = METAL.filter((k) => f.botellas[k]),
    deEsa = (x) => f.cajas.find((c) => c.texto && ` ${limpia(c.texto)} `.includes(` ${limpia(x)} `)),
    suyas = dichos.filter(deEsa),
    nuevos = dichos.filter((x) => !deEsa(x));
  const pon = (k, n) => (f.botellas[k] = Math.max(0, n));
  const fuera = (cs) => (f.cajas = f.cajas.filter((c) => !cs.includes(c)));
  const lista = () => (JSON.stringify([f.botellas, f.cajas]) == JSON.stringify([foto.botellas, foto.cajas]) ? null : f);

  /* «la segunda mejor personalizada con el nombre Memo» */
  const cualVa = /^(?:.{0,25}\b)?la (primera|segunda|tercera|cuarta|quinta|ultima)\b/.exec(s),
    esaVa =
      cualVa &&
      f.cajas[{ primera: 0, segunda: 1, tercera: 2, cuarta: 3, quinta: 4, ultima: f.cajas.length - 1 }[cualVa[1]]];
  if (esaVa && !quita && (nuevos.length == 1 || eds.length == 1)) {
    if (nuevos.length == 1) Object.assign(esaVa, { tipo: 'pers', texto: nuevos[0] });
    if (eds.length == 1) esaVa.botella = eds[0];
    return lista();
  }
  /* suma: lo que siga se lee como un pedido nuevo */
  if (suma && p && (p.pregunta || /[?¿]/.test(orig)) && !/\b(?:agreg|sum|pon|ech|met|mand)\w*\b/.test(s)) return null;
  if (suma && !quita) {
    if (/\b(?:lo mismo|otro tanto)\b/.test(s)) {
      llevaSueltas.forEach((k) => pon(k, 2 * f.botellas[k]));
      f.cajas = [...f.cajas, ...f.cajas.map((c) => ({ ...c }))];
      return lista();
    }
    const cual = eds[0],
      igual = /\b(?:igual\w*|mism[ao]s?|identic\w*)\b/.test(s),
      modelo = f.cajas[f.cajas.length - 1],
      n = nums[0] || 1;
    if (n > 24) return null;
    if (nuevos.length == 1 || conNombre) {
      f.cajas.push({
        tipo: 'pers',
        botella: cual || (igual && modelo && modelo.botella) || '',
        texto: nuevos[0] || '',
      });
      return lista();
    }
    if (caja || (igual && modelo && !llevaSueltas.length)) {
      for (let i = 0; i < n; i++)
        f.cajas.push(
          igual && modelo
            ? { ...modelo, botella: cual || modelo.botella }
            : { tipo: 'caja', botella: cual || '', texto: '' },
        );
      return lista();
    }
    if (cual) {
      pon(cual, (f.botellas[cual] || 0) + n);
      return lista();
    }
    if (
      llevaSueltas.length == 1 &&
      !f.cajas.length &&
      /\b(?:otr[ao]s?|una mas|\d+ mas|dos mas|tres mas|mas botellas?|agreg\w*|sum\w*|ech\w*|pon\w*|encarg\w*)\b/.test(s)
    ) {
      pon(llevaSueltas[0], f.botellas[llevaSueltas[0]] + n);
      return lista();
    }
    return null;
  }
  /* un texto nuevo para la caja */
  if (nuevos.length == 1 && !quita && !eds.length) {
    const c =
      f.cajas.length == 1
        ? f.cajas[0]
        : suyas.length == 1
          ? deEsa(suyas[0])
          : f.cajas.filter((q) => q.texto).length == 1
            ? f.cajas.find((q) => q.texto)
            : null;
    if (!c) return null;
    Object.assign(c, { tipo: 'pers', texto: nuevos[0] });
    return lista();
  }
  /* «eran botellas, no cajas» */
  if (
    f.cajas.length &&
    /\b(?:eran?|son|quiero|quer\w*) (?:puras |solo |las )?botellas?\b.*\bno (?:las? )?cajas?\b|\bsin cajas?\b/.test(s)
  ) {
    f.cajas.forEach((c) => c.botella && pon(c.botella, (f.botellas[c.botella] || 0) + 1));
    f.cajas = f.cajas.filter((c) => !c.botella);
    return lista();
  }
  /* la botella suelta va en caja */
  if (caja && !quita && !f.cajas.length && llevaSueltas.length == 1 && (cambia || solo)) {
    const k = llevaSueltas[0],
      n = f.botellas[k];
    pon(k, 0);
    f.cajas = Array.from({ length: n }, () => ({ tipo: conNombre ? 'pers' : 'caja', botella: eds[0] || k, texto: '' }));
    return lista();
  }
  /* «mejor sin grabado, la de regalo normal» */
  if (lisa && !eds.length && f.cajas.some((c) => c.tipo == 'pers')) {
    f.cajas.forEach((c) => Object.assign(c, { tipo: 'caja', texto: '' }));
    return lista();
  }
  if (conNombre && !quita && f.cajas.length == 1 && f.cajas[0].tipo == 'caja') {
    Object.assign(f.cajas[0], { tipo: 'pers' });
    return lista();
  }
  /* «quita las de Plata y la caja, me quedo con las de Oro», «solo las de Oro» */
  if (quita || solo) {
    const parte = t.split(
        /,|\.|;|(?<!\p{L})(?:me\s+quedo|solo|nom[aá]s|nada\s+m[aá]s|deja\p{L}*|d[eé]ja\p{L}*)(?!\p{L})/iu,
      ),
      seVan = parte.filter((x) => A_QUITA.test(x)).join(' '),
      edsFuera = fichas(seVan)
        .filter((x) => x.k == 'edicion')
        .map((x) => x.v);
    if (quita && suyas.length) fuera(suyas.filter((x) => limpia(seVan).includes(limpia(x))).map(deEsa));
    edsFuera.forEach((k) => {
      const n = nums.length == 1 ? nums[0] : /(?<!\p{L})una(?!\p{L})/iu.test(seVan) ? 1 : f.botellas[k];
      if (f.botellas[k]) pon(k, f.botellas[k] - n);
      else fuera(f.cajas.filter((c) => c.botella == k).slice(0, nums[0] || 1));
    });
    if (quita && /\bcaj/.test(limpia(seVan)) && !edsFuera.some((k) => foto.cajas.some((c) => c.botella == k)))
      fuera(f.cajas.slice(0, nums[0] || (/cajas/.test(limpia(seVan)) ? f.cajas.length : 1)));
    if (quita && !edsFuera.length && !caja && !suyas.length) {
      const una = /(?<!\p{L})(?:una|la|esa)(?!\p{L})/iu.test(t);
      if (una && f.cajas.length > 1 && new Set(f.cajas.map((c) => c.botella + c.texto)).size == 1) f.cajas.pop();
      else if (una && llevaSueltas.length == 1 && !f.cajas.length && f.botellas[llevaSueltas[0]] > 1)
        pon(llevaSueltas[0], f.botellas[llevaSueltas[0]] - 1);
      else if (/\bsiempre no\b|\bya no\b/.test(s))
        Object.assign(f, { botellas: { plata: 0, oro: 0, rosa: 0 }, cajas: [] });
    }
    const quedan = solo && eds.filter((k) => !edsFuera.includes(k));
    if (quedan && quedan.length && !quita) {
      METAL.forEach((k) => !quedan.includes(k) && pon(k, 0));
      if (!caja) f.cajas = f.cajas.filter((c) => quedan.includes(c.botella) && !quedan.some((k) => f.botellas[k]));
      if (nums.length == 1 && quedan.length == 1 && f.botellas[quedan[0]]) pon(quedan[0], nums[0]);
    }
    if (lista()) return f;
  }
  /* cambia de edición */
  if (eds.length) {
    const a = eds[eds.length - 1],
      de = eds.length > 1 && eds[0] != a ? eds[0] : null,
      n =
        nums.length == 1
          ? nums[0]
          : /(?<!\p{L})(?:a\s+)?una(?!\p{L})(?!\s+(?:de\s+)?(?:oro|plata|rosa))/iu.test(t)
            ? 1
            : 0;
    const total = METAL.reduce((q, k) => q + f.botellas[k], 0);
    if (n > 1 && n == total + f.cajas.length && !de) {
      if (!f.cajas.length) {
        METAL.forEach((k) => pon(k, 0));
        pon(a, n);
      } else f.cajas.forEach((c) => (c.botella = a));
      return lista();
    }
    const cs = suyas.length ? suyas.map(deEsa) : f.cajas.filter((c) => (de ? c.botella == de : c.botella != a));
    const ks = METAL.filter((k) => f.botellas[k] && k != a && (!de || k == de));
    const soloCaja = caja && !botella && !A_TODO.test(t),
      soloSuelta = botella && !caja && ks.length;
    if (cs.length && !soloSuelta && (soloCaja || !ks.length || A_TODO.test(t) || suyas.length))
      cs.slice(0, n || cs.length).forEach((c) => (c.botella = a));
    if (ks.length && !soloCaja && !suyas.length && (ks.length == 1 || A_TODO.test(t)))
      ks.forEach((k) => {
        const van = n && !A_TODO.test(t) ? Math.min(n, f.botellas[k]) : f.botellas[k];
        pon(k, f.botellas[k] - van);
        pon(a, (f.botellas[a] || 0) + van);
      });
    return lista();
  }
  /* solo un número */
  if (nums.length == 1 && nums[0] <= 24) {
    if (llevaSueltas.length == 1 && (!f.cajas.length || botella)) pon(llevaSueltas[0], nums[0]);
    else if (!llevaSueltas.length && new Set(f.cajas.map((c) => c.tipo + c.botella + c.texto)).size == 1)
      f.cajas = Array.from({ length: nums[0] }, () => ({ ...f.cajas[0] }));
    return lista();
  }
  return null;
}
