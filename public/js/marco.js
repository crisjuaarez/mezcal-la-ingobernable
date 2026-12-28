/* ───────── 5b. Marco: el pedido completo, leído de una vez ─────────
   Un pedido dice cuántas piezas, de qué tipo, con qué edición y qué lleva grabado cada una, en cualquier orden:
   «3 cajas con nombre con Oro: una para Ana, otra para Luis y la de Meche con Plata».
   1. `fichas` parte la frase en palabras con significado. 2. `leeMarco` arma las piezas.
   Si algo no cuadra (dijo 3 y salen 4, sobra un nombre, corrige o niega), no adivina: devuelve null y sigue la lectura general. */

const M_TITULO = '(?:Mr|Mrs|Sr|Sra|Srta|Ing|Lic|Dr|Dra|Arq|Mtr[oa]|Prof|Profa|Ma|Jr|Cap|Gral|Fam|Sto|Sta)';
const M_PALABRA = `(?:${M_TITULO}\\.(?=\\s)|\\p{Lu}\\s?&\\s?\\p{Lu}(?!\\p{L})|(?:\\p{Lu}\\.){1,4}|\\p{Lu}[\\p{L}'’]*)`;
const M_NOMBRE = new RegExp(
  `(?:(?:[Dd]on|[Dd]oña|[Ff]amilia|[Ll]os|[Ll]as|[Ee]l|[Ll]a|[Mm]aestr[oa]|[Ll]icenciad[oa]|[Ii]ngenier[oa]|[Dd]octora?)\\s+(?=\\p{Lu}(?!ro\\s|ro$|lata|osa)))?${M_PALABRA}(?:\\s+(?:(?:de|del|la|las|los|&)\\s+)*(?!(?:Oro|Plata|Todas|Ambas|Con|Para|En|Y)(?!\\p{L}))${M_PALABRA}|\\s+\\d{1,4}(?:\\s+[Aa]ños)?(?!\\p{L}))*`,
  'uy',
);
const M_EDICION =
  'oro\\s+(?:de\\s+)?ros(?:a|ado)|ros(?:as?|ad[ao]s?|it[ao]s?)|platead[ao]s?|platas?|platit[ao]s?|oros?(?:\\s+(?:de\\s+)?24(?:\\s*k\\w*)?)?|orit[oa]s?|dorad[ao]s?|dorad?it[ao]s?';
const M_NUMEROS = {
  un: 1,
  una: 1,
  uno: 1,
  dos: 2,
  tres: 3,
  cuatro: 4,
  cinco: 5,
  seis: 6,
  siete: 7,
  ocho: 8,
  nueve: 9,
  diez: 10,
  once: 11,
  doce: 12,
  quince: 15,
  veinte: 20,
};
const M_CUANTOS = `\\d{1,3}|(?:treinta|cuarenta|cincuenta|sesenta|setenta|ochenta|noventa)(?:\\s+y\\s+(?:un[ao]?|dos|tres|cuatro|cinco|seis|siete|ocho|nueve))?|veinti\\p{L}+|trece|catorce|dieci\\p{L}+|cien|${Object.keys(M_NUMEROS).join('|')}`;
const mNum = (x) => M_NUMEROS[limpia(x)] || +x || parseInt(numeros(limpia(x)), 10) || 0;
const mEdicion = (x) => (/ros(?:a|it)/i.test(x) ? 'rosa' : /^plat/i.test(x) ? 'plata' : 'oro');
const M_FIN = '(?![\\p{L}\\d])';
const M_SU_NOMBRE =
  '(?:(?:el|la|los|las|sus?|un|una|mi|tu)\\s+)?(?:mismo\\s+|propio\\s+|respectiv[oa]s?\\s+)?(?:nombres?|nombrecitos?|apellidos?|iniciales|letras?(?:\\s+especiales)?|texto|grabado|placa)(?:\\s+(?:de|para)\\s+(?:cada\\s+(?:un[ao]|quien|cual|persona|\\p{Ll}+)|la\\s+persona|las\\s+personas|quien\\s+l[ao]\\s+recib[ea]|ell[oa]s?|(?:l[oa]s|mis|la|el)\\s+\\p{Ll}+))?(?:\\s+(?:grabad[ao]s?|puesto|escrito))?';

/* [ficha, cómo se escribe, valor]. Gana la primera que encaje */
const M_FICHAS = [
  ['cita', '["“«]([^"”»\\n]{1,60})["”»]', (m) => m[1].trim()],
  [
    'nada',
    '\\$\\s?\\d[\\d.,]*(?:\\s*(?:pesos|mxn))?|\\d[\\d.,]*\\s*(?:pesos|varos|mxn|ml|mililitros|a[ñn]os|veces|(?<!para\\s\\d{1,3}\\s)(?:personas|invitados))|(?:de\\s+)?750(?:\\s*ml)?|\\d{5,}|(?:\\+?\\d[\\s-]?){8,13}',
  ],
  [
    'nada',
    `(?:antes|despu[eé]s|a\\s+eso)\\s+de\\s+las?\\s+\\d{1,2}|(?:n[uú]mero|consultorio|piso|local|depto|sección|seccion)\\s+\\d+`,
  ],
  ['nada', `(?:cumplen?|tienen?)\\s+\\d{1,3}(?:\\s+a[ñn]os)?|(?:la|el)\\s+otr[ao]\\s+(?:semana|d[ií]a|mes|vez)`],
  ['num', `(?:una\\s+)?docena\\s+y\\s+media(?:\\s+de)?`, () => 18],
  ['num', `media\\s+docena(?:\\s+de)?`, () => 6],
  ['mitad', `(?:la\\s+)?(?:otra\\s+)?mitad(?:\\s+de\\s+es[ao]s?)?`],
  ['doble', `(?:el\\s+)?doble`],
  ['num', `(?:una\\s+)?docena(?:\\s+de)?`, () => 12],
  ['num', `(?:(${M_CUANTOS})\\s+)?par(?:es)?(?:\\s+de)?`, (m) => 2 * (m[1] ? mNum(m[1]) : 1)],
  ['por', `x\\s?(\\d{1,2})|(\\d{1,2})\\s?x`, (m) => +(m[1] || m[2])],
  [
    'todas',
    `(?:tod[ao]s\\s+)?l[ao]s\\s+(${M_CUANTOS})(?!\\s+(?:caj|botell|mil|\\d))|ambas?|ambos|tod[ao]s|l[ao]s\\s+dem[aá]s|el\\s+resto|c\\s?/\\s?u|cada\\s+(?!a[ñn]o|mes(?!a)|vez|semana|d[ií]a|quincena|rato|botella|edici|color|tipo|nombre|sabor|cosa)\\p{L}+|por\\s+(?:persona|cabeza|familia|pareja|casa|invitado|cliente|carro)`,
    (m) => (m[1] ? mNum(m[1]) : 0),
  ],
  ['otra', `(?:l[ao]s?\\s+|el\\s+)?otr[ao]s?(?:\\s+(${M_CUANTOS}))?(?:\\s+m[aá]s)?`, (m) => (m[1] ? mNum(m[1]) : 1)],
  [
    'orden',
    `(?:l[ao]|el)\\s+(primer[ao]?|segund[ao]|tercer[ao]?|cuart[ao]|[uú]ltim[ao])`,
    (m) => ['pri', 'seg', 'ter', 'cua'].indexOf(limpia(m[1]).slice(0, 3)),
  ],
  [
    'orden',
    `la\\s+de\\s+[eé]l(?=\\s*(?:[,.;]|$)|\\s+(?:con|de|en|que|la|y|plata|oro|rosa)(?!\\p{L}))|(?:él|el(?=\\s+(?:con|de|en)\\s))(?=\\s+(?:con|de|en|que|la|plata|oro|rosa))`,
    () => 0,
  ],
  [
    'ella',
    `la\\s+de\\s+ella(?=\\s*(?:[,.;]|$)|\\s+y\\s)|(?:la\\s+de\\s+)?(?:ella|esa|ésa)(?=\\s*,?\\s+(?:con|de|en|que|la|lleva|va|plata|oro|rosa)(?!\\p{L}))`,
  ],
  [
    'regalo',
    `(?:cajas?\\s+)?(?:de\\s+)?\\$?1[,.]?800|de\\s+regalo|sencill[ao]s?|normal(?:es|ita)?|sin\\s+(?:nombre|grabar|grabado|letras|nada)|lis[ao]s?|b[aá]sicas?`,
  ],
  ['pers', `(?:de\\s+)?\\$?2[,.]?100|pe?r[sz]\\p{L}*[lz]\\p{L}*d[ao]s?|grabad(?:[ao]s?|it[ao]s?)|rotulad[ao]s?`],
  [
    'pers',
    `(?:y\\s+)?(?:con|de|que\\s+(?:lleva|trae|tiene|traen|llevan))\\s+${M_SU_NOMBRE}`,
    (m) => (/mismo/i.test(m[0]) ? 'mismo' : /\\ble?tras?|iniciales/i.test(m[0]) ? '' : 'nombre'),
  ],
  [
    'dice',
    `(?:(?:que|y|donde|para\\s+que)\\s+)*(?:(?:les?\\s+)?(?<!me\\s)(?:pongan?(?:le)?|pones|ponen)|p[oó]ng[ae]n?les?|p[oó]nles?|ponerles?|gr[aá]b[ea]n?les?|escr[ií]b[ea]n?les?|digan?|dijeran?|dir[ií]an?|diciendo|(?<!(?:me|te|nos)\\s)dicen?|(?:deben?|tienen?\\s+que|van\\s+a|va\\s+a)\\s+(?:decir|llevar\\s+escrito)|(?:lleven?|llevar[aá]|traen?|traigan?|tengan?)\\s+(?:el\\s+)?(?:nombre|texto|grabado)|(?:va|vaya|vayan)\\s+(?:grabad[ao]s?\\s+)?(?:con\\s+)?(?:el\\s+)?nombre)(?:\\s+(?:el\\s+)?nombre)?(?:\\s+de(?=\\s+\\p{Lu}))?\\s*:?`,
  ],
  ['dice', `(?:su|el|mi)\\s+nombre\\s+(?:\\p{Ll}+\\s+){1,2}es`],
  [
    'dice',
    `(?:con\\s+)?(?:(?:el|la|los|una|un)\\s+)?(?:nombres?|textos?|letrero|leyenda|frase|mensaje|dedicatoria)\\s*(?::|es\\b|son\\b|ser[ií]an?\\b|de(?=\\s+\\p{Lu}))?`,
  ],
  ['llama', `(?:(?:que|quien|y|[eé]l|ella)\\s+)?(?:se\\s+llaman?|le\\s+(?:decimos|dicen)|se\\s+apellida)`],
  ['caja', `caj(?:it|ot)?as?|estuches?`, (m) => /s$/i.test(m[0])],
  ['edicion', M_EDICION, (m) => mEdicion(m[0])],
  ['botella', `botell(?:a|ita|ota)s?|mezcal(?:es|itos?)?|frascos?`, (m) => /s$/i.test(m[0])],
  [
    'suelta',
    `suelt(?:[ao]s?|it[ao]s?)|sol(?:[ao]s?|it[ao]s?)(?!\\s+(?:para|por|que|una?|dos|tres|\\d|quiero|con)(?!\\p{L}))|sin\\s+(?:la\\s+)?caja|a\\s+secas`,
  ],
  [
    'misma',
    `(?:es[ae]|la|de\\s+la|con\\s+la|el(?=\\s+mismo\\s+(?:color|mezcal)))\\s+mism[ao](?:\\s+(?:edici[oó]n|botella|color))?`,
  ],
  ['menos', `menos|excepto|salvo`],
  ['num', `(${M_CUANTOS})(?:\\s+m[aá]s)?`, (m) => mNum(m[1])],
  ['para', `para|pa`],
  ['con', `con|cn|c/`],
  ['de', `de|del`],
  ['en', `en(?:\\s+(?:sus?|la))?`],
  ['y', `y|e|\\+|m[aá]s|adem[aá]s|tambi[eé]n|aparte`],
  [':', `:`],
  [',', `[,;()]|\\s-\\s`],
  ['.', `[.!\\n]+`],
  ['?', `[¿?]+`],
].map(([k, re, v]) => [
  k,
  new RegExp(`(?:${re})${/^[:,.?]$/.test(k) || k == 'cita' ? '' : M_FIN}`, 'iuy'),
  v || (() => 0),
]);

/* después de «que diga»: hasta dónde llega lo que se graba */
const M_ACABA_TEXTO = new RegExp(
  '^(?:' +
    [
      '\\s*$',
      '\\s*[,;:!?\\n()]',
      '\\s{3,}',
      '\\s*\\.(?:\\s|$)',
      '\\s+(?:y|e|pero)\\s+(?:adentro|dentro|con|que|la|el|las|los|una?|otr[ao]s?|botella|llev[ae]n?|va|para|dos|tres|cuatro|(?:cinco|seis|siete|ocho|nueve|diez|once|doce|quince|veinte)\\s+(?:botell|caj|de|oro|plata|rosa)\\p{L}*|\\d|aparte|tambi[eé]n|de|quiero|todo|m[aá]nda\\p{L}*|s[uú]mal\\p{L}*|agr[eé]ga\\p{L}*|ponme|me)(?!\\p{L})',
      `\\s+(?:con|cn|c/|en|de)\\s*(?:(?:la|el|una|botella|botellas|mezcal|de)\\s+)*(?:${M_EDICION}|botella)(?!\\p{L})`,
      '\\s+(?:con|cn)\\s+(?:todo|env\\p{L}*|la\\s+de)(?!\\p{L})',
      '\\s+(?:una?|otra|la\\s+otra)\\s+(?:q|que|caja|pa|para|de|con|cn)(?!\\p{L})',
      '\\s+(?:todas|ambas|las\\s+(?:dos|tres|\\d+)|por\\s+favor|porfa(?:vor|s)?|xfa|gracias|plis|botella|aparte|tambi[eé]n)(?!\\p{L})',
      '\\s+(?:para|pa)\\s+(?:mi|mis|el|la|los|las|un|una|que|env\\p{L}*|llevar|regalar\\p{L}*|\\p{Lu}\\p{L}+)(?!\\p{L})',
      '\\s+(?:en|a)\\s+(?:la|una|su)\\s+caja',
      '\\s+la\\s+botella(?!\\p{L})',
      '\\s+m[aá]s\\s+(?:una?|dos|tres|cuatro|cinco|seis|otr[ao]s?|\\d+)(?!\\p{L})',
      '\\s+(?:y\\s+)?si\\s+(?:cabe|se|me|hay|es|puede)(?!\\p{L})',
      '\\s+as[ií]\\s+con(?!\\p{L})',
      '\\s+grabad[ao]s?(?!\\p{L})',
      '\\s+con\\s+(?:(?:la|el)\\s+)?mism[ao](?!\\p{L})',
      '\\s+y\\s+(?:ya|nada|eso|son|ser[ií]an?)(?!\\p{L})',
      '\\s+y\\s+(?:en|a)\\s+(?:la\\s+)?otra(?!\\p{L})',
      '\\s+(?:que|q)\\s+(?:diga|dice|lleve|va|vaya|sea|lo|la)(?!\\p{L})',
    ].join('|') +
    ')',
  'iu',
);
const M_ABREVIA = new RegExp(`(?<!\\p{L})(?:${M_TITULO}|\\p{Lu}|lic|ing|arq|dra?|sra?|mtr[oa]|profa?|c\\.?p)$`, 'u');
/* lee el texto que sigue: [texto, dónde acaba] */
function textoDesde(t, i) {
  const salto = /^\s*(?::\s*)?/.exec(t.slice(i))[0].length;
  let j = i + salto;
  const cita = /^["“«]([^"”»\n]{1,60})["”»]/.exec(t.slice(j));
  if (cita) return [cita[1].trim(), j + cita[0].length];
  /* «¡Salud, compadre!» */
  const grita = /^¡[^!\n]{1,50}!/.exec(t.slice(j));
  if (grita) return [grita[0], j + grita[0].length];
  /* «que digan Ana, Luis y Pedro» */
  const lista = new RegExp(
    `^${M_NOMBRE.source}(?:\\s*,\\s*(?!(?:Oro|Plata|Rosa|Todas)(?!\\p{L}))${M_NOMBRE.source})+\\s*,?\\s+(?:y|e)\\s+${M_NOMBRE.source}`,
    'u',
  ).exec(t.slice(j));
  if (lista) return [lista[0], j + lista[0].length];
  const desde = j;
  while (j < t.length && j - desde < 60) {
    /* «Zulema y mañana cumplimos…»: el nombre termina ahí */
    if (
      j > desde &&
      /^\s+(?:y|e|pero|que)\s+\p{Ll}/u.test(t.slice(j)) &&
      new RegExp(`^${M_NOMBRE.source}$`, 'u').test(t.slice(desde, j)) &&
      NOMBRES.has(limpia(t.slice(desde, j)).split(' ')[0]) &&
      !/^\s+(?:y|e)\s+(?:mi|su|la|el|los|las|familia|pap|mam|abuel|hij|herman|t[ií])/iu.test(t.slice(j))
    )
      break;
    const m = M_ACABA_TEXTO.exec(t.slice(j));
    if (m && j == desde) return null;
    const sigueTexto =
      m &&
      ((/^\s*\./.test(m[0]) && M_ABREVIA.test(t.slice(desde, j))) ||
        /* «Con amor para Socorro» */
        (/^\s+para\s+\p{Lu}/u.test(m[0]) &&
          /^(?:con|feliz|felic\p{L}*|gracias|todo|hecho|de\s+parte)(?!\p{L})/iu.test(t.slice(desde, j))) ||
        /* «Maestra Amparo, gracias siempre» */
        (/^\s+gracias$/iu.test(m[0]) && /,$/.test(t.slice(desde, j).trim())) ||
        /* «Bodas de oro», «Bodas de plata» */
        (/^\s+de\s+(?:oro|plata)$/iu.test(m[0]) && /(?<!\p{L})bodas$/iu.test(t.slice(desde, j).trim())) ||
        /* «Mil Gracias» */
        (/^\s+Gracias$/u.test(m[0]) && !/\s/.test(t.slice(desde, j).trim())) ||
        /* «Bodas de Plata»: con mayúscula y después de «de», es parte del texto */
        /^\s+de\s+(?:Oro|Plata)/.test(m[0]) ||
        /* «Felices 50 años, papá», «Te amo, Ruth» */
        (/^\s*,/.test(m[0]) &&
          /\s/.test(t.slice(desde, j).trim()) &&
          (/^(?:felic|feliz|te |gracias|para |con |con amor|eres|siempre|por )/.test(limpia(t.slice(desde, j)) + ' ') ||
            /^\s*,\s*(?:[Dd]o[nñ]a?\s+\p{Lu}\p{L}+|(?:mi\s+)?amor|pap[aá]|mam[aá]|gracias\s+(?:siempre|por\s+(?:todo|tanto)))\s*(?:[,.!]|$)/u.test(
              t.slice(j),
            ) ||
            (/^\s*,\s*\p{Lu}\p{Ll}+\s*(?:[.!]|$)/u.test(t.slice(j)) &&
              !esLugar(t.slice(j).replace(/[^\p{L}]/gu, '')))) &&
          /^\s*,\s*(?:para\s+(?:el|la)\s+mejor|do[nñ]a?\s|de\s+tu|que\s|pap|mam|(?:mi\s+)?amor|gracias\s|abuel|t[ií][oa]|\p{Lu}\p{L}+\s*(?:[.!,]|$))/iu.test(
            t.slice(j),
          ) &&
          !/^\s*,\s*(?:oro|plata|rosa|con|todas|una|dos)/iu.test(t.slice(j))) ||
        (/^\s+(?:para|pa)\s+(?:el|la)$/iu.test(m[0]) && /^\s+(?:para|pa)\s+(?:el|la)\s+mejor/iu.test(t.slice(j))));
    if (m && !sigueTexto) break;
    j++;
  }
  const texto = t.slice(desde, j).trim();
  return texto ? [texto, j] : null;
}

const M_EMPIEZA_FRASE =
  /^(?:[Ff]eliz|[Ff]elices|Te|Gracias|Con|Para|Eres|Por|Siempre|Al|Mi|Nuestr[oa]|Salud|Bodas?|Todo|Amor|Hecho)(?!\p{L})|^(?:t[ií][oa]|do[nñ]a?|familia|pap[aá]|mam[aá]|abuel[oa]|padrino|madrina|(?:lic|ing|arq|dra?|sra?|mtr[oa]|profa?)\.)\s+\p{L}|^(?:pap[aá]|mam[aá])$/u;
function fichas(t, tapado = t) {
  const l = [];
  let i = 0;
  while (i < t.length) {
    if ((/\s/.test(t[i]) && t[i] != '\n') || (tapado[i] == ' ' && t[i] != ' ')) {
      i++;
      continue;
    }
    const ult = l[l.length - 1],
      inicio = !ult || /^[.?]$/.test(ult.k);
    /* un nombre propio, si no es la primera palabra de la oración ni una palabra del pedido */
    M_NOMBRE.lastIndex = i;
    const nom = /\p{Lu}/u.test(t[i]) && !/[\p{L}\d]/u.test(t[i - 1] || ' ') && M_NOMBRE.exec(t);
    let ficha = null;
    for (const [k, re, v] of M_FICHAS) {
      re.lastIndex = i;
      const m = re.exec(t);
      if (m) {
        ficha = { k, v: v(m), i, f: i + m[0].length, t: m[0] };
        break;
      }
    }
    if (nom) {
      const w = nom[0].split(/\s+/),
        varias = w.length > 1;
      /* «una botella para Rosa»: así se llama */
      if (
        ficha &&
        ficha.k == 'edicion' &&
        ult &&
        ((/^Rosa$/.test(nom[0]) && /^(?:para|dice)$/.test(ult.k)) ||
          (ult.k == 'pers' && ult.v == 'nombre' && /^\p{Ll}/u.test(ult.t)))
      )
        ficha = null;
      const deCasa =
        ficha && !(varias && /^(?:edicion|orden|ella|num|regalo)$/.test(ficha.k) && nom[0].length > ficha.t.length);
      const comun =
        inicio &&
        !(varias && /\p{L}/u.test(w[1])) && // «Vendimos 200 boletos»
        !NOMBRES.has(limpia(w[0])) &&
        !NOMBRES_AMBIGUOS.has(limpia(w[0])) &&
        !PARIENTE.test(limpia(w[0])) &&
        (M_RELLENO.test(limpia(w[0])) ||
          !/^\s*(?:,?\s*(?:con\s|oro|plata|rosa)|y\s+\p{Lu}|,\s*\p{Lu})/u.test(t.slice(i + nom[0].length)));
      if (
        !deCasa &&
        !comun &&
        !(inicio && M_RELLENO.test(limpia(w[0]))) &&
        !/^(?:Quiero|Quisiera|Soy|Somos|Son|Vivo|Vivimos|Estoy|Van|Hola|Buen[ao]s|Me|Les?|Si|Sí|Ok|Va|Dame|Oye|Para|Necesito|Ocupo)(?!\p{L})/u.test(
          nom[0],
        )
      ) {
        ficha = {
          k: 'nombre',
          v: nom[0].replace(/\.$/, (x) => (M_ABREVIA.test(nom[0].slice(0, -1)) ? x : '')),
          i,
          f: i + nom[0].length,
          t: nom[0],
        };
      }
    }
    if (!ficha) {
      const m = /[\p{L}\d'’]+/uy;
      m.lastIndex = i;
      const q = m.exec(t);
      ficha = q ? { k: 'w', v: limpia(q[0]), i, f: i + q[0].length, t: q[0] } : { k: 'w', v: '', i, f: i + 1, t: t[i] };
      /* «ana», «jose luis»: nombres escritos en minúsculas */
      if (
        q &&
        ficha.v.length > 2 &&
        NOMBRES.has(ficha.v) &&
        !/^(?:rosa|luz|flor|mar|cruz|caro|toño|santos|angel|dolores|armando|blanca|alma|america|esperanza|socorro|salvador|leon|gloria|perla|pilar|estrella|linda|mercedes|victoria|leo|ali|cami|jose|vale)$/.test(
          ficha.v,
        )
      ) {
        ficha.k = 'nombre';
        ficha.v = titulo(q[0]);
        if (ult && ult.k == 'nombre' && ult.f + 1 == i && !/\p{Lu}/u.test(ult.t[0])) {
          ult.v += ` ${ficha.v}`;
          ult.f = ficha.f;
          i = ficha.f;
          continue;
        }
      }
    }
    /* «con el nombre tío memo», «con el nombre Feliz aniversario»: dice cuál es */
    if (
      ficha.k == 'pers' &&
      /(?:nombre|texto|grabado|leyenda|frase)$/iu.test(ficha.t) &&
      !/(?<!\p{L})(?:sus?|cada|mism[oa]|propio)(?!\p{L})/iu.test(ficha.t)
    ) {
      const x = /^\s+\p{L}/u.test(t.slice(ficha.f)) && textoDesde(t, ficha.f);
      if (
        x &&
        (M_EMPIEZA_FRASE.test(x[0]) ||
          (!/^(?:\p{Lu}|de\s)/u.test(x[0]) && !NOMBRES.has(limpia(x[0])) && pareceNombre(x[0]) == 'si'))
      )
        ficha = { ...ficha, k: 'dice' };
    }
    if (ficha.k == 'dice' || ficha.k == 'llama') {
      let x = textoDesde(t, ficha.f);
      /* «se llama Joaquín el cumpleañero»: el nombre es Joaquín */
      if (x && ficha.k == 'llama') {
        M_NOMBRE.lastIndex = ficha.f + (/^\s*/.exec(t.slice(ficha.f)) || [''])[0].length;
        const solo = M_NOMBRE.exec(t);
        if (
          solo &&
          x[0].startsWith(solo[0]) &&
          /^\s+(?:el|la|los|las|y|que|quien|mi|su)\s+\p{Ll}/u.test(t.slice(M_NOMBRE.lastIndex))
        )
          x = [solo[0], M_NOMBRE.lastIndex];
      }
      /* «que diga exactamente así: Dra. Noemí Arriaga» */
      const dosPuntos = x && ficha.k == 'dice' && /^\s*:\s*/.exec(t.slice(x[1]));
      if (dosPuntos && !/^\p{Lu}/u.test(x[0])) x = textoDesde(t, x[1] + dosPuntos[0].length) || x;
      /* «… Danielito 40 a Guadalajara», «JLR para el viernes»: la ciudad y la fecha no se graban */
      if (x && tapado != t && !/^\s*["“«¡]/.test(t.slice(ficha.f))) {
        const ini = x[1] - t.slice(ficha.f, x[1]).trimStart().length;
        let c = ini;
        while (c < x[1] && !(tapado[c] == ' ' && t[c] != ' ')) c++;
        const antes = t.slice(ini, c),
          queda = antes.replace(
            /[\s,]*(?:(?:con\s+env[ií]o|para\s+(?:enviar|mandar)(?:la|lo)?|m[aá]nd\p{L}*|env[ií]\p{L}*|es)\s+)?(?:a|hasta|para(?:\s+(?:el|la))?|antes(?:\s+del?)?|el)\s*$/iu,
            '',
          );
        const esFecha = /^(?:antes|para|el\s|este|hoy|ma[ñn]ana|pasado)/iu.test(t.slice(c));
        if (c < x[1] && (queda != antes || esFecha) && queda.trim())
          x = [queda.trim().replace(/[,\s]+$/, ''), ini + queda.length];
      }
      const deMas = /\sde$/i.test(ficha.t) && x && !/^["“«]?\p{Lu}/u.test(x[0]); // «los nombres de las cajas»
      /* «que diga mi viejita linda» */
      const deCarino =
        x &&
        /(?:diga[ns]?|dijera[ns]?|dicen?)\s*:?\s*$/iu.test(ficha.t) &&
        /^(?:mi|mis|el|la|los|las|para)\s+(?!(?:caja|mism|otra|primer|segund|[uú]ltim|dos|tres|cuatro|una?|que|de|del|con|oro|plata|rosa|botella|nombre|frase|siguiente)\p{L}*(?!\p{L}))\p{L}+/iu.test(
          x[0],
        );
      const esPedido =
        x &&
        !deCarino &&
        (deMas ||
          /^grabad[ao]s?$/i.test(x[0]) ||
          (/^(?:pero|con|que|la|el|l[ao]s|una?|en|a|para|por|y|as[ií]|tal|es[aeo]|porfa\p{L}*|por\s+favor|tambi[eé]n|otr[ao]|(?:dos|tres|\d+)\s+(?:cajas?|botellas?|de|oros?|platas?|rosas?)|nombre|mi|su|cada|todas?|todos|ambas|ambos|mejor|gracias|nada|personali\p{L}*|grabad[ao]s?|ya|hoy|urge\p{L}*|cu[aá]nt\p{L}*|si|porque|pues|aparte|m[aá]nd\p{L}*|quiero|me|se|es|son|va|van)(?!\p{L})/iu.test(
            x[0],
          ) &&
            !/^\p{Lu}/u.test(x[0])));
      if (
        x &&
        ficha.k == 'dice' &&
        !/nombre|texto|letrero|leyenda|frase|mensaje|dedicatoria/i.test(ficha.t) &&
        new RegExp(`^(?:(?:la|el|de|con)\\s+)*(?:${M_EDICION})$`, 'iu').test(x[0]) &&
        !/^["“«]/.test(t.slice(ficha.f).trim())
      ) {
        ficha = { ...ficha, k: 'con', v: 0 }; // «a todos pónganles Plata»
      } else if (x && !esPedido) {
        ficha.v = x[0];
        ficha.f = x[1];
      } else {
        /* «ponle también una botella»: no habla de un nombre */
        const deNombre = ficha.k == 'dice' && !/(?:^|\s)p[oó]n\p{L}*\s*$/iu.test(ficha.t);
        ficha = { ...ficha, k: deNombre ? 'pers' : 'w', v: deNombre ? 'nombre' : 'que' };
      }
    }
    l.push(ficha);
    i = Math.max(ficha.f, i + 1); // siempre avanza
  }
  return l;
}

/* palabras que no cambian nada */
const M_RELLENO =
  /^(?:quiero|quisiera|queremos|queria|dame|deme|denme|me|nos|te|les?|das|dan|da|mandame|manda|mandas|mandan|agrega\w*|anota\w*|apunta\w*|apart\w+|ponme|ponganme|pon|llevo|llevar\w*|necesito|necesitamos|ocupo|ocupamos|encargo|encargar\w*|pedir\w*|comprar\w*|voy|vamos|a|al|querer|van|va|ser|seria|serian|son|es|vaya|vayan|sean|sea|que|la|el|lo|las|los|unas|unos|porfa\w*|favor|por|pues|entonces|ok|bueno|hola|buenas?|buenos|dias|tardes|noches|si|sip|edicion|regalas|grandes?|bonit[ao]s?|total|lleven?|lleva|traiga|traigan|trae|incluya|tengan?|please|gracias|plis|oye|oiga|amig[ao]|joven|ver|mire|mira|solo|nada|aqui|ahi|asi|esas?|es[eo]s?|ya|ahorita|piezas?|cosas|ventas?|regalarle|regalarles|regalar|mandarle|se|tu|usted|ustedes|hay|adentro|dentro|cual|vez|una|mas|como|todo|junto|tambien|creo|gustaria|iria|irian|pondria|encantaria|urge|urgen|digamos|quedamos|andamos|estoy|llevame|llevate|surteme|vendeme|preparame|hazme|haganme|armame|consigueme|sumale|suma|echale|echame|agregale|agregame|aumentale|incluye|completo|completa|exacto|perfecto|sale|orale|dale|jale|mi|mis|su|sus|yo|pero|unos|ah|eh|jaja\w*|pues)$/;
/* con estas palabras la frase corrige, niega, compara o cuenta algo: no es dictar un pedido */
const M_ALTO =
  /(?<!\p{L})(?:no|ni|nunca|tampoco|qu[ií]t\p{L}*|(?<!que\s)s[aá]ca\p{L}*|sin\s+(?:la|el|plata|oro|rosa)|tiene|había|hech[ao]s?|traj[oe]\p{L}*|acab[aoó]\p{L}*|ense[ñn]\p{L}*|(?<!a\s)ver|gusta\p{L}*|encanta\p{L}*|cabe[ns]?|car[ao]s?|barat[ao]s?|(?<!y\s)media(?!\s+docena)|cada\s+(?:edici|color|tipo|botella|nombre|sabor)\p{L}*|(?:de|con)\s+cada\s+una|elimin\p{L}*|cambi\p{L}*|c[aá]mbia\p{L}*|cancel\p{L}*|borra\p{L}*|mejor(?!\s+(?:amig|mam|pap|jef|maestr|t[ií][ao]|abuel|herman|espos|novi|regalo|compadre|comadre))|en\s+vez|en\s+lugar|deja\p{L}*|d[eé]ja\p{L}*|cu[aá]nt\p{L}*|m[ií][ao]s?|(?<!tal\s)cu[aá]l\p{L}*|cómo|(?<=(?:^|[.?¿])\s*)como|perd[oó]n|digo|era|eran|(?<!tod[ao]s\s|cajas\s|personalizadas\s|regalo\s)igual\p{L}*|hay(?!\s+que)|tienen|tienes|cotiz\p{L}*|misma\s+caja|sola\s+caja|cuesta\p{L}*|vale[ns]?|precios?|(?<!me\s)puede\p{L}*|entre|o|compró|compr[eé]|ped[ií]|llevé|llevó|encargu?[eé]|encargó|compraron|(?<!de\s)pasad[ao]|si\s+(?:compro|llevo|pido)|recib[ií]|regaló|me\s+regalo|regalaron|vac[ií]as?|prob[eé]|vi(?!\s+su)|vende[ns]?|venden|gratis|descuento\p{L}*|iva|factura\p{L}*|cambio|en\s+total\s+son|repart(?!idor)\p{L}*)(?!\p{L})/iu;
/* otras maneras de pedir, además de las de PIDE */
const M_LO_PIDE =
  /(?<!\p{L})(?:queremos|darl[ea]s?|regalarl[ea]s?|van?|queda\s+as[ií]|solicit\p{L}*|me\s+arriesgo|me\s+animo|hazme|h[aá]ganme|toca|sacar|an[oó]ta\p{L}*|ap[uú]nta\p{L}*|ser[ií]an?|son)(?!\p{L})/iu;
/* ya lleva algo: solo con estas palabras una frase completa es para sumar, no para corregir */
const M_SUMA_DENTRO =
  /(?<!\p{L})(?:agr[eé]ga\p{L}*|s[uú]ma\p{L}*|a[ñn][aá]de\p{L}*|tambi[eé]n|tmb|adem[aá]s|aparte|otr[ao]s?\s+(?:caja|botella)s?|falt[oó]\p{L}*|se\s+me\s+pas[oó]|se\s+me\s+olvid[oó]|incl[uú]\p{L}*)(?!\p{L})/iu;
const M_SUMA =
  /^\s*(?:(?:ok|va|sale|oye|porfa|ah|bueno|perfecto|s[ií]|gracias)\s*[,.]?\s*)*(?:y\s|tambi[eé]n|tmb|adem[aá]s|aparte|agr[eé]ga|a[ñn][aá]de|s[uú]ma|ponme|p[oó]nganme|[eé]cha(?:me|le)|aum[eé]nta|(?:quiero|dame|deme|mándame|me\s+das)\s+(?:tambi[eé]n|otr[ao]|agregar|(?:una?|dos|tres|cuatro|cinco|seis|\d+)\s+cajas?|cajas\s)|otr[ao]\s+(?:caja|botella)|una?\s+(?:caja|botella)\s)/iu;
/* explicaciones que no son del pedido */
const M_DE_PASO = [
  /,?\s*y\s+si\s+[^,.;]*?(?:te|les?)\s+(?:pido|vuelvo|encargo|compro)[^,.;]*/giu,
  /,\s*que\s+es\s+(?:la|el)\s+que\s+(?:m[aá]s\s+)?(?:le|les|me|nos)\s+(?:gusta|encanta|late)[^,.;:]*/giu,
  /* «como cortesía para dos huéspedes,», «como el límite es de dos mil pesos,» */
  /,\s*como\s+(?:cortes[ií]a|regalo|detalle|agradecimiento|premio|obsequio)\s+(?:para|de|a)\s+[^,.;]*(?=,)/giu,
  /,\s*como\s+[^,.;]*?(?<!\p{L})(?:es|son|est[aá]n?|somos|hay|tengo)\s[^,.;]*(?=,)/giu,
  /(?<!\p{L})de\s+\d{1,2}(?::\d\d)?\s+a\s+\d{1,2}(?::\d\d)?(?:\s*(?:am|pm|hrs?|horas))?(?!\d)/giu,
  /,?\s+que\s+son\s+(?:l[ao]s|mis|sus)\s+(?!caj|botell)[^,.;]*$/giu,
  /(?<!\p{L}),?\s*(?<!\p{L})(?:porque|pq|ya\s+que|es\s+que)\s[^,.;]*?(?=\s*(?:[,.;]|$)|\s+y\s+(?:para|una?|otra|dos|la|que|pues)\s|\s+(?:pues\s+)?quiero\s)/giu,
  /,?\s*(?:pero\s+)?(?:todav[ií]a\s+|a[uú]n\s+)?no\s+s[eé]\s+(?:bien\s+)?(?:con\s+)?(?:qu[eé]|cu[aá]l|el\s+nombre|a[uú]n)[^,.;]*?(?=\s*(?:[,.;]|$))/giu,
  /,?\s*(?:luego|despu[eé]s|al\s+rato|ahorita)\s+(?:te|les?)\s+(?:digo|paso|mando|confirmo)[^,.;]*?(?=\s*(?:[,.;]|$))/giu,
  /\s+que\s+(?:vive|vive[ns]|est[aá]|cumple|trabaja|se\s+casa)\s[^,.;]*?(?=\s*(?:[,.;]|$)|\s+se\s+llama\s|\s+con\s+(?:(?:el|la|un|una)\s+)?(?:nombre|texto|leyenda|frase)\s|\s+que\s+diga\s|\s+(?:con|de)\s+(?:la\s+)?(?:oro|plata|rosa|dorad|platead|rosad)|\s+(?:una?|dos)\s+(?:caja|botella))/giu,
  /(?<!\p{L})(?:ah\s+)?(?:no\s+)?espera(?:te|me)?\s*,?/giu,
  /[^,.;:]*(?<!\p{L})ya\s+tienen?(?!\p{L})[^,.;]*[,.;]?/giu,
  /[^,.;:]*(?<!\p{L})de\s+es[ao]s\s+no(?!\p{L})/giu,
  /(?<!\p{L})o\s+sea\s+(?:que\s+)?(?:son\s+)?(?:\d+|dos|tres|cuatro)\s+cajas?(?:\s+una\s+(?:para\s+)?cada\s+(?:un[ao]|quien))?/giu,
  /(?<!\p{L})(?:presupuesto|traigo|tengo)\s+(?:de\s+|como\s+)?\$?\d{3}[\d.,]*(?:\s*pesos)?/giu,
  /(?<!\p{L})(?:somos|seremos|vamos\s+a\s+ser|ser[ií]amos)\s+(?:como\s+)?(?:\d+|dos|tres|cuatro|cinco|seis|siete|ocho|diez)(?=\s*(?:[,.]|y\s))/giu,
  /(?<!\p{L})(?:somos|son)\s+(?:\d+|dos|tres|cuatro|cinco|seis)\s+(?:amig|herman|prim|compa|person|so[cs]i)\p{L}*/giu,
  /(?<!\p{L})somos\s+(?:\d+|dos|tres|cuatro|cinco|seis)\s+(?!caj|botell)\p{Ll}+[^,.;]*/giu,
  /[,.;]?\s*y?\s*(?:la\s+pr[oó]xima\s+semana|el\s+pr[oó]ximo\s+mes|luego|m[aá]s\s+adelante)\s+[^,.;]*$/giu,
  /^[^.;]*(?:he|hemos|hab[ií]a)\s+(?:comprado|pedido|encargado)[^.;]*[.;]/giu,
  /(?<!\p{L})(?:vi|vimos)\s+su\s+\p{L}+(?:\s+en\s+\p{L}+)?/giu,
  /(?<!\p{L})entre\s+(?:tod[ao]s|l[ao]s\s+\p{L}+|vari[ao]s)\s+(?:nos\s+)?(?:junt|cooper|pus|compr|decid|quer|vamos)\p{L}*/giu,
  /(?<!\p{L})(?:todo\s+)?a\s+una\s+(?:sola\s+|misma\s+)?(?:direcci[oó]n|casa|parte)(?!\p{L})/giu,
  /,?\s*(?:y\s+)?la\s+(?:de|del|con)\s+(?:el\s+)?nombre\s+(?:ya\s+|siempre\s+|mejor\s+)?no(?!\p{L})[^,.;]*/giu,
  /[^.;]*(?<!\p{L})(?:les?\s+)?compr[eé](?!\p{L})[^.;:]*?(?:,\s*(?:as[ií]\s+que|pero|ahora|y\s+ahora)|(?=:)|[.;])/giu,
  /(?<!\p{L})[Dd]os\s+herman[ao]s\s+(?:cooperamos|nos\s+juntamos|pusimos)/gu,
  /^\s*(?:me\s+(?:gusta|gust[oó]|encanta|encant[oó]|late)|qu[eé]\s+(?:chid[oa]|padre|bonit[ao]|bien)|(?:jaja\p{L}*\s+)?no\s+manches|muy\s+amable)\s*[,.!]+/giu,
  /,?\s*(?:y\s+)?si\s+(?:tienes?|tienen|hay|puedes?|pueden)\s[^,.;]*/giu,
  /(?:creo\s+que\s+)?(?<!\p{L})le\s+(?:va\s+a\s+(?:gustar|encantar)|(?:gusta|encanta)(?!\s+(?:m[aá]s\s+|mucho\s+)?(?:el|la|los|las|con)\s))(?:\s+m[aá]s|\s+mucho)?(?!\p{L})/giu,
  /,?\s*(?:y\s+)?si\s+cabe\s[^,.;]*?(?=\s+(?:una?|dos|tres|\d))/giu,
  /(?<!\p{L})(?:si\s+(?:me\s+hace|es\s+tan)\s+\p{L}+|si\s+se\s+puede)[^,.;]*/giu,
  /\s+(?:as[ií]\s+)?con\s+(?:y\s+griega|i\s+latina|doble\s+\p{L}|[hzskcvb]|acento)(?=\s*[,.]|\s*$)/giu,
  /,?\s*(?:pero\s+)?no\s+juntos(?!\p{L})/giu,
  /(?<=(?:\d|dos|tres|cuatro|cinco)\s+cajas(?!\p{L})[^.;]*),\s*una\s+(?:caja\s+)?(?:para\s+)?cada\s+(?:quien|uno|una)(?!\p{L})/giu,
  /(?:se\s+)?(?:van\s+a\s+)?entregar?\s+(?:en|a)\s[^.;:\n]*:/giu,
  /^[^.;:]*(?<!\p{L})(?:me|nos)\s+(?:pide|pidi[oó]|encarg[oó])\s+que\s+(?:le|les)\s+(?:encargue|pida|compre|consiga)(?!\p{L})/giu,
  /(?<!\p{L})(?:uno\s+solo\s+env[ií]o|un\s+solo\s+env[ií]o|aprovechar\s+el\s+env[ií]o)/giu,
];
/* «quiero 3 Rosa…, ¿cuánto sería todo?»: las pide y además pregunta; el total ya va en la respuesta */
const M_Y_CUANTO =
  /[,.]?\s*(?<!\p{L})(?:y\s+)?(?:me\s+dices?\s+)?(?:(?:en|a)\s+)?cu[aá]nto\s+(?:ser[ií]an?|es|son|queda|sale|me\s+sale|saldr[ií]a|te\s+(?:debo|deposito|pago|transfiero))[^,.;?]*\?*\s*$/giu;
const M_QUIEN_COMPRA = new RegExp(
  `(?<!\\p{L})(?:[Ss]oy|[Mm]e\\s+llamo|[Mm]i\\s+nombre\\s+es|(?<!(?:caja|cajas|personalizadas?|regalo|grabadas?|oro|plata|rosa)\\s)[Aa]\\s+nombre\\s+de|(?:[Ll][ao]s?\\s+)?[Rr]ecibe|(?:[Ll]e\\s+)?va\\s+a\\s+(?:llegar|recibir)(?:\\s+a)?|[Ee]ntregar\\s+a)\\s+(?:a\\s+)?(?:mi\\s+\\p{Ll}+\\s+)?${M_NOMBRE.source}`,
  'gu',
);

/* «sinco votellas», «entonses mandeme una», «ase falta»: escrito como suena. Solo para las palabras de un pedido */
const COMO_SUENA = (w) =>
  pliega(w)
    .replace(/h/g, '')
    .replace(/v/g, 'b')
    .replace(/z|c(?=[ei])/g, 's')
    .replace(/qu(?=[ei])|c/g, 'k')
    .replace(/ll/g, 'y')
    .replace(/(.)\1/g, '$1');
const DE_PEDIDO = new Map(
  `cinco seis siete ocho nueve diez once doce quince veinte botella botellas botellita botellitas caja cajas cajita cajitas
   regalo personalizada personalizadas nombre nombres quiero quiere mándame mándeme mándenme dame ponme necesito entonces
   hace haz hazme hijo hija novio novia boda bodas vale cuánto cuesta envío envíos hola buenas noches vez hacer hacerme
   llevo llama lleva llevan favor hermano hermana abuelo abuela cumpleaños`
    .split(/\s+/)
    .map((w) => [COMO_SUENA(w), w]),
);
const CASI_BOTELLA = /^[bv]o[t]+e[lyi]+t?(?:i?t?a|it?a)(s?)$/i;
const comoSuena = (w) => {
  const k = DE_PEDIDO.get(COMO_SUENA(w));
  if (k && pliega(k) != pliega(w) && w.length > 2) return k;
  const b = CASI_BOTELLA.exec(w);
  return b && !/^bota|^vota|^voto/.test(w) ? `botella${b[1]}` : w;
};
/* «kiero 2 cjas cn oro», «QUIERO UNA CAJA»: escrito como se pueda */
const escritura = (orig) =>
  (/\p{Ll}/u.test(orig) ? orig : orig.toLowerCase())
    .replace(/(?<!\p{L})c\s?\/(?!\s?u)/giu, 'con ')
    .replace(
      /(?<![\p{L}\d])(\d{1,2})(?=(?:c[aj]\p{L}*|bot\p{L}*|pl\p{L}*|oros?|ros\p{L}*|reg\p{L}*|pers\p{L}*)(?!\p{L}))/giu,
      '$1 ',
    )
    .replace(/^(\s*)qro\s+(?=\d|una?\s|dos|tres)/iu, '$1quiero ')
    .replace(/(?<=\s)i(?=\s+(?:\d|una?\s|dos|tres|otr[ao]))/gu, 'y')
    .replace(
      /(?<!\p{L})(reg|pers|bots?)\.(?=\s)/giu,
      (_, q) => ({ r: 'regalo', p: 'personalizada', b: 'botella' })[q[0].toLowerCase()],
    )
    .replace(/(?<!\p{L})x\s+(?=fa|favor|ahora)/giu, 'por ')
    .replace(/(?<![\p{L}\d])\p{Ll}+(?!\p{L})/gu, (w) =>
      Object.hasOwn(DEDAZOS, pliega(w)) ? DEDAZOS[pliega(w)] : comoSuena(w),
    );

/* de qué caja se hablaba: «¿cuánto cuesta la caja de regalo?» → «me llevo dos» */
const viendoCaja = () => {
  const [r, otro] = hilo.renglones || [];
  return hilo.vio || (r && !otro && esCaja(r.id) ? r.id : undefined);
};

/* «con la misma botella»: la de la última caja, o la única que lleva suelta */
const edicionDeAntes = () => {
  const caja = cajaTocada || Pedido.cajas[Pedido.cajas.length - 1],
    sueltas = METAL.filter((k) => Pedido.cuenta(k));
  return (caja && caja.botella) || (sueltas.length == 1 ? sueltas[0] : null);
};

/* deja fuera lo que no habla del pedido: «él hace el pago en la tarde», «somos de recursos humanos», «(no el del trabajo)» */
const M_HABLA_DEL_PEDIDO = new RegExp(
  `(?<!\\p{L})(?:caj(?:a|as|ita|itas)|botell\\p{L}*|estuches?|${M_EDICION}|personali\\p{L}*|grabad[ao]s?|nombres?|regalo|diga[ns]?|dice[n]?|textos?|frase|leyenda|letrero|mensaje|dedicatoria|iniciales|letras|escrit[ao]s?|p[oó]ng\\p{L}*|ponle\\p{L}*|pon(?:es|en|ga)|llama[ns]?|ella|él|esa|ambas|ambos|tod[ao]s|cada|l[ao]s\\s+(?:\\d+|dos|tres|cuatro|cinco)|primer[ao]|segund[ao]|[uú]ltim[ao]|mism[ao]|mitad|doble|resto|dem[aá]s|suelt[ao]s?)(?!\\p{L})|["“«]`,
  'iu',
);
const M_DE_UNA_PIEZA =
  /¡[^!\n]{1,50}!|["“«][^"”»\n]{1,60}["”»]|(?:\p{Lu}\.\s?){1,4}|(?<!\p{L})(?:[Ll]ic|[Ii]ng|[Aa]rq|[Dd]ra?|[Ss]ra?|[Mm]tr[oa]|[Pp]rofa?|[Mm]a)\.\s?\p{L}+/gu;
const soloElPedido = (t) => {
  let sigueTexto = false; // «que diga Feliz cumpleaños, papá»: lo que sigue de la coma todavía es del texto
  const enteras = [];
  const marcada = t.replace(M_DE_UNA_PIEZA, (q) => {
    enteras.push(q);
    return `A${'a'.repeat(q.length - 1)}`;
  });
  const lugares_ = [...t.matchAll(M_DE_UNA_PIEZA)].map((m) => m.index);
  /* si no se habla de grabar, un nombre propio suelto no es del pedido: «…, la contadora Cárdenas» */
  const conNombres =
    /(?<!\p{L})(?:nombres?|iniciales|letras|grab\p{L}*|personali\p{L}*|diga[ns]?|dice[n]?|para|pa|se\s+llaman?)(?!\p{L})/iu.test(
      t,
    ) || !/\p{L}{3}/u.test(t);
  const queda = marcada
    .replace(/\([^)]*\)/g, (q) =>
      (M_HABLA_DEL_PEDIDO.test(q) && /(?:diga|dice|nombre|oro|plata|rosa|caja|botella)/i.test(q)) ||
      /^\(\s*\p{Lu}[\p{L} ]+\)$/u.test(q)
        ? q
        : ' '.repeat(q.length),
    )
    .replace(/[^,.;!?¿¡]+/g, (q) => {
      const corta = q.trim().split(/\s+/).length < 9;
      const vale =
        M_HABLA_DEL_PEDIDO.test(q) ||
        M_REPARTE.test(q) ||
        (corta && (sigueTexto || (conNombres && /\p{Lu}\p{Ll}/u.test(q.trim().slice(1))) || M_TRAE_NUMERO.test(q))) ||
        /^\s*\p{Lu}[\p{L}]+\s*$/u.test(q) ||
        /^\s*(?:no|mejor|perd[oó]n|digo|nel|igual)\s*$/iu.test(q); // «5 Oro… no, 4»: corrige
      sigueTexto =
        /(?<!\p{L})(?:diga[ns]?|dice[n]?|texto|frase|leyenda|letrero|mensaje|dedicatoria|ponle|p[oó]nganle)(?!\p{L})/iu.test(
          q,
        );
      return vale ? q : ' '.repeat(q.length);
    });
  return lugares_.reduce(
    (q, i, n) => (q[i] == 'A' ? q.slice(0, i) + enteras[n] + q.slice(i + enteras[n].length) : q),
    queda,
  );
};
const M_REPARTE = /(?<!\p{L})(?:una|otr[ao]|dos|tres|\d+)\s+(?:para|pa|con|que\s+diga)\s/iu; // «otra para Beto y otra para Carla»
const M_TRAE_NUMERO = new RegExp(`(?<![\\p{L}\\d])(?:${M_CUANTOS}|otr[ao]s?)(?![\\p{L}\\d])`, 'iu');

/* a quién se refiere «él» o «ella»: por el nombre; si solo uno se sabe, el otro es el que queda */
const FEMENINOS =
  /(?:a|eth|iz|is|chelo|rosario|carmen|luz|ruth|isabel|raquel|abigail|esther|mirna|noemi|rocio|consuelo|socorro|guadalupe|flor|belen|ines|irene|jocelyn|marisol|yaneth?|ivonne|monserrat|montserrat|itzel|nayeli|xochitl|sol|mar|astrid|dulce|beatriz|leonor|pilar|maribel|soledad)$/;
const porGenero = (lista, ella, nombre) => {
  const es = (x) => {
    const w = limpia(nombre(x))
      .split(' ')
      .filter((q) => !CON_NOMBRE.test(q));
    const t = w[0] || '';
    if (/^(?:don|sr|papa|abuelo|tio|padrino|el)$/.test(limpia(nombre(x)).split(' ')[0])) return false;
    if (/^(?:dona|sra|srta|mama|abuela|tia|madrina|la)$/.test(limpia(nombre(x)).split(' ')[0])) return true;
    return FEMENINOS.test(t) ? true : /[a-z]/.test(t) ? false : null;
  };
  const suyas = lista.filter((x) => es(x) === ella);
  return suyas.length == 1 ? suyas : [];
};

/* leeMarco(frase, viendo, tapado) → { renglones, piezas, extra… } o null.
   `viendo`: el tipo de caja del que se hablaba. `tapado`: la misma frase sin ciudad ni fecha, letra por letra */
function leeMarco(orig, viendo, tapado) {
  const hueco = (q) => ' '.repeat(q.length);
  if (/(?<!\p{L})cot[ií]za/iu.test(orig)) return null; // «quiero cotización»: primero el precio
  if (
    /(?<!\p{L})(?:quiero|quisiera|dame|deme|m[aá]nda|necesito|ponme|me\s+llevo|ap[aá]rta|an[oó]ta|encargo)/iu.test(
      orig,
    ) &&
    !/(?<!\p{L})si\s+(?:me\s+)?(?:quiero|quisiera|necesito|llevo)/iu.test(orig)
  )
    orig = orig.replace(M_Y_CUANTO, (q) => ' '.repeat(q.length));
  const repite = new RegExp(
    `[.,]\\s*s[ií]\\s*,?\\s+((?:${M_CUANTOS})\\s+(?:de\\s+)?(?:${M_EDICION}))\\s*[.!]*$`,
    'iu',
  ).exec(orig);
  if (repite && orig.slice(0, repite.index).toLowerCase().includes(repite[1].toLowerCase()))
    orig = orig.slice(0, repite.index) + hueco(repite[0]);
  let genteAntes = 0; // «mis 2 jefes cumplen años, quiero…»
  let t = soloElPedido(
    M_DE_PASO.reduce((q, re) => q.replace(re, hueco), orig.replace(M_QUIEN_COMPRA, hueco)).replace(/\n/g, ','),
  );
  /* «me interesó la caja que trae el nombre quiero una para…»: el pedido empieza en «quiero» */
  const pide = [
    ...t.matchAll(
      /(?<!\p{L})(?:quiero|quisiera|queremos|querer|m[aá]ndame|dame|ap[aá]rtame|necesito|necesitamos|ocupo|ocupamos|ponme|comprar(?:les?|te)?|regalar(?:les?)?|encargar(?:les?|te)?|pedir(?:les?|te)?|darles?)(?!\p{L})/giu,
    ),
  ].pop();
  const antes = pide ? t.slice(0, pide.index) : '';
  const cuentaAlgo =
    /(?<!\p{L})(?:vi|vimos|sal[ií]an?|me\s+(?:encant|gust|interes|lat)\p{L}*|platic\p{L}*|resulta)(?!\p{L})/iu.test(
      antes,
    );
  if (
    antes.trim().split(/\s+/).length > 3 &&
    (cuentaAlgo ||
      !new RegExp(
        `(?<![\\p{L}\\d])(?:${M_CUANTOS})\\s+(?:de\\s+)?(?:caj|botell|${M_EDICION})|(?:${M_EDICION})(?!\\p{L})|(?:a|para)\\s+cada\\s|(?:diga|llama|dice|(?:texto|nombre|frase)\\s*:)(?!\\p{L})|(?:texto|nombre|frase)\\s*:`,
        'iu',
      ).test(antes)) &&
    !/\p{Lu}\p{Ll}+\s*(?:,|y\s)/u.test(antes.trim().slice(1))
  ) {
    const gente = new RegExp(
      `(?<!\\p{L})(?:mis|los|las|tengo|a|son)\\s+(${M_CUANTOS})\\s+(?!a[ñn]os|cosas|d[ií]as)\\p{Ll}`,
      'iu',
    ).exec(antes);
    if (gente) genteAntes = mNum(gente[1]);
    if (/(?<!\p{L})caj/iu.test(antes) && !viendo)
      viendo = /nombre|personali|grabad|letras/iu.test(antes) ? 'pers' : 'caja';
    t = hueco(antes) + t.slice(antes.length);
  }
  const l = fichas(t, tapado && tapado.length == t.length ? tapado : t);
  /* lo que se graba no cuenta: «para la mejor mamá» */
  const sinTextos = l.reduceRight(
    (q, x) => (/^(?:dice|llama|cita|nombre)$/.test(x.k) ? `${q.slice(0, x.i)} ${q.slice(x.f)}` : q),
    t,
  );
  if (M_ALTO.test(sinTextos)) return null;
  if (
    !l.some((x) => /^(?:caja|pers|regalo|edicion|botella)$/.test(x.k)) &&
    !((viendo || viendoCaja()) && l.some((x) => x.k == 'num')) &&
    !l.some((x) => x.k == 'dice')
  )
    return null;
  /* «con Plata, 8, sin nombre»; «son cajas con nombre»: lo dice después */
  viendo =
    viendo ||
    /* lo que lleva un nombre siempre es una caja personalizada */
    (l.some((x) => x.k == 'caja' || x.k == 'dice') || hilo.cajas
      ? l.some((x) => x.k == 'pers' || x.k == 'dice')
        ? 'pers'
        : hilo.cajas && !l.some((x) => x.k == 'regalo')
          ? undefined
          : 'caja'
      : undefined);
  const pidio =
    /(?<!\p{L})me\s+(?:puede[ns]?|podr[ií]a[ns]?|das?|dan|apuntas?|anotas?|apartas?|mandas?|env[ií]as?|vendes?|haces?|hacen|pones?|preparas?|agregas?|regalas?)(?!\p{L})/iu.test(
      t,
    );
  const pideLa =
    /(?<!\p{L})(?:quiero|dame|deme|m[aá]nda(?:me|r)|ap[aá]rtame|ponme|an[oó]tame|me\s+llevo|necesito|ocupo|encargo)\s+(?:la|esa|una)\s+(?:caja|personali|de\s+(?:regalo|nombre)|que)/iu.test(
      t,
    );
  const piezas = []; // { tipo: 'suelta' | 'caja' | 'pers', ed, dice, g }
  const extra = [];
  let g = null, // de cuántas habla: { tipo, n, vaga, ed, dichos }
    cur = null, // las piezas de las que está hablando
    deLista = false, // «Ana y Luis con Plata»: la edición es de los dos
    sep = '',
    general = null, // «todas con Oro»
    nombresLibres = [],
    textoLibre = '',
    ultimaEd = edicionDeAntes(),
    edLibre = null, // «con Oro, una caja…»: la dijo antes que la caja
    menos = false,
    edPara = null,
    porElYElla = false, // «con Plata la de él»
    porOrden = false, // supuso a quién le toca por el orden en que los dijo
    recibe = 0,
    anuncio = 0, // «quiero 3: dos Oro y una Plata»
    mismo = false,
    repartir = false; // «cada quien su caja»
  const cajas = () => piezas.filter((p) => p.tipo != 'suelta');
  const nueva = (tipo, n, de) => {
    const nuevas = Array.from({ length: n }, () => ({ tipo, ed: null, dice: '', g: de }));
    piezas.push(...nuevas);
    return nuevas;
  };
  const abre = (tipo, n, vaga) => {
    /* «somos 4, quizá 4 cajas con Oro»: el primer número no eran cajas */
    if (g && g.soloNumero && !g.cerrado && !g.dichos && !g.eds.length && !g.textos.length) g = null;
    cierraGrupo();
    g = { tipo, n, vaga, eds: [], textos: [], dichos: 0 };
    cur = null;
    deLista = false;
    if (textoLibre) {
      g.textos.push(textoLibre);
      textoLibre = '';
    }
    if (edLibre) {
      g.eds.push(edLibre);
      edLibre = null;
    }
    /* «para Karla, una caja», «Hugo, Paco y Luis: tres cajas» */
    if (nombresLibres.length == 1 && n == 1) {
      if (nombresLibres[0].para) g.para = nombresLibres[0].dice;
      else g.textos.push(nombresLibres[0].dice);
      if (nombresLibres[0].ed) g.eds.push(nombresLibres[0].ed);
      nombresLibres = [];
    }
  };
  /* el grupo que no se detalló: todas sus piezas son iguales, o se reparten los nombres y ediciones que dijo */
  let falla = false;
  const cierraGrupo = () => {
    if (!g || g.cerrado) return;
    g.cerrado = true;
    if (g.dichos) {
      /* «25 cajas con los nombres Andrea y Luis»: lo mismo en todas */
      const suyas = piezas.filter((p) => p.g == g);
      if (!g.vaga && g.n > 6 && g.dichos < 3 && suyas.every((p) => p.lista && p.dice)) {
        const dice = suyas.map((p) => p.dice).join(' y '),
          ed = suyas[suyas.length - 1].ed || g.eds[0] || null;
        piezas.splice(piezas.indexOf(suyas[0]), suyas.length);
        nueva('pers', g.n, g).forEach((p) => Object.assign(p, { dice, ed }));
        g.dichos = g.n;
      }
      if (!g.vaga && g.dichos > g.n) falla = true;
      if (!g.vaga && g.dichos < g.n) {
        /* «2 cajas para Ana y Luis»… con un solo nombre: no se sabe el otro */
        nueva(g.tipo, g.n - g.dichos, g).forEach((p) => (p.ed = g.eds[0] || null));
        g.incompleto = true;
      }
      return;
    }
    const partes = g.textos.length == 1 && !mismo ? g.textos[0].split(/\s*,\s*(?:y\s+)?|\s+(?:y|e)\s+/) : g.textos;
    let n = g.n;
    if (g.vaga)
      n =
        recibe ||
        (genteAntes && partes.length == genteAntes ? genteAntes : 0) ||
        (g.plural && partes.length > 1 ? partes.length : 0) ||
        (g.plural ? 0 : 1);
    if (!n) {
      falla = true;
      return;
    }
    const ps = nueva(g.tipo, n, g);
    /* «la personalizada», «la caja»: la nombra, no dice cuántas quiere */
    if (g.vaga && !g.eds.length && !g.textos.length && !recibe && !g.pedido && !pideLa)
      ps.forEach((p) => (p.sinNumero = true));
    if (g.para) ps.forEach((p) => (p.para = g.para));
    if (g.eds.length == 1) ps.forEach((p) => (p.ed = g.eds[0]));
    else if (g.eds.length == n) ps.forEach((p, i) => (p.ed = g.eds[i]));
    else if (g.eds.length) falla = true;
    if (g.textos.length) {
      if (partes.length == n && n > 1 && !g.citado) ps.forEach((p, i) => (p.dice = partes[i]));
      else if (g.textos.length == n) ps.forEach((p, i) => (p.dice = g.textos[i]));
      else if (g.textos.length == 1 && (n == 1 || partes.length == 1)) ps.forEach((p) => (p.dice = g.textos[0]));
      else falla = true;
    }
    cur = ps;
  };
  const daEdicion = (ed) => {
    ultimaEd = ed;
    if (cur && cur.length) {
      const libres = cur.filter((p) => !p.ed);
      if (!libres.length) {
        /* «la de Lalo que va con Plata»: ya se le había dado la de todas */
        if (cur.every((p) => p.nombrada)) cur.forEach((p) => (p.ed = ed));
        else falla = true;
        return;
      }
      libres.forEach((p) => (p.ed = ed));
      if (deLista) {
        for (let i = piezas.length - 1; i >= 0 && !(piezas[i].ed && !libres.includes(piezas[i])); i--)
          if (piezas[i].lista && piezas[i].g == cur[0].g) piezas[i].ed = piezas[i].ed || ed;
          else if (!libres.includes(piezas[i])) break;
      }
    } else if (g && g.dichos && piezas.some((p) => p.g == g) && piezas.every((p) => p.g != g || !p.ed)) {
      piezas.filter((p) => p.g == g).forEach((p) => (p.ed = ed)); // «Samara, Úrsula y Maricruz…, su caja con Oro Rosa»
    } else if (g && !g.dichos) g.eds.push(ed);
    else falla = true;
  };
  const daTexto = (x) => {
    if (g && !g.dichos && g.suave) {
      g.textos = [];
      g.suave = false;
    }
    if (cur && cur.length && !cur.some((p) => p.dice && !p.suave)) {
      cur.forEach((p) => {
        p.dice = x;
        p.suave = false;
        if (p.tipo == 'suelta') falla = true;
      });
    } else if (cur && cur.length) falla = true;
    else if (g && !g.dichos) g.textos.push(x);
    else if (!g) textoLibre = x;
    else falla = true;
  };
  /* lo que sigue, saltando relleno */
  const sig = (i, salta = /^(?:de|w)$/) => {
    let j = i + 1;
    while (j < l.length && salta.test(l[j].k) && (l[j].k != 'w' || M_RELLENO.test(l[j].v) || M_GENTE.test(l[j].v))) j++;
    return [l[j] || { k: 'fin' }, j];
  };
  /* «Hugo, Paco y Luis. Una caja para cada uno» */
  const reparteLibres = () => {
    const n = nombresLibres.length;
    if (n < 2 || !g || !(g.n == n || (g.vaga && g.plural))) return;
    nombresLibres.forEach((p) => {
      g.dichos++;
      piezas.push({ ...p, tipo: 'pers', g });
    });
    nombresLibres = [];
  };
  const cabeEnGrupo = (n) =>
    g && !g.cerrado && g.tipo != 'suelta' && (g.vaga ? g.plural : g.n > 1 && g.dichos + n <= g.n);
  /* la palabra anterior, sin contar relleno: «con la dorada» → «con» */
  const antesDe = (i) => {
    let j = i - 1;
    while (j >= 0 && (l[j].k == 'de' || (l[j].k == 'w' && M_RELLENO.test(l[j].v)))) j--;
    return l[j] || { k: '' };
  };
  const especifica = (n, lista, que) => {
    /* «2 cajas para Karla y Paola, una con Plata y otra con Rosa»: ya están, falta con qué */
    if (g && !g.cerrado && g.n > 1 && g.tipo != 'suelta' && !cabeEnGrupo(n) && (g.dichos || g.textos.length == g.n)) {
      if (!g.dichos) {
        g.eds.length || cierraGrupo();
        g.dichos = g.n;
      }
      const libres = piezas.filter((p) => p.g == g && (que == 'con' ? !p.ed : que == 'dice' ? !p.dice : false));
      if (libres.length >= n && libres.length == piezas.filter((p) => p.g == g).length - (g.dadas || 0)) {
        g.dadas = (g.dadas || 0) + n;
        cur = libres.slice(0, n);
        deLista = false;
        return true;
      }
    }
    /* «3 cajas: dos con Oro…» son de las mismas; «una caja para Ana y otra para Luis» es una más */
    if (cabeEnGrupo(n)) {
      if (g.textos.length == 1 && !/,|\sy\s/.test(g.textos[0])) mismo = true;
      g.dichos += n;
      cur = nueva(g.tipo, n, g);
      if (g.eds.length == 1) cur.forEach((p) => (p.base = g.eds[0]));
      if (mismo && g.textos.length == 1) cur.forEach((p) => (p.dice = g.textos[0]));
    } else {
      cierraGrupo();
      const u = piezas[piezas.length - 1],
        tipo = u ? u.tipo : viendo;
      if (!tipo) return false;
      cur = nueva(tipo, n, g);
    }
    if (lista) cur.forEach((p) => (p.lista = true));
    deLista = !!lista;
    return true;
  };
  /* «Marcial y Mireya, una Oro y una Rosa»: cuántas suman las ediciones que siguen */
  const lasDeTodas = (i) => {
    let suma = 0;
    for (let j = i; j < l.length; j++) {
      if (/^(?:y|,|\.|de|w)$/.test(l[j].k)) continue;
      const [q, z] = sig(j);
      if (!/^(?:num|otra)$/.test(l[j].k) || q.k != 'edicion' || l.slice(j, z).some((x) => x.k == 'botella'))
        return suma && l[j].k == 'edicion' ? suma : 0;
      suma += l[j].v || 1;
      j = z;
    }
    return suma;
  };
  for (let i = 0; i < l.length && !falla; i++) {
    const { k, v } = l[i],
      previa = l[i - 1] || { k: '' };
    if (/^[:,.y?]$/.test(k)) sep = k;
    else if (k == 'num' || k == 'otra') {
      const n = k == 'num' ? v : v || 1;
      if (!n || n > 200) return null;
      let [q, j] = sig(i);
      if (previa.k == 'en' && q.k == 'caja') {
        /* «ponla en una caja» */
        if (cur && cur.length && cur.every((p) => p.tipo == 'suelta')) {
          cur.forEach((p) => (p.tipo = 'caja'));
          i = j;
          continue;
        }
        if (!l.slice(j).some((x) => /^(?:dice|cita|nombre)$/.test(x.k))) return null;
      }
      /* «otra más», «una más» */
      /* «2 sueltas de Rosa» */
      if (q.k == 'suelta' && /^(?:edicion|botella)$/.test(sig(j)[0].k)) [q, j] = sig(j);
      const conDe = l.slice(i + 1, j).some((x) => x.k == 'de');
      const trasNum = l[i + 1] || { k: 'fin' };
      if (menos && q.k == 'edicion') {
        /* «todas de Oro menos una de Plata» */
        const cuales = piezas.filter((p) => !p.ed).slice(0, n);
        if (cuales.length < n) return null;
        cuales.forEach((p) => (p.ed = q.v));
        menos = false;
        i = j;
        continue;
      }
      /* «al doctor Arce Oro, a los otros dos Plata» */
      if (k == 'otra' && piezas.some((p) => p.nombrada && p.ed)) {
        const faltan = cajas().filter((p) => !p.ed);
        if (faltan.length == n && (!g || g.cerrado || g.dichos >= g.n || g.vaga)) {
          cur = faltan;
          deLista = false;
          continue;
        }
      }
      /* «3 de Plata… sí, 3 de Plata» */
      const u0 = piezas[piezas.length - 1];
      if (
        (previa.v == 'si' || (previa.k == ',' && (l[i - 2] || {}).v == 'si')) &&
        q.k == 'edicion' &&
        u0 &&
        u0.tipo == 'suelta' &&
        u0.ed == q.v &&
        piezas.filter((p) => p.ed == q.v).length == n
      ) {
        i = j;
        continue;
      }
      /* «hacen cajas con nombre y quiero 2, una…», «la caja con nombre se oye bien, dame una» */
      const soloNombrada =
        g && g.vaga && !g.plural && !g.eds.length && !g.textos.length && /^(?:con|dice|nombre|para|todas)$/.test(q.k);
      if (g && g.vaga && !g.dichos && k == 'num' && !g.para && soloNombrada) {
        /* «me gustó la caja de regalo, quiero una con Plata» */
        Object.assign(g, { vaga: false, n, plural: n > 1, pedido: true });
        continue;
      }
      if (g && g.vaga && !g.dichos && k == 'num' && !g.para && /^(?:num|fin|,|\.|y)$/.test(trasNum.k)) {
        g.vaga = false;
        g.n = n;
        g.plural = n > 1;
        g.pedido = true;
        sep = ':';
        continue;
      }
      /* «40 maestros», «con una comida»: tampoco */
      if (
        n > 6 &&
        k == 'num' &&
        trasNum.k == 'w' &&
        !M_RELLENO.test(trasNum.v) &&
        !M_GENTE.test(trasNum.v) &&
        /s$/.test(trasNum.v)
      ) {
        extra.push(trasNum.v);
        i++;
        continue;
      }
      /* «armando una canasta»: no es una pieza */
      if (
        n == 1 &&
        k == 'num' &&
        trasNum.k == 'w' &&
        !M_RELLENO.test(trasNum.v) &&
        !M_GENTE.test(trasNum.v) &&
        !(g && !g.cerrado)
      ) {
        extra.push(trasNum.v);
        i++;
        continue;
      }
      /* «una se llama Bertha y la otra Chela»: todavía no dice qué quiere para ellas */
      if (n == 1 && !g && !piezas.length && /^(?:llama|nombre)$/.test(q.k) && l.slice(j).some((x) => x.k == 'caja')) {
        nombresLibres.push({ dice: q.v, ed: null, lista: true });
        i = j;
        continue;
      }
      /* «mis tres hermanos», «los 3 cuñados»: son personas */
      if (
        k == 'num' &&
        trasNum.k == 'w' &&
        /^(?:gat|perr|mascot|mesas?$|carr|coch|dias?$|semanas?$|mes(?:es)?$|horas?$|minut|local|sucurs|tiend|hectare|casas?$)/.test(
          trasNum.v,
        )
      ) {
        i++; // «tengo 3 gatos»
        continue;
      }
      if (
        k == 'num' &&
        trasNum.k == 'w' &&
        !M_RELLENO.test(trasNum.v) &&
        /^(?:mis|los|las|sus|nuestr[oa]s|a|al|tengo)$/.test(previa.v)
      ) {
        recibe = n;
        i++;
        continue;
      }
      /* «quiero 3: dos Oro y una Plata», «tres cosas: …», «seis en total» */
      if (
        k == 'num' &&
        n > 1 &&
        (trasNum.k == ':' ||
          (/^(?:cosas|cositas|piezas|regalos)$/.test(trasNum.v) &&
            l.slice(i + 2, i + 4).some((x) => /^[:,]$/.test(x.k))) ||
          (trasNum.k == ',' && /^(?:num|todas)$/.test((l[i + 2] || {}).k) && !viendo && !g) ||
          (trasNum.k == 'en' && (l[i + 2] || {}).v == 'total'))
      ) {
        anuncio = n;
        i += trasNum.k == 'w' || trasNum.k == 'en' ? 1 : 0;
        continue;
      }
      if (k == 'num' && trasNum.k == 'num' && viendo && !g && !piezas.length) {
        /* «quiero 2, una que diga Yoli y otra que diga Mundo» */
        abre(viendo, n, false);
        g.plural = n > 1;
        sep = ':';
        continue;
      }
      /* «una para cada quien», «una cada uno» */
      if (n == 1 && trasNum.k == 'todas' && !trasNum.v) {
        i++;
        continue;
      }
      /* «Felipe y Salvador, una por cada uno» */
      if (n == 1 && trasNum.v == 'por' && (l[i + 2] || {}).k == 'todas' && (g || nombresLibres.length)) {
        i += 2;
        continue;
      }
      /* «el ingeniero Plata y los otros dos Oro» */
      if (
        k == 'otra' &&
        /^l/i.test(l[i].t) &&
        q.k == 'edicion' &&
        g &&
        !g.cerrado &&
        !g.dichos &&
        g.textos.length &&
        Math.max(g.n, recibe) > n
      )
        cierraGrupo();
      if (k == 'otra' && /^l/i.test(l[i].t) && q.k == 'edicion' && cajas().length > n && cajas().every((p) => p.dice)) {
        cajas()
          .slice(-n)
          .forEach((p) => (p.ed = q.v));
        porOrden = true;
        i = j;
        continue;
      }
      /* «los otros dos son Ricky y Vero» */
      if (n > 1 && q.k == 'nombre' && (l[j + 1] || {}).k != 'edicion') {
        i = j - 1;
        sep = ':';
        continue;
      }
      if (
        q.k == 'caja' ||
        q.k == 'pers' ||
        (q.k == 'regalo' && (/regalo/i.test(q.t) || g || viendo || conDe || /^s/i.test(q.t) || piezas.length))
      ) {
        if (k == 'num' && previa.k == 'con') return null;
        if (q.k != 'caja' && cabeEnGrupo(n) && (g.dichos || /^[:,.]$/.test(sep) || (g.n > n && !g.eds.length))) {
          /* «dos cajas: una de regalo y otra con nombre» */
          especifica(n);
          cur.forEach((p) => (p.tipo = q.k == 'pers' ? 'pers' : 'caja'));
        } else {
          const deEsas =
            q.k == 'caja' && viendo && /^es[ao]s?$/.test((l.slice(j + 1).find((x) => x.k != 'de') || {}).v);
          abre(q.k == 'pers' ? 'pers' : deEsas ? viendo : 'caja', n, false);
          g.plural = n > 1;
          /* «a cada matrimonio le quiero dar una caja» */
          if (n == 1 && repartir) g.vaga = g.plural = true;
          /* «una caja a cada quien» */
          const [cq, jq] = sig(j, /^(?:de|w|para|regalo|pers)$/);
          if (n == 1 && cq.k == 'todas' && !cq.v) {
            g.vaga = g.plural = true;
            if (l.slice(j, jq).some((x) => x.k == 'pers')) g.tipo = 'pers';
            j = jq;
          }
          reparteLibres();
        }
        i = j;
      } else if (q.k == 'botella') {
        if (previa.k == 'con') return null;
        const ultima = cur && cur.length == 1 ? cur[0] : piezas.length == 1 ? piezas[0] : null,
          sinE = ultima && ultima.sinNumero && ultima.ed && ultima.tipo == 'suelta' ? ultima : null;
        if (sinE && sig(j, /^(?:de|w|suelta)$/)[0].k != 'edicion') {
          /* «de la Rosa, dos botellas» */
          sinE.sinNumero = false;
          for (let z = 1; z < n; z++) piezas.push({ ...sinE });
          i = j;
          continue;
        }
        if (n > 1 && /^[:,.]$/.test((l[j + 1] || {}).k) && /^(?:num|otra)$/.test((l[j + 2] || {}).k) && !anuncio) {
          /* «10 botellas: 4 Plata, 4 Oro y el resto Rosa» */
          anuncio = n;
          i = j;
          continue;
        }
        cierraGrupo();
        cur = nueva('suelta', n, null);
        g = null;
        deLista = false;
        i = j;
      } else if (
        q.k == 'edicion' &&
        l[j - 1].k != 'con' &&
        !(
          g &&
          !g.cerrado &&
          g.tipo != 'suelta' &&
          previa.k != 'botella' &&
          n < g.n &&
          lasDeTodas(i) + (g.dadas || 0) == g.n &&
          g.n > 1 &&
          (g.dichos >= g.n || g.textos.length)
        )
      ) {
        const u = piezas[piezas.length - 1];
        if (
          (cabeEnGrupo(n) &&
            (g.dichos ||
              (/^(?:para|dice|nombre|llama)$/.test(sig(j)[0].k) && !g.eds.length) ||
              (/^[:,.]$/.test(sep) && !(g.eds.length && sep != ':')))) ||
          (k == 'otra' &&
            (g ? g.tipo != 'suelta' && !(sig(j)[0].k == 'suelta') : u && u.tipo != 'suelta') &&
            conDe &&
            false)
        )
          especifica(n);
        else {
          cierraGrupo();
          g = null;
          cur = nueva('suelta', n, null);
          deLista = false;
        }
        i = j - 1;
      } else if (/^(?:para|con|cita|dice|nombre|fin|,|\.|y|todas|suelta|en|por|misma|ella|edicion)$/.test(q.k)) {
        /* «una para cada quien»: reparte, no suma */
        const [r] = q.k == 'para' ? sig(j) : [{}];
        if (r.k == 'todas') {
          i = l.indexOf(r);
          continue;
        }
        if (q.k == 'suelta' || /^(?:fin|,|\.|y|por)$/.test(q.k)) {
          /* un número solo: «Van a ser ocho: …», «quiero 2» */
          const u = cur && cur.length == 1 && cur[0].sinNumero ? cur[0] : null;
          if (u && u.ed && (k == 'num' || v > 1)) {
            /* «la Rosa, una», «Oro, 2» */
            u.sinNumero = false;
            for (let z = 1; z < n; z++) piezas.push({ ...u });
            continue;
          }
          if (!viendo || piezas.length || g) return null;
          abre(viendo, n, false);
          g.soloNumero = true;
          g.plural = n > 1;
          continue;
        }
        if (
          !especifica(
            n,
            false,
            q.k == 'con' || q.k == 'edicion' ? 'con' : /^(?:dice|cita|nombre|para)$/.test(q.k) ? 'dice' : '',
          )
        )
          return null;
      } else return null;
      sep = '';
    } else if (k == 'caja') {
      const resto = l.slice(i + 1);
      if (/^(?:en|con)$/.test(previa.k) && cur && cur.length && cur.every((p) => p.tipo == 'suelta')) {
        const a =
          sig(i)[0].k == 'todas' || (l[i - 2] || {}).k == 'todas' ? piezas.filter((p) => p.tipo == 'suelta') : cur;
        a.forEach((p) => (p.tipo = 'caja'));
        cur = a;
      } else if (previa.k == 'en' && !g && !nombresLibres.length && !textoLibre) return null;
      else if (/^(?:num|otra)$/.test((l[i + 1] || {}).k) && !/^(?:de|con|para)$/.test((l[i + 2] || {}).k)) return null;
      else if (g && !g.cerrado && g.vaga && !g.nombrado && !g.dichos) {
        g.nombrado = true; // «así quiero que diga la caja»
        g.plural = g.plural || !!v;
      } else if (
        /* «… cajas grabadas las tres», «lo que va en la caja» */
        piezas.length &&
        previa.k != 'y' &&
        !resto.some((q) => /^(?:edicion|nombre|dice|cita|num|otra)$/.test(q.k))
      ) {
        if (resto.some((q) => q.k == 'pers') || (g && g.tipo == 'pers')) cajas().forEach((p) => (p.tipo = 'pers'));
      } else if (g && !g.cerrado && !g.dichos && (sep == '' || previa.k == 'todas') && !g.vaga) return null;
      else {
        abre('caja', 1, true);
        g.nombrado = true;
        g.plural = !!v || repartir;
        const [cq, jq] = sig(i, /^(?:de|w|para|pers)$/);
        if (cq.k == 'todas' && !cq.v) {
          g.plural = true;
          if (l.slice(i, jq).some((q) => q.k == 'pers')) g.tipo = 'pers';
          i = jq;
        }
        reparteLibres();
        if (nombresLibres.length) {
          if (nombresLibres.length == 1 && !v) g.textos.push(nombresLibres[0].dice);
          else {
            nombresLibres.forEach((p) => {
              g.dichos++;
              piezas.push({ ...p, tipo: 'pers', g });
            });
          }
          nombresLibres = [];
        }
      }
      sep = '';
    } else if (k == 'pers' || k == 'regalo') {
      const tipo = k == 'pers' ? 'pers' : 'caja';
      if (/cada\s/i.test(l[i].t) && g && (g.vaga || g.n == 1) && !g.dichos) g.vaga = g.plural = true; // «con nombre para cada uno»
      if (
        /^(?:y|,|\.)$/.test(sep) &&
        /^(?:la|las)$/.test(previa.v) &&
        ((g && !g.cerrado && (g.eds.length || g.textos.length || g.tipo != tipo)) || (!g && piezas.length))
      ) {
        /* «la de regalo con Oro y la de nombre con Plata» */
        abre(tipo, 1, true);
        g.nombrado = true;
        sep = '';
        continue;
      }
      if (v == 'mismo') mismo = true;
      /* «para Ana y Luis, con sus nombres» */
      if (k == 'pers' && g && !g.cerrado) {
        if (g.para && !g.textos.length && !g.dichos) g.textos.push(g.para);
        piezas
          .filter((p) => p.g == g && p.para && !p.dice)
          .forEach((p) => Object.assign(p, { dice: p.para, tipo: 'pers' }));
        if (g.soloPara) {
          g.soloPara = false;
          g.tipo = 'pers';
          continue;
        }
      }
      if (cur && cur.length && !(g && !g.cerrado && !g.dichos)) {
        if (cur.every((p) => p.tipo == 'suelta') && k == 'pers') return null;
        if (k == 'pers' && (previa.k == 'todas' || ((l[i + 1] || {}).k == 'todas' && cajas().length > 1)))
          cajas().forEach((p) => {
            p.tipo = 'pers';
            if (!p.dice && p.para) p.dice = p.para;
          });
        else if (k == 'pers' || cur.every((p) => !p.dice)) cur.forEach((p) => p.tipo != 'suelta' && (p.tipo = tipo));
      } else if (g) g.tipo = tipo;
      else {
        /* «Denisse, Orlando y Ariadna. Cada caja con su nombre» */
        if (k == 'pers' && nombresLibres.length > 1) {
          g = { tipo, n: nombresLibres.length, vaga: false, eds: [], textos: [], dichos: nombresLibres.length };
          nombresLibres.forEach((q) => piezas.push({ ...q, tipo, g }));
          nombresLibres = [];
          sep = '';
          continue;
        }
        /* «la personalizada con Oro», «grabada con Plata» */
        abre(tipo, 1, true);
        g.plural = previa.k == 'todas' || (/s$/i.test(l[i].t) && !/^con/i.test(l[i].t));
        if (nombresLibres.length == 1) g.textos.push(nombresLibres.pop().dice);
      }
      sep = '';
    } else if (k == 'edicion') {
      const suelta = piezas.filter((p) => p.tipo == 'suelta' && p.ed == v);
      if (/^(?:la|las)$/.test(previa.v) && suelta.length && sig(i)[0].k == 'en') {
        cur = suelta; // «2 Oro y 1 Plata, la Plata va en caja»
        g = null;
        sep = '';
        continue;
      }
      /* «que lleven Oro, Plata y Oro Rosa, en ese orden» */
      const eds = [v];
      let fin = i;
      while (
        /^(?:,|y)$/.test((l[fin + 1] || {}).k) &&
        ((l[fin + 2] || {}).k == 'edicion' ||
          ((l[fin + 1] || {}).k == ',' && (l[fin + 2] || {}).k == 'y' && (l[fin + 3] || {}).k == 'edicion'))
      ) {
        fin += l[fin + 2].k == 'edicion' ? 2 : 3;
        eds.push(l[fin].v);
      }
      const sinEd = g && g.dichos ? piezas.filter((p) => p.g == g && !p.ed) : [];
      if (eds.length > 1 && sinEd.length == eds.length && !cur?.some((p) => p.ed)) {
        sinEd.forEach((p, z) => (p.ed = eds[z]));
        i = fin;
        continue;
      }
      const [nx, jx] = sig(i);
      /* «con Plata la de él, con Rosa la de ella»; «Oro para los dos» */
      if (
        cajas().length > 1 &&
        cajas().every((p) => p.dice || p.para) &&
        (nx.k == 'orden' || nx.k == 'ella') &&
        !/^[,.y]$/.test((l[i + 1] || {}).k)
      ) {
        edPara = v;
        sep = '';
        continue;
      }
      if (nx.k == 'para' && sig(jx)[0].k == 'todas') {
        general = v;
        i = sig(jx)[1];
        continue;
      }
      if (sig(i)[0].k == 'suelta' && g && !g.cerrado) {
        cierraGrupo();
        g = null;
        cur = nueva('suelta', 1, null);
        cur[0].sinNumero = true;
        daEdicion(v);
        sep = '';
        continue;
      }
      if (previa.k == 'todas' || (previa.k == 'con' && l[i - 2] && l[i - 2].k == 'todas') || general == 'espera') {
        general = v;
        ultimaEd = v;
      } else if (cur && cur.length) {
        /* «dos de Oro y Plata»: no se sabe */
        if (cur.every((p) => p.ed) && cur[0].tipo == 'suelta' && !cur[0].nombrada) {
          if ((sep == '' && previa.k != 'con') || cur.length > 1) return null;
          cur = nueva('suelta', 1, null);
          cur[0].sinNumero = true;
        }
        daEdicion(v);
      } else if (nombresLibres.length && !g) {
        nombresLibres.filter((p) => !p.ed).forEach((p) => (p.ed = v));
      } else if (g && !g.cerrado) {
        if (previa.k == 'y' && !g.eds.length && !g.textos.length && g.tipo != 'pers') return null;
        daEdicion(v);
      } else if (antesDe(i).k == 'con' && !piezas.length && !edLibre) edLibre = v;
      else {
        cur = nueva('suelta', 1, null);
        cur[0].sinNumero = true;
        daEdicion(v);
      }
      sep = '';
    } else if (k == 'todas') {
      const [q, j] = sig(i, /^(?:de|w|con|,)$/);
      const u = l[i - 1];
      if (/resto|dem[aá]s/i.test(l[i].t) && anuncio && q.k == 'edicion' && !g) {
        const faltan = anuncio - piezas.length;
        if (faltan < 1) return null;
        cur = nueva('suelta', faltan, null);
        cur.forEach((p) => (p.ed = q.v));
        ultimaEd = q.v;
        i = j;
        continue;
      }
      if (v > 1 && g && g.vaga && g.plural && !g.dichos && !recibe && !g.textos.length) recibe = v; // «una para cada uno, con Plata las dos»
      if (!v && !g && !piezas.length) repartir = true;
      if (v && !g && !piezas.length && q.k != 'edicion') {
        recibe = v; // «los dos toman mezcal»
        continue;
      }
      if (q.k == 'edicion') {
        general = q.v;
        ultimaEd = q.v;
        i = j;
      } else if (u && u.k == 'edicion') general = u.v;
      else if (u && /^[,.y]$/.test(u.k) && l[i - 2] && l[i - 2].k == 'edicion' && q.k == 'fin') general = l[i - 2].v;
      else if (q.k == 'dice' || q.k == 'cita') {
        if (!g || g.dichos) return null;
        g.textos.push(q.v);
        mismo = true;
        i = j;
      }
      sep = '';
    } else if (k == 'llama' && viendo != 'pers' && !l.some((x) => x.k == 'pers' || x.k == 'dice')) {
      /* «una caja para mi suegra, se llama Lola»: dice de quién es, no que la quiera grabada */
      if (cur && cur.length) cur.forEach((p) => (p.para = v));
      else if (g) g.para = v;
      else return null;
      sep = '';
    } else if (k == 'cita' || k == 'dice' || k == 'llama') {
      if (k == 'cita' && g && !g.dichos) g.citado = true;
      daTexto(v);
      sep = '';
    } else if (k == 'nombre') {
      /* «al doctor Arce», de «Dr. Humberto Arce» */
      const suyo = piezas.filter(
        (p) =>
          p.dice &&
          limpia(v).length > 3 &&
          limpia(p.dice) != limpia(v) &&
          ` ${limpia(p.dice)} `.includes(` ${limpia(v)} `),
      );
      const igual = piezas.filter((p) => p.dice && limpia(p.dice) == limpia(v)),
        conocida = igual.length || suyo.length != 1 || g?.dichos < g?.n ? igual : suyo;
      const tras = l[i - 2] || { k: '' };
      const vacia = cur && cur.length && !cur[0].dice && !cur[0].para;
      if ((l[i + 1] || {}).k == 'otra' && g && !vacia && !/^l/i.test(l[i + 1].t)) {
        /* «… y para su esposo Tomás otra» */
        if (!especifica(1, false, 'dice')) return null;
        cur.forEach((p) => ((p.dice = v), (p.suave = true)));
        i++;
        continue;
      }
      if (mismo && g && !g.dichos && !g.textos.length) g.textos.push(v);
      else if (
        g &&
        !g.cerrado &&
        !g.dichos &&
        ((g.n == 1 && !g.plural) || mismo) &&
        g.textos.length == 1 &&
        previa.k == 'y' &&
        tras.k == 'nombre'
      ) {
        g.textos[0] += ` y ${v}`; // «una caja para Ana y Beto»: es de los dos
      } else if (conocida.length) {
        cur =
          previa.k == 'y' && tras.k == 'nombre' && cur && cur.every((p) => p.nombrada)
            ? [...cur, ...conocida]
            : conocida;
        cur.forEach((p) => (p.nombrada = true));
        if (edPara) {
          cur.forEach((p) => (p.ed = edPara));
          edPara = null;
        }
        deLista = previa.k == 'y' && l[i - 2] && l[i - 2].k == 'nombre';
        if (deLista) cur.forEach((p) => (p.lista = true));
      } else if (!g && !piezas.length) nombresLibres.push({ dice: v, ed: null, lista: true, para: previa.k == 'para' });
      else if (
        cur &&
        cur.length &&
        !cur.some((p) => p.dice || p.para) &&
        cur[0].tipo != 'suelta' &&
        /^(?:para|pers|w|num|otra|con|de|:|,)$/.test(previa.k)
      ) {
        if (cur[0].tipo == 'pers' || previa.k == 'pers' || !/^(?:para|w)$/.test(previa.k))
          cur.forEach((p) => ((p.dice = v), (p.suave = previa.k == 'para')));
        else cur.forEach((p) => (p.para = v));
      } else if (g && !g.cerrado && !g.dichos && !g.vaga && g.n == 1) {
        if (g.tipo == 'pers') {
          if (g.textos.length) return null;
          g.textos.push(v);
          g.suave = previa.k == 'para';
        } else g.para = v;
      } else if (g && (cabeEnGrupo(1) || (g.vaga && !g.plural && !g.dichos))) {
        if (g.vaga && !g.plural) {
          if (g.textos.length) return null;
          else {
            if (g.tipo == 'pers') {
              g.textos.push(v);
              g.suave = previa.k == 'para';
            } else g.para = v;
            sep = '';
            continue;
          }
        }
        especifica(1, true);
        /* «3 cajas para Ana, Luis y Beto»: dice para quién son; «3 cajas: Ana, Luis y Beto», qué llevan */
        const tieneEd = /^(?:con|edicion)$/.test((l[i + 1] || {}).k);
        if (g.tipo == 'caja' && !g.dichos_ && (previa.k == 'para' || tieneEd)) g.soloPara = true;
        g.dichos_ = true;
        if (g.soloPara) cur[0].para = v;
        else Object.assign(cur[0], { dice: v, tipo: 'pers' });
      } else if (g && g.incompleto) return null;
      else if (!/^(?:para|w)$/.test(previa.k)) return null;
      else extra.push(v);
      sep = '';
    } else if (k == 'orden' || k == 'ella') {
      if (
        (nombresLibres.length > 1 || (nombresLibres.length && porElYElla)) &&
        /^(?:la de )?(?:el|ella)$/.test(limpia(l[i].t))
      ) {
        porElYElla = true;
        /* «mi suegro Teófilo y mi suegra Odilia…: una para él y una para ella» */
        const [suyo] = porGenero(nombresLibres, k == 'ella', (p) => p.dice);
        if (!suyo) return null;
        nombresLibres = nombresLibres.filter((p) => p != suyo);
        daTexto(suyo.dice);
        continue;
      }
      if (g && !g.cerrado && g.n > 1 && !g.vaga && !g.dichos) {
        g.dichos = 0;
        cierraGrupo();
        g.cerrado = true;
      }
      const cs = cajas().length ? cajas() : [];
      if (k == 'ella' && g && !g.cerrado && !g.dichos && g.n == 1) {
        cur = null; // «una caja con el nombre Abril, esa con Oro»
        continue;
      }
      const suyas = /^(?:la de )?(?:el|ella)$/.test(limpia(l[i].t))
        ? porGenero(cs, k == 'ella', (p) => p.dice || p.para || '')
        : [];
      const c =
        suyas[0] ||
        (k == 'ella' ? cs[cs.length - 1] || (g && !g.dichos ? null : undefined) : v < 0 ? cs[cs.length - 1] : cs[v]);
      if (c === undefined) return null;
      if (c) {
        cur = [c];
        c.nombrada = true;
        if (edPara) {
          c.ed = edPara;
          edPara = null;
        }
      }
      deLista = false;
    } else if (k == 'suelta') {
      if (!cur || !cur.length || cur.some((p) => p.tipo != 'suelta')) {
        const [q] = sig(i);
        if (!/^(?:botella|edicion)$/.test(q.k)) return null;
      }
      g = null;
    } else if (k == 'misma') {
      if ((l[i + 1] || {}).k == 'edicion') continue; // «con la misma Rosa»
      if (!ultimaEd) return null;
      if (!cur && !g) return null;
      daEdicion(ultimaEd);
    } else if (k == 'menos') menos = true;
    else if (k == 'mitad') {
      const base = [...piezas].reverse().find((p) => p.tipo == 'suelta' && !(cur && cur.includes(p) && p.sinNumero));
      if (!g && base) {
        /* «de Oro cuatro y de Plata la mitad» */
        const cuantas = piezas.filter((p) => p.tipo == 'suelta' && p.ed == base.ed).length / 2;
        if (cuantas % 1) return null;
        if (cur && cur.length == 1 && cur[0].sinNumero) {
          cur[0].sinNumero = false;
          for (let z = 1; z < cuantas; z++) piezas.push({ ...cur[0] });
        } else {
          cur = nueva('suelta', cuantas, null);
        }
        continue;
      }
      const de = g && !g.cerrado && !g.vaga && g.n % 2 == 0 ? g.n / 2 : 0;
      if (!de || !especifica(de, false, 'con')) return null;
    } else if (k == 'doble') {
      if (!cur || cur.length != 1 || !cur[0].sinNumero) return null;
      const otras = piezas.filter((p) => p.tipo == 'suelta' && p != cur[0]);
      const base = otras.filter((p) => p.ed == (otras[otras.length - 1] || {}).ed).length;
      if (!base) return null;
      cur[0].sinNumero = false;
      for (let z = 1; z < 2 * base; z++) piezas.push({ ...cur[0] });
    } else if (k == 'por') {
      const u = cur && cur.length ? cur : null;
      if (u) {
        const p = u[u.length - 1];
        p.sinNumero = false;
        for (let z = 1; z < v; z++) piezas.push({ ...p });
      } else if (g && !g.dichos && g.n == 1) g.n = v;
      else return null;
      if (g && !u) g.vaga = false;
    } else if (k == 'botella') {
      /* «botella de Plata» sola es una; «con botella de Oro» habla de la caja */
      const [q, j] = sig(i, /^(?:de|w|con|suelta|,|\?)$/);
      if (q.k != 'edicion') {
        if (piezas.length || g || !/^bot/i.test(l[i].t)) continue;
        return null;
      }
      const sola = l.slice(i, j + 2).some((x) => x.k == 'suelta');
      const deCaja =
        !sola &&
        (antesDe(i).k == 'con' ||
          (cur && cur.length && cur[0].tipo != 'suelta' && !cur[0].ed) ||
          (g && !g.cerrado && !g.eds.length && !(g.dichos && cur && cur.every((p) => p.ed))));
      if (!deCaja || (!g && !cur)) {
        cierraGrupo();
        g = null;
        cur = nueva('suelta', 1, null);
        cur[0].sinNumero = true;
        if (v) return null;
      }
      i = j - 1;
    } else if (k == 'para') {
      /* «para mis 3 hermanos», «para mi suegra Lola» */
      let j = i + 1;
      while (
        l[j] &&
        (l[j].k == 'w' ||
          l[j].k == 'de' ||
          (l[j].k == 'num' &&
            l[j + 1] &&
            l[j + 1].k == 'w' &&
            (!M_RELLENO.test(l[j + 1].v) || M_GENTE.test(l[j + 1].v))) ||
          (l[j].k == 'todas' && l[j].v))
      ) {
        if ((l[j].k == 'num' || l[j].k == 'todas') && l[j].v > 1) recibe = l[j].v;
        /* «para el viernes y una para mí» */
        j++;
      }
      if (recibe && g && !g.vaga && g.n > 1 && g.n != recibe) recibe = 0;
      l[j - 1] = { ...l[j - 1], k: 'para' };
      i = j - 1;
    } else if (k == 'w' && v == 'cada') return null;
    else if (k == 'w' && piezas.some((p) => p.dice && limpia(p.dice) == v)) {
      /* «las de novio con Oro» */
      cur = piezas.filter((p) => p.dice && limpia(p.dice) == v);
      cur.forEach((p) => (p.nombrada = true));
      deLista = false;
    } else if (k == 'w' && !M_RELLENO.test(v)) extra.push(v);
    else if (k == 'nada') continue;
  }
  if (falla || l.some((x) => x.k == 'w' && /^\d+$/.test(x.v))) return null;
  cierraGrupo();
  /* «agrega otra que diga Luis»: con la misma botella que la anterior */
  const u = Pedido.cajas[Pedido.cajas.length - 1];
  if (
    l.some((x) => x.k == 'otra') &&
    !l.some((x) => /^(?:num|edicion|regalo)$/.test(x.k)) &&
    piezas.length == 1 &&
    !piezas[0].ed &&
    u &&
    u.botella
  )
    Object.assign(piezas[0], { ed: u.botella });
  if (edLibre) {
    if (piezas.length) return null;
    nueva('suelta', 1, null).forEach((p) => Object.assign(p, { ed: edLibre, sinNumero: true }));
  }
  if (falla || nombresLibres.length || textoLibre || !piezas.length || general == 'espera') return null;
  for (const p of piezas) {
    if (!p.ed && p.base) p.ed = p.base;
    if (!p.ed && general) p.ed = general;
    if (p.dice) p.tipo = 'pers';
    if (p.tipo == 'suelta' && !p.ed) return null;
    if (p.dice)
      p.dice = limpiaGrabado(p.dice)
        .texto.replace(/\p{Extended_Pictographic}|\ufe0f/gu, '')
        .trim();
    if (p.dice && !/\p{Lu}/u.test(p.dice)) p.dice = pareceNombre(p.dice) == 'si' ? titulo(p.dice) : p.dice;
    if (p.dice && (p.dice.length > 45 || NO_SE_GRABA.test(limpia(p.dice)))) return null;
  }
  /* «la botella de Oro para mí y la caja con nombre Itzel»: si una es clara, todas */
  const dudoso =
    porOrden ||
    (piezas.some((p) => p.tipo == 'suelta' && p.sinNumero) && piezas.some((p) => p.tipo != 'suelta' && !p.ed));
  if (piezas.some((p) => !p.sinNumero)) piezas.forEach((p) => (p.sinNumero = false));
  if ((anuncio && anuncio != piezas.length) || piezas.length > TOPE) return null;
  const renglones = [];
  for (const p of piezas) {
    const u = renglones[renglones.length - 1],
      id = p.tipo == 'suelta' ? p.ed : p.tipo;
    if (u && u.id == id && (p.tipo == 'suelta' || (!!u.botellas.length == !!p.ed && !!u.textos.length == !!p.dice))) {
      u.n++;
    } else renglones.push({ id, n: 1, claro: !p.sinNumero, quita: false, mas: false, botellas: [], textos: [] });
    const r = renglones[renglones.length - 1];
    if (p.tipo != 'suelta') {
      if (p.ed) r.botellas.push(p.ed);
      if (p.dice) r.textos.push(p.dice);
    }
  }
  const cabeza =
    l.some((x) => /^(?:num|otra|caja|botella)$/.test(x.k)) ||
    (l.some((x) => /^(?:pers|regalo)$/.test(x.k)) && piezas.some((p) => p.ed && p.tipo != 'suelta'));
  return { renglones, piezas, extra, cabeza, dudoso, preguntando: !pidio && /\?\s*$/.test(t) };
}
const NO_SE_GRABA =
  /^(?:un|una|uno|otra|otro|el|la|los|las|que|con|sin|mi|su|las dos|las tres|ambas|todas|nombre|si|no|algo|eso|esto)$/;

/* las piezas, dichas con todo: «2 × Caja personalizada: «Ana» con Plata y «Luis» con Oro Rosa» */
function describe(piezas) {
  const partes = METAL.map((k) => [k, piezas.filter((p) => p.tipo == 'suelta' && p.ed == k).length])
    .filter(([, n]) => n)
    .map(([k, n]) => `${n} × ${producto(k).n}`);
  for (const tipo of ['caja', 'pers']) {
    const l = piezas.filter((p) => p.tipo == tipo);
    if (!l.length) continue;
    const eds = [...new Set(l.map((p) => p.ed || ''))],
      textos = [...new Set(l.map((p) => p.dice || ''))],
      unaEd = eds.length == 1 && eds[0] ? ` con ${producto(eds[0]).n}` : '';
    let detalle = unaEd;
    if (textos.length > 1 && eds.length > 1)
      detalle = `: ${juntaY(l.map((p) => `${p.dice ? `«${p.dice}»` : 'otra'}${p.ed ? ` con ${producto(p.ed).n}` : ''}`))}`;
    else {
      if (textos.length > 1) detalle += `: ${juntaY(l.filter((p) => p.dice).map((p) => `«${p.dice}»`))}`;
      else if (textos[0])
        detalle += `: «${textos[0]}»${l.length > 1 ? (l.length > 2 ? ' en todas' : ' en las dos') : ''}`;
      if (eds.length > 1)
        detalle += ` (${juntaY(eds.map((k) => `${l.filter((p) => (p.ed || '') == k).length} ${k ? `con ${producto(k).n}` : 'por elegir'}`))})`;
    }
    partes.push(`${l.length} × ${producto(tipo).n}${detalle}`);
  }
  return juntaY(partes);
}

/* ya lleva algo: ¿la frase suma algo completo, o habla de lo que ya lleva? */
function esSuma(orig, m) {
  if (/(?<!\p{L})cajas?\s+(?:de\s+regalo\s+)?a\s+(?:una|la|las|ambas|todas|esa)(?!\p{L})/iu.test(orig)) return false; // «agrega caja a una»
  if (
    /^\s*(?:y\s+)?(?:a\s+|en\s+|con\s+)?l[ao]s?\s+(?:otr|de|del|que|personali|caja|primer|segund|[uú]ltim)/iu.test(orig)
  )
    return false;
  const expresa =
    /(?<!\p{L})(?:agr[eé]ga|s[uú]ma|a[ñn][aá]de|incl[uú]|falt[oó]|se\s+me\s+(?:pas|olvid)|tambi[eé]n|tmb|adem[aá]s|aparte|m[aá]ndame|ponme|quiero|dame|otr[ao]s?\s+(?:caja|botella))/iu.test(
      orig,
    );
  const cajas = m.piezas.filter((q) => q.tipo != 'suelta');
  /* le faltan botellas o nombres y contesta «una con Oro y otra con Plata» */
  if (!expresa && (Pedido.sinBotella().length || Pedido.cajas.some((c) => c.tipo == 'pers' && !c.texto))) return false;
  if (!expresa && cajas.some((q) => q.dice) && Pedido.cajas.some((c) => !c.texto)) return false;
  /* botellas sueltas a secas: las lee la lectura general, que sabe de «2 más» y «otra» */
  if (!cajas.length) return !!Pedido.cajas.length && !Pedido.sinBotella().length && !/(?<!\p{L})otr[ao]/iu.test(orig);
  return expresa || /^\s*(?:y|otr[ao]|una?|dos|tres|\d+)\s/iu.test(orig);
}
