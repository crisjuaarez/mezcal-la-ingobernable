/* ───────── 8f. Lector: el pedido como lista de cosas ─────────
   Segunda lectura, independiente de las demás reglas. Convierte la frase en fichas (cuántas, qué, con cuál, qué dice, para quién,
   qué se le hace), arma con ellas las cosas de las que habla y las aplica sobre el pedido:
     · «dos cajas, una con Plata y otra que diga Ana»: cosas nuevas;
     · «la de mi suegra», «la segunda», «una de las de Plata»: cosas que ya lleva;
     · quita, vuelve a poner, mejor, que sean, otra igual: qué hacer con ellas.
   No escribe en el pedido: devuelve cómo quedaría y qué tanto de la frase entendió. brava.js compara esta lectura con la otra. */
const Lector = (() => {
  const AFINA = Object.fromEntries(
    `kiero:quiero kero:quiero qiero:quiero quero:quiero qro:quiero d:de q:que k:que ke:que qe:que x:por pa:para p:para pal:para+el
     xfa:porfa xfis:porfa pls:porfa plis:porfa porfis:porfa porfaa:porfa porfaaa:porfa tmb:tambien tbn:tambien tb:tambien tmbn:tambien tambn:tambien
     i:y rrosa:rosa rosas:rosa rosita:rosa rositas:rosa roza:rosa rosada:rosa rosado:rosa oros:oro orito:oro doradas:oro dorada:oro dorado:oro doradita:oro
     plat:plata platas:plata platita:plata platitas:plata plateada:plata plateadas:plata plateadita:plata plateado:plata
     kaja:caja kajas:caja caj:caja cajas:caja cajita:caja cajitas:caja cajota:caja estuche:caja estuches:caja
     voteya:botella voteyas:botella botellas:botella botellita:botella botellitas:botella bot:botella bots:botella boteya:botella boteyas:botella
     regalito:regalo regalos:regalo rega:regalo reg:regalo personalizadas:personalizada personalisada:personalizada perso:personalizada pers:personalizada personalizad:personalizada personalizado:personalizada personalizados:personalizada
     grabada:personalizada grabadas:personalizada nomas:solo namas:solo nomaz:solo solamente:solo unicamente:solo unas:una unos:una uno:una un:una
     kita:quita kitale:quitale kitame:quitame kitala:quitala kitalas:quitalas aser:hacer aki:aqui pero:pero aparte:aparte
     normales:normal sencillas:normal sencilla:normal nombres:nombre sueltas:suelta solas:suelta otros:otras otro:otra segundo:segunda primero:primera tercero:tercera ultimo:ultima
     apa:papa ama:mama papi:papa mami:mama jefecita:jefa jefita:jefa jefito:jefe jefesita:jefa textos:texto leyendas:leyenda frases:frase apellidos:apellido abuelito:abuelo abuelita:abuela hermanita:hermana hermanito:hermano hijita:hija hijito:hijo amiguita:amiga padrecito:padre madrinas:madrina padrinos:padrino inge:ingeniero lic:licenciado licenciada:licenciado ing:ingeniero dr:doctor dra:doctora mtro:maestro mtra:maestra prof:profesor sr:senor sra:senora señito:senora`
      .split(/\s+/)
      .filter(Boolean)
      .map((x) => x.split(':')),
  );
  const NUM = {
    una: 1,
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
  const GENTE =
    'mama|papa|esposa|esposo|novia|novio|hija|hijo|hijos|hijas|hermana|hermano|hermanos|hermanas|abuela|abuelo|abuelos|suegra|suegro|suegros|tia|tio|tios|tias|prima|primo|primos|primas|cunada|cunado|compadre|compadres|comadre|comadres|jefe|jefa|amiga|amigo|amigas|amigos|vecina|vecino|socio|socia|socios|padrino|madrina|nieta|nieto|yerno|nuera|maestro|maestra|profe|profesor|doctor|doctora|licenciado|ingeniero|senor|senora|senores|patron|patrona|cliente|clientes|padre|cura|capitan|teniente|coach|vieja|viejo|morra|carnal|carnala|companero|companera|dueno|duena|director|directora|contadora|contador|secretaria|gerente|ahijado|ahijada|bebe|nina|nino|equipo|empresa|oficina';
  /* [ficha, cómo se dice]. Gana la primera que encaje */
  const REGLAS = [
    ['cita', '"[^"]+"'],
    ['fin', '[.;!?¿¡|]+'],
    ['coma', '[,:()/+-]'],
    ['nada', `(?:ya )?(?:dijo|decidio|escogio|prefirio|quiso|eligio) (?:que )?(?:mi|la|el|su) (?:${GENTE})`],
    ['unayuna', '(?:una|1) y (?:una|1)(?! (?:de|con|en|oro|plata|rosa|cajas?|botellas?|personal\\w*)(?= |$))'],
    ['encaja', '(?:una caja|cajas?|su caja) (?:con|para|a|por) cada (?:una|botella)(?: de ellas)?'],
    [
      'cadauna',
      '(?:una|dos|tres|cuatro|cinco|\\d{1,2}) (?:botella )?(?:de cada(?: (?:una|edicion|tipo|color|sabor|mezcal|botella))?|con cada (?:una|edicion|tipo|color|sabor|mezcal|botella))',
    ],
    [
      'nada',
      '(?:como (?:ya )?(?:le |te |les )?(?:dije|decia|pedi|habia dicho|habia pedido)(?: (?:primero|primera|antes|al principio|desde el principio))?|(?:el |la )?otr[oa]s? (?:dia|minuto|momento|momentito|rato|ratito|pedido|vez|cosa|pregunta|duda|semana|mes|ano|lado|numero|tienda|marca|mezcal)s?|dos que tres|(?:una|dos|tres|cinco|\\d+) (?:segunda|segundos|minutos?|dias?|horas?|semanas?|mes|meses|anos?|momentos?|ratos?)|ni una?(?: mas)?|dej\\w+ como estan?|(?:una|dos|tres|cuatro|varias|\\d) cosas?|otra cosa|otra vez|una cosa|una pregunta|una duda|una disculpa|una correccion|un favor|una favor|una consulta|todo el|toda la|todos los|que tal|que onda|que rollo|que hubo|a ver|no manches|no mms|la verdad|por favor|por cierto|de hecho|de una vez|de todos modos|a lo mejor|para llevar|en total|en cuanto|por ahora|si se puede|de preferencia|lo que pasa(?: es)?|es que|sabes que|la neta|de verdad|con permiso|a nombre mio|por mi parte|con envio|mas envio|que va|va que va|sale y vale)',
    ],
    [
      'nada',
      '(?:a |en |que )?ningun[oa]? (?:de (?:ellas|las cajas) )?(?:le |les )?(?:pong\\w*|llev\\w+|va|vaya|dig\\w+|quiero) ?(?:con |el |ningun |su |nada de )*(?:nombres?|letras|texto|grabado|nada)?',
    ],
    ['fija', '(?:es )?al contrario(?= ?[,:])'],
    [
      'sinnombre',
      '(?:(?:la |de )+1800|(?:de )?regalo normal|sin (?:nada|nombre|grabar|letras|texto|personalizar|grabado)(?: de nada)?|normal|sencilla|(?:que )?no (?:diga|lleve) nada|solo de regalo|de regalo)',
    ],
    [
      'llevanombre',
      '(?:(?:la |de )+2100|con nombre grabado|(?:la|las) que (?:si )?(?:lleva|llevan|trae|traen|tiene|tienen|va con|van con) (?:el |su |un )?nombre|(?:tipo |modelo )?personalizada|con (?:el |su |un )?nombre personalizado)',
    ],
    ['regalo', 'regalo'],
    [
      'dijo',
      '(?:me )?(?:dice|dicen|dijo|dijeron) (?:que|q)(?= (?:(?:la|el|las|los) (?:quier\\w+|prefier\\w+|oro|plata|rosa|de|caja|botella|no|mejor)|mejor|siempre|ya|no|si|prefier\\w+|quier\\w+)(?= |$))',
    ],
    [
      'vuelve',
      '(?:(?:siempre )?si (?:deja|pon|agrega|manda|quier)\\w*l[ao]s?|(?:vuelv\\w+|regres\\w+|devuelv\\w+) a (?:poner|agregar|meter|incluir|anotar)(?:me)?(?:l[ao]s?)?|regres[ae](?:me|le)?(?:l[ao]s?)?|devuelve(?:me)?(?:l[ao]s?)?|(?:pon(?:me)?|agrega(?:me)?)l[ao]s? (?:otra vez|de nuevo|de regreso|de vuelta)|(?:como|igual que) (?:estaban?|antes|al principio)|siempre si(?= ?(?:$|[,.;!]|vuelv|regres)))',
    ],
    [
      'quitala',
      '(?:(?:quit|borr|cancel|elimin|retir|sac|olvid)[ae]n?(?:me|te)?l[ao]s?|(?:ya )?no la (?:quiero|quieren)|ya no (?:la |las )?(?:quiero|va|van|viene|vienen|quiere|quieren|ocupo|necesito)(?= ?(?:$|[,.;!]|porque|pues|gracias|dice))|ya no(?= ?(?:$|[,.;!]|porque|pues|gracias|dice))|siempre no|(?:esa|esas) no)',
    ],
    [
      'quita',
      '(?:baj[ae]n?(?:le|les|me|la|las)?(?= (?:una?|dos|tres|cuatro|cinco|\\d+)(?= |$))|quit[ae]n?(?:me|le|les|r|rle|rme|nme|nle)?(?: lo)?|cancel(?:a|e|ame|eme|ar)|borr[ae](?:me|le|r)?|elimin[ae](?:me|le|r)?|sac[ae](?:me|le|r)?|retir(?:e|a|ar)|ya no (?:quiero|va|van|necesito|ocupo|me (?:mandes|pongas))|no quiero|descart\\w+|menos|sin)',
    ],
    ['reves', '(?:es |era |va |van )?al reves'],
    ['cambia', '(?:cambi\\w+(?: el nombre)?|pas[ae](?:la|las|mela|melas)|en (?:vez|lugar) de|reemplaz\\w+)'],
    [
      'misma',
      '(?:(?:la|el|esa|esas|las|de) )*mism[ao]s?(?: (?:edicion|botella|marca|mezcal|tipo|presentacion))(?= |$)|(?:con|de) (?:la|esa) misma(?! (?:nombre|caja))',
    ],
    ['igual', '(?:igual(?:it[ao])?(?:es|s)?(?: (?:a|que))?|de l[ao]s? mism[ao]s?|l[ao]s? mism[ao]s?)'],
    [
      'dice',
      '(?:que )?(?:l[ea]s? )?(?:en vez de \\S+ )?(?:diga|digan|dice|dicen|diran?|decia)(?: que)?(?: (?:exactamente|literalmente|tal cual|asi|nomas|solo))*|(?:que )?(?:l[ea]s? )?(?:grab|escrib|inscrib)(?:e|en|a|an|as|ar|es|enle|enles|ale|ales|ame|arle|ado|ale)(?: que diga)?(?: (?:el |su |un )?nombre)?(?: de)?|se llaman?|se escribe|es (?:con|sin) (?:[a-z]|doble [a-z]|acento)(?: latina| griega| chica)?(?: ,)?|(?:pong|pon)\\w* (?:(?:de |el |su |un |bien (?:el )?)*)nombre(?: de| a)?|(?:con |a |lleva |lleve |lleven |ponle |el |su |los |que |una? |las? (?=letras|frase|leyenda|dedic))*(?:nombre|apellido|iniciales|texto|leyenda|letras|frase|dedicatoria)(?: (?:de|que diga|es|seria|sea))?|a nombre de|ahora (?:es|se llama)',
    ],
    ['parte', '(?:una|dos|tres|cuatro|cinco|\\d{1,2}) de (?:ellas|esas|estas|las cajas|las que (?:llevo|van|pedi))'],
    [
      'num',
      '(?:una? par|dos pares|media docena|(?:una? )?docena y media|una? docena|\\d{1,3}|una|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|quince|veinte)',
    ],
    ['orden', '(?:primera|segunda|tercera|cuarta|quinta|ultima)'],
    ['mitad', '(?:la )?mitad'],
    ['ed', '(?:de 800|oro (?:de )?rosa|rosa(?: (?:de )?24 ?k?)?|oro(?: (?:de )?24(?: ?k)?)?|plata)(?: de 24 ?k)?'],
    ['caja', 'caja'],
    ['botella', '(?:botella|mezcal|mezcales|mezcalito|mezcalitos|pomo|pomos|frasco|frascos)'],
    ['suelta', '(?:suelta|sola|extra|aparte|adicional)'],
    ['otra', 'otras?'],
    ['demas', '(?:demas|resto|restantes?)'],
    ['todas', '(?:todo|todas?|todos|ambas|ambos|cada una)'],
    [
      'fija',
      '(?:no es cierto|va[n]? a (?:ser|quedar)|mejor|que sean?|sean|sea|serian?|seran?|quedan?|quede|son|deja(?:me|lo|la|los|las|melas|melo|nme|r)?(?: en)?|deje(?:me|lo|la|las|melas)?(?: en)?|solo|nada mas|perdon|correccion|digo|quise decir|quiero decir|eran?|osea|o sea|no espera(?:te|me)?|espera(?:te)?|equivoque|me equivoque|al final|entonces|con solo)',
    ],
    ['mas', '(?:mas|tambien|ademas|falt[aoe]\\w*|olvid\\w+|agreg\\w+|anad\\w+|sum[ae]\\w*|incluy\\w+)'],
    [
      'pon',
      '(?:pong\\w*|pones|pon(?:le|la|les|las|me|mela|er|erle|gan?le|gan?la|gan?me)?|ech(?:a|e|ale|ele|ame|enle|enme|ela|ala)|met(?:e|ele|ela|anle)|haz(?:la|las|mela)?|lleva|llevan|lleve|lleven|va|van|vaya|vayan|quede|dale|que)',
    ],
    ['quien', `(?:(?:mi|mis|su|sus|tu|la|el|los|las|una|nuestr[oa]s?) )?(?:${GENTE})(?= |$)`],
    ['liga', '(?:de|del|con|en|a|al|por|para)'],
    ['det', '(?:la|las|el|los|esa|esas|ese|esos|esta|estas|este|estos|aquella)'],
    ['y', '(?:y|e|mas)'],
    [
      'pide',
      '(?:quiere|quieren|quiero|quisiera|quisieramos|queremos|dame|deme|me das?|manda\\w*|mande\\w*|necesito|necesitamos|ocupo|ocupamos|encarg\\w+|apart\\w+|anot\\w+|apunt\\w+|me llevo|llevo|pido|compro|vendeme|me vendes?|regalame|serian|armame|requer\\w+|requiero|deseo|tomo|agarro|escojo|elijo|prefiero|surteme|rifate)',
    ],
    ['no', '(?:no|nel|nop|ni)'],
    [
      'relleno',
      '(?:hola+|holi|buen[oa]s?|bnas|dias?|tardes?|trds|noches?|oye|oie|oiga|oigan|oyes|ok|okay|okey|va|sale|si|sip|simon|claro|gracias|muchas|porfa|favor|pues|bueno|ay|ah|eh|uy|este|mira|mire|fijate|fijese|disculp\\w+|jaja\\w*|jeje\\w*|ja|we|wey|bro|compa|primo|carnal|amigo|amiga|mija|señorita|senorita|joven|senor|senora|me|te|se|le|les|lo|nos|yo|tu|el|ella|que|q|se|es|era|esta|estan|estaria|seria|ya|ahora|ahorita|hoy|luego|asi|bien|muy|tan|igual|hay|ser|hacer|hago|hace|pedido|orden|favorcito|por|para|cual|como|cuando|donde|pero|porque|pq|ni|o|u|si|no|a|al|en|con|de|del|hasta|desde|sobre|entre|cada|quien|quienes|algo|nada|todo|xd|jajaj\\w*|unos|unas|urge|urgente|rapido|porfavor|acepto|adelante|listo|perfecto|super|excelente|jalo|arre|orale|andale|dale|fierro|hecho|vale|quedo|atento|atenta|saludos|espero|agradezco|agradeceria|pasado|encanta|gusta|late|parece|pls|plz)',
    ],
    ['tapado', '§'],
  ].map(([k, r]) => [k, new RegExp(`(?:${r})(?= |$)`, 'y')]);

  /* ── fichas ── */
  function fichas_(orig) {
    const bruto = orig.replace(/[“”«»]|''/g, '"'),
      minusculas = !/\p{Lu}/u.test(orig.slice(1)); // quien escribe todo en minúsculas también nombra a su gente así
    let s = '';
    const donde = []; // de cada letra de s, su lugar en el original
    for (const m of bruto.matchAll(/"[^"]*"|[\p{L}\p{M}\d]+(?:['’][\p{L}]+)?|[^\s\p{L}\d]|\n/gu)) {
      const cita = m[0].length > 1 && m[0][0] == '"',
        w = cita
          ? m[0]
          : pliega(m[0])
              .replace(/(\p{L})\1{2,}/gu, '$1')
              .replace(/^ki(?=t[ae]|er)/, 'qui'),
        l = cita
          ? [w]
          : (Object.hasOwn(AFINA, w)
              ? AFINA[w]
              : m[0] == '\n'
                ? '.'
                : /^\d+(?:oro|plata|rosa|caja)/.test(w)
                  ? w.replace(/^\d+/, '$& ')
                  : w
            )
              .split(/[+ ]/)
              .filter(Boolean);
      for (const x of l.length ? l : [w]) {
        if (s) {
          s += ' ';
          donde.push(m.index);
        }
        for (let i = 0; i < x.length; i++) donde.push(m.index);
        s += x;
      }
    }
    donde.push(bruto.length);
    const l = [];
    let i = 0;
    while (i < s.length) {
      if (s[i] == ' ') {
        i++;
        continue;
      }
      let f = null;
      for (const [k, re] of REGLAS) {
        re.lastIndex = i;
        const m = re.exec(s);
        if (m) {
          f = { k, t: m[0], i, f: i + m[0].length };
          break;
        }
      }
      if (!f) {
        const m = /[^ ]+/y;
        m.lastIndex = i;
        const [t] = m.exec(s);
        const o = bruto.slice(donde[i]).match(/^[\p{L}\p{M}\d.&'’-]+/u);
        f = { k: o && /^\p{Lu}/u.test(o[0]) ? 'Nombre' : 'otro', t, i, f: i + t.length };
      }
      if (
        f.k == 'relleno' &&
        l.length &&
        /^\p{Lu}/u.test(bruto.slice(donde[f.i])) &&
        !['fin', 'nada'].includes(l[l.length - 1].k) &&
        conocido(f.t)
      )
        f.k = 'Nombre';
      /* «Abuelo Pascual», con mayúsculas, es un nombre y no «el de mi abuelo» */
      if (f.k == 'quien' && /^\p{Lu}[\p{L}.]*\s+(?:(?:de|del|la|el|los)\s+)*\p{Lu}/u.test(bruto.slice(donde[f.i])))
        f.k = 'Nombre';
      /* «una personalizada para Mamá» */
      if (
        f.k == 'quien' &&
        !/ /.test(f.t) &&
        /^\p{Lu}/u.test(bruto.slice(donde[f.i])) &&
        l.some((x) => x.k == 'llevanombre') &&
        (l[l.length - 1] || {}).t == 'para'
      )
        f.k = 'Nombre';
      if (f.k == 'Nombre') {
        const primera = !l.length || l[l.length - 1].k == 'fin',
          q = texto(bruto, donde[f.i], false);
        const si = q && q.textos.map((x) => (conocido(x) ? 'si' : pareceNombre(x)));
        if (!q || si.includes('no') || (primera && si.some((x) => x != 'si'))) f.k = 'otro';
        else {
          f.nombres = q.textos;
          while (f.f < s.length && donde[f.f] < q.fin) f.f++;
        }
      }
      /* lo que se graba: entre comillas, o hasta donde sigue el pedido */
      if (f.k == 'dice') {
        const q = texto(
          bruto,
          donde[Math.min(f.f + 1, donde.length - 1)],
          /dig|dic|dir|dec|grab|escri|inscri|llama|ahora|pon|frase|leyenda|texto|letras/.test(f.t) ||
            (/nombre/.test(f.t) && minusculas) ||
            (/nombre/.test(f.t) &&
              /^\s*(?:Te|Mi|Mis|El|La|Los|Las|Con|Feliz|Felices|Gracias|Eres|Siempre|Por|Para)\s+\p{L}/u.test(
                bruto.slice(donde[f.f] ?? 0),
              )) ||
            /^\s*:\s*(?!(?:La|El|Una?|Las|Los)\s)\p{Lu}/u.test(bruto.slice(donde[f.f] ?? 0)),
        );
        if (
          q &&
          (/^(?:la|las) dos$|^cada /iu.test(q.textos[0]) ||
            (/nombre/.test(f.t) &&
              /^(?:l[oa]s?|el|mis?|sus?|un[ao]?s?|ell[ao]s?|cada|alg\p{L}*|quien)(?!\p{L})(?!.*\p{Lu})/u.test(
                q.textos[0],
              )))
        )
          q.textos.length = 0;
        if (q && q.textos.length) {
          f.textos = q.textos;
          while (f.f < s.length && donde[f.f] < q.fin) f.f++;
        } else if (!/nombre|apellido|iniciales|texto|leyenda|letras|frase|dedic|grab/.test(f.t)) f.k = 'relleno';
      } else if (f.k == 'cita') f = { ...f, k: 'dice', textos: [f.t.slice(1, -1).trim()] };
      else if (f.k == 'parte') f.n = NUM[f.t.split(' ')[0]] || +f.t.split(' ')[0];
      else if (f.k == 'num')
        f.n = /dos pares/.test(f.t)
          ? 4
          : /par/.test(f.t)
            ? 2
            : /y media/.test(f.t)
              ? 18
              : /media/.test(f.t)
                ? 6
                : /docena/.test(f.t)
                  ? 12
                  : NUM[f.t] || +f.t;
      else if (f.k == 'cadauna') f.n = NUM[f.t.split(' ')[0]] || parseInt(f.t);
      else if (f.k == 'ed') f.v = /rosa/.test(f.t) ? 'rosa' : /oro/.test(f.t) ? 'oro' : 'plata';
      else if (f.k == 'quien') f.v = f.t.replace(/^(?:(?:mi|mis|su|sus|tu|la|el|los|las|una?|del?) )+/, '');
      f.o = donde[f.i];
      /* «… y la segunda Padrino Óscar», «ponle Yadis», «personalizada con Lic. Peña», «3 personalizadas: Luis, Beto y Memo» */
      const t0 = (x) => (x.nombres ? x.nombres[0] : x.t);
      if (
        (f.k == 'Nombre' ||
          f.k == 'quien' ||
          (f.k == 'relleno' &&
            /^\p{Lu}[\p{L}]*(?:\s+[ye])?\s+\p{Lu}/u.test(bruto.slice(f.o)) &&
            (l[l.length - 1] || {}).k == 'pon')) &&
        /^\p{Lu}/u.test(bruto.slice(f.o))
      ) {
        const u = l[l.length - 1] || { k: 'fin', t: '' },
          v = l[l.length - 2] || { k: 'fin', t: '' },
          hubo = l.some((x) => x.k == 'dice' && x.textos),
          nombra = l.some((x) => x.k == 'llevanombre' || (x.k == 'dice' && !x.textos));
        if (
          (hubo && ['orden', 'otra', 'num'].includes(u.k)) ||
          (u.k == 'otra' &&
            v.k == 'det' &&
            !conocido(t0(f)) &&
            actual.some((x) => x.texto) &&
            actual.filter((x) => x.tipo != 'suelta' && !x.texto).length == 1) ||
          (u.k == 'pon' &&
            /^pon/.test(u.t) &&
            (!conocido(t0(f)) || l.some((x) => ['quien', 'Nombre'].includes(x.k)))) ||
          (u.k == 'fija' && v.k == 'pon' && /^pon/.test(v.t)) ||
          (u.k == 'fija' && l.some((x, j) => x.k == 'dice' && (l[j - 1] || {}).k == 'no')) ||
          (u.k == 'liga' && u.t == 'con' && (v.k == 'llevanombre' || (hubo && v.k == 'otra'))) ||
          (u.k == 'liga' && /^(?:a|por)$/.test(u.t) && v.k == 'cambia' && /nombre/.test(v.t)) ||
          (u.k == 'liga' && u.t == 'para' && v.k == 'llevanombre' && f.k == 'Nombre') ||
          (u.k == 'relleno' && u.t == 'es' && actual.some((x) => x.texto) && l.length < 9)
        ) {
          const q = texto(bruto, f.o, false);
          if (q) {
            f = { k: 'dice', t: u.t == 'es' ? 'se llama' : 'diga', i: f.i, f: f.f, o: f.o, textos: q.textos };
            while (f.f < s.length && donde[f.f] < q.fin) f.f++;
          }
        }
      }
      l.push(f);
      i = f.f;
    }
    return l;
  }
  const PARA =
    /^(?:con(?=\s+(?:la\s+)?(?:mism|botella|oro|plata|rosa|dorad|platead|or[oi]|env[ií]o))|y(?=\s+(?:otra|una|uno|la|las|con|para|a|me|quiero|dos|tres|cuatro|\d|que|de|agr|lleve|lleva|adentro|mi|botella|van|va|es|son|tod|solo|quiero|ponme|ponle|también|tmb|en|el|los|manda|es))|la\s+otra|porfa\p{L}*|por\s+favor|jaj\p{L}*|a\s+ver|en\s+la\s+(?:caja|de)|en\s+(?:oro|plata|rosa)|gracias(?=\s*$)|todas|mejor(?=\s*$)|y\s+ya|pero|es\s+para|si\s+se\s+puede|xfa|pls|en\s+vez|ambas|botella|adentro|lleve|lleva|cada|las\s+(?:dos|tres|2|3)|para\s+\p{Lu}|env[ií]o|con\s+(?:la|el)\s+(?:de|botella)|oro|plata|rosa|mándal|manda)(?!\p{L})/iu;
  /* lee el texto que va grabado a partir de `i`. fuerte: «que diga…» acepta minúsculas */
  function texto(o, i, fuerte) {
    let r = o.slice(i);
    const antes =
      /^[\s:]*(?:(?:(?:el|su|con)\s+)?nombre\s*(?:de\s+)?)?(?:solo\s+)?(?:(?:para|de|a|es)\s+(?=\p{Lu}))?/u.exec(r)[0]
        .length;
    r = r.slice(antes);
    i += antes;
    const c = /^"([^"]+)"/.exec(r);
    const textos = [];
    let fin = i;
    if (c) {
      textos.push(c[1].trim());
      fin = i + c[0].length;
      for (let m; (m = /^\s*(?:,|y|,\s*y)\s*"([^"]+)"/.exec(o.slice(fin))); fin += m[0].length)
        textos.push(m[1].trim());
      return { textos, fin };
    }
    const una = (x) => {
      let j = 0,
        n = 0;
      while (j < x.length && n < 9) {
        const q =
          /^(\s*)([^\s,;.!?()\n/:]+(?:(?<=(?<!\p{L})(?:[Ll]ic|[Ii]ng|[Dd]ra?|[Ss]ra?|[Ss]rita|[Aa]rq|[Mm]tr[oa]|[Pp]rof[ae]?|[Mm]a|[Ff]am|[Cc]ap|[Pp]bro|[Dd]ir|[Gg]ral|[Jj]r|\p{Lu}))\.)?)/u.exec(
            x.slice(j),
          );
        if (!q || (n && /[.\n;!?]/.test(x[j]) && !/\.$/.test(x.slice(0, j)))) break;
        const w = q[2],
          resto = x.slice(j + q[1].length);
        if (
          (PARA.test(resto) && !(n && /(?:^|\s)de$/.test(x.slice(0, j)) && /^(?:Oro|Plata)(?!\p{L})/u.test(resto))) ||
          /^\p{Emoji_Presentation}/u.test(w)
        )
          break;
        const cap = /^[\p{Lu}\d&]/u.test(w);
        if (
          n &&
          /^(?:m[aá]s\s+(?:una?|dos|tres|cuatro|cinco|\d+)(?!\p{L})|antes(?!\p{L})|(?:a|hasta|para|en|con|al)(?:\s*(?:$|[,.;])|\s{3,}))/u.test(
            resto,
          )
        )
          break;
        if (
          n &&
          fuerte &&
          /^(?:para|porque|pq|que|es|son|est[aá]|va|ya|pero|si|cuando|creo|solo|sin|nom[aá]s|se|as[ií]|esa|ese|tambi[eé]n|le|me|y\s+(?:me|le|se|te|es|si|no|solo|que|ya|cu[aá]nto))(?!\p{L})/u.test(
            resto,
          )
        )
          break;
        if (!cap && !fuerte) {
          /* «Casa de la Abuela», «Ana y Luis»: minúsculas solo entre mayúsculas */
          const puente =
            /^(?:(?:de|del|la|las|los|el|a|al|para|mi|en|que|los|con|san|un|una|por|su)\s+){1,3}[\p{Lu}\d]/u.test(
              resto,
            );
          if (
            !puente &&
            !(n && /^(?:a[ñn]os|querid[oa]|consentid[oa])(?!\p{L})/iu.test(resto)) &&
            !(n == 0 && pareceNombre(titulo(w)) == 'si')
          )
            break;
        }
        j += q[0].length;
        n++;
        if (/[,;!?\n]/.test(x[j] || '') || (x[j] == '.' && !/\.$/.test(w))) break;
      }
      return n ? x.slice(0, j).trim() : '';
    };
    for (let k = 0; k < 24; k++) {
      const t = una(o.slice(fin));
      if (!t || /^(?:que|no|si|sí|con|su|el|la|algo|un|una|nada|bien|as[ií]|mejor|igual)$/iu.test(t)) break;
      textos.push(t);
      fin += o.slice(fin).indexOf(t) + t.length;
      const s = /^\s*(?:,\s*(?:y\s+)?|\s+[ye]\s+|\s*\/\s*)(?=\p{Lu})/u.exec(o.slice(fin));
      if (!s) break;
      fin += s[0].length;
    }
    if (!textos.length) return null;
    /* «… que diga Danielito 40 a Guadalajara»: a dónde va no es parte del letrero */
    const u = textos[textos.length - 1],
      cola = /\s+(?:(?:con\s+)?env[ií]o\s+)?(?:a|hasta|para|en)\s+(\p{Lu}[^,;.]*)$/u.exec(u);
    if (
      cola &&
      cola.index > 0 &&
      !/\p{L}/u.test(lugares(cola[0]).resto.replace(/^\s*(?:a|hasta|para|en)(?!\p{L})/u, ''))
    ) {
      textos[textos.length - 1] = u.slice(0, cola.index);
      fin -= cola[0].length;
    }
    return { textos, fin };
  }

  /* ── de fichas a cosas ──
     base: por qué se le reconoce (o cómo es, si es nueva) · val: lo que se le pone · op: quita, vuelve, cambia · modo: «mejor», «que sean» */
  const vacio = (x) => !Object.keys(x).length;
  function cosas(l) {
    const c = [];
    let a = null,
      op = null,
      modo = null,
      con = null,
      viejo = false,
      pon = false,
      solo = false,
      suave = false,
      raras = 0,
      pide = false;
    const nueva = (x) => {
        a = {
          n: 0,
          det: false,
          base: {},
          val: {},
          fase: 'id',
          op,
          modo,
          con,
          pon,
          solo: solo && modo == 'fija',
          suave,
          ...x,
        };
        suave = false;
        c.push(a);
        op = null;
        viejo = false;
        return a;
      },
      tipo = (v) => {
        if (!a) actual.length ? nueva({ verbo: true, fase: 'val' }) : nueva({ pelada: true });
        if (a.fase == 'id' && !a.base.tipo && !a.verbo) a.base.tipo = v;
        else a.val.tipo = v;
      };
    l = l.map((t) => (t.k == 'otro' && conocido(t.t) ? { ...t, k: 'quien', v: t.t } : t));
    /* «con la misma botella»: la última que nombró, o la que lleva */
    l.forEach((t, j) => {
      if (t.k != 'misma') return;
      const antes = l
          .slice(0, j)
          .filter((x) => x.k == 'ed')
          .pop(),
        suya = actual.filter((x) => x.botella).pop();
      t.k = (antes || suya) && (l[j + 1] || {}).k != 'ed' ? 'ed' : 'relleno';
      t.v = antes ? antes.v : suya && suya.botella;
    });
    const cadaQuien =
      l.some((t, j) => t.t == 'cada' && !/^(?:botella|edicion|caja|dia|vez)$/.test((l[j + 1] || {}).t)) ||
      l.some((t, j) => t.t == 'cada una' && (l[j - 1] || {}).t == 'para');
    l.forEach((t, j) => {
      const p = l[j - 1] || { k: 'fin', t: '' },
        q = l[j + 1] || { k: 'fin', t: '' },
        q2 = l[j + 2] || { k: 'fin', t: '' };
      if (a && a.propio && ['caja', 'botella', 'llevanombre', 'sinnombre', 'num'].includes(t.k)) a = null;
      switch (t.k) {
        case 'fin':
          a = op = modo = con = null;
          viejo = pon = false;
          break;
        case 'coma':
        case 'y':
          con = null;
          pon = false;
          if (t.k == 'coma' && a) a.cerrada = true;
          if (t.k == 'y' && t.t == 'mas') modo = 'suma';
          break;
        case 'liga':
          con = t.t;
          break;
        case 'num': {
          if (q.k == 'quien' && !conocido(q.v)) break; // «somos cuatro compadres»
          if (
            (q.k == 'otro' && !(p.k == 'pide' && /^(?:antes|nada)$/.test(q.t))) ||
            t.n > 60 ||
            (p.k == 'det' && /^(?:el|del)$/.test(p.t))
          )
            break; // «71 años», «750 ml», «el 15»
          if (q.t == 'en total' && c.length && modo != 'fija') break;
          const sustantivo =
            ['caja', 'botella', 'ed', 'llevanombre', 'sinnombre', 'suelta'].includes(q.k) ||
            (q.k == 'liga' && ['ed', 'caja', 'det'].includes(q2.k) && q.t != 'a' && q.t != 'para' && q.t != 'por');
          /* «Plata 2, Oro 1», «de la Rosa dos botellas» */
          if (
            a &&
            a.base.ed &&
            !a.n &&
            vacio(a.val) &&
            (a.pelada || (a.det && !actual.length && p.k != 'coma')) &&
            !(q.k == 'ed' || (q.k == 'liga' && q2.k != 'liga' && q.t != 'a' && q.t != 'para')) &&
            q.k != 'caja' &&
            !(q.k == 'botella' && (a.base.caja || p.k == 'coma'))
          ) {
            Object.assign(a, { n: t.n, numero: true, pelada: false, det: false });
            break;
          }
          if (a && a.verbo && a.cambia && !a.det) {
            Object.assign(a, { det: true, parte: t.n, plural: true, fase: 'id' }); // «cámbiame 2 por Oro»
            break;
          }
          if (a && a.det && p.k == 'det' && vacio(a.base)) {
            a.cuantas = t.n;
            if ((l[j - 2] || {}).k == 'ed' && ['fin', 'coma', 'y', 'nada'].includes(q.k)) a.val.ed = l[j - 2].v; // «con Plata las dos»
          } else if (a && a.otra && a.det && p.k == 'otra') a.plural = t.n > 1;
          else if (a && a.otra && !a.numero && p.k == 'otra') {
            a.n = t.n;
            a.numero = true;
          } else if (
            a &&
            a.det &&
            !a.gente &&
            a.fase == 'val' &&
            ['fija', 'pon', 'pide', 'mas'].includes(p.k) &&
            !sustantivo
          )
            a.val.n = t.n;
          else {
            const suelto = t.t == 'una' && (con == 'a' || (con == 'en' && actual.length)) && p.k == 'liga';
            nueva({ n: t.n, numero: true, una: t.t == 'una' });
            if (con == 'con' && p.k == 'liga' && !sustantivo) a.modo = 'fija';
            if (suelto && !sustantivo) Object.assign(a, { det: true, parte: 1, n: 0, plural: false });
          }
          break;
        }
        case 'unayuna': {
          const eds = actual.length ? [...new Set(actual.map((x) => x.botella))] : platicadas;
          if (eds.length == 2) eds.forEach((k) => nueva({ n: 1, numero: true, modo: 'fija', base: { ed: k } }));
          break;
        }
        case 'encaja': // «mejor una caja con cada una»
          if (actual.some((x) => x.tipo == 'suelta'))
            nueva({ det: true, todas: true, plural: true, base: { botella: true }, val: { caja: true } });
          break;
        case 'cadauna':
          if (p.k == 'no') break;
          METAL.forEach((k) => nueva({ n: t.n, numero: true, cada: true, base: { ed: k } }));
          break;
        case 'mitad':
          nueva({ mitad: true });
          break;
        case 'parte':
          nueva({ det: true, parte: t.n, plural: true });
          break;
        case 'det': {
          const sigue =
            [
              'caja',
              'botella',
              'ed',
              'regalo',
              'sinnombre',
              'llevanombre',
              'orden',
              'otra',
              'demas',
              'num',
              'Nombre',
              'suelta',
            ].includes(q.k) ||
            (q.k == 'dice' && !/^(?:el|los|es[ea])$/.test(t.t)) ||
            (q.k == 'quien' && p.k != 'liga') ||
            (q.k == 'liga' && /^(?:de|del|con|para)$/.test(q.t)) ||
            /^es[ao]s?$/.test(t.t);
          if (!sigue) break;
          if (a && a.n && p.k == 'liga' && p.t == 'de' && /^es[ao]s?$/.test(t.t) && (!vacio(a.base) || !actual.length))
            break; // «una caja de esas»
          if (q.k == 'botella' && a && (a.fase == 'val' || (p.k == 'liga' && con == 'con'))) {
            if (a.det) a.fase = 'val';
            break;
          }
          if (a && a.n && vacio(a.base) && p.k == 'liga' && p.t == 'de' && actual.length && q.k != 'ed') {
            Object.assign(a, { det: true, parte: a.n, n: 0, plural: true }); // «una de las de Plata»
            break;
          }
          if (
            a &&
            a.verbo &&
            !a.det &&
            (a.pronom || p.k == 'liga') &&
            (q.k == 'ed' || (q.t == 'de' && q2.k == 'ed')) &&
            !(p.t == 'a' && a.val.ed)
          )
            break; // «cámbialas por la Rosa»
          if (a && a.verbo && !a.det) {
            Object.assign(a, { det: true, fase: 'id', plural: /s$/.test(t.t) });
            break;
          }
          const ed = q.k == 'ed' || (q.k == 'liga' && q.t == 'de' && q2.k == 'ed');
          if (a && a.n && ed && p.k == 'ed' && p.v == (q.k == 'ed' ? q.v : q2.v)) break; // «de la dorada, la Oro»
          if (a && ed && a.gente && vacio(a.val)) {
            a.fase = 'val';
            break;
          }
          if (a && a.det && ed && a.fase == 'val' && !a.val.ed && !['coma', 'y', 'fin'].includes(p.k)) break; // «le va mejor la Plata»
          if (
            a &&
            p.k == 'liga' &&
            ed &&
            (a.n || a.fase == 'val' || a.todas || a.cuantas || a.otra || !vacio(a.base)) &&
            !(a.det && p.t == 'de')
          )
            break; // «con la Oro»
          if (a && a.n && p.k == 'liga' && p.t == 'de' && ed) break;
          nueva({ det: true, plural: /s$/.test(t.t), deicta: /^es[ao]s?$/.test(t.t) });
          break;
        }
        case 'otra':
          if (a && a.det && p.k == 'det' && vacio(a.base)) a.otra = true;
          else nueva({ n: 1, otra: true, plural: t.t == 'otras' });
          break;
        case 'demas':
          if (!(a && a.det && vacio(a.base))) nueva({ det: true });
          Object.assign(a, { otra: true, plural: true });
          break;
        case 'todas':
          if (t.t == 'cada una' && p.t == 'para') break; // «una para cada uno»
          if (
            ['liga', 'ed', 'dice', 'pon', 'fija', 'llevanombre', 'sinnombre'].includes(q.k) ||
            ['ed', 'quita'].includes(p.k) ||
            p.k == 'coma' ||
            p.k == 'y'
          )
            nueva({ det: true, todas: true, plural: true, val: p.k == 'ed' ? { ed: p.v } : {} });
          break;
        case 'orden': {
          const i = { p: 0, s: 1, t: 2, c: 3, q: 4, u: -1 }[t.t[0]];
          if (!(a && a.det && vacio(a.base))) nueva({ det: true });
          a.base.orden = i;
          break;
        }
        case 'caja':
          if (a && a.sinCaja && p.t == 'sin') break;
          if (a && a.gente && !a.cerrada && vacio(a.val) && !a.base.caja)
            a.base.caja = true; // «la contadora, que su caja…»
          else if (a && a.det && a.base.ed && !a.base.caja && p.k == 'liga' && p.t == 'en') {
            a.val.caja = true; // «la Rosa, en caja»
            a.fase = 'val';
          } else if (
            a &&
            a.fase == 'val' &&
            !(a.verbo && !a.det) &&
            ['liga', 'fija', 'pon', 'num'].includes(p.k) &&
            !a.val.caja
          )
            a.val.caja = true;
          else if (
            a &&
            a.fase == 'id' &&
            !a.base.caja &&
            !a.base.botella &&
            !(a.base.ed && ['coma', 'y', 'num'].includes(p.k)) &&
            !(a.verbo && !a.det)
          )
            a.base.caja = true;
          else nueva({ det: a && a.op == 'quita' && false, pelada: true, base: { caja: true } });
          break;
        case 'regalo':
          if (a && (a.base.caja || a.val.caja) && p.k != 'liga') tipo('caja');
          break;
        case 'sinnombre':
          if (/^de regalo$/.test(t.t) && !(a && (a.base.caja || a.val.caja || a.n || a.det))) break;
          if (/^sin /.test(t.t) && a && a.det && !vacio(a.base)) a.fase = 'val'; // «la de Ricardo, sin nombre»
          tipo('caja');
          break;
        case 'llevanombre':
          tipo('pers');
          break;
        case 'botella':
          if (a && (a.base.caja || a.base.tipo || a.val.caja) && (con == 'con' || p.k == 'coma' || p.k == 'liga'))
            break; // «caja con botella Plata»
          if (a && a.det && (a.fase == 'val' || (con == 'con' && !vacio(a.base)))) {
            a.fase = 'val';
            break; // «cámbiale la botella»
          }
          if (a && !a.base.caja && !a.base.botella && !a.verbo && !(a.base.ed && ['coma', 'y'].includes(p.k)))
            a.base.botella = true;
          else if (!(a && a.verbo)) nueva({ pelada: true, base: { botella: true } });
          break;
        case 'suelta':
          if (a && a.n && t.t == 'sola' && !a.base.ed && !a.base.botella) a.modo = 'fija';
          else if (a && !a.base.caja && !a.base.tipo) a.base.suelta = true;
          break;
        case 'ed':
          if (viejo && a) {
            a.base.ed = t.v;
            viejo = false;
          } else if (!a) {
            if ((pon && ['pon', 'liga', 'det'].includes(p.k)) || (con && con != 'de' && p.k != 'coma')) {
              nueva({ verbo: true, fase: 'val' });
              a.val.ed = t.v;
            } else nueva({ pelada: true, base: { ed: t.v } });
          } else if (a.propio) a.val.ed ? nueva({ pelada: true, base: { ed: t.v } }) : (a.val.ed = t.v);
          else if (a.verbo && !a.det) a.val.ed ? nueva({ pelada: true, base: { ed: t.v } }) : (a.val.ed = t.v);
          else if (a.n || a.pelada || a.mitad) {
            if (!a.base.ed && !(p.k == 'y')) {
              a.base.ed = t.v;
              a.con = ['liga', 'det', 'botella'].includes(p.k) ? con : null;
            } else if (a.op == 'cambia' || con == 'por') a.val.ed = t.v;
            else nueva({ pelada: true, base: { ed: t.v } });
          } else if (
            a.fase == 'id' &&
            !a.base.ed &&
            (['det', 'caja', 'botella', 'sinnombre', 'llevanombre', 'otra', 'orden', 'suelta'].includes(p.k) ||
              con == 'de' ||
              (a.parte && !con)) &&
            !/^(?:con|por|en)$/.test(con || '') &&
            !a.todas &&
            !a.cuantas &&
            !(a.otra && p.k != 'det' && con != 'de')
          )
            a.base.ed = t.v;
          else if (!a.val.ed) {
            a.val.ed = t.v;
            a.fase = 'val';
          } else nueva({ pelada: true, base: { ed: t.v } });
          break;
        case 'quien':
        case 'Nombre': {
          const v = t.v || (t.nombres ? t.nombres[0] : t.t);
          if (t.k == 'Nombre' && t.nombres.length > 1 && t.nombres.every((x) => conocido(x))) {
            nueva({ det: true, gente: true, plural: true, varios: t.nombres });
            break;
          }
          if (t.k == 'Nombre' && !(t.nombres.length == 1 && conocido(v))) {
            /* un nombre propio: si hay una caja que lo pueda llevar, va grabado */
            if (
              a &&
              a.det &&
              !a.val.textos &&
              (a.espera ||
                (p.k == 'quien' &&
                  a.base.quien &&
                  vacio(a.val) &&
                  actual.some((x) => x.texto) &&
                  esDeAlguien(a.base.quien)))
            ) {
              a.val.textos = t.nombres;
              a.fase = 'val';
              break;
            }
            if (a && a.n && con == 'para' && a.base.tipo != 'pers') a.base.quien = a.base.quien || v;
            if (a && (a.n || a.orden) && vacio(a.base) && ['num', 'otra'].includes(p.k) && t.nombres.length == 1) {
              a.base.textos = t.nombres; // «una Edna y otra Rocío»
              break;
            }
            if (a && a.det && p.k == 'det' && vacio(a.base)) {
              a.ajeno = true; // «la Brenda ya no viene»
              break;
            }
            if (a && a.n) a.suyos = t.nombres;
            nueva({ propio: true, nombres: t.nombres, pegado: a, op: null });
            break;
          }
          if (a && a.verbo && !a.det && p.k == 'liga' && /^al?$|^para$/.test(p.t))
            Object.assign(a, { det: true, fase: 'id' });
          if (a && a.base.quien && ['quien', 'Nombre'].includes(p.k)) a.base.quien += ` ${v}`;
          else if (
            a &&
            a.n &&
            ((a.cerrada && ['num', 'otra', 'pide'].includes(q.k)) ||
              (!/^(?:de|del|para|a)$/.test(p.t) && (q.k == 'pide' || (q.k == 'Nombre' && q2.k == 'pide'))))
          )
            nueva({ det: true, gente: true, base: { quien: v } }); // «…, y mi prima otra»
          else if (a && a.n && !a.base.quien) a.base.quien = v;
          else if (a && a.det && con == 'para' && !a.cerrada && !vacio(a.base) && !conocido(v))
            a.val.quien = v; // «la de regalo es para mi suegro»
          else if (
            a &&
            a.det &&
            a.fase == 'id' &&
            !a.cerrada &&
            !a.base.quien &&
            (con == 'de' || con == 'del' || con == 'para' || p.k == 'det' || a.base.tipo || a.base.caja)
          )
            a.base.quien = v;
          else if (a && a.det && !a.cerrada && (con == 'de' || con == 'para') && p.k == 'liga') a.val.quien = v;
          else if (!['coma', 'fin'].includes(q.k) || (j && p.k != 'fin')) {
            if (!['coma', 'fin'].includes(q.k)) nueva({ det: true, pelada: false, gente: true, base: { quien: v } });
          }
          break;
        }
        case 'dice':
          if (p.k == 'no' && t.textos && /dig|dic|llev/.test(t.t)) break; // «que no diga Lic., solo Mónica»
          if (/^a nombre/.test(t.t) && !(a && a.base.tipo == 'pers')) break; // quién recibe
          if (
            /^nombre/.test(t.t) &&
            ![...c.map((x) => x.base), ...actual].some((x) => x.caja || (x.tipo && x.tipo != 'suelta'))
          )
            break;
          if (!a && /^dice/.test(t.t) && t.textos) {
            /* «dice Ivanna que la Plata»; «dice que mejor…» no es un letrero */
            if (conocido(t.textos[0], true)) nueva({ det: true, gente: true, base: { quien: t.textos[0] } });
            if (conocido(t.textos[0], true) || !/^[\p{Lu}\d]/u.test(t.textos[0])) break;
          }
          if (!t.textos) {
            if (a && a.op == 'quita' && !a.det) break;
            if (op == 'quita') {
              nueva({ verbo: true, fase: 'val' });
              a.op = null;
              Object.assign(a.val, { tipo: 'caja', texto: '' });
            } else if (a && a.det && !vacio(a.base)) {
              a.val.tipo = 'pers'; // «a la de mi yerno ponle nombre, Raúl»
              a.fase = 'val';
              a.espera = true;
            } else if (a || actual.length) tipo('pers');
            break;
          }
          if (a && a.propio) nueva({ verbo: true, fase: 'val' });
          if (a && a.n) a.base.textos = [...(a.base.textos || []), ...t.textos];
          else if (
            a &&
            a.det &&
            a.fase == 'id' &&
            !a.todas &&
            !a.cuantas &&
            /dic|dec/.test(t.t) &&
            t.textos.length == 1 &&
            conocido(t.textos[0], true)
          )
            a.base.dice = t.textos[0];
          else if (a && (a.det || a.verbo || a.pelada) && !a.val.textos) {
            if (a.pelada && !a.det) a.base.textos = t.textos;
            else {
              a.val.textos = t.textos;
              a.fase = 'val';
            }
          } else {
            nueva({ verbo: true, fase: 'val' });
            a.val.textos = t.textos;
          }
          if (a && /llama|escribe|es con/.test(t.t)) {
            a.llama = true;
          }
          break;
        case 'quitala':
          if (a && a.val.quita) break;
          if (a && (a.det || a.pelada) && vacio(a.val)) a.val.quita = true;
          else if (a && a.det && !a.val.quita && a.val.ed && !a.base.ed) {
            a.base.ed = a.val.ed;
            a.val = { quita: true };
          } else {
            nueva({ det: true, pron: true, plural: /s$/.test(t.t), entero: /^(?:ya no|siempre)/.test(t.t) });
            a.val.quita = true;
          }
          break;
        case 'quita':
          if (t.t == 'sin' && a && a.n && q.k == 'caja') {
            a.base.suelta = true; // «una Rosa más, pero sin caja»
            a.sinCaja = true;
            break;
          }
          if (t.t == 'menos') {
            if (a && a.n) Object.assign(a, { op: 'quita', otra: false });
            break;
          }
          op = 'quita';
          a = null;
          break;
        case 'vuelve':
          if (/como|antes/.test(t.t) && a && (a.cuantas || a.todas)) c.splice(c.indexOf(a), 1);
          a = null;
          op = 'vuelve';
          if (q.k == 'vuelve') break;
          if (['fin', 'coma', 'relleno', 'otro', 'pide'].includes(q.k) || /como|antes|siempre/.test(t.t))
            nueva({ pron: true, todo: /como|antes|princ/.test(t.t) });
          break;
        case 'cambia':
          if (/^en (?:vez|lugar)/.test(t.t)) {
            if (
              a &&
              a.una &&
              a.base.ed &&
              q.k == 'ed' &&
              a.base.ed != q.v &&
              !a.base.caja &&
              !a.base.botella &&
              actual.some((x) => x.botella == q.v)
            ) {
              /* «una con Rosa en vez de Plata»: cambia una de las que lleva */
              Object.assign(a, {
                det: true,
                parte: a.n,
                n: 0,
                numero: false,
                plural: false,
                base: { ed: q.v },
                val: { ...a.val, ed: a.base.ed },
                fase: 'val',
              });
              l[j + 1] = { k: 'relleno', t: '' };
            } else if (a && a.n && q.k == 'num' && !['ed', 'caja', 'botella', 'liga'].includes(q2.k)) {
              a.modo = 'fija'; // «dos botellas en vez de una»
              l[j + 1] = { k: 'relleno', t: '' };
            } else if (a && a.n) {
              a = null;
              op = 'quita';
              suave = true;
            } else if (a && (a.val.ed || a.base.ed)) {
              if (a.base.ed && !a.val.ed) {
                a.val.ed = a.base.ed;
                delete a.base.ed;
              }
              viejo = true;
            } else {
              a = null;
              op = 'envez';
            }
          } else if (a && a.det && !a.n) a.fase = 'val';
          else {
            a = null;
            nueva({ verbo: true, cambia: true, fase: 'val', pronom: /l[ao]s?$/.test(t.t) });
          }
          break;
        case 'fija':
          modo = 'fija';
          solo = /solo|nada mas|deja/.test(t.t);
          /* «quería una Plata, pero… mejor la caja» */
          if (/^mejor/.test(t.t) && !actual.length && l.slice(0, j).some((x) => /^(?:queria|pensaba|iba)/.test(x.t))) {
            c.length = 0;
            a = null;
          }
          if (a && a.n && vacio(a.base) && /^(?:(?:que )?sean?|mejor)$/.test(t.t) && actual.length > a.n)
            Object.assign(a, { det: true, parte: a.n, n: 0, plural: true, fase: 'val' });
          else if (a && a.det && a.base.ed && vacio(a.val) && ['fin', 'coma'].includes(q.k)) a.modo = 'fija';
          else if (a && a.det) a.fase = 'val';
          else if (
            a &&
            a.n &&
            (p.k == 'ed' || p.k == 'num' || p.k == 'botella' || p.k == 'caja') &&
            ['fin', 'coma'].includes(q.k)
          )
            a.modo = 'fija';
          break;
        case 'no':
          if (a && a.det && !vacio(a.base) && vacio(a.val) && ['fin', 'coma'].includes(q.k)) a.val.quita = true;
          else if (['coma', 'num', 'fin'].includes(q.k) || (!j && q.k == 'relleno')) modo = 'fija';
          else if (q.k == 'quien' || q.k == 'pide') a = null;
          break;
        case 'mas':
          if (a && a.n && p.k == 'num') a.mas = true;
          else if (!a || !a.det) modo = 'suma';
          break;
        case 'pon':
          pon = true;
          if (a && a.det) a.fase = 'val';
          break;
        case 'igual':
          if (a && a.n) a.igual = true;
          break;
        case 'dijo':
          /* «mi esposa dice que la Rosa no»: quien lo dice no es de quién es la caja */
          if (a && a.gente && vacio(a.val) && !actual.some((x) => esDe(x, a.base.quien))) c.splice(c.indexOf(a), 1);
          if (a && a.gente) a = null;
          break;
        case 'reves':
          nueva({ reves: true });
          break;
        case 'pide':
          pide = true;
          break;
        case 'otro':
          raras++;
      }
    });
    for (let i = 0; i < c.length - 1; i++) {
      const [x, y] = [c[i], c[i + 1]],
        señala = y.det && !y.n && vacio(y.val) && (!vacio(y.base) || y.cuantas || y.todas);
      /* «Plata la de Cipriano», «Oro para los dos»: primero dijo la botella y luego de cuál */
      if (señala && x.pelada && !x.n && x.base.ed && Object.keys(x.base).length == 1 && !y.base.ed) {
        y.val.ed = x.base.ed;
        c.splice(i--, 1);
      } else if (señala && x.n && vacio(x.base) && vacio(x.val) && x.con == 'a' && !x.otra && !x.mas) {
        y.val.n = x.n; // «súbele a 4 las de Oro»
        c.splice(i--, 1);
      }
    }
    /* «no es Mamá, es Familia Ruiz» */
    for (let i = 0; i < c.length - 1; i++)
      if (
        c[i].verbo &&
        c[i].llama &&
        c[i].modo == 'fija' &&
        c[i].val.textos &&
        c[i].val.textos.length == 1 &&
        conocido(c[i].val.textos[0], true) &&
        c[i + 1].verbo &&
        c[i + 1].val.textos
      ) {
        Object.assign(c[i], {
          det: true,
          verbo: false,
          fase: 'val',
          base: { dice: c[i].val.textos[0] },
          val: c[i + 1].val,
        });
        c.splice(i + 1, 1);
      }
    /* «mi mamá quiere una caja…»: la persona es de lo que sigue */
    for (let i = 0; i < c.length - 1; i++)
      if (c[i].gente && vacio(c[i].val) && c[i + 1].n && !c[i + 1].base.quien) {
        c[i + 1].base.quien = c[i].base.quien;
        c.splice(i--, 1);
      }
    if (cadaQuien) {
      c.forEach((x) => (x.cadaQuien = true));
      /* «somos 4 amigas y queremos una caja cada quien», «para mis papás, una para cada uno» */
      const son =
          /(?:^| )(?:somos|son|mis|para) (\d+|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez) (?!de |cajas?|botellas?|oro|plata|rosa)/.exec(
            l.map((x) => x.t).join(' '),
          ),
        pareja = l.some(
          (x) => x.k == 'quien' && /(?:^| )(?:papas|suegros|abuelos|padrinos|novios|gemelos|cuates)$/.test(x.t),
        ),
        cuantos = son ? NUM[son[1]] || +son[1] : pareja ? 2 : 0,
        pedidas = c.filter((x) => x.n && !x.op);
      if (
        cuantos > 1 &&
        cuantos <= 60 &&
        pedidas.length &&
        pedidas.every((x) => x.n == 1 && !x.base.textos) &&
        new Set(pedidas.map((x) => x.base.ed)).size == 1
      ) {
        const buena = pedidas.find((x) => !vacio(x.base)) || pedidas[0];
        buena.n = cuantos;
        for (let i = c.length - 1; i >= 0; i--) if (pedidas.includes(c[i]) && c[i] != buena) c.splice(i, 1);
      }
    }
    return { c, raras, pide };
  }
  let platicadas = []; // las dos ediciones de las que se venía hablando
  let actual = []; // el pedido sobre el que se lee, para saber si un nombre ya está grabado
  const palabras_ = (x) =>
    pliega(x || '')
      .split(/[^\p{L}\d]+/u)
      .filter((w) => w && !/^(?:de|del|la|las|el|los|mi|mis|don|dona|y)$/.test(w))
      .map((w) => (Object.hasOwn(AFINA, w) && AFINA[w].length > 3 ? AFINA[w] : w));
  const seLlaman = (a, b) =>
    a == b || (Math.min(a.length, b.length) > 3 && (a.startsWith(b.slice(0, -1)) || seParece(a, b)));
  const conocido = (x, todo) => {
    const w = palabras_(x);
    return (
      w.length &&
      actual.some((q) => {
        const t = palabras_(`${q.texto || ''} ${q.para || ''}`);
        return todo ? w.every((z) => t.some((y) => seLlaman(z, y))) : w.some((z) => t.some((y) => seLlaman(z, y)));
      })
    );
  };

  /* ── aplicarlas sobre lo que lleva ── */
  const RAIZ = (x) => x.replace(/(?<=[ao])s$|(?<=r)es$/, ''); // «suegros» y «suegro»; «hermano» y «hermana» son dos personas
  const esDe = (it, quien) => {
    const w = palabras_(quien),
      t = palabras_(`${it.texto || ''} ${it.para || ''}`);
    return (
      w.length > 0 &&
      w.every((z) => t.some((y) => (GENTE_RE.test(z) && GENTE_RE.test(y) ? RAIZ(z) == RAIZ(y) : seLlaman(z, y))))
    );
  };
  const GENTE_RE = new RegExp(`^(?:${GENTE})$`);
  const esDeAlguien = (quien) => actual.some((q) => esDe(q, quien));
  const encaja = (it, b) =>
    (!b.caja || it.tipo != 'suelta') &&
    (!b.botella || it.tipo == 'suelta') &&
    (!b.suelta || it.tipo == 'suelta') &&
    (!b.tipo || it.tipo == b.tipo) &&
    (!b.ed || it.botella == b.ed) &&
    (!b.quien || esDe(it, b.quien)) &&
    (!b.dice || esDe({ texto: it.texto }, b.dice));
  const igualitos = (l) => new Set(l.map((q) => `${q.tipo}|${q.botella}|${limpia(q.texto)}`)).size < 2;
  const pieza = (tipo, botella, texto, para) => ({
    tipo: texto && tipo == 'caja' ? 'pers' : tipo,
    botella: botella || '',
    texto: texto || '',
    ...(para ? { para } : {}),
  });
  const une = (t) => (t || []).join(' y ');
  /* «Ana y Luis» en dos cajas son dos nombres */
  const parte = (t, n) => {
    if (!t || t.length == n || n < 2) return t;
    const l = t.flatMap((x) => x.split(/\s+y\s+(?=\p{Lu})/u));
    return l.length == n ? l : t;
  };
  const ponle = (q, v, texto) => {
    if (v.ed) q.botella = v.ed;
    if (v.tipo) q.tipo = v.tipo;
    if (v.tipo == 'caja') q.texto = '';
    if (v.caja && q.tipo == 'suelta') q.tipo = 'caja';
    const t = texto != undefined ? texto : v.textos ? une(v.textos) : undefined;
    if (t) {
      q.texto = comoNombre(t);
      q.tipo = 'pers';
    }
    if (v.quien) q.para = v.quien;
  };
  /* qué es lo que pide cuando no lo dice: «una con Plata» */
  function clase(np, ctx, antes) {
    const b = np.base;
    if (b.tipo) return b.tipo;
    if (b.textos || b.persona) return 'pers';
    if (b.caja || np.val.caja) return 'caja';
    if (b.botella || b.suelta) return 'suelta';
    if (!ctx.vista && ctx.platica && ctx.platica.tipo && np.con == 'con' && !antes) return ctx.platica.tipo;
    if (ctx.vista && ['caja', 'pers'].includes(ctx.vista) && (!antes || (np.con == 'con' && antes.tipo != 'suelta')))
      return ctx.vista;
    if ((np.otra || np.una || np.numero) && antes && antes.tipo != 'suelta' && np.con == 'con')
      return antes.texto ? 'caja' : antes.tipo;
    return 'suelta';
  }
  /* reparte los nombres propios entre las cajas personalizadas que no dicen nada todavía */
  function bautiza(it, propios) {
    const l = propios.flatMap((np) => np.nombres.map((t) => ({ t, ed: np.val.ed })));
    if (!l.length) return true;
    const sin = it.filter((q) => q.tipo == 'pers' && !q.texto);
    if (!sin.length) return !it.some((q) => q.tipo == 'pers' && l.length > 1 && !q.texto);
    if (sin.length == 1 && l.length > 1) {
      if (sin[0].varias) {
        const i = it.indexOf(sin[0]);
        it.splice(i, 1, ...l.map((x) => ({ ...sin[0], texto: x.t, botella: x.ed || sin[0].botella })));
        return true;
      }
      sin[0].texto = une(l.map((x) => x.t));
      if (l[0].ed) sin[0].botella = l[0].ed;
      return true;
    }
    if (sin.length != l.length) return sin.length > l.length && l.length == 1 && it.length > 1 ? false : false;
    sin.forEach((q, i) => {
      q.texto = comoNombre(l[i].t);
      if (l[i].ed) q.botella = l[i].ed;
    });
    return true;
  }
  /* un pedido desde cero */
  function construye(cs, ctx) {
    const it = [];
    let grupo = null,
      malo = false,
      edLibre = null;
    const propios = [];
    ctx = { ...ctx };
    cs = cs.slice();
    /* «una caja para mi boda, 25 cajas con…»: la primera solo era el tema */
    if (
      cs.length > 1 &&
      cs[0].una &&
      cs[0].cerrada &&
      cs[0].base.caja &&
      !cs[0].base.ed &&
      !cs[0].base.textos &&
      !cs[0].base.tipo &&
      vacio(cs[0].val) &&
      cs[1].n > 4 &&
      cs[1].base.caja &&
      !cs[1].otra
    )
      cs.shift();
    for (let j = 0; j < cs.length; j++) {
      const np = cs[j];
      if (np.verbo && !np.det && np.val.textos && !it.length) {
        propios.push({ nombres: np.val.textos, val: { ed: np.val.ed } });
        continue;
      }
      /* «las dos con Plata, una que diga Memo y la otra Tere» */
      if ((np.todas || np.cuantas) && !it.length && j < cs.length - 1 && !np.luego) {
        np.luego = true;
        cs.push(np);
        continue;
      }
      /* «me gustó la caja de regalo, quiero una con Plata»; «cajas con nombre: una que diga…» */
      const sig = cs[j + 1];
      if (
        !np.n &&
        !np.verbo &&
        !np.op &&
        (np.base.caja || np.base.tipo || np.base.botella) &&
        !np.base.ed &&
        !np.base.textos &&
        vacio(np.val) &&
        sig &&
        sig.n &&
        !sig.op &&
        !sig.base.caja &&
        !sig.base.tipo &&
        !sig.base.botella &&
        !sig.base.suelta &&
        (sig.una || sig.otra || !np.det)
      ) {
        ctx.vista = clase(np, {});
        continue;
      }
      if (np.propio) {
        propios.push(np);
        continue;
      }
      const b = np.base,
        v = np.val,
        sustantivo = b.caja || b.tipo || b.botella || b.suelta,
        textos = parte(b.textos || v.textos || (b.persona ? [b.persona] : null), np.n),
        ed = b.ed || v.ed;
      if (np.op == 'quita' || v.quita) {
        const fuera = it.filter((q) => encaja(q, b));
        if (!fuera.length) {
          if (vacio(b) || !ed) continue; // «sin caja», y no llevaba
          malo = true;
          continue;
        }
        for (const q of fuera.slice(0, np.n || fuera.length)) it.splice(it.indexOf(q), 1);
        continue;
      }
      if (np.todas || np.cuantas || np.mitad) {
        if (np.hecha) continue;
        if (!ed && !textos && !b.tipo && !v.tipo) continue;
        if (np.mitad) {
          const libres = it.filter((q) => !q.botella);
          libres.slice(0, Math.ceil(it.length / 2)).forEach((q) => (q.botella = ed || ''));
          continue;
        }
        const l = np.cuantas && np.cuantas != it.length ? it.filter((q) => q.tipo != 'suelta') : it;
        if (np.cuantas && np.cuantas != l.length) malo = true;
        l.forEach((q) => {
          if (ed && !(q.tipo == 'suelta' && q.botella)) q.botella = ed;
          if (textos && q.tipo != 'suelta') ponle(q, {}, une(textos));
          if (b.tipo || v.tipo) ponle(q, { tipo: b.tipo || v.tipo });
        });
        continue;
      }
      /* «…, la botella Plata», «y adentro la dorada», «Oro.»: es la de la caja que ya dijo */
      const vacias = it.filter((q) => q.tipo != 'suelta' && !q.botella);
      if (
        !np.n &&
        ed &&
        vacias.length &&
        !b.caja &&
        !b.tipo &&
        !b.quien &&
        !textos &&
        !b.suelta &&
        b.orden == undefined &&
        !np.otra &&
        !(np.det && np.con == 'y')
      ) {
        vacias.forEach((q) => (q.botella = ed));
        continue;
      }
      /* «con Oro, caja personalizada…» */
      if (np.verbo && !np.det && ed && !it.length) {
        edLibre = ed;
        continue;
      }
      if ((np.det || np.verbo || np.reves) && !np.n) {
        if (np.reves) {
          const eds = [...new Set(it.map((q) => q.botella))];
          if (eds.length == 2) it.forEach((q) => (q.botella = eds[q.botella == eds[0] ? 1 : 0]));
          continue;
        }
        const { ed: suEd, ...sinEd } = b;
        let l = it.filter((q) => encaja(q, b));
        if (!l.length && suEd) l = it.filter((q) => encaja(q, sinEd) && !q.botella);
        if (np.otra)
          l = (grupo && grupo.some((q) => (ed ? !q.e : !q.t)) ? grupo : it).filter(
            (q) => !(q.t && q.e) && !(ed ? q.e : q.t) && encaja(q, sinEd),
          );
        if (b.orden != undefined) l = [it[b.orden < 0 ? it.length - 1 : b.orden]].filter(Boolean);
        if (np.deicta && vacio(b)) l = it.slice(-1);
        if (np.verbo && !np.det) l = it.slice(-1);
        /* «2 cajas, la personalizada con… y la de regalo con…» */
        if (!l.length && (b.tipo || b.quien || textos) && grupo) l = grupo.filter((q) => !q.t).slice(0, 1);
        if (l.length) {
          if (np.parte && l.some((q) => !q.t)) l = l.filter((q) => !q.t);
          const suyas =
            np.plural || np.parte
              ? l
              : l
                  .filter((q) => !q.ya)
                  .slice(0, 1)
                  .concat(l)
                  .slice(0, 1);
          suyas.slice(0, np.parte || suyas.length).forEach((q) => {
            ponle(q, { ed, tipo: b.tipo || v.tipo, caja: v.caja, quien: b.quien }, textos ? une(textos) : undefined);
            q.ya = q.t = true;
            if (ed) q.e = true;
          });
          if (v.n && l.length) {
            const mas = v.n - l.length;
            for (let i = 0; i < mas; i++) it.push({ ...l[0] });
            for (let i = 0; i > mas; i--) it.splice(it.lastIndexOf(l[l.length - 1 + i]), 1);
          }
          continue;
        }
        if (!sustantivo && !ed) {
          if (!vacio(v)) malo = true;
          continue;
        }
        it.push({ ...pieza(clase(np, ctx, it[it.length - 1]), ed || edLibre, une(textos), b.quien), ya: true });
        edLibre = null;
        grupo = null;
        continue;
      }
      const n = np.n || 1,
        soloEd = !!ed && !textos && !b.tipo,
        juntas = cs
          .slice(j)
          .filter((x) => x.n && (x.base.ed || x.base.textos) && !x.base.caja && !x.base.botella && !x.base.suelta)
          .reduce((t, x) => t + x.n, 0),
        libres = (grupo || []).filter((q) => (soloEd ? !q.botella && !q.e : !q.t));
      if ((np.modo == 'fija' || np.cambia) && it.length && !sustantivo && !ed && !textos) {
        /* «tres de Plata, no, cuatro» */
        const u = it[it.length - 1],
          l = it.filter((q) => q.tipo == u.tipo && q.botella == u.botella && q.texto == u.texto);
        for (let i = l.length; i < n; i++) it.push({ ...u });
        l.slice(n).forEach((q) => it.splice(it.indexOf(q), 1));
        continue;
      }
      if (
        libres.length >= n &&
        !b.caja &&
        !b.botella &&
        !b.suelta &&
        !(b.tipo && libres[0].fijo) &&
        (ed || textos || b.quien || b.tipo) &&
        !(
          np.con != 'con' &&
          ed &&
          !textos &&
          !b.quien &&
          !np.una &&
          !np.otra &&
          libres[0].fijo &&
          np.con != null &&
          juntas != libres.length
        )
      ) {
        libres.slice(0, n).forEach((q, i) => {
          ponle(
            q,
            { ed, tipo: b.tipo, quien: b.quien },
            textos ? (textos.length == n && n > 1 ? textos[i] : une(textos)) : undefined,
          );
          if (ed) q.e = true;
          if (!soloEd) q.t = true;
        });
        continue;
      }
      if (!sustantivo && !ed && !textos && !np.mas) {
        /* «quiero dos: una con grabado… y otra sencilla»; «quiero 3: dos Oro y una Plata» */
        const sigue = cs.slice(j + 1);
        if (
          n > 1 &&
          sigue.filter((x) => x.n).reduce((t, x) => t + x.n, 0) == n &&
          sigue.every((x) => !x.n || x.base.ed)
        )
          continue;
        if (n > 1 && sigue.some((x) => x.base.textos || x.base.tipo || (x.val.textos && !x.base.caja))) {
          grupo = Array.from({ length: n }, () => pieza('caja', '', '', ''));
          it.push(...grupo);
          continue;
        }
        if (np.otra && it.length) {
          it.push({ ...it[it.length - 1], texto: '', para: b.quien });
          continue;
        }
        if (!ctx.vista && ctx.platica && ctx.platica.ed && !it.length && (ctx.pide || np.pon)) {
          for (let i = 0; i < n; i++) it.push(pieza(ctx.platica.tipo || 'suelta', ctx.platica.ed, '', b.quien));
          continue;
        }
        if (np.una && !np.otra && !(ctx.vista && (ctx.pide || np.pon))) continue; // «una pregunta»
        if (ctx.vista && np.n) {
          const nuevas = Array.from({ length: n }, () =>
            pieza(
              ctx.vista == 'caja' || ctx.vista == 'pers' ? ctx.vista : 'suelta',
              METAL.includes(ctx.vista) ? ctx.vista : ctx.vistaEd,
              '',
              b.quien,
            ),
          );
          it.push(...nuevas);
          if (n > 1 && nuevas[0].tipo != 'suelta') grupo = nuevas;
          continue;
        }
        malo = true;
        continue;
      }
      const k = clase(np, ctx, it[it.length - 1]);
      if (k == 'suelta' && !ed) {
        /* «5 botellas: 3 Plata y 2 Oro» */
        const mitades = cs.slice(j + 1).filter((x) => x.mitad && (x.base.ed || x.val.ed));
        if (mitades.length == 2 && n % 2 == 0) {
          mitades.forEach((x) => {
            for (let i = 0; i < n / 2; i++) it.push(pieza('suelta', x.base.ed || x.val.ed));
            x.hecha = true;
          });
          continue;
        }
        const luego = cs.slice(j + 1).filter((x) => x.n && x.base.ed && !x.base.caja && !x.base.tipo);
        if (luego.length && luego.reduce((t, x) => t + x.n, 0) == n) continue;
        /* «La Plata. Dos botellas.» */
        if (it.length == 1 && it[0].tipo == 'suelta') {
          for (let i = 1; i < n; i++) it.push({ ...it[0] });
          continue;
        }
        if (
          luego.length == 0 &&
          cs.slice(cs.indexOf(np) + 1).some((x) => !x.n && x.base.ed && !x.base.caja && !it.length)
        ) {
          const x = cs.slice(cs.indexOf(np) + 1).find((y) => !y.n && y.base.ed);
          x.n = n;
          continue;
        }
        if (ctx.vista && METAL.includes(ctx.vista))
          for (let i = 0; i < n; i++) it.push(pieza('suelta', ctx.vista, '', b.quien));
        else malo = true;
        continue;
      }
      const nuevas = Array.from({ length: n }, (_, i) => ({
        ...pieza(
          k,
          ed || (k != 'suelta' ? edLibre : ''),
          textos ? (textos.length == n && n > 1 ? textos[i] : une(textos)) : '',
          b.quien,
        ),
        fijo: !!(b.tipo || b.regalo),
        varias: (np.pelada && !np.n) || np.cadaQuien,
        ya: !!ed,
        e: !!ed,
        t: !!textos,
      }));
      if (textos && textos.length > 1 && n > 1 && textos.length != n) malo = true;
      it.push(...nuevas);
      if (k != 'suelta') grupo = n > 1 ? nuevas : null;
    }
    if (!bautiza(it, propios)) malo = true;
    if (edLibre && !it.length) malo = true;
    return { items: it.map(({ ya, fijo, e, t, varias, ...q }) => q), malo };
  }
  const conLlama = (q, np, v) => {
    /* «se llama Omar», y dice «Padrino Óscar»: solo cambia el nombre */
    const [t0, ...r] = (q.texto || '').split(' ');
    return np.llama &&
      v.textos &&
      v.textos.length == 1 &&
      r.length == 1 &&
      !v.textos[0].includes(' ') &&
      palabras_(t0).some((w) => GENTE_RE.test(w))
      ? { ...v, textos: [`${t0} ${v.textos[0]}`] }
      : v;
  };
  /* cambios sobre un pedido que ya existe */
  function ajusta(S, cs, ctx) {
    let it = S.map((q) => ({ ...q })),
      malo = false,
      hizo = 0;
    const ya = new Set(),
      cajas = () => it.filter((q) => q.tipo != 'suelta'),
      saca = (q) => it.splice(it.indexOf(q), 1),
      nums = cs.filter((np) => np.n && !np.op && !np.det && (np.base.ed || np.base.caja || np.base.tipo));
    cs = cs.filter((np) => !np.ajeno);
    /* «perdón, eran 1 Rosa y 2 Plata»: todo otra vez */
    if (nums.length > 1 && nums.length == cs.filter((np) => !np.reves).length && nums[0].modo == 'fija') {
      if (
        S.every((q) => q.tipo != 'suelta') &&
        nums.every((np) => !np.base.caja && !np.base.tipo && !np.base.botella && np.base.ed) &&
        nums.reduce((t, x) => t + x.n, 0) == S.length
      ) {
        nums.flatMap((np) => Array(np.n).fill(np.base.ed)).forEach((ed, i) => (it[i].botella = ed));
        return { items: it, malo, hizo: 1 };
      }
      const r = construye(cs, ctx),
        eds = [...new Set(S.map((q) => q.botella))];
      if (eds.length == 1 && r.items.every((q) => !q.botella)) r.items.forEach((q) => (q.botella = eds[0]));
      return { items: r.items, malo: r.malo, hizo: 1 };
    }
    /* 3 cajas sin botella, y «una con cada mezcal» */
    const sinBotella = cajas().filter((q) => !q.botella);
    if (cs.length == 3 && cs.every((np) => np.cada) && sinBotella.length == cs.reduce((t, np) => t + np.n, 0)) {
      cs.flatMap((np) => Array(np.n).fill(np.base.ed)).forEach((ed, i) => (sinBotella[i].botella = ed));
      return { items: it, malo, hizo: 1 };
    }
    let ultima =
      ctx.tocada &&
      it.find((q) => q.tipo == ctx.tocada.tipo && q.botella == ctx.tocada.botella && q.texto == ctx.tocada.texto);
    const paraTexto = () => {
      const c = cajas(),
        sin = c.filter((q) => q.tipo == 'pers' && !q.texto),
        lisas = c.filter((q) => !q.texto),
        pers = c.filter((q) => q.tipo == 'pers');
      return sin.length
        ? sin
        : c.length == 1
          ? c
          : pers.length == 1
            ? pers
            : lisas.length == 1
              ? lisas
              : ultima && ultima.tipo != 'suelta'
                ? [ultima]
                : igualitos(c) && c.length
                  ? c
                  : null;
    };
    const busca = (np) => {
      let { base: b } = np;
      if (np.varios) return it.filter((q) => np.varios.some((x) => esDe(q, x)));
      if (b.botella && !it.some((q) => q.tipo == 'suelta')) b = { ...b, botella: undefined };
      if (np.pron && np.entero) return it.slice();
      if (np.pron && np.plural && igualitos(it)) return it.slice();
      if (np.pron) return ultima && it.includes(ultima) ? [ultima] : igualitos(it) ? it.slice() : null;
      if (b.orden != undefined) {
        const de = cajas().length ? cajas() : it;
        return [de[b.orden < 0 ? de.length - 1 : b.orden]].filter(Boolean);
      }
      if (np.todas || np.cuantas) {
        const l =
          b.caja || b.tipo || np.val.textos || np.val.tipo
            ? cajas()
            : b.botella
              ? it.filter((q) => q.tipo == 'suelta')
              : it;
        if (np.cuantas) {
          const m = [l, cajas(), it, it.filter((q) => b.ed && q.botella == b.ed)].find((x) => x.length == np.cuantas);
          return m || null;
        }
        return b.ed && np.val.quita ? l.filter((q) => q.botella == b.ed) : l;
      }
      if (np.otra) {
        const l = it.filter(
          (q) => !ya.has(q) && encaja(q, b) && !(ultima && ultima.tipo != 'suelta' && q.tipo == 'suelta' && !b.ed),
        );
        if (ya.size || np.plural) return l;
        const otras = l.filter((q) => q != ultima);
        return ultima && otras.length == 1
          ? otras
          : cajas().filter((q) => q != ultima).length == 1 && cajas().includes(ultima)
            ? cajas().filter((q) => q != ultima)
            : l.filter((q) => !q.botella).length == 1
              ? l.filter((q) => !q.botella)
              : null;
      }
      let l = it.filter((q) => encaja(q, b));
      if (vacio(b) && np.val.textos && !np.parte && !np.plural) {
        const lisas = cajas().filter((q) => !q.texto);
        return lisas.length == 1 ? lisas : paraTexto();
      }
      if (vacio(b))
        return np.parte && igualitos(cajas().length ? cajas() : it)
          ? cajas().length
            ? cajas()
            : it
          : ultima && it.includes(ultima)
            ? [ultima]
            : igualitos(it)
              ? it.slice()
              : cajas().length == 1
                ? cajas()
                : null;
      /* la dijo por su nombre y además su botella ya no es esa */
      if (!l.length && b.quien && b.ed) l = it.filter((q) => encaja(q, { quien: b.quien }));
      /* «las Oro Rosa», si lleva sueltas y además una caja: habla de las botellas */
      if (b.ed && Object.keys(b).length == 1) {
        const s = l.filter((q) => q.tipo == 'suelta');
        if (s.length && s.length < l.length && s.length > 1 == !!np.plural) l = s;
      }
      return l.length ? l : null;
    };
    const propios = cs.filter((np) => np.propio);
    cs = cs.filter((np) => !np.propio);
    const agregaN = (np) => {
      const b = np.base,
        ed = b.ed || np.val.ed,
        textos = b.textos || np.val.textos || (b.persona ? [b.persona] : null),
        n = np.n || 1,
        previa = ultima || it[it.length - 1];
      if (
        np.igual ||
        (np.mas && !ed && !b.caja && !b.tipo && !textos) ||
        (np.otra && !ed && !b.caja && !b.tipo && !b.botella && !textos)
      ) {
        const de = np.copia || (igualitos(it) ? it[0] : previa);
        if (!de) return false;
        const suyos = textos || (de.tipo == 'pers' && np.suyos) || null,
          nuevas = Array.from({ length: n }, (_, k) => {
            const q = { ...de, para: b.quien, ...(ed ? { botella: ed } : {}) };
            if (suyos) ponle(q, {}, suyos.length == n ? suyos[k] : une(suyos));
            return q;
          });
        if (np.suyos) propios.splice(0);
        it.push(...nuevas);
        ultima = nuevas[0];
        return true;
      }
      /* «otra, pero que diga Tía Concha» */
      if (np.otra && textos && !ed && !b.caja && !b.tipo && previa && previa.tipo != 'suelta') {
        const q = { ...previa };
        ponle(q, {}, une(textos));
        it.push(q);
        ultima = q;
        return true;
      }
      const r = construye([np], { ...ctx, vista: null });
      if (r.malo || !r.items.length) return false;
      /* «y otra con Oro»: otra caja, si lo último fue una caja */
      if (
        (np.otra || np.numero) &&
        np.con == 'con' &&
        !b.botella &&
        !b.suelta &&
        r.items[0].tipo == 'suelta' &&
        previa &&
        previa.tipo != 'suelta'
      )
        r.items.forEach((q) => (q.tipo = 'caja'));
      it.push(...r.items);
      ultima = r.items[0];
      return true;
    };
    for (let i = 0; i < cs.length; i++) {
      const np = cs[i],
        b = np.base,
        v = np.val;
      /* «deja nada más las de Plata» */
      if (np.solo && np.det && !np.op && vacio(v) && !vacio(b) && !np.otra) {
        const l = busca(np);
        if (!l && b.ed) {
          const r = construye([{ ...np, solo: false }], ctx);
          it = r.items;
          malo = malo || r.malo;
          hizo++;
        } else if (!l) malo = true;
        else {
          it = l.slice();
          hizo++;
        }
        continue;
      }
      if (np.reves) {
        const l = cajas().length > 1 ? cajas() : it,
          eds = [...new Set(l.map((q) => q.botella))];
        if (l.length == 2 && l.every((q) => q.tipo != 'suelta'))
          [l[0].botella, l[1].botella] = [l[1].botella, l[0].botella];
        else if (eds.length == 2) l.forEach((q) => (q.botella = eds[q.botella == eds[0] ? 1 : 0]));
        else malo = true;
        hizo++;
        continue;
      }
      /* vuelve a poner lo que quitó */
      if (np.op == 'vuelve') {
        const cuenta = (l, q) =>
          l.filter((x) => x.tipo == q.tipo && x.botella == q.botella && x.texto == q.texto).length;
        const faltan = (de) => {
          const l = [];
          de.forEach((q) => {
            if (cuenta(l, q) + cuenta(it, q) < cuenta(de, q)) l.push({ ...q });
          });
          return l;
        };
        let l = null;
        for (const h of [...ctx.historia].reverse()) {
          const f = faltan(h).filter((q) => np.pron || encaja(q, b));
          if (f.length) {
            l = np.todo ? null : f;
            if (np.todo) it = h.map((q) => ({ ...q }));
            break;
          }
        }
        if (l) {
          l = np.n ? l.slice(0, np.n) : l;
          /* «regrésame las de Oro»: las había cambiado, no quitado */
          const S0 = [...ctx.historia]
            .reverse()
            .find((h) => h.length == it.length && faltan(h).length == l.length && !np.pron);
          if (S0) it = S0.map((q) => ({ ...q }));
          else it.push(...l);
          if (l.length) ultima = it[it.length - 1];
        } else if (!np.todo) malo = true;
        hizo++;
        continue;
      }
      if (np.op == 'envez') {
        const l = busca({ ...np, det: true }),
          sig = cs[i + 1];
        if (!l || !sig || !(sig.base.ed || sig.val.ed)) {
          malo = true;
          continue;
        }
        const q = l.filter((x) => x.tipo == 'suelta')[0] || l[0];
        q.botella = sig.base.ed || sig.val.ed;
        i++;
        hizo++;
        continue;
      }
      if (np.op == 'quita' || v.quita) {
        const base = v.ed && !b.ed ? { ...b, ed: v.ed } : b,
          l = busca({ ...np, base });
        if (!l) {
          if (!np.suave) malo = true;
          continue;
        }
        let van = np.n || (np.parte ? np.parte : 0);
        if (!van && !np.plural && !np.pelada && l.length > 1) {
          if (igualitos(l) && l[0].tipo == 'suelta') van = l.length;
          else if (igualitos(l)) van = 1;
          else {
            malo = true;
            continue;
          }
        }
        if (van > l.length) malo = true;
        l.slice(0, van || l.length).forEach(saca);
        hizo++;
        continue;
      }
      if (np.det || np.verbo || np.cuantas || np.todas) {
        const { ed, ...sinEd } = b;
        let l = busca(np);
        /* «la caja mejor de Oro», «la oro»: la botella es lo nuevo */
        let nuevo = v;
        const nones = cajas().filter((q) => !q.botella);
        if (ed && vacio(v) && vacio(sinEd) && np.det && !np.otra && !np.todas && !np.cuantas) {
          /* «la Plata», «con la Oro»: contesta cuál va en la caja, o cambia la que lleva */
          const destino = nones.length
            ? nones
            : np.modo == 'fija' && !l && igualitos(it)
              ? it
              : np.modo == 'fija' && !l && ultima
                ? [ultima]
                : null;
          if (destino) {
            destino.forEach((q) => ponle(q, { ed }));
            hizo++;
          }
          continue;
        }
        if (!l && ed && (np.otra || !vacio(sinEd))) {
          l = busca({ ...np, base: sinEd });
          nuevo = { ...v, ed: v.ed || ed };
        }
        if ((np.todas || np.cuantas) && ed && !v.ed && l) nuevo = { ...v, ed };
        if (np.verbo && !np.det) {
          l =
            v.textos || v.tipo
              ? paraTexto()
              : cajas().filter((q) => !q.botella).length
                ? cajas().filter((q) => !q.botella)
                : ultima && it.length > 1
                  ? [ultima]
                  : igualitos(it)
                    ? it
                    : null;
        }
        /* «mi papá es bien serio, mejor con la dorada»: habla de quien la recibe */
        if (!l && np.gente && v.ed && !np.varios) l = igualitos(it) ? it.slice() : it.length > 1 ? null : it;
        if (vacio(nuevo)) {
          /* solo la nombra: «la de Oro» no cambia nada */
          if (l && l.length == 1) ultima = l[0];
          else if (!l && np.modo == 'suma' && b.quien && agregaN({ ...np, n: 1, otra: true })) hizo++;
          continue;
        }
        if (!l) {
          malo = true;
          continue;
        }
        if (nuevo.n) {
          const l1 = l.filter((q) => igualitos([q, l[0]]));
          for (let k = l1.length; k < nuevo.n; k++) it.push({ ...l1[0] });
          l1.slice(nuevo.n).forEach(saca);
          hizo++;
          if (vacio({ ...nuevo, n: undefined }) || Object.keys(nuevo).length == 1) continue;
        }
        if (np.parte) {
          if (!igualitos(l) && l.length > np.parte) malo = true;
          l = l.slice(-np.parte);
        } else if (!np.plural && !np.todas && !np.cuantas && l.length > 1) {
          const una = l.filter((q) => !ya.has(q));
          if (!igualitos(l)) {
            malo = true;
            continue;
          }
          l = np.verbo && !np.det ? l : una.slice(0, 1);
        }
        if (!l.length) {
          malo = true;
          continue;
        }
        const textos = nuevo.textos;
        l.forEach((q, k) => {
          ponle(
            q,
            conLlama(q, np, nuevo),
            textos && textos.length > 1 ? (textos.length == l.length ? textos[k] : une(textos)) : undefined,
          );
          ya.add(q);
        });
        ultima = l[0];
        hizo++;
        continue;
      }
      if (np.n || np.pelada) {
        /* «dos botellas sueltas: una Plata y una Rosa» */
        const luego = cs.slice(i + 1).filter((x) => x.n && x.base.ed && !x.base.caja && !x.base.tipo);
        if (
          np.n > 1 &&
          !b.ed &&
          !b.caja &&
          !b.tipo &&
          !b.textos &&
          luego.length > 1 &&
          luego.reduce((t, x) => t + x.n, 0) == np.n
        ) {
          luego.forEach((x) => (x.base.suelta = !!(b.botella || b.suelta)));
          continue;
        }
        const n = np.n || 1,
          ed = b.ed,
          sin = cajas().filter((q) => !q.botella),
          sustantivo = b.caja || b.tipo || b.botella || b.suelta;
        if (np.igual && cs[i + 1] && cs[i + 1].det && vacio(cs[i + 1].val)) {
          const l = busca(cs[i + 1]);
          if (l) np.copia = l[0];
          i++;
        }
        /* «una Edna y otra Rocío»: para las que no dicen nada */
        const mudas = cajas().filter((q) => q.tipo == 'pers' && !q.texto);
        if (b.textos && mudas.length >= n && !b.caja && !np.mas && np.modo != 'suma') {
          mudas
            .slice(0, n)
            .forEach((q, k) =>
              ponle(q, { ed, quien: b.quien }, b.textos.length == n && n > 1 ? b.textos[k] : une(b.textos)),
            );
          hizo++;
          continue;
        }
        /* lleva 2 de regalo iguales → «una que diga Papá»: es una de ésas */
        const lisas = cajas().filter((q) => !q.texto);
        if (
          b.textos &&
          b.textos.length == n &&
          lisas.length > n &&
          igualitos(lisas) &&
          !sustantivo &&
          !np.otra &&
          !np.mas &&
          np.modo != 'suma'
        ) {
          lisas.slice(0, n).forEach((q, k) => {
            ponle(q, { ed, quien: b.quien }, b.textos[k]);
            ultima = q;
          });
          hizo++;
          continue;
        }
        /* contesta de qué botella van las cajas */
        if (
          ed &&
          sin.length >= n &&
          (!sustantivo || (b.caja && !b.tipo && np.modo != 'suma')) &&
          !np.mas &&
          !np.igual &&
          (np.con == 'con' || sin.length >= cs.reduce((s, q) => s + (q.n || 0), 0))
        ) {
          sin.slice(0, np.pelada ? sin.length : n).forEach((q) => {
            ponle(q, { ed, quien: b.quien }, b.textos ? une(b.textos) : undefined);
            ya.add(q);
          });
          hizo++;
          continue;
        }
        if (np.pelada && !np.n) {
          /* «de Oro», «Plata»: lo mismo con otra botella */
          if (ed && !b.caja && !b.tipo) {
            const l = igualitos(it) ? it : ultima ? [ultima] : null;
            if (l && np.modo != 'suma') {
              l.forEach((q) => ponle(q, { ed }));
              hizo++;
            } else malo = true;
            continue;
          }
          if (b.textos) {
            malo = true;
            continue;
          }
          if (np.modo == 'suma') {
            if (agregaN({ ...np, n: 1 })) hizo++;
            else malo = true;
            continue;
          }
          malo = true;
          continue;
        }
        if (np.modo == 'fija' && !np.otra && !np.mas) {
          if (b.quien && !ed) {
            /* «Sergio solo quiere una» */
            const suyas = it.filter((q) => esDe(q, b.quien));
            if (!suyas.length || !igualitos(suyas)) malo = true;
            else {
              for (let k = suyas.length; k < n; k++) it.push({ ...suyas[0] });
              suyas.slice(n).forEach(saca);
              hizo++;
            }
            continue;
          }
          const tipo = sustantivo ? clase(np, ctx) : null,
            mismas = it.filter(
              (q) =>
                (!tipo ||
                  (tipo == 'suelta' ? q.tipo == 'suelta' : tipo == 'pers' ? q.tipo == 'pers' : q.tipo != 'suelta')) &&
                (!ed || q.botella == ed),
            );
          if (!ed && !sustantivo) {
            const l = igualitos(it) ? it : null;
            if (!l || !l.length) {
              malo = true;
              continue;
            }
            const de = l[0];
            it = Array.from({ length: n }, (_, k) => ({ ...(l[k] || de) }));
            hizo++;
            continue;
          }
          if (mismas.length && igualitos(mismas) && !b.textos) {
            for (let k = mismas.length; k < n; k++) it.push({ ...mismas[0] });
            mismas.slice(n).forEach(saca);
            hizo++;
            continue;
          }
          if (nums.length == 1 && igualitos(it)) {
            const r = construye([np], ctx);
            it = r.items;
            malo = malo || r.malo;
            hizo++;
            continue;
          }
          malo = true;
          continue;
        }
        if (np.una && !sustantivo && !ed && !b.textos && !np.mas && !np.otra && !np.igual) continue; // «una pregunta»
        if (agregaN(np)) hizo++;
        else malo = true;
      }
    }
    if (propios.length && it.some((q) => q.tipo == 'pers' && !q.texto)) {
      if (!bautiza(it, propios)) malo = true;
      hizo++;
    }
    return { items: it, malo, hizo };
  }

  /* ── lo que ve el resto ── */
  /* lee(frase, cosas que lleva, { vista, historia, tocada }) → { items, malo, raras, pide } o null si no habla del pedido */
  /* la ciudad y la fecha no son del pedido, pero «Team Monterrey» sí: lo que se graba no se toca */
  function sinLugar(orig) {
    let tapa = orig;
    for (const f of fichas_(orig))
      if (f.textos && f.k == 'dice') for (const t of f.textos) tapa = tapa.replace(t, (x) => '\u00a4'.repeat(x.length));
    const l = lugares(tapa.replace(RE_FECHA, (q) => ' '.repeat(q.length))).resto;
    if (l.length != tapa.length) return tapa == orig ? l : orig;
    return [...Array(orig.length).keys()].map((i) => (tapa[i] == '\u00a4' ? orig[i] : l[i])).join('');
  }
  /* lleva 4 cajas sin botella → «yo Plata, Dani Oro, y las otras dos Rosa»: cada pedazo una botella, y la cuenta da exacta */
  function reparte(orig, S) {
    const faltan = S.filter((q) => q.tipo != 'suelta' && !q.botella);
    if (faltan.length < 2 || /[?¿]/.test(orig) || orig.length > 140) return null;
    const partes = orig.split(/\s*[,;.\n]\s*(?:y\s+)?|\s+y\s+/u).filter((x) => /\p{L}/u.test(x)),
      van = [];
    for (const x of partes) {
      const f = fichas_(x),
        eds = f.filter((t) => t.k == 'ed'),
        num = f.find((t) => t.k == 'num');
      if (
        eds.length != 1 ||
        f.some((t) => ['quita', 'quitala', 'cambia', 'mas', 'dice', 'suelta', 'botella', 'todas'].includes(t.k))
      )
        return null;
      for (let i = 0; i < (num ? num.n : 1); i++)
        van.push({ ed: eds[0].v, de: f.find((t) => t.k == 'Nombre' || t.k == 'quien') });
      if (van.length > faltan.length) return null;
    }
    if (van.length != faltan.length || partes.length < 2) return null;
    const it = S.map((q) => ({ ...q })),
      libres = it.filter((q) => q.tipo != 'suelta' && !q.botella);
    /* primero las que dijo de quién son */
    const suya = (v) => v.de && libres.find((q) => !q.botella && esDe(q, v.de.v || (v.de.nombres || [])[0] || v.de.t));
    const quedan = van.filter((v) => {
      const q = suya(v);
      if (q) q.botella = v.ed;
      return !q;
    });
    quedan.forEach((v) => (libres.find((q) => !q.botella).botella = v.ed));
    return it;
  }
  function lee(orig, S, ctx = {}) {
    actual = S;
    platicadas = (ctx.platica && ctx.platica.dos) || [];
    orig = sinLugar(orig);
    const l = fichas_(orig),
      { c, raras, pide } = cosas(l);
    const justo = S.length > 1 && reparte(orig, S);
    if (justo)
      return {
        items: justo,
        malo: false,
        hizo: 1,
        raras: 0,
        pide: true,
        cotiza: false,
        seguro: true,
        cosas: [{ det: true, base: {}, val: { ed: true } }],
        largo: l.length,
      };
    if (!c.length) return null;
    const x = { historia: [], pide, ...ctx },
      r = S.length ? ajusta(S, c, x) : construye(c, x);
    if (r.items.length > 60) return null;
    const cotiza =
      /(?:^| )(?:[ck]uant[oa]s?(?! (?:se )?(?:tard|tiemp|demor|dur|mid|pes(?!o)|alcoh|falt|grad|dia|hora|mililitr|ml|onza|piezas? tra|botellas? (?:tra|cab|ven)|caballit|llega))|precios?|cotiz\w*|costos?|cuestan?(?! (?:igual|lo mismo))|en cuanto|total de|me das (?:costo|precio)\w*)(?= |$)/.test(
        limpia(orig),
      );
    return { ...r, raras, pide, cotiza, cosas: c, largo: l.length };
  }
  /* quita lo que pregunta y deja lo que pide: «quiero una caja con Plata, ¿cuánto sería?», «¿me apartas dos Oro?» */
  const DUDA =
      /(?<!\p{L})(?:cu[aá]nt\p{L}*|qu[eé](?=\s+(?:tal|trae|incluye|precio|costo|diferencia|tan|d[ií]a|es|son|onda|me|le))|c[oó]mo|cu[aá]ndo|d[oó]nde|cu[aá]l\p{L}*|tienen?|hacen|hay|aceptan?|se\s+puede|puedo|llegan?|tardan?|alcanzan?|sirve|sabe|traen?|incluyen?|en\s+cu[aá]nto|sale(?=\s+(?:en|m[aá]s|a|muy|car))|qui[eé]n|por\s+qu[eé]|es\s+(?:de|muy|cierto)|son\s+de|ser[ií]a)(?!\p{L})/iu,
    PIDE_ =
      /(?<!\p{L})(?:me|nos|le)\s+(?:das?|d[ae]n|mandas?|apuntas?|anotas?|pones?|apartas?|vendes?|regalas?|agregas?|preparas?|podr[ií]as?|puedes?|puede)(?!\p{L})|(?<!\p{L})(?:quiero|quisiera|ocupo|necesito|puedes?\s+(?:poner|agregar|mandar|cambiar|quitar|apartar)|podr[ií]as?\s+(?:poner|agregar|mandar|cambiar|quitar|apartar))/iu;
  function pide(orig) {
    const l = [];
    orig = orig.replace(
      /(?<!\p{L})(?:porque|pq|xq|ya\s+que|que\s+luego\s+dice\p{L}*|(?:al\s+)?fin\s+que)(?!\p{L})(?!\s*[?¿])[^,;.!?¿\n]*/giu,
      (x) => ' '.repeat(x.length),
    );
    for (const x of orig.split(/(?<=[.!?\n])\s*|(?=¿)/u)) {
      if (!/[?¿]/.test(x)) {
        l.push(x);
        continue;
      }
      const t = x.replace(/[¿?]/g, ' ');
      const d = DUDA.exec(t);
      if (!d) {
        if (PIDE_.test(t)) l.push(t);
        continue;
      }
      const corte = t.slice(0, d.index).lastIndexOf(','),
        antes = corte > 0 ? t.slice(0, corte) : '';
      if (antes && (PIDE_.test(antes) || /^\s*(?:\p{L}+\s+){0,2}(?:\d+|una?|dos|tres|cuatro)\s/iu.test(antes)))
        l.push(`${antes}.`);
      else if (PIDE_.test(t.slice(0, d.index)) && corte < 0 && d.index > 12) l.push(`${t.slice(0, d.index)}.`);
    }
    return l.join(' ').trim();
  }
  return { lee, pide, fichas: fichas_ };
})();
