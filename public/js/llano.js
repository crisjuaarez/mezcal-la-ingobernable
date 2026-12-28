/* ───────── 7b. A lo llano: la frase como la diría alguien que va directo ─────────
   Hay mil maneras de pedir lo mismo. Antes de leer una frase se le quita la cortesía y se pasa a la forma que el intérprete
   conoce: «¿me puedes mandar…?» → «mándame…», «una para Karla con Oro Rosa y otra para Memo con Plata» → dos renglones.
   Aquí no se decide nada del pedido: solo se reescribe la frase. */

/* «oye», «a ver», «porfa», «gracias»: cortesía que rodea a lo que de verdad pide */
const CORTESIA_ANTES =
  /^\s*(?:(?:oye|oiga|oigan|a\s+ver|porfa(?:vor)?|por\s+favor|mira|pues|disculp[ae]|hey|este|ah|bueno)\s*[,.…]*\s+)+(?=\S+\s+\S|total)/iu;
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
  const sigue = partes.slice(partes.indexOf(manda[0]) + 1); // «bájale a las Plata, que quede una»: también es la orden
  if (
    manda.length != 1 ||
    sigue.some((x) => /^\s*(?:que|a|con|en|de)\s/iu.test(x)) ||
    resto.some((x) => DEL_PEDIDO.test(x) || nombra(x) || domicilio(x).direccion || lugares(x).ciudad)
  )
    return orig;
  const corrige = resto.some((x) => /(?<!\p{L})mejor(?!\p{L})/iu.test(x)) && !/mejor/i.test(manda[0]) ? 'mejor ' : '';
  return corrige + manda[0].replace(/[,;.\s]+$/, '');
}

/* [cómo lo dicen, cómo se entiende]. Se aplican en este orden */
const A_LO_LLANO = [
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
  [/\s*,\s*as[ií]\s+(?:le|les)\s+(?:decimos|dicen|digo)\s*[.!]*$/iu, ''],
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
    /^(\s*(?:y\s+)?(?:[^,.]{4,40}[,.]\s+)?)(?:aum[eé]nta|incl[uú]ye|m[eé]te|[eé]cha|an[oó]ta|ap[uú]nta)(?:me|le|les)?\s+(?=(?:una?|otr[ao]s?|dos|tres|cuatro|cinco|seis|\d+)(?!\p{L}))/iu,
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
];
/* «1. Demetrio - Plata / 2. Irene - Oro»: una lista, un renglón por caja */
function listaDeCajas(orig) {
  const renglon =
    /^\s*(?:\d{1,2}\s*[.)-]*|[-•*])?\s*(\p{Lu}[\p{L}. ]{1,38}?)\s*(?:[-–—:=,]|\s+con\s+)\s*(?:con\s+|de\s+)?(oro\s+rosa|oro|plata|rosa)\s*[.,;]?\s*$/iu;
  const l = orig.split(/\n+/).filter((x) => x.trim());
  const suyos = l.map((x) => renglon.exec(x)).filter(Boolean);
  const resto = l.filter((x) => !renglon.test(x));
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
  orig = laQueLeFalta(listaDeCajas(orig));
  /* «caja personalizada porfa»: la pide */
  orig = orig.replace(
    /^\s*(caja\s+(?:personalizada|de\s+regalo|con\s+nombre|grabada))\s+(?:porfa(?:vor)?|por\s+favor|xfa|plis|x\s+favor)\s*[.!]*$/iu,
    'quiero una $1',
  );
  orig = soloLaOrden(orig);
  const corto = sinCortesia(orig.replace(/<\/?[a-z][^>]*>/gi, ' ')); // si pegó algo con formato, solo cuenta el texto
  return nombresConMayuscula(A_LO_LLANO.reduce((t, [dicho, llano]) => t.replace(dicho, llano), corto));
}
