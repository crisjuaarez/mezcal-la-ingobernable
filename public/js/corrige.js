/* ───────── 7c. Corrige: las mil maneras de cambiar de opinión ─────────
   Ya lleva algo y dice «tacha a Roque», «redondea a diez», «fe de erratas, son 2 Plata». Cada renglón de la tabla pasa una
   manera de corregir a la que ya conocen las reglas: «quita la de Roque», «mejor 10 de Oro», «mejor 2 Plata».
   Solo corre cuando hay pedido, y solo reescribe la frase: quien cambia el pedido es cajas.js, directos.js o cambios.js. */
const C_NUM = '(una?|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|quince|veinte|\\d{1,3})';
const C_ED = '((?:oro\\s+)?ros(?:a|ita)s?|platead[ao]s?|platas?|platitas?|oros?(?:\\s+24\\s*k)?|dorad[ao]s?)';
const C_DICHO = { plata: 'Plata', oro: 'Oro', rosa: 'Oro Rosa' };
const cRe = (t, f = 'iu') => new RegExp(t.replaceAll('#N', C_NUM).replaceAll('#E', C_ED), f);
/* la caja que dice ese nombre */
const hayCajaDe = (x) => Pedido.cajas.find((c) => c.texto && ` ${limpia(c.texto)} `.includes(` ${limpia(x)} `));
/* lo único que lleva: una edición suelta, o cajas todas iguales */
const loUnico = () => {
  const ks = METAL.filter((k) => Pedido.cuenta(k)),
    cs = Pedido.cajas;
  if (ks.length == 1 && !cs.length) return { n: Pedido.cuenta(ks[0]), dice: (n) => `mejor ${n} de ${C_DICHO[ks[0]]}` };
  if (
    !ks.length &&
    cs.length &&
    cs.every((c) => c.tipo == cs[0].tipo && c.botella == cs[0].botella && c.texto == cs[0].texto)
  )
    return { n: cs.length, dice: (n) => `deja las cajas en ${n}` };
  return null;
};
/* «Promoción 2001» y «Promoción 2011», «40 años contigo» y «41 años contigo» */
const casiIgual = (a, b) => {
  const [x, y] = [a, b].map((q) => limpia(q).split(' '));
  if (limpia(a) == limpia(b) || x.length != y.length) return false;
  const otras = x.filter((w, i) => w != y[i]).length;
  return x.length > 1 ? otras == 1 : seParece(a, b);
};
/* «Danielito 40» y «perdón, son 41»: habla de lo grabado, no de cuántas */
const tantos = (todo, n) =>
  Pedido.cajas.length == 1 && /\d/.test(Pedido.cajas[0].texto || '')
    ? todo
    : ((u) => (u ? u.dice(mNum(n)) : todo))(loUnico());

/* lo que se dice antes y después de la corrección */
const INTERJECCION =
  /^\s*(?:(?:bueno|oye|oiga|ok|ah|ay|uy|mira|f[ií]jate\s+que|disculpe|perd[oó]n)\s*[,.]\s*)+(?=\S+\s)/iu;
const ESTORBA = [
  [
    /[.,;]\s*l[ao]s\s+(?:otr[ao]s|dem[aá]s)\s+(?:as[ií]\s+)?(?:est[aá]n\s+bien|d[eé]jal[ao]s(?:\s+(?:igual|as[ií]))?|igual|se\s+quedan\s+(?:igual|as[ií])|as[ií])\s*[.!]*$/iu,
    '',
  ],
  [/^\s*(?:una\s+|otra\s+)?(?:correcci[oó]n|aclaraci[oó]n|cosa|cambio)\s*:\s*/iu, ''],
  [/\s*,?\s+(?:y\s+)?con\s+(?:eso|esa|esto)\s+(?:cierro|terminamos|termino|ya|es\s+todo|queda)\s*[.!]*$/iu, ''],
  [/(?<=igual)\s+a\s+(?:esa|ésa|la\s+otra|la\s+anterior)(?!\p{L})/iu, ''],
];
const CORRIGE = [
  /* «jaja ya, esas tres nada más»: ya lleva tres */
  [
    cRe(
      '^(?!.*#E).*(?<!\\p{L})(?:esas|esos|las)\\s+#N\\s+(?:nada\\s+m[aá]s|nom[aá]s|est[aá]n?\\s+bien|y\\s+ya)\\s*[.!]*$',
    ),
    (todo, _, n) => ((u) => (u && u.n == mNum(n) ? 'ver mi pedido' : tantos(todo, n)))(loUnico()),
  ],
  /* «no sé si cambiar la Plata» → «sí, cámbiala por otra Oro» */
  [
    cRe(
      '^\\s*(?:s[ií]\\s*,?\\s+)?c[aá]mbi(?:a|e)(?:me)?la\\s+(?:por|a)\\s+(?:otra\\s+|la\\s+|una\\s+)?(?:de\\s+)?#E\\s*[.!]*$',
    ),
    (todo, e) =>
      METAL.filter((k) => Pedido.cuenta(k)).length > 1 &&
      nombroAntes.length == 1 &&
      Pedido.cuenta(nombroAntes[0]) &&
      nombroAntes[0] != mEdicion(e)
        ? `cambia 1 ${C_DICHO[nombroAntes[0]]} por ${C_DICHO[mEdicion(e)]}`
        : todo,
  ],
  /* «siempre no… Cancéleme todo por favor, qué pena» */
  [
    /^.*(?<!\p{L})(?:canc[eé]l[ae](?:me|lo|la)?|b[oó]rr[ae](?:me|lo)?|qu[ií]t[ae](?:me|lo)?)\s+todo(?!\s+(?:menos|excepto|salvo|lo))(?!\p{L}).*$/isu,
    'cancela todo',
  ],
  /* «era Oro Rosa la que quería» */
  [
    cRe(
      '^(?:.*(?:perd[oó]n|equivoqu[eé]|error)[^,.]*[,.]\\s*|\\s*mejor\\s+)?(?:era|es)\\s+(?:la\\s+)?#E(?:\\s+(?:la\\s+)?que\\s+(?:quer[ií]a|era|quiero))?\\s*[.!]*$',
    ),
    (todo, e) => (Pedido.piezas() == 1 ? `cámbiala a ${C_DICHO[mEdicion(e)]}` : todo),
  ],
  /* «mejor hazla personalizada, que diga Licenciado Barragán» */
  [
    /^.*(?<!\p{L})h[aá]z(?:me)?la\s+(?:personalizada|con\s+nombre|grabada)\s*,?\s+(?:y\s+)?(que\s+diga\s+.+)$/iu,
    (todo, x) => (Pedido.cajas.length == 1 ? `la caja ${x}` : todo),
  ],
  /* «vuelve a poner la de Chayo» */
  [
    /^.*(?<!\p{L})(?:vuelve\s+a\s+poner|regr[eé]sa(?:me)?|devu[eé]lve(?:me)?|pon\s+otra\s+vez|s[ií]\s+quiero)\s+(?:la\s+(?:caja\s+)?de\s+)(\p{Lu}\p{L}+(?:\s+\p{Lu}\p{L}+)?)\s*[.!]*$/u,
    (todo, x) =>
      ((c) =>
        c && !hayCajaDe(x)
          ? `agrega una caja personalizada que diga ${c.texto}${c.botella ? ` con ${C_DICHO[c.botella]}` : ''}`
          : todo)([...cajasIdas].reverse().find((c) => c.texto && limpia(c.texto).includes(limpia(x)))),
  ],
  [
    /^.*(?<!\p{L})(?:vuelve\s+a\s+poner|regr[eé]sa(?:me)?|devu[eé]lve(?:me)?|pon\s+otra\s+vez|siempre\s+s[ií])\s+la\s+caja\s*[.!]*$/iu,
    (todo) =>
      ((c) =>
        c && !Pedido.cajas.length
          ? `agrega una caja ${c.tipo == 'pers' ? 'personalizada' : 'de regalo'}${c.texto ? ` que diga ${c.texto}` : ''}${c.botella ? ` con ${C_DICHO[c.botella]}` : ''}`
          : todo)(cajasIdas[cajasIdas.length - 1]),
  ],
  [/^\s*(?:y\s+)?(?:quiero\s+|dame\s+)?otra\s+caja\s+igual(?:ita)?\s*[.!]*$/iu, 'agrega otra caja igual'],
  /* «mejor que diga Pancho, sin el Don» */
  [/(?<=que\s+diga\s+[^,]{2,40}),\s*sin\s+(?:el|la)\s+\p{L}+\s*[.!]*$/iu, ''],
  /* «y la botella, Plata» */
  [
    cRe(
      '^\\s*(?:y\\s+)?la\\s+botella\\s*,?\\s+(?:mejor\\s+|que\\s+sea\\s+|con\\s+|de\\s+|en\\s+)*(?:la\\s+)?#E\\s*(?:mejor)?\\s*[.!]*$',
    ),
    (todo, e) => {
      const ks = METAL.filter((k) => Pedido.cuenta(k));
      if (Pedido.sinBotella().length == 1) return `con ${e}`;
      if (ks.length == 1 && Pedido.cuenta(ks[0]) == 1) return `cambia 1 ${C_DICHO[ks[0]]} por ${C_DICHO[mEdicion(e)]}`;
      return Pedido.cajas.length == 1 && !ks.length ? `la caja con ${e}` : todo;
    },
  ],
  /* «agrega una tercera que diga Sofía, con la misma que Karla» */
  [/(?<!\p{L})(?:una\s+)?(?:tercera|cuarta|quinta|sexta)(?=\s+(?:caja|que|para|con)(?!\p{L}))/iu, 'otra'],
  [
    /(?<!\p{L})con\s+la\s+misma(?:\s+botella)?\s+(?:que|de)\s+(?:la\s+de\s+)?(\p{Lu}\p{L}+(?:\s+\p{Lu}\p{L}+)?)/u,
    (todo, x) =>
      ((c) => (c && c.botella ? `con ${C_DICHO[c.botella]}` : todo))(
        Pedido.cajas.find((c) => c.texto && limpia(c.texto).includes(limpia(x))),
      ),
  ],
  [
    /^\s*(?:incl[uú]yeme|agr[eé]ga(?:me)?|s[uú]ma(?:me)?|ponme|quiero)\s+otra\s+(que\s+diga\s+.*)$/iu,
    (todo, x) => (Pedido.cajas.length ? `agrega otra caja personalizada ${x}` : todo),
  ],
  /* «agrega a Tadeo, con Plata» */
  [
    /^\s*(?:y\s+)?(?:[Aa]gr[eé]ga(?:me)?|[Ss][uú]ma(?:me)?|[Ii]ncl[uú]ye(?:me)?|[Mm]ete)\s+a\s+(\p{Lu}\p{L}+(?:\s+\p{Lu}\p{L}+)?)\s*,?\s*(?:(?:con|en|de)\s+(?:la\s+)?(.+?))?\s*[.!]*$/u,
    (todo, x, e) =>
      Pedido.cuenta('pers') ? `agrega una caja personalizada que diga ${x}${e ? ` con ${e}` : ''}` : todo,
  ],
  /* «La de Lalo ya no, se enojó conmigo. Solo la de Beto», «Quique no viene, sácalo» */
  [
    /^\s*(?:(?:[Nn]o|[Aa]y|[Yy]|[Oo]ye)\s*,?\s+)*(?:[Ll]a|[Ee]l)\s+de\s+(\p{Lu}[\p{L}. ]{1,30}?)\s+(?:siempre\s+|ya\s+)*no(?!\p{L}).*$/u,
    (todo, x) => (hayCajaDe(x) ? `quita la de ${x}` : todo),
  ],
  [
    /^\s*(?:[Yy]\s+)?(\p{Lu}\p{L}+)\s+[^,.]{3,50}[,.]\s*(?:s[aá]ca|qu[ií]ta|b[oó]rra|cancela)(?:l[oa]|la\s+suya)\s*[.!]*$/u,
    (todo, x) => (hayCajaDe(x) ? `quita la de ${x}` : todo),
  ],
  [
    /^\s*(?:[Yy]\s+)?[Aa]\s+(?:la\s+de\s+)?(\p{Lu}\p{L}+)\s+(?:mejor\s+)?ponle\s+(?:mejor\s+)?(\p{Lu}[^,.]{1,38}?)\s*(?:,\s*(?:que|porque|es)\s.*)?[.!]*$/u,
    (todo, x, y) =>
      hayCajaDe(x) && !/^(?:Oro|Plata|Rosa)(?!\p{L})/u.test(y)
        ? `la que dice "${hayCajaDe(x).texto}" que diga "${y}"`
        : todo,
  ],
  /* «la del maestro Aurelio con su nombre: Mtro. Aurelio. Las otras así están bien» */
  [
    /^\s*(?:(?:bueno|y|ok)\s*,?\s+)*la\s+(?:de|del)\s+[^:.]{3,40}\s+con\s+su\s+nombre\s*:\s*((?:\p{Lu}\p{L}*\.\s?)*[^.:]{2,38}?)\s*(?:\.\s*[Ll]as\s+(?:otras|dem[aá]s)\s.*)?[.!]*$/u,
    (todo, x) =>
      Pedido.cajas.length > 1 && Pedido.cajas.every((c) => !c.texto && c.botella == Pedido.cajas[0].botella)
        ? `una de las cajas que diga ${x}`
        : todo,
  ],
  /* «esa misma pónmela en caja de regalo, es para quedar bien» */
  [
    /^\s*(?:(?:pens[aá]ndolo\s+bien|mejor|oye|y)\s*,?\s+)*(?:es[ao]|la)\s*(?:misma\s+)?(?:p[oó]n(?:me)?la|m[aá]ndamela|la\s+quiero)\s+(?:mejor\s+)?en\s+(?:una\s+)?(caja(?:\s+(?:de\s+regalo|personalizada))?)\s*(?:,.*)?[.!]*$/iu,
    'ponla en $1',
  ],
  /* «la Oro le va a gustar más que la Rosa» */
  [
    cRe(
      '^.*(?<!\\p{L})(?:la|el)\\s+#E\\s+(?:le|les|me|nos)\\s+(?:va\\s+a\\s+)?(?:gustar|gusta|quedar|queda|caer|cae)\\s+(?:m[aá]s|mejor)\\s+que\\s+(?:la|el)\\s+#E\\s*[.!]*$',
    ),
    (todo, a, b) => {
      const k = mEdicion(b),
        c = Pedido.cajas.filter((q) => q.botella == k);
      return Pedido.piezas() == 1 && (Pedido.cuenta(k) || c.length) ? `cámbiala a ${C_DICHO[mEdicion(a)]}` : todo;
    },
  ],
  /* «la caja déjamela pendiente», «la caja todavía no» */
  [
    /^.*(?<!\p{L})la\s+caja\s+(?:d[eé]ja(?:me)?la\s+(?:pendiente|para\s+(?:despu[eé]s|luego|otra))|(?:todav[ií]a|a[uú]n|siempre|mejor)\s+no)(?!\p{L}).*$/iu,
    (todo) => (Pedido.cajas.length == 1 ? 'quita la caja' : todo),
  ],
  /* «al revés: la caja con Rosa y las dos sueltas de Plata» */
  [
    cRe(
      '^\\s*(?:(?:no|mejor)\\s*,?\\s+)*al\\s+rev[eé]s(?:\\s+mejor)?\\s*[:,]\\s*la\\s+caja\\s+(?:con|de)\\s+(?:la\\s+)?#E\\s+y\\s+(?:la|las)\\s+(?:#N\\s+)?(?:botellas?\\s+)?(?:sueltas?\\s+)?(?:de|con|en)\\s+(?:la\\s+)?#E\\s*[.!]*$',
    ),
    (todo, e1, n, e2) =>
      Pedido.cajas.length == 1 && !Pedido.cajas[0].texto
        ? `mejor una caja de regalo con ${C_DICHO[mEdicion(e1)]} y ${n ? mNum(n) : METAL.reduce((a, k) => a + Pedido.cuenta(k), 0)} botellas de ${C_DICHO[mEdicion(e2)]}`
        : todo,
  ],
  /* cuántas, con la explicación antes: «me autorizaron solamente 4», «una es suficiente, solo una entonces», «dos cajas, iguales» */
  [
    cRe(
      '^(?!.*#E)[^,.]*(?:autorizaron|dejaron|dieron\\s+permiso\\s+de|alcanz[oó])\\s+(?:para\\s+)?(?:solo|solamente|nada\\s+m[aá]s|nom[aá]s)\\s+#N\\s*[.!]*$',
    ),
    (todo, _, n) => tantos(todo, n),
  ],
  [
    cRe('^(?!.*(?:#E|caja|botella)).*,\\s*(?:solo|solamente|nada\\s+m[aá]s|nom[aá]s)\\s+#N(?:\\s+entonces)?\\s*[.!]*$'),
    (todo, _, n) => tantos(todo, n),
  ],
  [
    cRe('^(?!.*(?:#E|caja|botella)).*(?:s[ií]|h[aá]zlas|siempre)\\s+(?:las\\s+)?#N\\s*[.!]*$'),
    (todo, _, n) => tantos(todo, n),
  ],
  [cRe('^\\s*(?:mejor\\s+)?que\\s+sean\\s+#N\\s+(?:cajas|botellas)?\\s*,?\\s+(?:iguales|igualitas)\\s*[.!]*$'), tantos],
  /* «ya somos más, échame otras tres de la misma» */
  [
    cRe(
      '^(?!.*#E).*?(?<!\\p{L})(?:[eé]cha|d[aá]|p[oó]n|agr[eé]ga|m[aá]nda|quiero)(?:me|le)?\\s+(?:otr[ao]s?\\s+)?#N\\s+(?:m[aá]s\\s+)?(?:de\\s+las?\\s+mismas?|iguales)\\s*[.!]*$',
    ),
    (todo, _, n) =>
      ((ks) => (ks.length == 1 && !Pedido.cajas.length ? `agrega ${mNum(n)} de ${C_DICHO[ks[0]]}` : todo))(
        METAL.filter((k) => Pedido.cuenta(k)),
      ),
  ],
  /* «agrega el doble de Plata» */
  [
    cRe(
      '^\\s*(?:y\\s+)?(?:agr[eé]ga|p[oó]n|m[aá]nda|quiero|dame)(?:me|le)?\\s+el\\s+doble\\s+(?:de|en)\\s+(?:la\\s+)?#E\\s*[.!]*$',
    ),
    (todo, e) =>
      ((ks) =>
        ks.length == 1 && ks[0] != mEdicion(e) && !Pedido.cajas.length
          ? `agrega ${2 * Pedido.cuenta(ks[0])} de ${e}`
          : todo)(METAL.filter((k) => Pedido.cuenta(k))),
  ],
  /* «y otra para mi roomie, a él le gusta la Oro» */
  [
    cRe(
      '^\\s*(?:(?:bueno|y|ah|oye)\\s*,?\\s+)*otra\\s+para\\s+(?:mi|el|la)\\s+[^,.]{3,20},\\s*(?:a\\s+)?(?:[eé]l|ella|que)\\s+(?:le\\s+)?(?:gusta|prefiere|quiere|toma)\\s+(?:m[aá]s\\s+)?(?:la|el)?\\s*(?:de\\s+)?#E\\s*[.!]*$',
    ),
    (todo, e) =>
      Pedido.cajas.length
        ? METAL.some((k) => Pedido.cuenta(k))
          ? todo
          : `agrega otra caja de regalo con ${e}`
        : `agrega 1 de ${e}`,
  ],
  [
    /^\s*(?:y\s+)?otra\s+m[aá]s\s*,\s*(?:aunque|pero)\s[^.]*(?:no\s+(?:decido|s[eé]))[^.]*[.!]*$/iu,
    (todo) => (Pedido.cajas.length && !METAL.some((k) => Pedido.cuenta(k)) ? 'agrega otra caja de regalo' : todo),
  ],
  /* «la caja de Oro Rosa con Plata»: la que lleva Rosa pasa a Plata */
  [
    cRe(
      '^\\s*(?:y\\s+|mejor\\s+)*(?:a\\s+)?la\\s+caja\\s+(?:de|con|que\\s+lleva)\\s+(?:la\\s+)?#E\\s*,?\\s+(?:mejor\\s+)?(?:con|a|por|ponle|que\\s+(?:sea|lleve|vaya)(?:\\s+con)?|c[aá]mbiala\\s+a)\\s+(?:la\\s+)?#E\\s*[.!]*$',
    ),
    (todo, a, b) =>
      Pedido.cajas.some((c) => c.botella == mEdicion(a))
        ? `la de ${C_DICHO[mEdicion(a)]} con ${C_DICHO[mEdicion(b)]}`
        : todo,
  ],
  /* «me faltó decirte que es con J, Jazmín» */
  [
    /^\s*(?:[Mm]e\s+falt[oó]\s+decir(?:te|les?)?|[Oo]lvid[eé]\s+decir(?:te|les?)?|[Oo]ye|[Pp]erd[oó]n)?\s*,?\s*(?:que\s+)?es\s+con\s+["“«]?\p{L}["”»]?\s*[,:]\s*(?=\p{Lu}\p{Ll}+\s*[.!]*$)/u,
    'es ',
  ],
  [/^\s*ala\s+(?=(?:de?|que|q)\s)/iu, 'a la '],
  [/^(\s*)(?:cancela|cancele|cancelame|cancélame)\s+(?=(?:la|las|el)\s)/iu, '$1quita '],
  /* «es al contrario: tres cajas y una botella» */
  [
    cRe(
      '^\\s*(?:(?:no|ay|perd[oó]n)\\s*,?\\s+)?(?:es\\s+|era\\s+)?al\\s+(?:contrario|rev[eé]s)\\s*[:,.]?\\s+#N\\s+(cajas?|botellas?)\\s+y\\s+#N\\s+(cajas?|botellas?)\\s*[.!]*$',
    ),
    (todo, a, x, b, y) => {
      const ks = METAL.filter((k) => Pedido.cuenta(k)),
        cs = Pedido.cajas;
      if (ks.length != 1 || !cs.length || x[0].toLowerCase() == y[0].toLowerCase() || cs.some((c) => c.texto))
        return todo;
      const [nc, nb] = /^c/i.test(x) ? [a, b] : [b, a];
      return `mejor ${mNum(nc)} cajas de regalo con ${C_DICHO[cs[0].botella || ks[0]]} y ${mNum(nb)} botellas de ${C_DICHO[ks[0]]}`;
    },
  ],
  /* «somos más, súbele dos a las Plata», «quítale una a las Oro» */
  [
    cRe(
      '^.*?(?<!\\p{L})(s[uú]be|aum[eé]nta|[eé]cha|agr[eé]ga|s[uú]ma|p[oó]n(?=(?:le|les)\\s+(?:otr|\\S+\\s+m[aá]s))|b[aá]ja|qu[ií]ta|r[eé]sta)(?:le|les)\\s+(?:otr[ao]s?\\s+)?#N\\s+(?:m[aá]s\\s+)?a\\s+(?:la|las)\\s+(?:de\\s+)?#E\\s*[.!]*$',
    ),
    (_, que, n, e) => `${/^(?:b|q|r)/i.test(que) ? 'quita' : 'agrega'} ${mNum(n)} de ${e}`,
  ],
  /* «una sola botella» */
  [
    cRe('^.*?(?<!\\p{L})(?:una|1)\\s+sola\\s+(botella|caja)\\s*[.!]*$'),
    (todo, que) => {
      const ks = METAL.filter((k) => Pedido.cuenta(k));
      return que.toLowerCase() == 'botella'
        ? ks.length == 1
          ? `mejor 1 de ${C_DICHO[ks[0]]}`
          : todo
        : Pedido.cajas.length > 1
          ? 'deja las cajas en 1'
          : todo;
    },
  ],
  /* «y mi otro compadre una, pero con Oro» */
  [
    cRe(
      '^\\s*(?:y\\s+|tambi[eé]n\\s+)*(?:mi|el|la)\\s+(?:otr[ao]\\s+)?\\p{L}+\\s+(?:tambi[eé]n\\s+)?(?:quiere\\s+)?(?:una|otra)\\s*,?\\s+(?:pero\\s+)?(?:con|de|en)\\s+(?:la\\s+)?#E\\s*[.!]*$',
    ),
    (todo, e) =>
      Pedido.cajas.length && !METAL.some((k) => Pedido.cuenta(k)) && Pedido.cajas.every((c) => c.tipo == 'caja')
        ? `agrega otra caja de regalo con ${e}`
        : !Pedido.cajas.length
          ? `agrega 1 de ${e}`
          : todo,
  ],
  /* «fe de erratas, son 2 Plata y 1 Oro», «me arrepentí, quiero la Rosa», «lo puse mal, es Primo Erik» */
  [
    cRe(
      '^\\s*(?:(?:uy|ups+|ay|no|nel|perd[oó]n|oye|oiga|mire|ok|jaja\\p{L}*)\\s*[,.]?\\s+)*(?:me\\s+arrepent[ií]|(?:lo\\s+)?(?:escrib[ií]|puse|hice)\\s+mal(?:\\s+(?:el|la|las)\\s+\\p{L}+)?|va\\s+mal(?:\\s+(?:el|la)\\s+\\p{L}+)?|no\\s+me\\s+expliqu[eé](?:\\s+bien)?|fe\\s+de\\s+erratas|ya\\s+hice\\s+bien\\s+las?\\s+cuentas?|error(?:\\s+m[ií]o)?|correcci[oó]n|me\\s+corrijo)(?:\\s+jaja\\p{L}*)?\\s*[:,.]?\\s+(?:(?:son|es|era|eran|quer[ií]a|quiero|quise|ser[ií]an?)\\s+)?',
    ),
    'mejor ',
  ],
  [cRe('^\\s*(?:ups+|uy|perd[oó]n)\\s*,?\\s+(?:son\\s+)?#N\\s*[.!]*$'), tantos],
  /* «tacha», «anula», «ignora», «retira»: quitar */
  [
    cRe(
      '(?<!\\p{L})(?:tach|anul|ignor|descart|retir|suprim|kit|omit|elimin)(?:a|e|ame|eme|ale|ele|ar)(?!\\p{L})',
      'giu',
    ),
    'quita',
  ],
  [cRe('^\\s*(?:y\\s+)?quita(?:le|me)?\\s+a\\s+(\\p{Lu}\\p{Ll}+)(?:\\s*,.*)?\\s*[.!]*$', 'u'), 'quita la de $1'],
  /* «la de Plata quítala», «la Oro Rosa no, esa quítala» */
  [
    cRe(
      '^\\s*(?:y\\s+)?(la|las)\\s+(de\\s+)?([^,]{3,30}?)\\s*(?:,?\\s*(?:ya\\s+)?no\\s*,)?\\s*(?:(?:esa|ésa|esas)\\s+)?qu[ií]t(?:a|e)(?:me)?l[ao]s?\\s*[.!]*$',
    ),
    'quita $1 $2$3',
  ],
  /* «anula la caja y deja las tres botellas» */
  [cRe('^\\s*(quita\\s+(?:la|las)\\s+(?:cajas?|botellas?|#E))\\s+y\\s+(?:deja|que\\s+quede[n]?)\\s+.*$'), '$1'],
  /* «las botellas sueltas ya no hacen falta, nada más mándame la caja» */
  [
    cRe('^.*(?<!\\p{L})(?:las?\\s+)?(?:botellas?(?:\\s+sueltas?)?|sueltas)\\s+(?:siempre\\s+|ya\\s+)?no(?!\\p{L}).*$'),
    (todo) => (Pedido.cajas.length && METAL.some((k) => Pedido.cuenta(k)) ? 'quita las botellas sueltas' : todo),
  ],
  /* «sustituye», «reemplaza»: cambiar */
  [
    cRe(
      '(?<!\\p{L})(?:su(?:b)?stitu(?:ye|ya|ir)|reempla(?:za|ce|zar)|intercambia(?=\\s+(?:una|la\\s+(?!botella))))(?:me|le)?(?!\\p{L})',
      'giu',
    ),
    'cambia',
  ],
  [
    cRe(
      '^\\s*(?:y\\s+)?las\\s+(?:botellas\\s+)?sueltas\\s+(?:c[aá]mbi(?:a|e)(?:me)?las|p[aá]s(?:a|e)las|h[aá]zlas|mejor)\\s+(?:a|por|de|con|en)\\s+(?:la\\s+)?#E\\s*[.!]*$',
    ),
    (todo, e) =>
      ((ks) => (ks.length == 1 ? `cambia las de ${C_DICHO[ks[0]]} por ${e}` : todo))(
        METAL.filter((k) => Pedido.cuenta(k)),
      ),
  ],
  /* «las dos de Oro y Rosa»… «quiero las cuatro en Oro, mejor» */
  [
    cRe('^\\s*(?:mejor\\s+)?(?:quiero\\s+)?las\\s+#N\\s+(?:en|de|con)\\s+(?:la\\s+)?#E\\s*,?\\s*(?:mejor)?\\s*[.!]*$'),
    (todo, n, e) =>
      !Pedido.cajas.length && METAL.reduce((a, k) => a + Pedido.cuenta(k), 0) == mNum(n)
        ? `mejor ${mNum(n)} de ${e} nada más`
        : todo,
  ],
  /* cuántas: «redondea a diez», «reduce a dos las cajas», «me animo a dos», «son 5, nos faltó el portero», «ya solo una» */
  [
    cRe(
      '^\\s*(?:y\\s+)?(?:redondea|reduce|recorta|completa|sube|suba|baja|baje|aumenta|deja|ajusta)(?:le|lo|la|los|las|me)?\\s+a\\s+#N(?:\\s+(?:las|los)?\\s*(?:cajas|botellas|piezas))?\\s*[.!]*$',
    ),
    tantos,
  ],
  [cRe('^\\s*(?:me\\s+animo|me\\s+arriesgo|vamos|v[aá]monos)\\s+(?:a|con|por)\\s+#N\\s*[.!]*$'), tantos],
  [
    cRe(
      '^\\s*(?:(?:no|ya|ay|mejor|bueno|entonces|siempre|pero)\\s*,?\\s+)*(?:#N\\s+(?:son|es|est[aá]n?)\\s+(?:muchas?|demasiad[ao]s?|un\\s+chorro)\\s*,\\s*)?(?:(?:solo|mejor|que\\s+sean?|son|ser[ií]an?|nada\\s+m[aá]s|nom[aá]s)\\s+)+#N(?:\\s+(?:nada\\s+m[aá]s|nom[aá]s|solamente|sol[ao]s?))?\\s*(?:,\\s*(?!.*(?:oro|plata|rosa|caja|botella)).*)?\\s*[.!]*$',
    ),
    (todo, _, n) => tantos(todo, n),
  ],
  [
    cRe(
      '^\\s*(?:(?:no|ya|ay|bueno)\\s*,?\\s+)*#N\\s+(?:son|es|est[aá]n?)\\s+(?:muchas?|demasiad[ao]s?|un\\s+chorro)\\s*,\\s*(?:con\\s+)?#N(?:\\s+(?:nada\\s+m[aá]s|nom[aá]s|basta|est[aá]\\s+bien))?\\s*[.!]*$',
    ),
    (todo, _, n) => tantos(todo, n),
  ],
  [
    cRe('^.*(?:en\\s+(?:lugar|vez)\\s+de\\s+)#N\\s+botellas\\s+(?:que\\s+)?sean\\s+#N(?!\\p{L}).*$'),
    (todo, _, n) =>
      ((ks) => (ks.length == 1 ? `mejor ${mNum(n)} de ${C_DICHO[ks[0]]}` : todo))(
        METAL.filter((k) => Pedido.cuenta(k)),
      ),
  ],
  /* «la suelta que sean 2» */
  [
    cRe('^\\s*(?:y\\s+)?(?:la|las)\\s+(?:botellas?\\s+)?sueltas?\\s+que\\s+sean?\\s+#N\\s*[.!]*$'),
    (todo, n) =>
      ((ks) => (ks.length == 1 ? `mejor ${mNum(n)} de ${C_DICHO[ks[0]]}` : todo))(
        METAL.filter((k) => Pedido.cuenta(k)),
      ),
  ],
  /* «uy no, esa no, la que lleva nombre» */
  [
    cRe(
      '^\\s*(?:(?:no|ay|uy|mejor)\\s*,?\\s+)*(?:esa\\s+no\\s*,?\\s+)?(?:la|esa)\\s+(?:(?:que|q)\\s+lleva|(?:que|q)\\s+trae|del?|con)\\s+(?:el\\s+)?nombre\\s*[.!]*$',
    ),
    (todo) => (Pedido.cajas.length == 1 && Pedido.cajas[0].tipo == 'caja' ? 'hazla personalizada' : todo),
  ],
  /* lo grabado: «deben decir Promoción 2011», «ella prefiere que diga Reme», «mi esposa dice que mejor le pongamos Mujer Valiente» */
  [
    cRe(
      '^.*?(?<!\\p{L})(?:[Dd]eben?\\s+decir|[Tt]iene[n]?\\s+que\\s+decir|[Pp]refiere[n]?\\s+que\\s+diga[n]?|(?:[Mm]ejor\\s+)?[Ll]e\\s+pongamos|[Mm]ejor\\s+ponle(?:s)?)\\s*:?\\s+["“«]?(\\p{Lu}[^"”»]{1,40}?)["”»]?\\s*[.!]*$',
      'u',
    ),
    (todo, x) =>
      /^(?:oro|plata|rosa)(?!\p{L})/iu.test(x) || !Pedido.cajas.some((c) => c.texto) ? todo : `que diga ${x}`,
  ],
  /* «mejor Primo Erik, sin la c», «son 41 años contigo»: lo mismo que ya decía, bien puesto */
  [/\s*,\s*(?:sin|con)\s+(?:la\s+|una\s+)?["“«]?\p{L}["”»]?\s*[.!]*$/iu, ''],
  [
    /^\s*(?:mejor|es|son|perd[oó]n|digo)\s*,?\s+(?:(?:es|son)\s+)?["“«]?([\p{L}\d][^,.;:"”»]{2,40}?)["”»]?\s*[.!]*$/iu,
    (todo, x) => (Pedido.cajas.some((c) => c.texto && casiIgual(c.texto, x)) ? `que diga ${x}` : todo),
  ],
  /* «al final no le pongas nombre, la de regalo está bien» */
  [
    /^.*(?<!\p{L})no\s+l[ea]s?\s+pong(?:as?|an)\s+(?:el\s+|ning[uú]n\s+)?(?:nombres?|nada|texto|letras)(?!\p{L})(?:\s*,\s*(?:la|con\s+la)\s+(?:caja\s+)?(?:de\s+regalo|normal|sencilla)\s.*)?.*$/iu,
    (todo) => (Pedido.cuenta('pers') ? 'quítale el nombre' : todo),
  ],
  /* «que el brindis sea con 8», «…con siete botellas nos alcanza y sobra» */
  [
    cRe('^\\s*(?:y\\s+)?que\\s+(?:el|la|lo)\\s+[^,.]{3,30}?\\s+sean?\\s+con\\s+#N\\s*[.!]*$'),
    (todo, n) =>
      ((ks) => (ks.length == 1 ? `mejor ${mNum(n)} de ${C_DICHO[ks[0]]}` : todo))(
        METAL.filter((k) => Pedido.cuenta(k)),
      ),
  ],
  [
    cRe(
      '^.*(?<!\\p{L})con\\s+#N(?:\\s+botellas?)?\\s+(?:ya\\s+)?(?:(?:nos|me)\\s+)?(?:alcanza|basta|la\\s+hacemos|la\\s+armamos|tenemos|estamos)(?!\\p{L}).*$',
    ),
    tantos,
  ],
  /* «quería la botella sola, la Oro» */
  [
    cRe(
      '^\\s*(?:mejor\\s+|quiero\\s+)*(?:la|una)\\s+botella\\s+(?:sola|suelta|nada\\s+m[aá]s|sin\\s+(?:la\\s+)?caja)\\s*,?\\s+(?:(?:la|de)\\s+)*#E\\s*[.!]*$',
    ),
    (todo, e) => (Pedido.cajas.length == 1 ? `solo la botella de ${e}` : todo),
  ],
  /* «mejor la mitad Oro Rosa y la mitad Plata» */
  [
    cRe(
      '^.*?(?:la\\s+)?mitad\\s+(?:de\\s+|en\\s+|con\\s+)?#E\\s+y\\s+(?:la\\s+)?(?:otra\\s+)?mitad\\s+(?:de\\s+|en\\s+|con\\s+)?#E\\s*[.!]*$',
    ),
    (todo, a, b) =>
      ((u) =>
        u && u.n % 2 == 0
          ? Pedido.cajas.length
            ? `mejor ${u.n / 2} con ${a} y ${u.n / 2} con ${b}`
            : `mejor ${u.n / 2} de ${a} y ${u.n / 2} de ${b}`
          : todo)(loUnico()),
  ],
  /* «ponle el nombre Jacqueline, hazla personalizada» */
  [
    /^\s*(?:[Pp][oó]nle|[Cc]on)\s+(?:el\s+)?nombre\s+(?:de\s+)?(\p{Lu}[\p{L} ]{1,30}?)\s*[,.]\s*(?:y\s+)?h[aá]zla\s+personalizada\s*[.!]*$/u,
    'que diga $1',
  ],
  /* «la Rosa le va a caer mejor, entonces cambiemos eso» */
  [
    cRe(
      '^.*(?<!\\p{L})(?:la|el)\\s+(?:de\\s+)?#E\\s+(?:le|les|me|nos)\\s+(?:va\\s+a\\s+)?(?:caer|cae|gustar|gusta|quedar|queda)\\s+(?:mejor|m[aá]s)(?!\\p{L}).*c[aá]mbi.*$',
    ),
    (todo, e) => (Pedido.piezas() == 1 ? `cámbiala a ${e}` : todo),
  ],
  /* «cancelaron 2 invitadas, que sean 5» */
  [
    cRe(
      '^(?!.*(?:#E|botella|caja|nombre)).{3,50}[,.]\\s*(?:mejor\\s+)?(?:que\\s+)?(?:sean|son|van|ser[ií]an)\\s+#N\\s*[.!]*$',
    ),
    (todo, _, n) => tantos(todo, n),
  ],
  /* «que las botellas para brindar sean dos» */
  [
    cRe('^\\s*(?:y\\s+)?que\\s+las\\s+botellas(?:\\s+[\\p{L} ]{3,30}?)?\\s+sean\\s+#N\\s*[.!]*$'),
    (todo, n) =>
      ((ks) => (ks.length == 1 ? `mejor ${mNum(n)} de ${C_DICHO[ks[0]]}` : todo))(
        METAL.filter((k) => Pedido.cuenta(k)),
      ),
  ],
  /* «donde va Soledad pon Sole», «Dago, nomás»: lo grabado, dicho corto */
  [
    /^\s*donde\s+(?:va|dice|dec[ií]a|diga)\s+(\p{Lu}[^,.]{1,38}?)\s*,?\s+(?:pon(?:le|ga)?|que\s+diga|mejor)\s+(\p{Lu}[^,.]{1,38}?)\s*[.!]*$/u,
    'la que dice "$1" que diga "$2"',
  ],
  [
    /^\s*(\p{Lu}\p{Ll}{2,20})\s*,?\s+(?:nom[aá]s|nada\s+m[aá]s|solamente|solo)\s*[.!]*$/u,
    (todo, x) =>
      Pedido.cajas.filter((c) => c.texto && limpia(c.texto).startsWith(limpia(x).slice(0, 3))).length == 1
        ? `que diga ${x}`
        : todo,
  ],
  /* «su hermana Elodia también merece la suya, misma botella» */
  [
    /^.*?(?<!\p{L})(?:su|mi)\s+\p{Ll}+\s+(\p{Lu}\p{Ll}+)\s+tambi[eé]n\s+(?:merece|quiere|necesita|lleva)\s+(?:la\s+suya|una|su\s+caja|otra)\s*(?:,?\s*(?:con\s+)?(?:la\s+)?misma\s+botella)?\s*[.!]*$/u,
    (todo, x) => (Pedido.cajas.length ? `agrega otra igual para ${x}` : todo),
  ],
  /* «para que no se enojen las señoras, tres de la Rosa» */
  [
    cRe('^\\s*(?:y\\s+)?(?:para|pa)\\s+que\\s+[^,.;:\\d]*?,?\\s+#N\\s+(?:de\\s+)?(?:la\\s+)?#E\\s*[.!]*$'),
    'agrega $1 de $2',
  ],
  [
    cRe(
      '^\\s*(?:y\\s+|agrega\\s+)?otra\\s+(?:para|pa)\\s+(?:mi|el|la)\\s+\\p{Ll}+(?!.*#E).*(?<!\\p{L})igual\\s*[.!]*$',
    ),
    'agrega otra igual',
  ],
  /* «más una sin caja de la misma» */
  [
    cRe(
      '^\\s*(?:y|m[aá]s|agrega|tambi[eé]n)\\s+una\\s+(?:botella\\s+)?(?:sin\\s+caja|suelta|sola)\\s+de\\s+(?:la\\s+misma|esa|esas)\\s*[.!]*$',
    ),
    (todo) =>
      ((c) => (c && c.botella ? `agrega una botella de ${C_DICHO[c.botella]}` : todo))(
        Pedido.cajas[Pedido.cajas.length - 1],
      ),
  ],
  /* «hazme otra idéntica, con el mismo nombre, es que son dos oficinas» */
  [
    /^\s*(?:y\s+)?(?:h[aá]z(?:me)?|h[aá]ganme|prep[aá]rame|quiero|dame)\s+(?:una|otra)\s+(?:id[eé]ntica|igual|igualita)(?:\s*,\s*(?:con\s+)?(?:el\s+)?mismo\s+(?:nombre|texto))?(?:\s*,\s*(?:es\s+que|porque|pues)\s.*)?\s*[.!]*$/iu,
    'agrega otra igual',
  ],
  /* «y la última, de regalo sin letras, con Rosa» */
  [
    cRe(
      '^\\s*(?:y\\s+)?la\\s+[uú]ltima\\s*,?\\s+(?:de\\s+regalo|sencilla|normal)(?:\\s*,?\\s+sin\\s+(?:letras|nombre|nada))?\\s*,?\\s+(?:con|de|en)\\s+(?:la\\s+)?#E\\s*[.!]*$',
    ),
    'agrega una caja de regalo con $1',
  ],
  /* «y una botella más de esas» */
  [
    cRe('^\\s*(?:y\\s+)?#N\\s+botellas?\\s+m[aá]s(?:\\s+de\\s+es[ao]s)?\\s*[.!]*$'),
    (todo, n) =>
      ((ks) => (ks.length == 1 ? `agrega ${mNum(n)} de ${C_DICHO[ks[0]]}` : todo))(
        METAL.filter((k) => Pedido.cuenta(k)),
      ),
  ],
  /* «mi compadre también quiere una igualita», «me pidieron dos más iguales» */
  [
    cRe(
      '^\\s*(?:y\\s+)?(?:mi|el|la)\\s+\\p{L}+\\s+(?:tambi[eé]n\\s+)?(?:quiere|pide|pidi[oó]|encarg[oó])\\s+(?:una|otra)\\s+igual(?:it[ao])?\\s*[.!]*$',
    ),
    'agrega otra igual',
  ],
  [
    cRe('^\\s*(?:agrega|quiero|dame|ponme)\\s+#N\\s+m[aá]s\\s+(?:iguales|igualitas|de\\s+las\\s+mismas)\\s*[.!]*$'),
    (_, n) => (mNum(n) > 1 ? `agrega otras ${mNum(n)} iguales` : 'agrega otra igual'),
  ],
  /* de dos cajas: «la de ella con Plata», «a la de mi mamá ponle Rosa» */
  [
    cRe(
      '^(?!.*#E.*?(?:,|\\sy)\\s).*(?<!\\p{L})(?:a\\s+)?la\\s+de\\s+(ella|[eé]l|mi\\s+\\p{Ll}+)\\s+(?:con|ponle|que\\s+sea|en|de|mejor)\\s+(?:con\\s+|la\\s+)*#E\\s*[.!]*$',
    ),
    (todo, _, quien, e) => {
      const cs = Pedido.cajas,
        ella = quien == 'ella' || /(?:a|á|madre|mujer|nuera)$/iu.test(quien);
      const suyo = limpia(quien).split(' ').pop();
      if (
        cs.length < 2 ||
        cs.some((c) => c.texto && (limpia(todo).includes(limpia(c.texto)) || limpia(c.texto).split(' ').includes(suyo)))
      )
        return todo;
      const suya = porGenero(cs, ella, (c) => c.texto || c.para || '');
      if (suya.length == 1) return `la de ${suya[0].texto || suya[0].para} con ${e}`;
      return cs.every((c) => !c.texto && c.botella == cs[0].botella && c.tipo == cs[0].tipo)
        ? `una de ellas con ${e}`
        : todo;
    },
  ],
  /* sumar: «ah y 2 Oro que se me olvidaban», «ya que estamos, 1 Plata», «me pidieron dos más iguales», «agranda el pedido: otras dos…» */
  [cRe('\\s*,?\\s+(?:que\\s+|q\\s+)?(?:se\\s+)?m[e]?\\s+(?:olvid|pas|falt)\\p{L}*\\s*[.!]*$'), ''],
  [
    cRe(
      '^\\s*(?:(?:ah|y|pues|ps|bueno|ok|oye)\\s*,?\\s+)*ya\\s+(?:que|q)\\s+estamos\\s*,?\\s+(?:en\\s+eso\\s*,?\\s+)?(?:y\\s+)?',
    ),
    'agrega ',
  ],
  [cRe('^\\s*ah\\s*,?\\s+y\\s+(?=#N\\s)'), 'agrega '],
  [cRe('^\\s*(?:y\\s+)?(?:me|nos)\\s+(?:pidieron|encargaron|piden|encargan)\\s+(?=(?:otr[ao]|#N)\\s)'), 'agrega '],
  [
    cRe(
      '^\\s*(?:y\\s+)?(?:mi|el|la|mis|los)\\s+\\p{Ll}+\\s+(?:quiere[n]?|dice[n]?|pide[n]?)\\s+que\\s+(?:tambi[eé]n\\s+)?(?:vayan?|incluyas?|sumes?|agregues?|mandes?|pongas?)\\s+(?:adem[aá]s\\s+|tambi[eé]n\\s+)?',
    ),
    'agrega ',
  ],
  [
    cRe(
      '^\\s*(?:agranda|aumenta|crece|suma|agrega|ampl[ií]a)\\p{L}*\\s+(?:el|al|mi)\\s+pedido\\s*[:,]?\\s+(?:con\\s+)?(?:(otr)[ao]s?\\s+)?',
    ),
    'agrega ',
  ],
  /* «olvidé a Roberta, también con Rosa», «falta mi otro abuelo, Epifanio, su caja también con Oro» */
  [
    cRe(
      '^\\s*(?:y\\s+|ay\\s+)?(?:[Oo]lvid[eé]\\s+a|[Ss]e\\s+me\\s+olvid[oó]|[Ff]alta|[Ff]alt[oó]|[Mm]e\\s+falt[oó])\\s+(?:(?:mi|la|el|a|otr[ao]|\\p{Ll}+)\\s+){0,3}?(?:[^,]{2,20},\\s*)?(\\p{Lu}\\p{Ll}+(?:\\s+\\p{Lu}\\p{Ll}+)*)\\s*,?\\s*(?:su\\s+caja\\s+)?(?:tambi[eé]n\\s+)?(?:(?:con|en|de)\\s+(?:la\\s+)?((?:[Oo]ro\\s+)?[Rr]osa|[Pp]lata|[Oo]ro))?\\s*[.!]*$',
      'u',
    ),
    (todo, quien, e) =>
      Pedido.cuenta('pers') && !/^(?:Oro|Plata|Rosa)/.test(quien)
        ? `agrega una caja personalizada que diga ${quien}${e ? ` con ${e}` : ''}`
        : todo,
  ],
];
/* ── de quién es cada una ──
   «una Oro para mi papá y una Plata para mi tío»: si luego dice «mi tío ya no», se sabe cuál es */
const DE_CASA =
  '(mam[aá]|pap[aá]|ap[aá]|am[aá]|espos[ao]|novi[ao]|hij[ao]s?|herman[ao]s?|abuel[ao]s?|suegr[ao]s?|t[ií][ao]s?|prim[ao]s?|cu[ñn]ad[ao]s?|compadres?|comadres?|jef[ae]s?|amig[ao]s?|vecin[ao]s?|soci[ao]s?|padrinos?|madrinas?|niet[ao]s?|yernos?|nueras?|maestr[ao]s?|doctor[a]?s?|se[ñn]or[ae]?s?)';
let cajasIdas = []; // las que quitó: por si dice «vuelve a poner la de Chayo»
let deQuien = {};
let cambiaDeQuien = null;
const quienEs = (x) =>
  limpia(x)
    .replace(/^ap/, 'pap')
    .replace(/^am(?=a)/, 'mam');
function recuerdaDeQuien(orig) {
  const partes = escritura(orig).split(
    /\s*[;.\n]\s*|\s*,\s*(?=(?:y\s+)?(?:una?|otra|dos|tres|cuatro|\d+|para)\s)|\s+y\s+(?=(?:una?|otra|dos|tres|cuatro|\d+|para|a)\s)/iu,
  );
  const hayCaja = Pedido.cajas.length > 0;
  partes.forEach((x) => {
    const gente = [...x.matchAll(new RegExp(`(?<!\\p{L})${DE_CASA}(?!\\p{L})`, 'giu'))],
      eds = fichas(x).filter((f) => f.k == 'edicion');
    if (gente.length != 1 || eds.length > 1) return;
    const quien = quienEs(gente[0][1]),
      caja = Pedido.cajas.find((c) => c.texto && limpia(x).includes(limpia(c.texto)));
    if (caja) deQuien[quien] = { caja };
    else if (eds.length) {
      const deCaja = /caj|personali|regalo/iu.test(x) || (hayCaja && !METAL.some((k) => Pedido.cuenta(k)));
      const suyas = Pedido.cajas.filter((c) => c.botella == eds[0].v && !c.texto);
      if (!deCaja && Pedido.cuenta(eds[0].v)) {
        const n = /(?<![\p{L}\d])(dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|\d{1,2})(?![\p{L}\d])/iu.exec(x);
        deQuien[quien] = { ed: eds[0].v, n: n ? mNum(n[1]) : 1 };
      } else if (deCaja && suyas.length)
        deQuien[quien] = { caja: suyas.find((c) => !Object.values(deQuien).some((q) => q.caja == c)) || suyas[0] };
    }
  });
}
/* «mi tío ya no», «la de mi papá con Rosa», «a las señoras agrégales una más» */
function laDeMi(orig) {
  cambiaDeQuien = null;
  if (!Object.keys(deQuien).length || !Pedido.piezas()) return orig;
  const G = `(?:(?:a|para)\\s+)?(?:(?:la|las|lo)\\s+(?:de|del|para)\\s+)?(?:mi|mis|la|las|los|el|su)\\s+${DE_CASA}`;
  const t = orig.trim(),
    suya = (x) => {
      const q = deQuien[quienEs(x)];
      return q && (q.caja ? Pedido.cajas.includes(q.caja) : Pedido.cuenta(q.ed) >= q.n) ? q : null;
    };
  let m = new RegExp(
    `^(?:(?:no|mejor|ay|siempre|y|que)\\s*,?\\s+)*${G}\\s+(?:dice\\s+que\\s+)?(?:siempre\\s+|ya\\s+)*no(?!\\p{L})(?!.*(?:oro|plata|rosa|cambi))`,
    'iu',
  ).exec(t);
  m =
    m ||
    new RegExp(
      `^(?:(?:no|mejor|ay|y)\\s*,?\\s+)*(?:qu[ií]ta|cancela|borra|elimina)\\p{L}*\\s+${G}\\s*[.!]*$`,
      'iu',
    ).exec(t);
  let q = m && suya(m[1]);
  if (q) {
    if (!q.caja) return `quita ${q.n} de ${C_DICHO[q.ed]}`;
    if (q.caja.texto) return `quita la de ${q.caja.texto}`;
    return Pedido.cajas.length == 1
      ? 'quita la caja'
      : q.caja.botella
        ? `quita la caja con ${C_DICHO[q.caja.botella]}`
        : orig;
  }
  m = new RegExp(
    `^(?:(?:no|mejor|ay|y|oye)\\s*,?\\s+)*${G}\\s*,?\\s+(?:mejor\\s+|que\\s+)*(?:con|de|en|p[oó]n\\p{L}*|sea|vaya\\s+con|c[aá]mbia\\p{L}*(?:\\s+(?:a|por))?|quiere|prefiere)\\s+(?:la\\s+|de\\s+|con\\s+)*(oro\\s+rosa|oro|plata|rosa)\\s*(?:mejor)?\\s*[.!]*$`,
    'iu',
  ).exec(t);
  q = m && suya(m[1]);
  if (q) {
    if (!q.caja) {
      const de = q.ed;
      cambiaDeQuien = { [quienEs(m[1])]: { ...q, ed: mEdicion(m[2]) } }; // se anota si el cambio se hizo
      return `cambia ${q.n} ${C_DICHO[de]} por ${C_DICHO[mEdicion(m[2])]}`;
    }
    if (q.caja.texto) return `la de ${q.caja.texto} con ${m[2]}`;
    if (Pedido.cajas.length == 1) return `la caja con ${m[2]}`;
    return q.caja.botella ? `la de ${C_DICHO[q.caja.botella]} con ${C_DICHO[mEdicion(m[2])]}` : orig;
  }
  m = new RegExp(
    `^(?:(?:no|mejor|ay|y|oye)\\s*,?\\s+)*${G}\\s*,?\\s+(?:s[ií]\\s+)?(?:gr[aá]b\\p{L}*|con\\s+(?:su\\s+)?nombre|personal\\p{L}*)?\\s*[,:]?\\s*(?:que\\s+diga|:|ponle)\\s+(.{2,40}?)\\s*[.!]*$`,
    'iu',
  ).exec(t);
  q = m && suya(m[1]);
  if (q && q.caja && !P_COSA.test(m[2])) {
    if (Pedido.cajas.length == 1) return `la caja que diga ${m[2]}`;
    if (q.caja.texto) return `la que dice "${q.caja.texto}" que diga "${m[2]}"`;
    return q.caja.botella && Pedido.cajas.filter((c) => c.botella == q.caja.botella).length == 1
      ? `la de ${C_DICHO[q.caja.botella]} que diga ${m[2]}`
      : `una de las cajas que diga ${m[2]}`;
  }
  m = new RegExp(
    `^(?:(?:y|oye|ah)\\s*,?\\s+)*${G}\\s*,?\\s+(?:agr[eé]ga|p[oó]n|[eé]cha|d[aá]|s[uú]ma|m[aá]nda)\\p{L}*\\s+(una?|otra|dos|tres|cuatro|\\d{1,2})(?:\\s+m[aá]s)?\\s*[.!]*$`,
    'iu',
  ).exec(t);
  q = m && suya(m[1]);
  if (q && !q.caja) return `agrega ${/otra/i.test(m[2]) ? 1 : mNum(m[2])} de ${C_DICHO[q.ed]}`;
  return orig;
}

/* se lee ya sin abreviaturas; si nada cambió, la frase sigue como llegó */
const CORTESIA_PREGUNTA =
  /(?:^|(?<=[.,;!])|¿)\s*(?:(?:me|te)\s+l[oa]s?\s+(?:ajustas|cambias|corriges|arreglas|encargo)|(?:todav[ií]a|a[uú]n)\s+(?:alcanzo|puedo|se\s+puede)[^?]*|se\s+(?:puede|podr[aá])|(?:lo|la)?\s*puedo\s+cambiar(?:l[oa])?|est[aá]\s+bien|va|sale|s[ií]|no|por\s*fa(?:vor)?)\s*\?\s*/giu;
const cambiaDeOpinion = (orig) => {
  if (Pedido.piezas() && /\?/.test(orig))
    orig =
      orig
        .replace(CORTESIA_PREGUNTA, ' ')
        .trim()
        .replace(
          /^.{0,60}?¿?\s*l[ea]s?\s+(subes|bajas)\s+a\s+(\p{L}+|\d+)\s*\?\s*$/iu,
          (_, q, n) => `${q == 'subes' ? 'súbele' : 'bájale'} a ${n}`,
        ) || orig;
  if (!Pedido.piezas() || /[?¿]/.test(orig)) return orig;
  const limpio = escritura(orig),
    solo = ESTORBA.reduce((q, [dicho, llano]) => q.replace(dicho, llano), limpio),
    /* la mayúscula con que empieza la frase no es de un nombre */
    corta = solo.replace(INTERJECCION, ''),
    baja = corta.replace(/^(\p{Lu})(?=\p{Ll}*(?!\p{L}))/u, (q) => {
      const w = /^\p{L}+/u.exec(corta)[0];
      return NOMBRES.has(limpia(w)) || hayCajaDe(w) ? q : q.toLowerCase();
    }),
    t = CORRIGE.reduce((q, [dicho, llano]) => q.replace(dicho, llano), laDeMi(baja));
  return t != baja ? t : solo != limpio ? solo : orig;
};
