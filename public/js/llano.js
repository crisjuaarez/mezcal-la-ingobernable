/* ───────── 7b. A lo llano: la frase como la diría alguien que va directo ─────────
   Hay mil maneras de pedir lo mismo. Antes de leer una frase se le quita la cortesía y se pasa a la forma que el intérprete
   conoce: «¿me puedes mandar…?» → «mándame…», «una para Karla con Oro Rosa y otra para Memo con Plata» → dos renglones.
   Aquí no se decide nada del pedido: solo se reescribe la frase. */

/* «oye», «a ver», «porfa», «gracias»: cortesía que rodea a lo que de verdad pide */
const CORTESIA_ANTES =
  /^\s*(?:(?:perfecto|excelente|s[uú]per|genial|oye|oiga|oigan|a\s+ver|porfa(?:vor)?|por\s+favor|mira|pues|disculp[ae]|hey|este|ah|bueno)\s*[,.…]*\s+)+(?=\S+\s+\S|total)/iu;
const CORTESIA_DESPUES =
  /(?<=\S\s+\S.*?|total)\s*[,.]?\s+(?:porfa(?:vor)?|por\s+favor|pls|plis|please|porfis|(?:muchas\s+|mil\s+)?gracias)\s*[.!]*\s*$/iu;
/* «Hola, qué tal, …»: el saludo no cambia lo que sigue */
const SALUDO =
  /^[\s¡¿]*(?:(?:hola+|holi\p{L}*|hey|saludos|buen(?:os|as)?\s+(?:d[ií]as?|tardes?|noches?)|qu[eé]\s+(?:tal|onda)(?=\s*[,.!?]|\s+(?:quier|quisier|me\s|necesit|busc|tienen|soy|ocup|m[aá]nd)))(?!\p{L})[\s,.!¡?\p{Extended_Pictographic}\uFE0F]*)+(?=[¿¡"“«]?[\p{L}\d]+\W+[\p{L}\d]+\W*[\p{L}\d])/iu;
const LO_DICE_LA_CAJA = /(?:diga|dice|decir|ponle|poner|texto|nombre|grab\p{L}*|escrib\p{L}*|["“«:])\s*$/iu;
function sinCortesia(orig) {
  const dentro = orig.replace(SALUDO, '').replace(CORTESIA_ANTES, '');
  const corto = dentro.replace(CORTESIA_DESPUES, '');
  if (corto == dentro || LO_DICE_LA_CAJA.test(corto) || (hilo.texto && /gracias/i.test(dentro))) return dentro;
  /* «ok gracias» no es un sí */
  return /^\W*(?:no|si|sí|ok|va|vale|bueno|listo|sale|ya|perfecto|muy\s+bien|est[aá]\s+bien)\W*$/iu.test(corto)
    ? dentro
    : corto;
}
/* se le propuso algo y contesta «hazlo», «me parece bien», «simón», «pásalas a caja»: es que sí */
const DICE_QUE_SI =
  /^(?:(?:si|ok|okay|va|vale|dale|claro|sale|orale|adelante|perfecto|asi|esta bien|por favor|porfa|pues|bueno|,) ?)*(?:hazl[ao]s?(?: personalizada)?|haz eso|pasal[ao]s? a (?:la |su )?cajas?|me parece(?: bien| perfecto)?|simon|de una|ponle es[eo])(?: (?:por favor|porfa|asi|ya|ahorita|pues))*$/;
const hiloPropone = () =>
  !!(hilo.propone || hilo.accion || hilo.orden || hilo.nombres || (hilo.renglones || []).length);
/* escribió todo en minúsculas: «una para lucia y otra para beto», «2 cajas personalizadas: ana y mama» */
function nombresConMayuscula(orig) {
  if (/\p{Lu}/u.test(orig.trim().slice(1)) || !/(?<!\p{L})cajas?(?!\p{L})|personali/iu.test(orig)) return orig;
  const nombre = (x) => {
    const N = titulo(x);
    return /^(?:mi|la|el|las|los|un|una|su|tu|cada|que|con|oro|plata|rosa|regal\p{L}*)(?!\p{L})/iu.test(x) ||
      esLugar(N) ||
      pareceNombre(N) == 'no'
      ? x
      : N;
  };
  const UNO =
    '\\p{L}{3,}(?:\\s+(?!(?:y|con|a|al|de|en|es|por|para|todo|m[aá]s|vivo|gracias|que)(?!\\p{L}))\\p{L}{3,})?';
  return orig
    .replace(
      new RegExp(
        `((?<!\\p{L})(?:una?|otra)\\s+(?:para|que\\s+diga|con\\s+el\\s+nombre(?:\\s+de)?)\\s+)(${UNO})(?=\\s*(?:[,.;!]|$)|\\s+(?:y|con|a|es|por|para|todo|m[aá]s|vivo|gracias)(?!\\p{L}))`,
        'giu',
      ),
      (_, antes, x) => antes + nombre(x),
    )
    .replace(
      new RegExp(
        `(cajas?(?!\\p{L})[^:]*:\\s*)(${UNO}(?:\\s*,\\s*${UNO})*\\s+y\\s+${UNO})(?=\\s*(?:[,.;!]|$)|\\s+(?:y|con|a|es|por|para|todo|m[aá]s|vivo|gracias)(?!\\p{L}))`,
        'giu',
      ),
      (_, antes, x) => antes + x.replace(new RegExp(UNO, 'giu'), (q) => (/^y\s/i.test(q) ? q : nombre(q))),
    );
}

/* números, ediciones y «qué, cuántas», para escribir los renglones de la tabla */
const L_N = '(?:una?|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|quince|veinte|\\d{1,3})';
const L_E = '(?:oro\\s+rosa|oro|plata|rosa|dorada|plateada|rosada)s?';
const COSA_Y_CUANTAS = `((?:cajas?|botellas?)\\s+(?:de\\s+regalo\\s+|personalizadas?\\s+)?(?:con\\s+|de\\s+)?${L_E}|(?:de\\s+)?${L_E}|cajas?\\s+(?:de\\s+regalo|personalizadas?))\\s*[,:]\\s*(${L_N})(?![\\p{L}\\d])`;
/* ya lleva algo y platica antes o después de decir el cambio: «con una no alcanza va, pon cuatro más»,
   «quíteme la plateada, ya vi que mi yerno compró». Se queda la parte que manda */
const MANDA =
  /^\s*(?:(?:entonces|mejor|as[ií]\s+que|y|pero|ya|pues|va)\s*,?\s+)*(?:p[oó]n(?:me|le|ga|game|gale|ganle|ganme)?|qu[ií]t(?:a|e|ame|eme|ala|ela|alas|elas|alo|elo)|agr[eé]g(?:a|ame|ale|ue|ueme)|c[aá]mbi(?:a|e|ame|eme|ala|ela|alas|elas|amela|emela|amelas|emelas)|d[aá]me|d[eé]me|m[aá]nd(?:ame|eme)|s[uú]b(?:e|ele|a|ale)|b[aá]j(?:a|ale|e|ele)|s[uú]m(?:a|ale|e|ele)|b[oó]rr(?:a|ala|ela|alas|elas)|elim[ií]n(?:a|ala|ela)|h[aá]z(?:me|la|las)|h[aá]g(?:ame|ala|alas)|d[eé]j(?:a|ame|eme|ala|ela|alas|elas|alo|elo)|aum[eé]nt(?:a|e|ame|eme|ale|ele)|(?:una|otr[ao]s?|dos|tres|cuatro|\d+)\s+m[aá]s|otra(?=\s*(?:$|[,.]|por|m[aá]s)))(?!\p{L})/iu;
const DEL_PEDIDO =
  /(?<!\p{L})(?:oros?|platas?|rosas?|dorad\p{L}*|platead\p{L}*|rosad\p{L}*|cajas?|botellas?|personali\p{L}*|nombres?|regalo|diga[ns]?|dice[n]?|env[ií]\p{L}*|a\s+nombre)(?!\p{L})|["“«:]/iu;
function soloLaOrden(orig) {
  if (!Pedido.piezas() || /[?¿"“«:]/.test(orig)) return orig;
  const partes = orig.split(/(?<=[^\s\d.][,;.])(?<!(?<!\p{L})(?:\p{Lu}\p{Ll}{0,3})\.)\s+/u);
  if (partes.length < 2 || partes.length > 4) return orig;
  const manda = partes.filter((x) => MANDA.test(x)),
    resto = partes.filter((x) => !MANDA.test(x));
  const nombra = (x) =>
    /(?<=\S\s+)\p{Lu}\p{Ll}+/u.test(x) || Pedido.cajas.some((c) => c.texto && limpia(x).includes(limpia(c.texto)));
  /* «ya vi las fotos de las cajas… Agrégueme una caja con Oro»: la orden ya trae qué */
  const completa_ =
    manda.length == 1 && new RegExp(`(?:una?|dos|tres|\\d+)\\s+(?:cajas?|botellas?).*${L_E}`, 'iu').test(manda[0]);
  const sigue = partes.slice(partes.indexOf(manda[0]) + 1); // «bájale a las Plata, que quede una»: también es la orden
  if (
    manda.length != 1 ||
    sigue.some((x) => /^\s*(?:que|a|con|en|de)\s(?!(?:l[ao]s?\s+)?(?:voy|vamos|quiero|necesito)\s)/iu.test(x)) ||
    resto.some(
      (x) =>
        DEL_PEDIDO.test(completa_ ? x.replace(/(?<!\p{L})(?:cajas|botellas)(?!\p{L})/giu, ' ') : x) ||
        nombra(x) ||
        domicilio(x).direccion ||
        lugares(x).ciudad,
    )
  )
    return orig;
  const corrige = resto.some((x) => /(?<!\p{L})mejor(?!\p{L})/iu.test(x)) && !/mejor/i.test(manda[0]) ? 'mejor ' : '';
  return corrige + manda[0].replace(/[,;.\s]+$/, '');
}

/* lo que se platica antes de pedir. Solo se quita si ahí no se nombró ninguna cantidad de nada que se venda */
const PREAMBULO =
  /^(.{20,}?)(?<!\p{L})(?:lo\s+que\s+(?:dec[ií]a|quer[ií]a\s+decir|quiero|necesito|te\s+dec[ií]a)\s+es\s+(?:que\s+)?|(?:entonces|as[ií]\s+que|total\s+que|o\s+sea|ya\s+qued[oó]\s+as[ií]|el\s+mezcal)\s*[,:]?\s*(?:que\s+)?(?:ya\s+)?(?:son|ser[ií]an?|van\s+a\s+ser|quiero|ap[uú]ntame|an[oó]tame|m[aá]ndame|dame|ponme)?\s+)(?=.*(?:caja|oro|plata|rosa|dorad|platead))/iu;
function soloDesdeElPedido(todo, antes, _, resto) {
  const cuenta = new RegExp(
    `(?<![\\p{L}\\d])${L_N}\\s+(?:botellas?|cajas?|de\\s+(?:oro|plata|rosa)|oro|plata|rosa)(?!\\p{L})|["“«?¿:]|que\\s+(?:diga|se\\s+llam)`,
    'iu',
  );
  const dictado = new RegExp(
    `(?<![\\p{L}\\d])${L_N}\\s+(?:botellas?\\s+|cajas?\\s+)?(?:de\\s+)?(?:${L_E}|cajas?)(?!\\p{L})`,
    'iu',
  ).test(todo.length < resto.length ? '' : resto.slice(todo.length));
  if (/(?<!\p{L})(?:cajas?|botellas?|oro|plata|rosa|nombre)(?!\p{L})/iu.test(antes) && !dictado) return todo;
  return cuenta.test(antes) || Pedido.piezas() || /(?<!\p{L})(?:[Ss]oy|[Mm]e\s+llamo)\s+\p{Lu}/u.test(antes)
    ? todo
    : 'quiero ';
}

/* [cómo lo dicen, cómo se entiende]. Se aplican en este orden */
const A_LO_LLANO = [
  /* dictado de corrido: «… lo que decía es que quiero tres cajas…», «… entonces son diez Plata…», «… ya quedó así, una caja…» */
  [PREAMBULO, soloDesdeElPedido],
  [/\s+y\s+ya\s+no\s+le\s+muevo\s*[.!]*$/iu, ''],
  /* «Caja de regalo con Oro Rosa, una. Botellas Oro Rosa, tres.»: primero qué y luego cuántas */
  [
    new RegExp(`^\\s*(?:${COSA_Y_CUANTAS}\\s*[.;\\n]\\s*)+${COSA_Y_CUANTAS}\\s*[.!]*$`, 'iu'),
    (t) => [...t.matchAll(new RegExp(COSA_Y_CUANTAS, 'giu'))].map(([, que, n]) => `${n} ${que.trim()}`).join(' y '),
  ],
  /* «serían cuatro Oro: dos en caja de regalo y dos así solas» */
  [
    new RegExp(
      `(${L_N})\\s+(?:botellas?\\s+)?(?:de\\s+)?(${L_E})\\s*[:,]\\s*(${L_N})\\s+(?:van\\s+)?(?:en|con)\\s+(cajas?(?:\\s+de\\s+regalo|\\s+personalizadas?)?)\\s+y\\s+(?:(?:las\\s+)?(?:otr[ao]s\\s+)?)(${L_N})\\s+(?:van\\s+)?(?:as[ií]\\s+)?(?:nada\\s+m[aá]s\\s+)?(?:sol[ao]s?|suelt[ao]s?|sin\\s+caja|normales)(?!\\p{L})`,
      'iu',
    ),
    (todo, n, e, a, caja, b) => (mNum(n) == mNum(a) + mNum(b) ? `${a} ${caja} con ${e} y ${b} botellas de ${e}` : todo),
  ],
  /* «son ocho botellas, seis Plata y dos Rosa»: la suma y luego cuáles */
  [
    new RegExp(
      `(?<![\\p{L}\\d])(${L_N})\\s+(?:botellas?|piezas|mezcales)(?:\\s+(?:en\\s+total|de\\s+ustedes|variadas|surtidas|de\\s+mezcal))?\\s*[,:]?\\s+((${L_N})\\s+(?:de\\s+)?${L_E}\\s*(?:,|y)\\s*(${L_N})\\s+(?:de\\s+)?${L_E}(?:\\s*(?:,|y)\\s*(${L_N})\\s+(?:de\\s+)?${L_E})?)`,
      'iu',
    ),
    (todo, n, cuales, a, b, c) => (mNum(n) == mNum(a) + mNum(b) + (c ? mNum(c) : 0) ? cuales : todo),
  ],
  /* «Oro en una, Plata en la otra» */
  [
    new RegExp(
      `(?<!\\p{L})(${L_E})\\s+en\\s+una(?:\\s+caja)?\\s*(?:,|y|,\\s*y)\\s*(${L_E})\\s+en\\s+(?:la\\s+)?otra(?!\\p{L})`,
      'iu',
    ),
    'una con $1 y otra con $2',
  ],
  /* «la Oro Rosa y la Plata, una de cada una de esas dos» */
  [
    new RegExp(
      `(?<!\\p{L})(?:la|el)\\s+(${L_E})\\s+y\\s+(?:la|el)\\s+(${L_E})\\s*,\\s*(${L_N})\\s+de\\s+cada\\s+(?:una|cual)(?:\\s+de\\s+(?:es[ao]s|ell[ao]s|las)(?:\\s+dos)?)?`,
      'iu',
    ),
    '$3 $1 y $3 $2',
  ],
  /* «… una personalizada con Plata para mi maestra de yoga, Arcelia, y…» */
  [
    /(?<=(?:personalizada|grabada|con\s+nombre)[^.,;:]*)\s+para\s+(?:mi|su)\s+[\p{Ll} ]{3,30}\s*,\s*(?=\p{Lu}\p{Ll}+(?:\s+\p{Lu}\p{Ll}+)?\s*(?:[,.;]|$))/gu,
    ' que diga ',
  ],
  /* «Dos. Nombres: Rebeca, Lorenzo. Cajas personalizadas, claro.» */
  [
    new RegExp(
      `^\\s*(${L_N})\\s*\\.\\s*[Nn]ombres?\\s*:\\s*(\\p{Lu}\\p{Ll}+)\\s*,\\s*(\\p{Lu}\\p{Ll}+)\\s*\\.\\s*([Cc]ajas?\\s+[^.,]+)(?:,\\s*claro)?\\s*[.!]*$`,
      'iu',
    ),
    '$1 $4: $2 y $3',
  ],
  /* «la misma frase en dos cajas, frase: Salud y Suerte» */
  [
    new RegExp(
      `(?:la\\s+misma\\s+(?:frase|leyenda)|el\\s+mismo\\s+(?:texto|nombre|mensaje))\\s+en\\s+(?:las\\s+)?(${L_N})\\s+cajas?\\s*[,:.]?\\s*(?:(?:la\\s+)?(?:frase|leyenda|texto|nombre|mensaje)\\s*:|que\\s+digan?|:)\\s*["“«]?(\\p{Lu}[^.,;:"”»]{1,40})["”»]?\\s*[.,;]?\\s*`,
      'iu',
    ),
    '$1 cajas personalizadas que digan "$2", ',
  ],
  /* «¿y si mejor le ponemos Maga? Sí, ponle Maga»: se contestó solo */
  [
    /^[^?]*\?\s*s[ií]\s*,?\s+(?=(?:ponle|que\s+diga|mejor|quiero|dame|agrega|c[aá]mbia|qu[ií]ta|m[aá]nda)\p{L}*\s)/iu,
    '',
  ],
  /* «la de 1800»: por su precio */
  [
    /(?<!\p{L})(la|las)\s+(?:cajas?\s+|botellas?\s+)?de\s+(?:a\s+)?\$?\s?(\d{1,2}[,.]?\d{3}|\d{3,4})(?![\d,.]*\d)(?:\s*pesos)?/giu,
    (todo, la, n) =>
      ((l) =>
        l.length == 1
          ? `${la} ${esCaja(l[0]) ? { caja: 'caja de regalo', pers: 'caja personalizada' }[l[0]] : C_DICHO[l[0]]}`
          : todo)([...METAL, 'caja', 'pers'].filter((k) => producto(k).$ == +n.replace(/[,.]/g, ''))),
  ],
  [
    /^(\s*(?:la|esa)\s+caja\s+(?:de\s+regalo|personalizada))\s*[.,]\s*(?:[Ee]sa\s+(?:est[aá]\s+bien|me\s+(?:gusta|late)|quiero)\s*,?\s*)(?:una\s*)?[.!]*$/u,
    'quiero una $1',
  ],
  [/(?<!\p{L})(?:nos|me)\s+autoriz\p{L}+\s+(?:a\s+)?(?:comprar|llevar|pedir)\s+/giu, 'quiero '],
  /* «a mi papá le dicen El Tigre, eso quiero escrito en la caja y adentro la Plata» */
  [
    /^.*?(?<!\p{L})le\s+(?:dicen|decimos|digo)\s+(\p{Lu}[\p{L} ]{1,38}?)\s*,\s*(?:eso|as[ií])\s+(?:mero\s+|mismo\s+)?(?:quiero|va|que\s+vaya)?\s*(?:que\s+)?(?:escrito|grabado|diga|en\s+la\s+placa)(?:\s+(?:en\s+)?(?:la|una)\s+caja)?\s*/u,
    'quiero una caja que diga $1, ',
  ],
  [/(?<=caja.*)(?:,|\s+y)\s+(?:y\s+)?(?:adentro|dentro)\s+(?:la|el|de|una)\s+/iu, ', con '],
  [/(?<!\p{L})[Nn]ombres?\s+grabados?\s*:?\s+(?=\p{Lu}\p{Ll})/gu, 'una caja que diga '],
  [/(?<=caja\s+que\s+diga.*),?\s+(?:en\s+)?una\s+sola\s+caja(?!\p{L})/iu, ''],
  /* «a cada una su caja con el nombre de ella, o sea Brisa y Celeste, las dos toman de la Rosa» */
  [
    /(?<!\p{L})(?:a|para)\s+cada\s+un[oa]\s+(?:una\s+|su\s+)caja\s+con\s+(?:el|su)\s+nombre(?:\s+de\s+(?:ell[oa]s?|[eé]l))?\s*,?\s*(?:o\s+sea|:|que\s+son|son)?\s+(?=\p{Lu})/gu,
    'cajas personalizadas: ',
  ],
  [
    /(?<!\p{L})(l[ao]s\s+dos|ambas|ambos|todas|tod[ao]s)\s+(?:toman|quieren|prefieren|van\s+con|llevan)\s+(?:de\s+)?(?:la\s+|el\s+)?(?=oro|plata|rosa|dorad|platead)/giu,
    '$1 con ',
  ],
  [/(?<!\p{L})(oro\s+rosa|oro|plata|rosa)\s+(?:para|en)\s+l[ao]s\s+dos(?!\p{L})/giu, 'las dos con $1'],
  /* «la primera diría Benito y la segunda Consuelo» */
  [
    /(?<!\p{L})la\s+primera\s+(?:dir[ií]a|que\s+diga|dice|diga|con|es)\s+(\p{Lu}[^,.;]{1,38}?)\s*,?\s+y\s+(?:la\s+segunda|la\s+otra)\s+(?:(?:dir[ií]a|que\s+diga|dice|diga|con|es)\s+)?(?=\p{Lu})/gu,
    'una que diga $1 y otra que diga ',
  ],
  [
    /(?<!\p{L})(una|otra|la\s+otra)\s+(?:lleva|trae|va)\s+(?:con\s+)?(?:la\s+)?(?=(?:oro|plata|rosa)(?!\p{L}))/giu,
    '$1 con ',
  ],
  /* «una pa Dafne otra pa Rubí, de las cajas que llevan nombre» */
  [
    /(?<!\p{L})una\s+(?:para|pa)\s+(\p{Lu}\p{Ll}+)\s+(?:y\s+)?otra\s+(?:para|pa)\s+(\p{Lu}\p{Ll}+)\s*,?\s*(?:de\s+)?(?:las\s+)?(?:cajas\s+)?(?:que\s+llevan|que\s+traen|con|de)\s+(?:el\s+)?nombre/gu,
    'dos cajas personalizadas: $1 y $2',
  ],
  [
    /(?<!\p{L})(?:dame|quiero|m[aá]ndame|ponme|me\s+llevo)\s+las\s+(dos|tres|cuatro|\d+)\s+con\s+nombre(?!\p{L})/giu,
    'quiero $1 cajas personalizadas',
  ],
  [
    /^.*?(?<!\p{L})la\s+(?:del?|con)\s+(?:el\s+)?nombre\s+(?:me\s+(?:encant[oó]|gust[oó]|gusta|encanta|lat)\p{L}*)\s*,?\s*(?:la\s+quiero|esa\s+quiero|esa|d[aá]mela|me\s+la\s+llevo)\s*[.!]*$/iu,
    'quiero una caja personalizada',
  ],
  /* «otra vez yo, ahora dos Plata» */
  [
    /^\s*(?:hola\s+)?(?:otra\s+vez\s+yo|yo\s+otra\s+vez|soy\s+yo\s+otra\s+vez)\s*(?:ja\p{L}*)?\s*[,.]?\s*(?:ahora\s+)?(?=\S)/iu,
    'quiero ',
  ],
  [new RegExp(`(?<!\\p{L})pedido\\s*:\\s*(?=${L_N}\\s)`, 'giu'), 'quiero '],
  /* «la dorada», «dos plateadas»: por su color */
  [
    /(?<=(?<!\p{L})(?:las?|una|otras?|dos|tres|cuatro|cinco|seis|\d{1,2}|de|con|por)\s+)(dorad|platead|rosad)as?(?=\s*(?:[,.;!?]|$)|\s+(?:y|con|para|pa|por|tmb|tambi[eé]n|mejor|en|que)(?!\p{L}))/giu,
    (_, c) => ({ d: 'Oro', p: 'Plata', r: 'Oro Rosa' })[c[0].toLowerCase()],
  ],
  /* «agradecer a tres clientes distinguidos con una caja personalizada cada uno: …» */
  [
    new RegExp(
      `(?:a\\s+)?(?:mis\\s+|nuestr[oa]s\\s+|l[oa]s\\s+)?(${L_N})\\s+(?!cajas?|botellas?|${L_E})\\p{Ll}+(?:\\s+\\p{Ll}+){0,3}?\\s+con\\s+una\\s+caja(\\s+(?:personalizada|de\\s+regalo|con\\s+(?:su\\s+)?nombre))?\\s+(?:a\\s+|para\\s+)?cada\\s+(?:un[oa]|quien)`,
      'iu',
    ),
    (_, n, que) => `quiero ${n} cajas${(que || '').replace(/personalizada/i, 'personalizadas')}`,
  ],
  [/(?<!\p{L})(?:requerimos|requiero|solicitamos|solicito|requerir[ií]amos)\s+/giu, 'quiero '],
  [/(?<!\p{L})adicionalmente\s+quiero\s+/giu, 'y además '],
  [/^(\s*qu[ií]t(?:a|e)(?:me)?\s+.{3,40}?)\s*,?\s+mejor\s*[.!]*$/iu, '$1'],
  /* «Quiero quedar bien con todos: 2 cajas…», «Entonces: una caja…» */
  [
    new RegExp(
      `^(?!.*(?:diga|nombre|texto|frase|leyenda)[^:]*:)([^:]{6,}?)\\s*:\\s*(?=${L_N}\\s+(?:cajas?|botellas?|(?:de\\s+)?${L_E}))`,
      'iu',
    ),
    (todo, antes) =>
      P_COSA.test(antes) ||
      new RegExp(`(?<![\\p{L}\\d])${L_N}\\s+(?:cajas?|botellas?)`, 'iu').test(antes) ||
      /["“«]/.test(antes)
        ? todo
        : 'quiero ',
  ],
  /* «con 2 botellas de Oro la armamos. Mándamelas pues» */
  [
    new RegExp(
      `^.*?(?<![\\p{L}\\d])(${L_N}\\s+(?:botellas?\\s+)?(?:de\\s+)?${L_E}|${L_N}\\s+cajas?[^.,]*?)(?!\\p{L})[^.]*[.,]\\s*(?:m[aá]nda|ap[aá]rta|d[aá]|p[oó]n|env[ií]a)me?l[ao]s?(?:\\s+(?:pues|porfa|ya))?\\s*[.!]*$`,
      'iu',
    ),
    'quiero $1',
  ],
  [/(?<!(?:diga|["“«]).*)(cumplea[ñn]os)\s+(?:n[uú]mero\s+)?\d{1,3}(?=\s+(?:el|en|con|una|y)(?!\p{L}))/giu, '$1'],
  [new RegExp(`(?<!\\p{L})(cajas?)\\s+(?:de\\s+)?regalo\\s+(?=${L_E}(?!\\p{L}))`, 'giu'), '$1 de regalo con '],
  /* «6 botellas, la mitad de Plata y la mitad de Oro» */
  [
    new RegExp(
      `(?<![\\p{L}\\d])(${L_N})\\s+(botellas?|cajas?(?:\\s+de\\s+regalo|\\s+personalizadas?)?)\\s*[,:]?\\s+(?:la\\s+)?mitad\\s+(?:de\\s+|con\\s+|en\\s+)?(${L_E})\\s+y\\s+(?:la\\s+)?(?:otra\\s+)?mitad\\s+(?:de\\s+|con\\s+|en\\s+)?(${L_E})(?!\\p{L})`,
      'iu',
    ),
    (todo, n, que, a, b) =>
      mNum(n) % 2
        ? todo
        : `${mNum(n) / 2} ${que} ${/^b/i.test(que) ? 'de' : 'con'} ${a} y ${mNum(n) / 2} ${que} ${/^b/i.test(que) ? 'de' : 'con'} ${b}`,
  ],
  /* «¿me apartan una caja de regalo con Oro?», «¿me pueden mandar a Mexicali 6 botellas?»: es un pedido con buenos modales */
  [
    new RegExp(
      `^([^¿?]{0,60}?)¿?\\s*(?<!\\p{L})(?:me|nos)\\s+(?:(?:apart|mand|vend|envi|env[ií]|surt|prepar|d|pon)(?:as?|an|es|en)|(?:puede[ns]?|podr[ií]a[ns]?)\\s+(?:apartar|mandar|enviar|vender|dar|surtir|preparar|poner))(?!\\p{L})\\s+(?:(?:a|para|hasta)\\s+(\\p{Lu}[\\p{L}. ]{2,30}?)\\s+)?(?=(?:${L_N})\\s+(?:cajas?|botellas?|(?:de\\s+(?:la\\s+)?)?${L_E}|personalizadas?))([^¿?]*)\\?+`,
      'iu',
    ),
    (todo, antes, lugar, que) =>
      /(?<!\p{L})(?:cu[aá]nto|si|cu[aá]l|foto|qu[eé])(?!\p{L})/iu.test(antes + que)
        ? todo
        : `${antes.trim().replace(/^(?:qui[uú]?hubo|qu[eé]\s+onda|oye|hola|buenas?)\s*,?$/iu, '')} quiero ${que.trim()}${lugar ? ` a ${lugar}` : ''}, `.trim(),
  ],
  [/,\s*$/u, ''],
  [/\s*,?\s*(?:as[ií]\s+)?sol[ao]s?\s*,?\s*sin\s+caja(?:\s+ni\s+nada)?(?!\p{L})/giu, ' sueltas'],
  /* «que digan lo mismo, "Generación 98"» */
  [/(?<!\p{L})que\s+digan?\s+lo\s+mismo\s*[,:]\s*/giu, 'que digan '],
  /* «a mi hermano Omar su caja con su nombre y botella Plata» */
  [
    new RegExp(
      `(?<!\\p{L})(?:a|para)\\s+(?:mi|su|el|la)\\s+\\p{Ll}+\\s+(\\p{Lu}\\p{L}+)\\s*,?\\s+(?:su|una)\\s+caja\\s+con\\s+su\\s+nombre\\s*(?:,|y|con|,\\s*con)?\\s+(?:con\\s+)?(?:la\\s+)?(?:botella\\s+)?(?:de\\s+)?([Oo]ro\\s+[Rr]osa|[Oo]ro|[Pp]lata|[Rr]osa)`,
      'gu',
    ),
    'una caja personalizada que diga "$1" con $2',
  ],
  [
    /(?<!\p{L})(?:a|para)\s+(?:mi|su|el|la)\s+\p{Ll}+(?:\s+\p{Lu}\p{L}+)?\s*,?\s+(?:nom[aá]s|solo|nada\s+m[aá]s)\s+(una\s+botella\s+(?:de\s+)?(?:[Oo]ro\s+[Rr]osa|[Oo]ro|[Pp]lata|[Rr]osa))(?:\s*,?\s+sin\s+caja)?/gu,
    '$1',
  ],
  /* «Yo soy Ale y la mía con Plata, Brenda con Oro» */
  [/(?<!\p{L})[Yy]o\s+soy\s+(\p{Lu}\p{L}+)\s+y\s+la\s+m[ií]a\s+(?=con\s)/gu, '$1 '],
  [
    /(?<!\p{L})cada\s+una?\s+quiere\s+su\s+caja\s+con\s+su\s+nombre(?:\s+grabado)?\s*\.\s*(?=\p{Lu})/gu,
    'cajas personalizadas: ',
  ],
  /* «primero pensé en cuatro cajas, así que me llevo solo dos» */
  [/(?<!\p{L})(?:primero|al\s+principio)\s+(?:pens[eé]|iba|quer[ií]a)[^.;]*?(?:as[ií]\s+que|entonces|mejor)\s+/giu, ''],
  [/(?<=que\s+diga\s+[^,.]{2,45}),\s*(?:para|pa)\s+que\s+[^.]*(?=\.|$)/giu, ''],
  [/(?<!\p{L})(caja\s+(?:grabada|personalizada))\s+(?=["“«])/giu, '$1 que diga '],
  /* «… cada quien quiere su botella de Plata menos yo; entonces son diez Plata y una Oro» */
  [
    new RegExp(
      `^.{15,}(?<!\\p{L})(?:entonces|o\\s+sea|total)\\s*[,:]?\\s*(?:que\\s+)?(?:son|ser[ií]an)\\s+((?:${L_N})\\s+(?:de\\s+)?${L_E}(?:\\s*(?:,|y)\\s*(?:${L_N})\\s+(?:de\\s+)?${L_E})+)\\s*[.!]*$`,
      'iu',
    ),
    'quiero $1',
  ],
  /* «me hace el favor de una caja de regalo con Plata» */
  [
    new RegExp(
      `(?<!\\p{L})(?:me|nos)\\s+(?:hac(?:es|en|e)|as[eé]s?|ase)\\s+(?:el|un|fabor|fa[vb]or|\\s)+\\s*(?:de\\s+)?(?:apartar(?:me)?\\s+|mandar(?:me)?\\s+)?(?=(?:${L_N})\\s+(?:cajas?|botellas?|(?:de\\s+)?${L_E}))`,
      'iu',
    ),
    'quiero ',
  ],
  /* «cuánto cuesta la de Oro, me mandas una a Los Mochis» */
  [
    new RegExp(
      `^(.*(?:cu[aá]nto|precio)[^,.?]*?(?:la|de)\\s+(${L_E}))\\s*[,?.]*\\s+(?:me|nos)\\s+(?:mandas?|env[ií]as?|apartas?)\\s+(una|un|dos|tres|\\d+)\\s+(?=(?:a|para)\\s+(?!m[ií](?!\\p{L})))`,
      'iu',
    ),
    (todo, _, ed, n) => `quiero ${n} ${ed} `,
  ],
  /* Rosa también es nombre: «con el nombre de mis papás, Rosa y Ernesto», «para mis papás Ernesto y Rosa» */
  [
    /^(?=.*(?:[Cc]aja|[Pp]ersonalizada|[Gg]rabada))(?!.*(?:[Cc]ajas|[Pp]ersonalizadas|[Gg]rabadas))(.*?)(?:con\s+(?:el|los|sus?)\s+nombres?\s+(?:de\s+)?|para\s+)(?:(?:mis?|sus?|los|las|unos)\s+\p{Ll}+\s*[,:]?\s+)?((?:Rosa\s+y\s+(?!Oro|Plata)\p{Lu}\p{Ll}+|(?!Oro|Plata|Rosa)\p{Lu}\p{Ll}+\s+y\s+Rosa))(?!\p{L}|\s+\p{Lu})/u,
    'una caja personalizada que diga "$2"',
  ],
  [
    /(?<!\p{L})(?:2|dos)\s+(?:cajas?\s+)?(?:personalizadas|con\s+nombres?|grabadas)\s*[,:]?\s+(?:para\s+)?(Rosa\s+y\s+(?!Oro|Plata)\p{Lu}\p{Ll}+|(?!Oro|Plata|Rosa)\p{Lu}\p{Ll}+\s+y\s+Rosa)(?!\p{L}|\s+\p{Lu})/u,
    (_, dos) =>
      `2 cajas personalizadas, una que diga "${dos.split(/\s+y\s+/)[0]}" y otra que diga "${dos.split(/\s+y\s+/)[1]}"`,
  ],
  /* «me llevo la personalizada, le pones "…"» */
  [/\s*,?\s+(?:y\s+)?(?:le\s+pones?|le\s+ponen|ponle|p[oó]nganle)\s+(?=["“«])/iu, ' que diga '],
  /* «mejor la de 800» → «una nomás» */
  [
    /^\s*(una?|\d{1,2}|dos|tres|cuatro)\s+(?:nom[aá]s|nada\s+m[aá]s|sol[ao]s?|solamente|por\s+ahora)\s*[.!]*$/iu,
    (todo, n) => (Pedido.piezas() ? todo : n),
  ],
  /* «quita la más barata» */
  [
    /((?:qu[ií]ta(?:me|le)?|s[aá]ca(?:me)?|canc[eé]la(?:me)?|elim[ií]na|ya\s+no\s+quiero|b[oó]rra(?:me)?)\s+)la\s+(?:m[aá]s\s+)?(barata|econ[oó]mica|cara)(?!\p{L})/iu,
    (todo, quita, cual) => {
      const lleva = METAL.filter((k) => Pedido.cuenta(k))
        .map(producto)
        .sort((a, b) => a.$ - b.$);
      if (Pedido.cajas.length || lleva.length < 2) return todo;
      const [uno_, otro] = /cara/i.test(cual) ? [lleva[lleva.length - 1], lleva[lleva.length - 2]] : lleva;
      return uno_.$ == otro.$ ? todo : `${quita}la ${uno_.n}`;
    },
  ],
  /* «Quiero Plata, Oro y Rosa, una de cada una» */
  [
    /(?:(?:la|el)\s+)?(?<![\p{L}\d]\s+)(?:[Pp]lata|[Oo]ro(?:\s+[Rr]osa)?|[Rr]osa)\s*,\s*(?:(?:la|el)\s+)?(?:[Pp]lata|[Oo]ro(?:\s+[Rr]osa)?|[Rr]osa)\s*,?\s+y\s+(?:(?:la|el)\s+)?(?:[Pp]lata|[Oo]ro(?:\s+[Rr]osa)?|[Rr]osa)\s*[,:]\s*(?=(?:una|\d+|dos|tres)\s+de\s+cada\s+una)/gu,
    '',
  ],
  /* «vi su Instagram. ¿Quiénes son ustedes?» */
  [
    /^\s*(?:hola\s*[,.!]?\s*)?(?:los\s+|las\s+)?(?:vi|llegu[eé]|vengo|encontr[eé]|sigo|conoc[ií])\s+[^.?!,]{0,30}(?:instagram|insta|ig|facebook|face|tiktok)[^.?!,]{0,24}[.,!]\s*(?=¿?\p{L}[^?]*\?)/iu,
    '',
  ],
  /* «¿de cuánto son las cajas?», «¿cuánto vale la de regalo?» */
  [
    /^\s*¿?\s*de\s+(?:a\s+)?cu[aá]nto\s+(es|son|sale|salen|est[aá]n?)\s+(la|las)\s+(?=cajas?)/iu,
    (todo, _, a) => `cuánto cuesta${a == 'las' ? 'n' : ''} ${a} `,
  ],
  [
    /(cu[aá]nto\s+(?:cuesta|vale|sale|es|cobran\s+por)|precio\s+de)\s+la\s+(?=(?:de\s+regalo|personalizada|(?:que\s+(?:lleva|tiene)|con)\s+(?:el\s+)?nombre)(?!\p{L}))/iu,
    '$1 la caja ',
  ],
  /* «la caja con nombre me parece bien»: opina, no dicta */
  [
    /(?<=(?<!\p{L})(?:con\s+(?:el\s+)?nombre|personalizada|grabada))\s+(?=(?:me|se|nos|est[aá]|estar[ií]a|ser[ií]a|suena|sale|queda|quedar[ií]a|es|va)\s+(?:me\s+)?(?:parece|gusta|gust[oó]|encanta|late|interesa|ve|bien|bonit|padre|genial|perfect|muy|m[aá]s|mejor|incre[ií]ble|chid))/giu,
    ', ',
  ],
  /* «5 botellas: 2 para mí y 3 para mi hermano, de Oro», «tres botellas: una para mi papá… Todas de Oro» */
  [
    new RegExp(`^(?!.*(?:caja|personalizad))(.*?)(?<![\\p{L}\\d])(${L_N})\\s+botellas?\\s*[:,.]\\s*(.+)$`, 'iu'),
    (todo, antes, n, resto) => {
      const eds = [...resto.matchAll(new RegExp(`(?<!\\p{L})(?:${L_E})(?!\\p{L})`, 'giu'))],
        partes = [
          ...resto.matchAll(
            /(?<![\p{L}\d])(una?|otra|dos|tres|cuatro|cinco|seis|\d{1,2})\s+(?:es\s+|ser[ií]a\s+)?(?:para|pa)(?!\p{L})/giu,
          ),
        ].map((m) => (/^(?:una?|otra)$/i.test(m[1]) ? 1 : mNum(m[1])));
      return eds.length == 1 && partes.length > 1 && partes.reduce((a, b) => a + b, 0) == mNum(n)
        ? `${antes}${n} botellas de ${eds[0][0]}`
        : todo;
    },
  ],
  /* «quisiera 12 botellas para una cena de la empresa» */
  [
    new RegExp(
      `^(.*(?:quiero|quisiera|necesito|ocupo|dame|m[aá]ndame|me\\s+llevo)\\s+(?:como\\s+)?(?:${L_N})\\s+botellas?)\\s+para\\s+(?:una?|el|la|mi|nuestra?|unos?)\\s+(?:\\p{Ll}+)(?:\\s+(?:de|del|en)\\s+(?:(?:la|el|mi|un|una|fin|a[ñn]o)\\s+)*\\p{Ll}+)?\\s*[.!]*$`,
      'iu',
    ),
    '$1',
  ],
  /* «una de Oro para mí y otra para mi compadre»: son dos de Oro */
  [
    new RegExp(
      `^(?!.*(?:caja|personalizad|diga|nombre))((?:(?!${L_E}).)*?)(?<![\\p{L}\\d])una\\s+(?:botella\\s+)?(?:de\\s+)?(${L_E})\\s+para\\s+((?:m[ií]|\\p{Ll}+)(?:\\s+\\p{L}+){0,2}?)((?:\\s*(?:,|y)\\s*(?:y\\s+)?otra\\s+para\\s+(?:m[ií](?!\\p{L})(?:\\s+\\p{Ll}+)?|(?:el|la|un|una)\\s+\\p{Ll}+|\\p{Lu}\\p{Ll}+))+)\\s*[.!]*$`,
      'iu',
    ),
    (todo, antes, ed, _, otras) => `${antes}${1 + otras.match(/otra\s+para/giu).length} de ${ed}`,
  ],
  /* «quiero grabar Victoria en una caja con Oro Rosa», «con el apodo de mi cuñado: El Chapulín» */
  [
    /(?<!\p{L})(?:quiero\s+)?(?:grabar|que\s+graben|gr[aá]b[ae]me)\s+["“«]?(\p{Lu}[\p{L}. ]{0,30}?)["”»]?\s+en\s+(?:una|la)\s+caja(?:\s+personalizada)?/u,
    'quiero una caja personalizada que diga "$1"',
  ],
  [/(?<!\p{L})(?:el\s+)?(?:apodo|sobrenombre|mote)(?=\s+(?:de|del|que|:)|\s*:)/giu, 'el nombre'],
  [/(?<!\p{L})(una|la)\s+sola\s+(?=caja|botella)/giu, '$1 '],
  /* «somos 4 amigos y cada quien quiere 2 botellas de Plata» */
  [
    new RegExp(
      `^.*?(?<!\\p{L})somos\\s+(?:como\\s+)?(${L_N})(?!\\p{L})[^.]*?cada\\s+(?:quien|un[oa])\\s+(?:quiere|lleva|pide|con|se\\s+lleva)\\s+(?:su\\s+(?:propia\\s+)?|(${L_N})\\s+)(?:botellas?\\s+)?(?:de\\s+)?(${L_E})\\s*[.!]*$`,
      'iu',
    ),
    (todo, n, m, ed) => {
      const total = mNum(n) * (m ? mNum(m) : 1);
      return total && total <= TOPE ? `quiero ${total} botellas de ${ed}` : todo;
    },
  ],
  /* «3 para mí y 3 para mi suegro, todas de Oro» */
  [
    new RegExp(
      `^(?!.*(?:caja|personalizad|diga))\\s*((?:(?:${L_N})\\s+(?:es\\s+|son\\s+)?(?:para|pa)\\s+[^,.]+?(?:\\s*,\\s*|\\s+y\\s+|\\s*[,.]\\s*(?=tod|de\\s)))+(?:(?:${L_N})\\s+(?:es\\s+|son\\s+)?(?:para|pa)\\s+[^,.]+?)?)\\s*[,.]?\\s*(?:tod[ao]s\\s+)?(?:son\\s+)?(?:de|con)\\s+(${L_E})\\s*[.!]*$`,
      'iu',
    ),
    (todo, partes, ed) => {
      if (new RegExp(L_E, 'iu').test(partes)) return todo;
      const l = [
          ...partes.matchAll(new RegExp(`(?<![\\p{L}\\d])(${L_N})\\s+(?:es\\s+|son\\s+)?(?:para|pa)(?!\\p{L})`, 'giu')),
        ].map((m) => mNum(m[1]) || 0),
        n = l.reduce((a, b) => a + b, 0);
      return l.length > 1 && n <= TOPE ? `quiero ${n} botellas de ${ed}` : todo;
    },
  ],
  /* «20 botellas, unas de Plata y otras de Oro» */
  [
    new RegExp(
      `(?<![\\p{L}\\d])(${L_N})\\s+botellas(.*?),?\\s+unas\\s+(?:de\\s+)?(${L_E})\\s+y\\s+(?:otras|unas)\\s+(?:de\\s+)?(${L_E})(?!\\p{L})`,
      'iu',
    ),
    '$1 botellas de $3 y $4',
  ],
  /* «una Oro normal»: la de 24K, no la Rosa */
  [/(?<!\p{L})(oro)\s+(?:normal|amarill[oa]|cl[aá]sic[oa]|regular)(?!\p{L})/giu, '$1'],
  /* «me interesan las tres, una de cada una», «quiero Plata, Oro y Rosa, una de cada una» */
  [
    new RegExp(
      `^(?!.*(?:caja|personalizad|diga|adem[aá]s|aparte|m[aá]s|menos|excepto))(?:(?:las\\s+(?:tres|3)(?!\\p{L}))|(?!(?<![\\p{L}\\d])(?:${L_N})(?![\\p{L}\\d])).)*?(?<![\\p{L}\\d])(${L_N})\\s+de\\s+cada\\s+(?:una|cual|edici[oó]n|sabor|color|tipo)(?!\\s+(?:de\\s+)?(?:es[ao]s|las\\s+dos|persona))\\s*(?:,?\\s*por\\s*fa(?:vor)?)?\\s*[.!]*$`,
      'iu',
    ),
    (todo, n) => {
      const eds = new Set(
        [...todo.matchAll(new RegExp(`(?<!\\p{L})(?:${L_E})(?!\\p{L})`, 'giu'))].map((m) => kEd(m[0])),
      );
      return !Pedido.piezas() && (eds.size == 0 || eds.size == 3) ? `quiero ${n} de cada una` : todo;
    },
  ],
  /* «¿puede llevar el nombre de su empresa? Grupo Alameda» */
  [
    /((?:puede[n]?|podr[ií]an?|se\s+puede|le\s+pon[eé]n?)(?!\p{L})[^?]*(?:nombre|letras|logo|texto)[^?]*\?)\s+(\p{Lu}[\p{L}.& ]{2,34})\s*[.!]*$/u,
    'le pueden poner su nombre? se llama $2',
  ],
  /* «quiero una caja para mi boda, 25 cajas con…»: son 25, no 26 */
  [
    /(?<!\p{L})una\s+cajas?\s+para\s+(?:(?:mi|la|el|una?|nuestr[oa]|los|las|mis)\s+)?\p{L}+(?:\s+de\s+\p{L}+)?\s*[,.:;]\s*(?:(?:son|ser[ií]an|necesito|ocupo|como|unas)\s+)?(\d{1,2}|cinco|diez|doce|quince|veinte)\s+cajas/iu,
    '$1 cajas',
  ],
  /* «y si mejor me llevo 3, ¿cuánto sería?» */
  [
    new RegExp(
      `^[\\s¿]*(?:(?:oye|y|ok|pero|bueno)[\\s,]+)*si\\s+(?:mejor\\s+)?(?:me\\s+llevo|llevo|pido|compro|quiero|fueran|son|agarro|te\\s+compro)\\s+(?:mejor\\s+)?(${L_N})(?:\\s+botellas)?\\s*,?\\s*¿?(?:(?:en\\s+)?cu[aá]nto\\s+(?:me\\s+)?(?:ser[ií]an?|es|son|sale|saldr[ií]an?|quedar[ií]an?|queda))[\\s?]*$`,
      'iu',
    ),
    '¿y si son $1?',
  ],
  /* «no una de cada una, todas de Oro»: lo primero es lo que no quiere */
  [
    /^\s*no\s+(?:quiero\s+|es\s+|son\s+|era\s+)?(?:una\s+de\s+cada(?:\s+una)?|surtid[ao]s?|mixt[ao]s?|variad[ao]s?|revuelt[ao]s?|combinad[ao]s?)\s*[,;.]\s*(?:sino\s+|mejor\s+)?(?=\S)/iu,
    '',
  ],
  /* «la Rosa entonces, 2» */
  [
    new RegExp(
      `^(\\s*(?:(?:ok|va|bueno|pues)\\s*,?\\s+)*(?:la|las)\\s+(?:de\\s+)?(?:${L_E}))\\s+(?:entonces|pues|mejor)\\s*,\\s*(${L_N})\\s*[.!]*$`,
      'iu',
    ),
    '$1, $2',
  ],
  /* «me late la que se graba, pídemela» */
  [
    /(?<!\p{L})la\s+que\s+(?:se\s+graba|lleva\s+(?:el\s+)?nombre|trae\s+(?:el\s+)?nombre)(?!\p{L})/giu,
    'la caja personalizada',
  ],
  [
    /(?<!\p{L})la\s+(?:caja\s*,\s*la\s+)?que\s+no\s+(?:lleva|trae|tiene)\s+(?:nombre|nada|letras)(?!\p{L})/giu,
    'la caja de regalo',
  ],
  [
    /^.*?(?<!\p{L})(?:me\s+(?:late|gusta|gust[oó]|encanta|encant[oó])\s+)?(?:la\s+caja\s*,\s*)?la\s+(caja\s+(?:de\s+regalo|personalizada))\s*[,.]\s*(?:p[ií]demela|la\s+quiero|quiero\s+esa|esa\s+quiero|d[aá]mela|m[aá]ndamela)(?!\p{L})/iu,
    'quiero una $1',
  ],
  [/(?<=quiero\s+una\s+caja\s+personalizada)\s*\.\s*(?=[Qq]ue\s+diga)/gu, ' '],
  /* «quiero que diga Gracias por tanto, papá. Si cabe, va una con Plata» */
  [
    /^\s*(?:es\s+que\s+)?quiero\s+que\s+diga\s+([^.]{2,45})\.\s*(?:[Ss]i\s+(?:cabe|se\s+puede)\s*,?\s*)?(?:va|quiero|dame|ponme)\s+una\s+con\s+(oro\s+rosa|oro|plata|rosa)\s*[.!]*$/iu,
    'quiero una caja que diga "$1" con $2',
  ],
  /* «con el nombre grabado de mi cuñado, Toño» */
  [/(?<!\p{L})con\s+el\s+nombre\s+grabado\s+de\s+(?:mi|su)\s+\p{Ll}+\s*,?\s+(?=\p{Lu}\p{Ll})/gu, 'que diga '],
  /* «dos botellas de plata, no, perdón, tres botellas» */
  [
    new RegExp(
      `(?<![\\p{L}\\d])${L_N}(\\s+(?:botellas?|cajas?)(?:\\s+(?:de\\s+)?${L_E})?)\\s*,?\\s+(?:no\\s*,?\\s+)?perd[oó]n\\s*,?\\s+(${L_N})(?:\\s+\\2)?(?=\\s+(?:botellas?|cajas?))`,
      'giu',
    ),
    '$2',
  ],
  [
    /^.*?(?<!\p{L})si\s+me\s+hac\p{L}+\s+el\s+favor\s+de\s+(?:apartar|mandar|dar|poner|vender)(?:me|nos)?\s+/iu,
    'quiero ',
  ],
  [/^\s*(?:ya\s+)?(?:est[aá]|ta)\s+bien\s*,?\s+(?=m[aá]nde)/iu, ''],
  [
    new RegExp(`^(\\s*(?:m[aá]nd[ae]|d[aá]|d[eé]|p[oó]n(?:ga)?)(?:me|nos)\\s+${L_N})\\s+entonces\\s*[.!]*$`, 'iu'),
    '$1',
  ],
  /* «aa sí, perdón, 2 Oro Rosa» */
  [
    new RegExp(
      `^\\s*(?:(?:a+h?|s[ií]+|perd[oó]n|ay|oh|ok|este)\\s*,?\\s+)+(?=${L_N}\\s+(?:de\\s+)?${L_E}\\s*[.!]*$)`,
      'iu',
    ),
    'quiero ',
  ],
  /* «cumplimos bodas de plata»: no es la botella */
  [
    /(?<!\p{L})(cumpl\p{L}*|celebr\p{L}*|festej\p{L}*|hacemos|ser[aá]n|son)\s+(?:(?:nuestras|sus|las|los)\s+)?bodas\s+de\s+(?:oro|plata)(?!\p{L})/giu,
    '$1 aniversario',
  ],
  /* «una botella de cada una de las tres» */
  [
    new RegExp(
      `(?<![\\p{L}\\d])(${L_N})\\s+(?:botellas?\\s+)?de\\s+cada\\s+(?:una|cual|sabor|edici[oó]n|color|tipo)(?:(?:\\s+(?!de|las|en|con)\\p{L}{2,5})?\\s*,?\\s+(?:de\\s+)?l[ao]s\\s+(?:tres|3))?(?:\\s+(?:que\\s+tienen|ediciones|botellas))?`,
      'giu',
    ),
    (todo, n) =>
      /l[ao]s\s+(?:tres|3)|sabor|color|tipo|edici/iu.test(todo) && !/caja/iu.test(todo)
        ? `${n} de Plata, ${n} de Oro y ${n} de Oro Rosa`
        : todo,
  ],
  /* «una de cada una de esas dos»: las dos que se estaban comparando */
  [
    new RegExp(`(${L_N})\\s+(?:botellas?\\s+)?(?:de\\s+cada\\s+(?:una|cual)\\s+)?de\\s+es[ao]s\\s+dos(?!\\p{L})`, 'iu'),
    (todo, n, i, t) => {
      const dichas = [
          ...new Set(
            fichas(escritura(t.slice(0, i)))
              .filter((x) => x.k == 'edicion')
              .map((x) => x.v),
          ),
        ],
        dos = dichas.length == 2 ? dichas : dosVistas;
      return /cada/i.test(todo) && dos && !Pedido.piezas()
        ? `quiero ${n} de ${C_DICHO[dos[0]]} y ${n} de ${C_DICHO[dos[1]]}`
        : todo;
    },
  ],
  [
    /^.*?(?=quiero\s+\S+\s+de\s+(?:Plata|Oro(?:\s+Rosa)?)\s+y\s+\S+\s+de\s+(?:Plata|Oro)(?:\s+Rosa)?(?!\p{L}))/u,
    (todo) => (/(?<!\p{L})(?:caja|quiero|\d)/iu.test(todo) ? todo : ''),
  ],
  [/^\s*es\s+que\s+(?=quiero)/iu, ''],
  /* «Todas Oro Rosa menos la de Abril, esa Plata» */
  [
    new RegExp(
      `^([^:]*):\\s*((?:\\p{Lu}\\p{Ll}+\\s*,\\s*)+\\p{Lu}\\p{Ll}+\\s*,?\\s+y\\s+\\p{Lu}\\p{Ll}+)\\s*[.;,]\\s*[Tt]od[ao]s\\s+(?:(?:con|de)\\s+)?(?:la\\s+)?([Oo]ro\\s+[Rr]osa|[Oo]ro|[Pp]lata|[Rr]osa)\\s*,?\\s+(?:menos|excepto|salvo)\\s+(?:(?:la|el|a)\\s+)?(?:de\\s+)?(\\p{Lu}\\p{Ll}+)\\s*,?\\s*(?:(?:esa|ese|que|va|lleva|la\\s+suya|con|en|de)\\s+)*([Oo]ro\\s+[Rr]osa|[Oo]ro|[Pp]lata|[Rr]osa)\\s*[.!]*$`,
      'u',
    ),
    (todo, antes, lista, e, quien, otra) => {
      const l = lista.split(/\s*,\s*(?:y\s+)?|\s+y\s+/);
      return l.includes(quien) && /caja|nombre|personali/iu.test(antes)
        ? l.map((x) => `una caja personalizada que diga ${x} con ${x == quien ? otra : e}`).join(', ')
        : todo;
    },
  ],
  /* «A ninguna le pongas nombre» */
  [
    /[.,;]\s*(?:y\s+)?a\s+ningun[ao]\s+(?:de\s+ell[ao]s\s+)?le\s+pong[ao]\p{L}*\s+(?:nombre|nada|texto|letras)\s*[.!]*$/iu,
    '',
  ],
  /* «que una diga "A" y otra "B"» */
  [
    /(?<!\p{L})que\s+una\s+diga\s+(["“«][^"”»]+["”»])\s*,?\s+y\s+(?:la\s+)?otra\s+(?:diga\s+)?(["“«][^"”»]+["”»])/giu,
    'dos cajas personalizadas, una que diga $1 y otra que diga $2',
  ],
  /* «la Plata, ponme 2» */
  [
    new RegExp(
      `(?:(?:ok|va|pues|bueno|entonces)\\s*,?\\s+)*(?:(?:quiero|ocupo|necesito|dame)\\s+)?(?:la|de\\s+la)\\s+(${L_E})\\s*,\\s*(?:ponme|dame|m[aá]ndame|quiero|me\\s+llevo|[eé]ch[ae]me)\\s+(${L_N})(?=\\s*(?:[.,;!]|$))`,
      'iu',
    ),
    'quiero $2 de $1',
  ],
  /* «una caja para cada uno: que digan Los Peralta y Los Quintero» */
  [
    /(?:una\s+caja|cajas?)\s+para\s+cada\s+(?:un[oa]|quien|cual|pareja|familia|matrimonio)\s*[:,]?\s+(?:que\s+)?digan?\s+((?:Los|Las|Familia|Fam\.?|La|El)\s+\p{Lu}[\p{L}-]+)\s+y\s+((?:Los|Las|Familia|Fam\.?|La|El)\s+\p{Lu}[\p{L}-]+)/gu,
    'una caja que diga $1 y otra caja que diga $2',
  ],
  /* «dos botellas de Plata, una para mí y una para mi hermano»: el reparto no suma */
  [
    new RegExp(
      `(?<![\\p{L}\\d])(dos|2)(\\s+(?:botellas?\\s+)?(?:de\\s+)?${L_E})\\s*,?\\s+una\\s+(?:es\\s+)?para\\s+(?:m[ií]|mi\\s+\\p{Ll}+|él|ella)\\s+y\\s+(?:una|otra|la\\s+otra)\\s+(?:es\\s+)?para\\s+(?:m[ií]|mi\\s+\\p{Ll}+|él|ella)(?!\\p{L})`,
      'giu',
    ),
    '$1$2',
  ],
  /* «… Adair, Misael, Lisandro, Renán, Jordi y Oliver. A los primeros tres Plata y a los últimos tres Oro» */
  [
    new RegExp(
      `^[^:]*:\\s*((?:\\p{Lu}\\p{Ll}+(?:\\s+\\p{Lu}\\p{Ll}+)?\\s*,\\s*)+\\p{Lu}\\p{Ll}+(?:\\s+\\p{Lu}\\p{Ll}+)?\\s*,?\\s+y\\s+\\p{Lu}\\p{Ll}+(?:\\s+\\p{Lu}\\p{Ll}+)?)\\s*[.;,]\\s*(?:[Aa]\\s+)?(?:[Ll][ao]s\\s+)?(?:primer[ao]s\\s+(${L_N})|(${L_N})\\s+primer[ao]s)\\s+(?:(?:p[oó]n\\p{L}*|con|de|van\\s+con)\\s+)*(${L_E})\\s*,?\\s+(?:y\\s+)?(?:a\\s+)?(?:l[ao]s\\s+)?(?:(?:[uú]ltim[ao]s|otr[ao]s|dem[aá]s|siguientes)(?:\\s+${L_N})?|${L_N}\\s+[uú]ltim[ao]s)\\s+(?:(?:p[oó]n\\p{L}*|con|de|van\\s+con)\\s+)*(${L_E})\\s*[.!]*$`,
      'u',
    ),
    (todo, lista, a, b, uno_, dos) =>
      lista
        .split(/\s*,\s*(?:y\s+)?|\s+y\s+/)
        .map((quien, i) => `una caja personalizada que diga ${quien} con ${i < mNum(a || b) ? uno_ : dos}`)
        .join(', '),
  ],
  /* «oro x4 rosa x4 plata nada» */
  [new RegExp(`(?<=\\d.*)\\s*(?:,|y)?\\s+(?:de\\s+)?(?:la\\s+)?${L_E}\\s+(?:nada|ninguna|cero|0)\\s*[.!]*$`, 'iu'), ''],
  /* «va la Oro Rosa, en caja personalizada» */
  [
    new RegExp(
      `^(\\s*(?:(?:va|quiero|dame|ok|sale|pues|bueno)\\s*,?\\s+)*(?:la|una)\\s+(?:de\\s+)?)(${L_E})\\s*,?\\s+en\\s+(?:una\\s+|la\\s+)?(caja\\s+(?:de\\s+regalo|personalizada|con\\s+nombre))`,
      'iu',
    ),
    'quiero una $3 con $2',
  ],
  /* «que la caja lleve Bienvenida Aurora, ¿se puede?» */
  [
    /(?:que\s+)?(?:la|mi|una)\s+caja\s+(?:lleve|traiga|tenga)\s+(?=\p{Lu}(?!ro(?!\p{L})|lata|osa(?!\p{L}))\p{L}+)/gu,
    'una caja que diga ',
  ],
  [/(?<=que\s+diga\s+[^¿?]{2,60}?)\s*,?\s*¿\s*(?:s[ií]\s+)?se\s+(?:puede|podr[aá]|podr[ií]a)\s*\?+/iu, ','],
  [
    /(?<=(?:cajas?|botellas?|oro|plata|rosa)[^¿?]{2,80}?)[.,]\s*¿\s*(?:me\s+)?(?:ayudan?|puede[ns]?|alcanza[n]?)\s[^¿?]*(?:llegue|llega|lleguen|entreg)[^¿?]*\?+\s*$/iu,
    '.',
  ],
  /* «quiero grabar el nombre de mi bebé en una caja, se llama Ian» */
  [
    /(?:quiero|quisiera|me\s+gustar[ií]a)\s+(?:grabar|poner|escribir)\s+el\s+nombre\s+de\s+(?:mi|su|la|el)\s+\p{Ll}+\s+en\s+(una|la|dos)\s+cajas?/giu,
    'quiero $1 caja personalizada',
  ],
  /* «una caja de esas que les ponen el nombre» */
  [
    /(cajas?)\s+de\s+(?:es[ao]s|l[ao]s)\s+(?:que|a\s+las\s+que)\s+(?:les?\s+)?(?:pon|grab)\p{L}+\s+(?:el\s+|un\s+)?(?:nombres?|letras|texto)/giu,
    '$1 personalizada',
  ],
  /* «Oro Rosa para ella y Plata para él» */
  [
    new RegExp(
      `(?<!\\p{L})(${L_E})\\s+(?:para|pa)\\s+(ella|[eé]l)\\s+y\\s+(${L_E})\\s+(?:para|pa)\\s+(ella|[eé]l)(?!\\p{L})`,
      'iu',
    ),
    (_, a, x, b, y) => `${/ella/i.test(x) ? 'ella' : 'él'} con ${a} y ${/ella/i.test(y) ? 'ella' : 'él'} con ${b}`,
  ],
  [
    /(?<!\p{L})(?:(?:dos|2)\s+)?cajas\s+con\s+nombre\s+(?:porfa\p{L}*\s+|xfa\s+)?una\s+(\p{Lu}\p{Ll}+)\s+y\s+(?:una|otra)\s+(\p{Lu}\p{Ll}+)/gu,
    '2 cajas personalizadas: $1 y $2',
  ],
  /* «está cara, mejor la de regalo con Oro» */
  [
    /^\s*(?:uy\s+|ay\s+)?(?:est[aá]n?|es|sale)\s+(?:muy\s+|bien\s+|m[aá]s\s+)?car[ao]\p{L}*\s*(?:ja\p{L}*)?\s*[,.]?\s+(?:entonces\s+|pues\s+)?mejor\s+/iu,
    'quiero ',
  ],
  /* «quiero gastar máximo 3,000: …» */
  [
    /^\s*(?:(?:quiero|puedo|voy\s+a)\s+gastar\s+)?(?:m[aá]ximo|hasta|como|no\s+m[aá]s\s+de)\s+(?:como\s+)?\$?\s?\d[\d,.]*\s*(?:pesos)?\s*[:,.]\s*(?=\S)/iu,
    'quiero ',
  ],
  [/(?<!\p{L})(?:me|nos)\s+gustar[ií]a\s+(?:llevar|comprar|pedir|encargar)(?:me|te|les?|nos)?\s+(?=\S)/giu, 'quiero '],
  /* «el primer premio sería una caja… y el segundo una botella…, se los encargo» */
  [
    /(?<!\p{L})(?:[Ee]l|[Ll]a)\s+(?:primer|segundo|tercer|[uú]ltimo)[ao]?\s+(?:premio\s+|lugar\s+)?(?:(?:ser[ií]a|ser[aá]|sea|es|va)\s+)?(?=(?:una?|dos|tres|\d+)\s+(?:caja|botella|de\s))/gu,
    '',
  ],
  /* «dos y dos, de Plata y de Rosa» */
  [
    /^(\s*(?:\p{L}+\s+){0,2})(una|dos|tres|cuatro|cinco|seis|\d{1,2})\s+y\s+(una|dos|tres|cuatro|cinco|seis|\d{1,2})\s*[,:]?\s+(?:de\s+|con\s+)?(oro\s+rosa|oro|plata|rosa)\s+y\s+(?:de\s+|con\s+)?(oro\s+rosa|oro|plata|rosa)\s*[.!]*$/iu,
    '$1$2 de $4 y $3 de $5',
  ],
  /* «uy, es mucho para lo que traigo, mejor…» */
  /* «pensándolo bien, otra más», «uy no, es mucho, déjalo en 2» */
  [
    /^\s*(?:(?:uy|ay|h[ií]jole|no|mmm+|pues|la\s+verdad)\s*,?\s+)*(?:pens[aá]ndolo\s+(?:bien|mejor)|ahora\s+que\s+lo\s+pienso|se\s+me\s+(?:va|sale|pasa)\s+del?\s+(?:el\s+)?presupuesto|(?:es|son|est[aá])\s+(?:mucho|muchas?|demasiad[oa]s?|un\s+chorro)(?:\s+para\s+[^,.]{3,30}(?=,))?)\s*[,.]?\s+(?=\S)/iu,
    '',
  ],
  /* «…, así le decimos», «… jajaja perdón» */
  [
    /\s*,\s*as[ií]\s+(?:le|les)\s+(?:decimos|dicen|digo)(?:\s+(?:yo|nosotros|todos|en\s+(?:la\s+)?casa|de\s+cari[ñn]o))?\s*[.!]*$/iu,
    '',
  ],
  [
    /(?<=\S\s+\S+)(?<!(?<!\p{L})(?:una|la|mi|quiero))\s*,?\s+(?:(?:ja){2,}\w*|perd[oó]n|disculp[ae]|una\s+disculpa)\s*[.!]*$/iu,
    '',
  ],
  [/^\s*(?:y\s+)?de\s+es[ao]s\s+\d+\s*,?\s+(?=c[aá]mbia|quita|pon|p[oó]n)/iu, ''],
  /* «dice mi cuñado que le pongas 2 más», «fíjese que siempre las cajas…» */
  [
    /^\s*(?:oye\s+|oiga\s+)?(?:(?:dice|dijo|quiere|me\s+(?:dice|pide))\s+(?:mi|el|la)\s+\p{Ll}+\s+que|(?:f[ií]jese|f[ií]jate)\s+que(?=\s+siempre))\s+/iu,
    '',
  ],
  [/(?<!\p{L})(?:que\s+)?le\s+pongas(?!\p{L})/giu, 'ponle'],
  /* «no es cierto, dos», «me equivoqué de color, son…», «cambio de planes, que sea…» */
  [
    /^\s*(?:(?:no|ay|uy|perd[oó]n)\s*,?\s+)?(?:no\s+es\s+cierto|me\s+equivoqu[eé](?:\s+(?:de|en)\s+(?:el\s+|la\s+)?\p{L}+)?|mentira|corrijo|error\s+m[ií]o|cambio\s+de\s+planes|cambi[eé]\s+de\s+(?:opini[oó]n|idea)|ya\s+lo\s+pens[eé](?:\s+(?:bien|mejor))?|siempre(?=\s+(?:las?|los?|que|el)\s))\s*[,.:]?\s+(?=\S)/iu,
    'mejor ',
  ],
  /* «son de Oro Rosa las 5», «que sean de Plata todas» */
  [
    /^(\s*(?:no,?\s+)?(?:mejor\s+)?)(?:que\s+)?(?:son|sean|van|eran)\s+(?:de|con)\s+(oro\s+rosa|oro|plata|rosa|la\s+\p{L}+)\s+(todas|ambas|l[ao]s\s+(?:dos|tres|cuatro|cinco|\d+))\s*[.!]*$/iu,
    '$1$3 de $2',
  ],
  /* «la Rosa no, que las tres sean de Oro» */
  [
    /^(\s*(?:mejor\s+)?)(?:la|las)\s+(?:oro\s+rosa|oro|plata|rosa)\s+(?:ya\s+)?no\s*,\s*(?:que\s+)?(?=(?:l[ao]s|todas|ambas)\s)/iu,
    '$1mejor ',
  ],
  /* «le voy a cambiar a la Plata, a ella le gusta más suave» */
  [/^\s*(?:le|la|lo)\s+voy\s+a\s+cambiar\s+(?:a|por)\s+/iu, 'cámbiala a '],
  [
    /,\s*(?:a|para)\s+(?:él|ella|ellos|mi\s+\p{L}+)\s+(?:le|les|no|ya)\s(?![^,.]*(?:oro|plata|rosa|caja|botella|nombre))[^,.]*[.!]*$/iu,
    '',
  ],
  /* «con 6 la hacemos» */
  [
    /^(?:[^,.]{4,50}[,.]\s+)?con\s+(\d+|una|dos|tres|cuatro|cinco|seis)\s+(?:la\s+hacemos|alcanza|nos\s+alcanza|basta|est[aá]\s+bien|es\s+suficiente)\s*[.!]*$/iu,
    'mejor $1',
  ],
  /* «agrégale dos botellas de esa»: la que se acaba de ver */
  [
    /(?<!\p{L})(una|dos|tres|cuatro|cinco|seis|\d+)\s+(?:botellas?\s+)?de\s+(?:esa|ésa|esas|la\s+misma)(?=\s*(?:[,.!]|$|por|para))/giu,
    '$1 de esas',
  ],
  /* «en la de Dionisio ponle nomás Nicho» */
  [
    /(?<!\p{L})(p[oó]n(?:le|ga|gale)|que\s+diga)\s+(?:nom[aá]s|solo|s[oó]lo|solamente|nada\s+m[aá]s)\s+(?=\p{Lu}|["“«])/gu,
    '$1 ',
  ],
  /* «mi vecina encargó dos de Oro, anótalas también» */
  [
    /^\s*(?:mi|el|la)\s+\p{Ll}+\s+(?:me\s+)?(?:encarg[oó]|pidi[oó]|quiere|pide)\s+([^,.]{3,60}),\s*(?:an[oó]ta|agr[eé]ga|ap[uú]nta|s[uú]ma)l[ao]s?(?:\s+tambi[eé]n)?\s*[.!]*$/iu,
    'agrega $1',
  ],
  /* «a 3 les voy a dar caja de regalo…, y a los 2 jefes caja con su nombre…» */
  [
    /(?<!\p{L})a\s+(?:l[ao]s\s+)?(dos|tres|cuatro|cinco|seis|\d{1,2})(?:\s+\p{Ll}+)?\s+(?:les\s+(?:voy\s+a\s+dar|quiero\s+dar|doy|regalo)\s+)?(?:una\s+)?cajas?(?!\p{L})/giu,
    '$1 cajas',
  ],
  /* «anótame Oro, Oro y Plata» */
  [
    /^(\s*(?:(?:an[oó]ta|ap[uú]nta|pon|d[aá]|m[aá]nda|ap[aá]rta)me|quiero|ser[ií]an?)\s+)((?:(?:oro\s+rosa|oro|plata|rosa)\s*,\s*)+(?:oro\s+rosa|oro|plata|rosa)\s+y\s+(?:oro\s+rosa|oro|plata|rosa)|((?:oro\s+rosa|oro|plata|rosa))\s*,\s*\3)\s*[.!]*$/iu,
    (_, pide, lista) => pide + lista.replace(/oro\s+rosa|oro|plata|rosa/giu, 'una de $&'),
  ],
  /* «van a ser ocho: la mitad Plata y la otra mitad entre Oro y Rosa» */
  [
    /(\d{1,2}|cuatro|ocho|doce|veinte)\s*[:,]\s*(?:la\s+)?mitad\s+(?:de\s+)?(oro\s+rosa|oro|plata|rosa)\s+y\s+(?:la\s+)?otra\s+mitad\s+(?:repartid[ao]\s+)?(?:igual\s+)?(?:entre|de|mitad)\s+(oro\s+rosa|oro|plata|rosa)\s+y\s+(oro\s+rosa|oro|plata|rosa)/iu,
    (todo, n, a, b, c) => ((q) => (q % 4 ? todo : `${q / 2} de ${a}, ${q / 4} de ${b} y ${q / 4} de ${c}`))(mNum(n)),
  ],
  /* «no sé si botella o caja, pero creo que mejor caja; sí, caja de regalo para los 3» */
  [/^.*?(?<!\p{L})no\s+s[eé]\s+si\s[^:"“«]*?(?:creo\s+que\s+)?mejor\s+(?=(?:la\s+)?(?:caja|botella))/iu, 'quiero '],
  [/(?<!\p{L})(caja|botella)\s*,\s*s[ií]\s*,\s*(?=\1)/giu, ''],
  [
    /^\s*(?:y\s+)?b[aá]jale\s+a\s+(?:la|las)\s+(?:de\s+)?(oro\s+rosa|oro|plata|rosa)s?\s*,?\s*(?:que\s+)?(?:queden?|d[eé]jal[ao]s?\s+en|a)\s+(una|dos|tres|\d+)\s*[.!]*$/iu,
    'mejor $2 de $1',
  ],
  /* ya lleva algo: «y mi tía pide una de Oro» */
  [
    /^\s*(?:y\s+|oye\s+|oiga\s+|tambi[eé]n\s+)*(?:mi|el|la)\s+\p{Ll}+\s+(?:tambi[eé]n\s+)?(?:quiere|pide|pidi[oó]|encarg[oó]|va\s+a\s+querer)\s+((?:una?|dos|tres|cuatro|cinco|\d+)\s+(?:de\s|caja|botella|oro|plata|rosa)[^?]*)$/iu,
    (todo, que) => (Pedido.piezas() ? `agrega ${que}` : todo),
  ],
  [/^\s*(?:(?:mira|oye|bueno|pues|hola)\s*,?\s+)*lo\s+(?:que|q|k)\s+pasa\s+es\s+(?:que|q|k)\s+/iu, ''],
  /* «plata*»: así se corrige en un chat */
  [/^\s*\*?\s*(\p{L}[\p{L}\s]{2,20}?)\s*\*\s*$/iu, 'mejor $1'],
  /* «no espérame son dos» */
  [
    /^\s*(?:(?:no|ay|uy)\s*,?\s+)*(?:esp[eé]ra(?:me|te)?|aguanta(?:me)?|p[eé]rame)\s*,?\s+(?:mejor\s+)?(?:son|es|ser[ií]an?|que\s+sean?)\s+/iu,
    'mejor ',
  ],
  [/^\s*adicional(?:mente)?\s*[,:]?\s+/iu, 'aparte '],
  [/(?<!\p{L})id[eé]ntic([ao]s?)(?!\p{L})/giu, 'igual'],
  /* «Plata estaría bien» */
  [
    /^\s*(?:(?:con|la)\s+)*(oro\s+rosa|oro|plata|rosa)\s+(?:me\s+)?(?:estar[ií]a|est[aá]|se\s+me\s+hace|suena|parece)\s+(?:muy\s+)?(?:bien|perfecto|genial|padre)\s*[.!]*$/iu,
    'con $1',
  ],
  /* «y la caja también por Oro» */
  [
    /^\s*(?:y\s+)?(?:la|las|a\s+la|a\s+las)\s+cajas?\s+(?:tambi[eé]n|tmb)\s+(?:por|x|a|con|de|en)\s+(?:la\s+)?(oro\s+rosa|oro|plata|rosa)\s*[.!]*$/iu,
    'la caja con $1',
  ],
  /* «y de las cajas deme solamente una» */
  [
    /^\s*(?:y\s+)?(?:de|en)\s+las\s+(cajas?|botellas?)\s+(?:me\s+)?(?:d[aá]me|d[eé]me|quiero|d[eé]jame|d[eé]jeme|ponme|deja)\s+(?:solamente|solo|s[oó]lo|nada\s+m[aá]s|nom[aá]s)\s+(una|dos|tres|cuatro|\d+)\s*[.!]*$/iu,
    'mejor solo $2 $1',
  ],
  /* «con el nombre de mi hijo mayor que es Trinidad» */
  [
    /(?<!\p{L})(?:con\s+)?(?:el\s+)?nombre\s+de\s+(?:mi|su|la|el)\s+[\p{L} ]{3,25}?,?\s+que\s+(?:es|se\s+llama)\s+/giu,
    'que diga ',
  ],
  /* «una que lleve Licorería El Porvenir» */
  [
    /(?<!\p{L})(una|otra|caja|cajas|personalizadas?|grabadas?)\s+que\s+(?:lleven?|traigan?|tengan?)\s+(?!(?:oro|plata|rosa|dorad|platead|rosad|caja|botell|nombre|letra|la|el|las|los|una?|su|sus|mi|de|con|grab|texto|algo|todo|dos|tres|\d)\p{L}*(?!\p{L}))(?=\p{L}{3})/giu,
    '$1 que diga ',
  ],
  [
    /^\s*(?:y\s+)?p[aá]s(?:a|e|ame|eme)\s+(?=(?:una|dos|tres|\d+)\s+(?:de\s+(?:l[ao]s|es[ao]s)\s+)?.{0,20}?\s+(?:a|por|x)\s+(?:la\s+)?(?:oro|plata|rosa|dorad|platead|rosad))/iu,
    'cambia ',
  ],
  /* «2 Oro 1 Rosa, no espera, 1 Oro 2 Rosa»: vale lo último */
  [
    /^.*(?<!\p{L})(?:una?|dos|tres|cuatro|cinco|seis|\d+)\s+(?:de\s+)?(?:oro|plata|rosa|cajas?|botellas?).*?[,.\s]\s*(?:(?:no|ay|uy)\s*,?\s+)?(?:esp[eé]ra(?:te|me)?|perd[oó]n|mejor\s+dicho|corrijo|me\s+equivoqu[eé]|digo)\s*[,.:]?\s+((?:una?|dos|tres|cuatro|cinco|seis|\d+)\s+(?:de\s+)?(?:oro|plata|rosa|cajas?|botellas?).*)$/iu,
    'quiero $1',
  ],
  /* «quiero una con Plata, que lleve Erasmo» */
  [
    /,?\s+que\s+(?:lleven?|traigan?|tengan?)\s+(?=\p{Lu}(?!ro(?!\p{L})|lata|osa(?!\p{L}))\p{Ll}+(?:\s+\p{Lu}\p{Ll}+)*\s*(?:[,.!]|$))/gu,
    ' que diga ',
  ],
  /* «con letras iguales: Ya Casi Señora» */
  [/((?:letras|nombre|texto|frase|leyenda))\s+(?:iguales|igual|siguientes?|as[ií]|especiales)\s*:/giu, '$1:'],
  /* ya lleva cajas con nombre: «suma la de Zacarías, esa en Plata» */
  [
    /^\s*(?:y\s+)?(?:[Ss][uú]ma|[Aa]gr[eé]ga|[Aa][ñn][aá]de|[Mm]e\s+falt[oó]|[Ff]alta|[Ff]alt[oó])\p{L}*\s+(?:la|una|otra|una\s+para)\s+(?:de\s+|para\s+)?(\p{Lu}\p{Ll}+(?:\s+\p{Lu}\p{Ll}+)*)\s*,?\s*(?:esa\s+)?(.*)$/u,
    (todo, quien, resto) =>
      Pedido.cuenta('pers') && !/^(?:Oro|Plata|Rosa)/.test(quien)
        ? `agrega una caja personalizada que diga ${quien}${resto ? `, ${resto.replace(/^en\s/, 'con ')}` : ''}`
        : todo,
  ],
  /* «añade lo mismo en Oro» */
  [
    /^\s*(?:y\s+)?(?:a[ñn][aá]de|agr[eé]ga|s[uú]ma|ponme|quiero|dame|m[aá]ndame)\s+(?:lo\s+mismo|la\s+misma\s+cantidad|otr[ao]s\s+tant[ao]s)\s+(?:en|de|con)\s+(oro\s+rosa|oro|plata|rosa)\s*[.!]*$/iu,
    (todo, e) =>
      ((k) => (k && !Pedido.cajas.length ? `agrega ${Pedido.cuenta(k)} de ${e}` : todo))(
        METAL.filter((q) => Pedido.cuenta(q)).length == 1 && METAL.find((q) => Pedido.cuenta(q)),
      ),
  ],
  /* le falta la botella a una caja: «esa también Rosa» */
  [
    /^\s*(?:y\s+)?(?:esa|ésa|esta|ésta|la\s+otra)\s+(?:tambi[eé]n|tmb)\s+(?:con\s+|de\s+)?(?:la\s+)?(oro\s+rosa|oro|plata|rosa)\s*[.!]*$/iu,
    (todo, e) => (Pedido.sinBotella().length ? `con ${e}` : todo),
  ],
  /* «una botella por mesa, son 9 mesas, todas Plata» */
  [
    /^(.*?)(?<!\p{L})una\s+(botella|caja)((?:\s+de\s+regalo)?(?:\s+(?:de|con)\s+(?:oro\s+rosa|oro|plata|rosa))?)\s+(?:por|en|para)\s+(?:cada\s+)?(mesa|persona|pareja|familia|invitado|cliente|empleado|carro|casa)s?\s*[,.]?\s+(?:y\s+)?(?:son|somos|hay|tengo|ser[ií]an|seremos)\s+(\d{1,3}|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|doce)\s+\4(?:e)?s/iu,
    '$1$5 $2s$3',
  ],
  /* «dos y dos y dos, de las tres que tienen» */
  [
    /^(.*?)(?<!\p{L})(una|dos|tres|cuatro|cinco|seis|\d{1,2})\s*[,y]\s*\2\s+y\s+\2\s*,?\s*(?:(?:de\s+)?(?:las\s+tres|cada\s+una)(?:\s+que\s+tienen)?)?\s*[.!]*$/iu,
    '$1$2 de Plata, $2 de Oro y $2 de Oro Rosa',
  ],
  [/\s*,?\s+(?:por|x)\s+si\s+(?!.*(?:oro|plata|rosa|caja|botella|nombre))[^,.]*$/iu, ''],
  [/^\s*(?:hola\s+)?perd[oó]n\s+(?:por\s+)?la\s+(?:lata|molestia)\s*,?\s+/iu, ''],
  /* «al revés, 1 Oro y 2 Rosa» */
  [/^\s*(?:(?:no|ay)\s*,?\s+)?(?:es\s+)?al\s+rev[eé]s\s*[,:]\s*(?=(?:una?|dos|tres|cuatro|\d+)\s)/iu, 'mejor '],
  [/^\s*un\s+paquete\s+(?:con|de)\s+(?=(?:una?|dos|tres|cuatro|\d+)\s)/iu, 'quiero '],
  [/^\s*(?:y\s+)?que\s+tambi[eé]n\s+(?:vaya|venga|incluya|lleve|sea)\s+/iu, 'agrega '],
  /* «me gusta la personalizada, una por favor» */
  [
    /^\s*me\s+(?:gusta|gust[oó]|encanta|encant[oó]|late)\s+(?:la|el)\s+([^,.]{4,40}?)\s*[,.]\s*(?:dame\s+|quiero\s+|m[aá]ndame\s+)?(una|dos|tres|\d+)\s*(?:por\s+favor|porfa)?\s*[.!]*$/iu,
    'quiero $2 $1',
  ],
  /* «le gusta el Oro»: dicho de quien la recibe */
  [
    /(?<=caja.*)[,.]?\s+(?:y\s+)?(?:a\s+(?:él|ella)\s+)?le\s+(?:gusta|encanta)\s+(?:m[aá]s\s+)?(?:el|la)\s+(?:de\s+)?(oro\s+rosa|oro|plata|rosa)(?=\s*(?:[,.]|$))/giu,
    ', con $1',
  ],
  /* «quiero mandar personalizar una caja» */
  [
    /(?<!\p{L})(?:mandar\s+(?:a\s+)?)?(?:personalizar|grabar)\s+(una|dos|tres|cuatro|\d+)\s+cajas?(?!\p{L})/giu,
    '$1 caja personalizada',
  ],
  /* «el nombre va Fernando» */
  [/(?<!\p{L})(?:el\s+)?nombre\s+(?:va|queda|que\s+va|ser[aá])\s*:?\s+(?:es\s+)?(?=\p{Lu}\p{Ll})/gu, 'el nombre es '],
  /* «no, pues sí déjala con Oro» */
  [
    /^\s*(?:(?:no|ps|pues|bueno|ok|si|sí|siempre|mejor|ay)\s*,?\s+)*d[eé]jal[ao]s?\s+(?:con|cn|en|de)\s+(?:la\s+)?(oro\s+rosa|oro|plata|rosa)\s*[.!]*$/iu,
    'que sea con $1',
  ],
  /* «con el nombre de mi esposa Marisa» */
  [
    /(?<!\p{L})(?:con\s+|cn\s+)?(?:el\s+)?(?:nombre|nobre)\s+de\s+(?:mi|su)\s+\p{Ll}+\s*,?\s+(?=\p{Lu}\p{Ll}+)/gu,
    'que diga ',
  ],
  [
    /(?<=que\s+diga\s+\p{Lu}[^,.]{2,30}?\s+y\s+(?:la\s+)?otra\s+)(?:con\s+el\s+)?(?:de|del|para)\s+(?:mi|su)\s+\p{Ll}+\s*,?\s+(?=\p{Lu}\p{Ll})/gu,
    'que diga ',
  ],
  /* una sola clase de botella: «pon dos, mejor», «mejor mándame dos», «las botellas sueltas que sean dos», «bájele a dos botellas» */
  [
    /^(?:.*(?<!\p{L}))?(?:mejor\s+)?(?:p[oó]n(?:me|le|ga)?|m[aá]ndame|dame|d[eé]jame|que\s+sean|(?:las\s+)?botellas(?:\s+sueltas)?\s*,?\s+que\s+sean|b[aá]j[ae]l[ea]\s+a|s[uú]b[ae]l[ea]\s+a|d[eé]jal[ao]s\s+en)\s+(una|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|\d+)(?:\s+botellas?)?\s*(?:,?\s*mejor)?(?:,\s*pero\s+la\s+caja[^.]*)?\s*[.!]*$/iu,
    (todo, n) => {
      const ks = METAL.filter((k) => Pedido.cuenta(k));
      return ks.length == 1 &&
        /mejor|botellas|baj|b[aá]j|s[uú]b|d[eé]jal/iu.test(todo) &&
        !/(?:una?|dos|tres|cuatro|\d|otr[ao]s?)\s+m[aá]s/iu.test(todo)
        ? `mejor ${n} de ${{ plata: 'Plata', oro: 'Oro', rosa: 'Oro Rosa' }[ks[0]]}`
        : todo;
    },
  ],
  [
    /^\s*(?:ya\s+)?(?:est[aá]|ta)\s+bien\s*,?\s+(?=(?:dame|quiero|mejor|p[oó]n|m[aá]nda|agr[eé]ga|me\s+llevo)\p{L}*\s)/iu,
    '',
  ],
  [/(?<!\p{L})media\s+docena\s+de\s+es[ao]s?(?!\p{L})/giu, '6 de esas'],
  [/(?<!\p{L})(?:una\s+)?docena\s+de\s+es[ao]s?(?!\p{L})/giu, '12 de esas'],
  /* «botella Oro. Solo eso.» */
  [
    /^\s*(botella|caja(?:\s+de\s+regalo)?)\s+(?:de\s+|con\s+)?(oro\s+rosa|oro|plata|rosa)\s*[,.]?\s+(?:y\s+)?(?:solo|nada\s+m[aá]s|nom[aá]s|es\s+todo|ser[ií]a\s+todo)(?:\s+es[oa])?\s*[.!]*$/iu,
    'una $1 con $2',
  ],
  /* «échale la dorada también» */
  [
    /^\s*(?:y\s+)?[eé]cha(?:le|me)?\s+(?:tambi[eé]n\s+)?(?:la|una)\s+(oro\s+rosa|oro|plata|rosa)(?:\s+(?:tambi[eé]n|tmb))?\s*[.!]*$/iu,
    'agrega una de $1',
  ],
  [/^\s*\+\s*(\d+)\s+/u, 'agrega $1 '],
  /* «el nombre, Jacinta» */
  [/^\s*(?:y\s+)?(?:el\s+)?nombre\s*,\s+(?=\p{Lu})/iu, 'el nombre es '],
  /* «me faltó decirte que quiero…», «me faltó el más chiquito, Moisés» */
  [
    /^\s*(?:y\s+|ah\s+)?(?:me\s+falt[oó]|se\s+me\s+(?:pas[oó]|olvid[oó]))\s+(?:decir(?:te|les?)?|pedir(?:te|les?)?|agregar|comentar(?:te|les?)?)\s+(?:que\s+)?/iu,
    'también ',
  ],
  [
    /^\s*(?:y\s+|ah\s+)?(?:me\s+falt[oó]|falta|falt[oó])\s+(?:el|la|mi|uno|una)\s+[^,]{2,30},\s*(\p{Lu}\p{Ll}+)\s*,?\s*(?:tambi[eé]n\s+)?(?:con\s+|de\s+)?(.*)$/u,
    (todo, quien, resto) =>
      Pedido.cuenta('pers') ? `agrega una caja personalizada que diga ${quien}${resto ? ` con ${resto}` : ''}` : todo,
  ],
  /* ya lleva cajas con nombre: «y la de Zenaida, en Oro Rosa» */
  [
    /^\s*(?:[Yy]\s+)?(?:la|otra)\s+(?:de|para)\s+(\p{Lu}\p{Ll}+(?:\s+\p{Lu}\p{Ll}+)*)\s*,?\s+(?:en|con|de)\s+([Oo]ro\s+[Rr]osa|[Oo]ro|[Pp]lata|[Rr]osa)\s*[.!]*$/u,
    (todo, quien, e) =>
      Pedido.cuenta('pers') &&
      NOMBRES.has(limpia(quien).split(' ')[0]) &&
      !Pedido.cajas.some((c) => limpia(`${c.texto} ${c.para || ''}`).includes(limpia(quien)))
        ? `agrega una caja personalizada que diga ${quien} con ${e}`
        : todo,
  ],
  /* «cambio la botella, la quiero dorada para que combine» */
  [
    /^\s*(?:cambio|c[aá]mbi[ae]me)\s+(?:la|de)\s+botella\s*[,.]?\s+(?:la\s+quiero|mejor|que\s+sea|por)\s+(?:con\s+|la\s+)?(oro\s+rosa|oro|plata|rosa|dorada|plateada|rosada)(?:\s+para\s+que\s.*)?\s*[.!]*$/iu,
    'cámbiala a $1',
  ],
  /* «se me fue el dedo, es 1», «ahora sí, dos Plata» */
  [
    /^\s*(?:(?:ay|uy|no|perd[oó]n)\s*,?\s+)*(?:se\s+me\s+fue(?:ron)?\s+(?:el|los|un)\s+(?:dedos?|cero|n[uú]mero)|le\s+pic[oó]\s+de\s+m[aá]s|puse\s+mal|escrib[ií]\s+mal)\s*[,.]?\s+(?:(?:es|son|era|eran|ser[ií]an?)\s+)?/iu,
    'mejor ',
  ],
  /* «el dueño dice que mejor 30», «y mi nieto dice que le ponga otra Plata para él» */
  [
    /^\s*(?:y\s+)?(?:mi|el|la)\s+\p{Ll}+\s+(?:me\s+)?(?:dice|dijo|pide|opina)\s+(?:que|q|ke)\s+(?:le\s+ponga[ns]?|le\s+agregue[ns]?|le\s+sume)\s+/iu,
    'agrega ',
  ],
  [
    /^\s*(?:y\s+)?(?:mi|el|la)\s+\p{Ll}+\s+(?:me\s+)?(?:dice|dijo|pide|opina)\s+(?:que|q|ke)\s+(?:(?:él|ella|el)\s+)?(?:tambi[eé]n\s+|tmb\s+)?quiere\s+/iu,
    'agrega ',
  ],
  [
    /^\s*(?:y\s+)?(?:mi|el|la)\s+\p{Ll}+\s+(?:me\s+)?(?:dice|dijo|pide|opina)\s+(?:que|q|ke)\s+(?=(?:mejor|siempre|son|sean|quit|agreg|cambi)\p{L}*\s)/iu,
    '',
  ],
  /* «mi hermano se acaba de apuntar con dos botellas de Oro, póngalas en el mismo pedido» */
  [
    /^(?!.*[?])\s*[^,.]*?(?<!\p{L})((?:una?|dos|tres|cuatro|cinco|seis|\d+)\s+(?:botellas?|cajas?|de\s|oro|plata|rosa)[^,.]*)[,.]\s*(?:p[oó]n(?:ga)?|agr[eé]g(?:a|ue)|an[oó]t(?:a|e)|ap[uú]nt(?:a|e)|s[uú]m(?:a|e)|incl[uú]y(?:e|a))l[ao]s?(?:\s+(?:en|al?)\s+(?:el\s+)?(?:mismo\s+)?pedido)?(?:\s+tambi[eé]n)?\s*[.!]*$/iu,
    (todo, que) => (Pedido.piezas() ? `agrega ${que}` : `quiero ${que}`),
  ],
  /* «la de Gisela pásala a Rosa», «dos de esas cinco hazlas de Rosa», «la Rosa pónmela mejor en caja de regalo» */
  [
    /(?<!\p{L})(?:p[aá]sa|h[aá]z|haga|p[aá]se|c[aá]mbia|c[aá]mbie)(?:me)?(l[ao]s?)\s+(?:a|de|con|por|x|en)\s+(?=(?:la\s+)?(?:oro|plata|rosa|dorad|platead|rosad))/giu,
    'c\u00e1mbia$1 a ',
  ],
  [
    /(?<!\p{L})(una|dos|tres|cuatro|\d+)\s+de\s+(?:es[ao]s|l[ao]s)\s+(?:dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|\d+)(?=\s)/giu,
    '$1 de esas',
  ],
  [/(?<!\p{L})c[aá]mbiamel([ao]s?)\s+(?:todas\s+)?(?:por|x|a)\s+/giu, 'c\u00e1mbial$1 a '],
  [
    /(?<!\p{L})(la|las)\s+(oro\s+rosa|oro|plata|rosa)s?\s+p[oó]n(?:ga)?me?las?\s+(?:mejor\s+)?en\s+(?=(?:una\s+)?caja)/giu,
    'pon $1 $2 en ',
  ],
  /* «olvídela», «olvida las Plata» */
  [/^(\s*(?:la|las|el|los)\s+[\p{L}\s]{4,30}?)\s+olv[ií]d(?:a|e)l[ao]s?\s*[.!]*$/iu, 'quita $1'],
  [
    /^\s*(?:siempre\s+)?(?:ya\s+)?no\s+(?:me\s+)?(?:llevo|quiero)\s+(?:siempre\s+)?(las?\s+(?:botellas?|cajas?)(?:\s+suelt[ao]s?)?)(?:\s*,\s*(?:pura|solo|nada\s+m[aá]s|nom[aá]s)\s+(?:la\s+)?\p{L}+)?\s*[.!]*$/iu,
    'quita $1',
  ],
  /* «en vez de Mejor Tío pon Mejor Tito» */
  [
    /^\s*en\s+(?:vez|lugar)\s+de\s+["“«]?(\p{Lu}[^,.“”"]{1,40}?)["”»]?\s*,?\s+(?:pon(?:le|ga)?|que\s+diga)\s+["“«]?(\p{Lu}[^,.”"]{1,40}?)["”»]?(?:\s*,.*)?\s*$/u,
    'la que dice "$1" que diga "$2"',
  ],
  /* «Cambio de la novia: dos con Oro Rosa y dos con Oro» */
  [
    /^\s*(?:cambio|correcci[oó]n|ajuste)(?:\s+de\s+(?:la|el|mi)\s+\p{Ll}+|\s+de\s+[uú]ltima\s+hora)?\s*[:,]\s*(?=\S)/iu,
    'mejor ',
  ],
  /* «sube las doradas a seis» */
  [
    /^\s*(?:y\s+)?(?:s[uú]be|b[aá]ja|s[uú]ba|b[aá]je|pon|deja)(?:me|le|les)?\s+(?:a\s+)?(?:la|las)\s+(?:de\s+)?(oro\s+rosa|oro|plata|rosa)s?\s+(?:a|en)\s+(una|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|doce|\d+)\s*[.!]*$/iu,
    'mejor $2 de $1',
  ],
  /* «botellas Plata: cuatro. Botellas Oro: cuatro.» */
  [
    /^\s*(?:(?:botellas?|cajas?)?\s*(?:de\s+)?(?:oro\s+rosa|oro|plata|rosa)s?\s*[:=-]\s*(?:\d{1,3}|\p{L}{3,7})\s*[.,;\n]?\s*){1,3}$/iu,
    (t) =>
      [...t.matchAll(/(oro\s+rosa|oro|plata|rosa)s?\s*[:=-]\s*(\d{1,3}|\p{L}{3,7})/giu)]
        .map(([, e, n]) => `${n} de ${e}`)
        .join(' y '),
  ],
  /* «lo que debe llevar es Bufete Alcocer», «en todas va Sindicato Sección 22» */
  [
    /^\s*lo\s+que\s+(?:debe|tiene\s+que|va\s+a|quiero\s+que)\s+(?:llevar|lleve|decir|diga|poner)\s+(?:la\s+caja\s+)?(?:es|ser[ií]a)\s*:?\s+(?=\S)/iu,
    'que diga ',
  ],
  [
    /^\s*en\s+(?:todas|ambas|las\s+\p{L}+)\s+(?:va|vaya|pon|ponle|dice|diga)\s+(?=\p{Lu}(?!ro(?!\p{L})|lata|osa(?!\p{L})))/iu,
    'todas que digan ',
  ],
  /* «que se lea…», «debe leerse:», «con inscripción:», «grabado:» */
  [
    /(?<!\p{L})(?:(?:que|ke|q)\s+)?(?:(?:debe[n]?|tiene[n]?\s+que|quiero\s+que|que)\s+)*(?:se\s+)?(?:le(?:a|an|erse|er)|(?:la\s+)?inscripci[oó]n|(?:el\s+)?letrero)\s*:?\s+(?=["“«]?\p{Lu})/gu,
    'que diga ',
  ],
  [/(?:,|\s+con)?\s+(?:el\s+)?grabado\s*:\s*(?=\S)/giu, ' que diga '],
  [
    /(?<!\p{L})(?:que\s+)?(?:la\s+caja\s+)?(?:llevara?|traiga|lleve|tenga)\s+escrito\s*:?\s+(?=["“«]?\p{Lu})/gu,
    'la caja que diga ',
  ],
  /* «¿le pueden poner su nombre? Se llama Don Chuy» */
  [
    /^(.*?(?<!\p{L})(?:pon|grab|escrib)\p{L}*)\s+(?:su|el|un)\s+nombre\s*[?.,]*\s*(?:[Ss]e\s+llama|[Ee]s|[Ee]l\s+nombre\s+es)\s+(\p{Lu}[\p{L}. ]{1,38}?|[Dd]o[nñ]a?\s+\p{Lu}\p{L}+)\s*[?.!]*$/u,
    '$1 $2?',
  ],
  /* «bájale a las Platas, que quede una» */
  /* «aumenta una de Rosa», «inclúyame dos…», «anota otra…» */
  [
    /^(\s*(?:y\s+)?(?:[^,.]{4,40}[,.]\s+)?)(?:aum[eé]nt[ae]|incl[uú]ye|m[eé]te|[eé]cha|an[oó]ta|ap[uú]nta)(?:me|le|les)?\s+(?=(?:una?|otr[ao]s?|dos|tres|cuatro|cinco|seis|\d+)(?!\p{L}))/iu,
    '$1agrega ',
  ],
  /* «ponle Oro», «póngale Oro en vez de Plata» */
  [
    /(?<!\p{L})p[oó]n(?:g[ae]n?|les?|g[ae]les?|le|gale|ganle)?\s+(?:de\s+|la\s+|la\s+de\s+)?(oro\s+rosa|oro|plata|rosa)(?=\s*(?:[,.!]|$)|\s+en\s+(?:vez|lugar)|\s+(?:por\s+favor|porfa|mejor))/giu,
    'que sea con $1',
  ],
  [/(?<!\p{L})pónganles?\s+(?:de\s+|la\s+)?(oro\s+rosa|oro|plata|rosa)(?=\s*(?:[,.!]|$))/giu, 'con $1'],
  /* «oro 24» es como se llama */
  [/(?<!\p{L})oro\s+24(?!\s*k|\d)/giu, 'oro 24k'],
  /* «quiero ver si me puede apartar una caja», «pensé en una caja» */
  [
    /(?<!\p{L})(?:quer[ií]a|quiero|quisiera)\s+(?:ver|saber)\s+si\s+(?:me\s+)?(?:puede[ns]?|podr[ií]a[ns]?)\s+\p{L}+\s+/giu,
    'quiero ',
  ],
  [/(?<!\p{L})pens(?:[eé]|aba|ando)\s+en\s+(?=(?:una?|la|dos|tres|\d))/giu, 'quiero '],
  /* «me voy por la Rosa» */
  [/(?<!\p{L})me\s+(?:voy|decido|inclino)\s+(?:por|con)\s+(?=(?:la|el|las|una?|dos|tres|\d))/giu, 'quiero '],
  /* «sabes qué, mejor cancela todo» */
  [/^\s*(?:(?:oye|ay|no|mira|pues)\s*,?\s+)?(?:sabes\s+qu[eé]|f[ií]jate\s+que)\s*[,.…]*\s+(?=\S)/iu, ''],
  /* «perdón, quise decir Rosa» */
  [
    /(?<!\p{L})(?:yo\s+)?(?:quise|quer[ií]a)\s+decir(?:\s+que)?\s+(?=(?:de\s+|la\s+|el\s+)?(?:\d|una?|dos|tres|oro|plata|rosa|caja))/giu,
    'mejor ',
  ],
  /* «en cajas de regalo mejor» */
  [
    /^(?!.*(?:diga|dice|nombre|texto|:|["“«]))\s*((?:en|con|de|a|que\s+sea[ns]?|una?|dos|tres|la|las|el|\d+)\s.{2,40}?)\s*,?\s+mejor\s*[.!]*$/iu,
    'mejor $1',
  ],
  /* «es Martha con h», «es con acento, José Luis» */
  [
    /^\s*(?:(?:[Ee]s|[Vv]a|[Ss]e\s+escribe|[Ss]er[ií]a|[Pp]erd[oó]n)\s*,?\s+)*(\p{Lu}[\p{L}]+(?:\s+\p{Lu}[\p{L}]+){0,3})\s*,?\s+(?:pero\s+)?(?:con|sin)\s+(?:(?:el\s+)?(?:acento|tilde)|(?:doble\s+)?\p{L})(?:\s+(?:en|al)\s.{1,20})?\s*[.!]*$/u,
    'es $1',
  ],
  [
    /^\s*(?:(?:[Ee]s|[Vv]a|[Ss]e\s+escribe|[Ss]er[ií]a|[Pp]erd[oó]n)\s*,?\s+)*(?:con|sin)\s+(?:(?:el\s+)?(?:acento|tilde)|(?:doble\s+)?\p{L})\s*[:,]?\s+(\p{Lu}[\p{L}]+(?:\s+\p{Lu}[\p{L}]+){0,3})\s*[.!]*$/u,
    'es $1',
  ],
  /* «a la caja cámbiale el nombre a Marisol» */
  [/^\s*[Aa]\s+(?:la|mi)\s+caja\s*,?\s+(?=(?:c[aá]mbia|corr[ií]ge)le\s)/u, ''],
  /* «le quiero poner Ana», «pónganle el nombre Ana», «personalízala con Ana» */
  [
    /(?<!\p{L})(?:p[oó]nganle|p[oó]ngale|le\s+(?:quiero|quisiera|queremos)\s+poner|(?:quiero|quisiera|me\s+gustar[ií]a)\s+ponerle)(?!\p{L})/giu,
    'ponle',
  ],
  [/(?<!\p{L})(?:el\s+)?pedido\s+(?:es|va)\s+para\s+(?=\p{Lu}\p{Ll}+\s+\p{Lu})/giu, 'a nombre de '],
  [
    /(?<!\p{L})personal[ií][sz](?!ad)\p{L}*\s+con\s+(?:el\s+nombre\s+(?:de\s+)?)?(?=\p{Lu}(?!ro(?!\p{L})|lata|osa(?!\p{L})))/gu,
    'que diga ',
  ],
  /* «me gustaría la caja con Oro», «me puedes mandar una Plata a Toluca»: lo pide con educación */
  [/(?<!\p{L})(?:me|nos)\s+gustar[ií]a\s+(?=(?:la|el|las|los|una?|dos|tres|\d+)(?!\p{L}))/iu, 'quiero '],
  [
    /^(?!.*[¿?])(.*?)(?<!\p{L})(?:me|nos)\s+(?:(?:puedes?|pueden|podr[ií]a[sn]?)\s+(?:mandar|enviar|dar|apartar|vender|hacer|preparar|armar|conseguir)|mandas|mandan|env[ií]as|env[ií]an|vendes|venden)\s+(?=(?:la|el|las|los|una?|dos|tres|\d+)(?!\p{L}))/iu,
    '$1mándame ',
  ],
  /* «quiero hacer un pedido para el Día del Padre, una caja con Oro» */
  [
    /(?<!\p{L})(quiero|quisiera|necesito|voy\s+a)\s+(?:hacer(?:les?)?\s+(?:un|mi)\s+(?:pedido|encargo|orden)|pedir(?:les?)?|encargar(?:les?)?)(?:\s+(?:para|de)\s+(?![^:,🎁]*(?:caja|oro|plata|rosa|botella))[^:,.\d]{3,40}?)?\s*[:,.\p{Extended_Pictographic}\uFE0F]*\s*(?=(?:una?|dos|tres|cuatro|cinco|seis|\d+)\s+(?:cajas?|botellas?|de\s|oro|plata|rosa))/iu,
    'quiero ',
  ],
  /* «una caja con Oro y grabado "El mejor papá"» */
  [/(?:\s+y)?\s+(?:con\s+(?:el\s+)?)?grabad[oa]s?\s*(?:que\s+diga|con|de)?\s*:?\s*(?=["“«])/giu, ' que diga '],
  /* «recibe mi mamá, Silvia Peña» */
  [/(?<!\p{L})(?:l[ao]\s+)?recibe\s+(?:mi\s+\p{Ll}+\s*,?\s+)?(?=\p{Lu}\p{Ll})/gu, 'a nombre de '],
  /* «con su nombre pues: Don Refugio» */
  [/(nombre)\s+(?:pues|entonces|por\s+favor|porfa)\s*:/giu, '$1:'],
  /* «agrega el nombre Sr. Cárdenas a una de las cajas», «y a la otra Sra. Cárdenas» */
  [
    /(?<!\p{L})(?:[Aa]gr[eé]ga\p{L}*|[Pp][oó]n\p{L}*|[Gg]r[aá]ba\p{L}*|[Ee]scr[ií]be\p{L}*)\s+(?:el\s+nombre\s+(?:de\s+)?)?["“]?(?!Oro|Plata)(\p{Lu}[\p{L}. ]{1,38}?)["”]?\s+(?:a|en)\s+(una|la\s+otra|otra|la\s+primera|la\s+segunda)(?:\s+de)?(?:\s+(?:las|mis))?(?:\s+cajas?)?[\s.]*$/u,
    (_, dice, cual) => `${/^una/.test(cual) ? 'una de las cajas' : cual} que diga ${dice}`,
  ],
  [/^\s*(?:[Yy]\s+)?(?:a|en)\s+la\s+otra\s*[:,]?\s+(?=\p{Lu}(?!ro(?!\p{L})|lata))/u, 'la otra que diga '],
  /* «para mis hijas Karla y Paola» */
  [/(?<!\p{L})para\s+mis\s+\p{Ll}+\s*,?\s+(?=\p{Lu}\p{Ll}+(?:\s*,\s*\p{Lu}\p{Ll}+)*\s+y\s+\p{Lu}\p{Ll}+)/gu, 'para '],
  /* «ponles su nombre: Gaby, Lore y Tania» */
  [
    /(?<!\p{L})(?:ponles?|con|agr[eé]gales?)\s+(?:sus?|los|el)\s+nombres?\s*(?::|,)?\s+(?=\p{Lu}\p{Ll}+\s*,\s*\p{Lu})/gu,
    'los nombres son ',
  ],
  /* «los nombres: Iris, Olga» */
  [
    /^(\s*(?:(?:con\s+)?los\s+)?nombres?\s*(?::|son|ser[ií]an)\s*\p{Lu}[^,]*(?:,\s*\p{Lu}[^,]*)*),\s*(?=\p{Lu}(?:(?!\sy\s)[^,])*$)/u,
    '$1 y ',
  ],
  /* «vi su mezcal en una boda y quiero comprar»: la boda ya pasó */
  [
    /(?<!\p{L})(?:vi|vimos|prob[eé]|probamos|tom[eé]|conoc[ií]|me\s+(?:regalaron|dieron|recomendaron|hablaron))\s(?![^.,;?!]*(?:caja|oro|plata|rosa|botella|personali))[^.,;?!]{3,60}?\s*[,.]?\s+(?:(?:y|pero|e)\s+)?(?=(?:quiero|quisiera|me\s+(?:interesa|gustar|late)|busco|necesito|cu[aá]nt|qu[eé]\s+precio)(?!\p{L}))/iu,
    '',
  ],
  /* «la que tenía hojuelas doradas» */
  [
    /(?<!\p{L})(la|una|botella)\s+(?:que\s+(?:ten[ií]a|tiene|trae|lleva)|con|de)\s+(?:las?\s+)?hojuelas\s+(dorad|platead|rosad?)[ao]s(?!\p{L})/giu,
    (_, la, color) => `${la} de ${/^d/i.test(color) ? 'oro' : /^p/i.test(color) ? 'plata' : 'oro rosa'}`,
  ],
  /* «la caja con hojuelas de Oro»: es la botella que quiere, no una pregunta por las hojuelas */
  [
    /((?:cajas?|botellas?|regalo|personalizad[ao]s?|una|la|otra|mezcal(?:es)?)\s+(?:de|con)\s+)(?:las?\s+)?hojuelas?\s+de\s+(?=oro|plata)/giu,
    '$1',
  ],
  /* «una de la Oro, la oro»: la misma, dicha dos veces */
  [
    new RegExp(`(?<!\\p{L})(${L_E})\\s*,?\\s+(?:o\\s+sea\\s+|es\\s+decir\\s+)?(?:la|de\\s+la)\\s+\\1(?!\\p{L})`, 'giu'),
    '$1',
  ],
];
/* «1. Demetrio - Plata / 2. Irene - Oro»: una lista, un renglón por caja */
function listaDeCajas(orig) {
  const renglon =
    /^\s*(?:\d{1,2}\s*[.)-]*|[-•*])?\s*(\p{Lu}[\p{L}. ]{1,38}?)\s*(?:[-–—:=,]|\s+con\s+)\s*(?:con\s+|de\s+)?(oro\s+rosa|oro|plata|rosa)\s*[.,;]?\s*$/iu;
  const l = orig.split(/\n+/).filter((x) => x.trim());
  const suyos = l.map((x) => renglon.exec(x)).filter(Boolean);
  const resto = l.filter((x) => !renglon.test(x));
  /* «- caja grabada "Sra. Inés", Oro Rosa», un renglón por cosa */
  const guion = /^\s*(?:[-•*]|\d{1,2}\s*[.)])\s*(.+?)\s*[.,;]?\s*$/u,
    cosas = l.filter((x) => guion.test(x) && P_COSA.test(x));
  if (cosas.length > 1 && !suyos.length)
    return [
      ...l.filter((x) => !guion.test(x) && !/lista|pedido/iu.test(x)),
      cosas
        .map((x) => guion.exec(x)[1].replace(/^\p{Lu}\p{L}+\s*:\s*/u, ''))
        .map((x) => (new RegExp(`^${L_N}(?![\\p{L}\\d])`, 'iu').test(x) ? x : `una ${x}`))
        .map((x) => x.replace(new RegExp(`(["”»])\\s*,\\s*(?:con\\s+)?(?=${L_E}\\s*$)`, 'iu'), '$1 con '))
        .join(', '),
    ].join('. ');
  if (suyos.length < 2 || resto.length > 2 || suyos.some((m) => /^(?:cajas?|botellas?|oro|plata|rosa)/iu.test(m[1])))
    return orig;
  return `${suyos.map((m) => `una caja personalizada que diga ${m[1].trim()} con ${m[2]}`).join(', ')}`;
}
/* le falta la botella a una caja y platica de una sola: «la rosita combina con el vestido, esa» */
function laQueLeFalta(orig) {
  if (
    !Pedido.sinBotella().length ||
    /[?¿"“«:]|\d/.test(orig) ||
    /(?<!\p{L})(?:no|ni|cu[aá]\p{L}+|cajas?|botellas?|agr[eé]ga\p{L}*|tambi[eé]n|otra|quit\p{L}*|diga|nombre|una|dos|tres|mejor)(?!\p{L})/iu.test(
      orig,
    )
  )
    return orig;
  const l = fichas(escritura(orig));
  if (
    /(?<!\p{L})la\s+de\s+(?!oro|plata|rosa|dorad|platead)/iu.test(orig) ||
    l.some((x) => x.k == 'nombre' || x.k == 'dice' || x.k == 'llama') ||
    Pedido.cajas.some((c) => c.tipo == 'pers' && !c.texto && /(?<=\S\s+)\p{Lu}/u.test(orig))
  )
    return orig;
  const eds = [...new Set(l.filter((x) => x.k == 'edicion').map((x) => x.v))];
  return eds.length == 1 && orig.trim().split(/\s+/).length > 2
    ? `con ${{ plata: 'Plata', oro: 'Oro', rosa: 'Oro Rosa' }[eds[0]]}`
    : orig;
}
const TODO_EN_ALTAS = /^[^\p{Ll}]*\p{Lu}{2,}[^\p{Ll}]*\s[^\p{Ll}]*\p{Lu}{2,}[^\p{Ll}]*$/u;
function enLlano(orig) {
  if (TODO_EN_ALTAS.test(orig) && !(hilo.texto && !DEL_PEDIDO.test(orig))) orig = orig.toLowerCase(); // así lo escribió todo; lo grabado recupera sus mayúsculas en cuidado.js
  /* mal escrito, fuera de comillas: «sinco votellas», «mandeme una entonses» */
  if (/\p{Ll}/u.test(orig))
    orig = orig.replace(/[^"“”«»]+|["“«][^"”»]*["”»]?/g, (q) => (/^["“«]/.test(q) ? q : escritura(q)));
  /* «q diga», «cn oro», «d plata»: abreviaturas que no se graban */
  if (!/["“«]/.test(orig))
    orig = orig
      .replace(/(?<![\p{L}\d.])d(?=\s+(?:l[ao]s?|es[ao]s?|mi|oro|plata|rosa|regalo|cada|una?|dos)(?!\p{L}))/giu, 'de')
      .replace(
        /(?<![\p{L}\d.])(?:q|k|ke)(?=\s+(?:dig|dice|lleve|sea|van?|son|me|se|la|le|lo|no|ya|est|quier|kier)\p{L}*)/gu,
        'que',
      )
      .replace(/(?<![\p{L}\d.])cn(?=\s)/gu, 'con');
  orig = cambiaDeOpinion(laQueLeFalta(listaDeCajas(orig))); // con pedido hecho, primero se ve si lo está corrigiendo
  /* «caja personalizada porfa»: la pide */
  orig = orig.replace(
    /^\s*(caja\s+(?:personalizada|de\s+regalo|con\s+nombre|grabada))\s*,?\s+(?:porfa(?:vor)?|por\s+favor|xfa|plis|x\s+favor)\s*[.!]*$/iu,
    'quiero una $1',
  );
  orig = soloLaOrden(orig);
  const corto = sinCortesia(orig.replace(/<\/?[a-z][^>]*>/gi, ' ')); // si pegó algo con formato, solo cuenta el texto
  return nombresConMayuscula(A_LO_LLANO.reduce((t, [dicho, llano]) => t.replace(dicho, llano), corto));
}
