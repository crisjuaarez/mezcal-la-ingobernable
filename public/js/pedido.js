/* ───────── 3. Pedido: modelo e intérprete, sin interfaz ─────────
   `Pedido` guarda botellas sueltas y cajas; cada caja lleva su propia botella y su propio texto.
   `interpreta(texto)` convierte una frase en renglones; `Pedido.aplica()` los aplica y dice qué cambió.
   Regla de la casa: ante la duda se pregunta o se cobra de menos, nunca de más. */

const producto = (id) => N.prod.find((p) => p.id == id);
const esCaja = (id) => id == 'caja' || id == 'pers';
const TOPE = 99; // piezas por renglón; arriba de eso se cotiza por WhatsApp

/* ── texto ── */
const limpia = (s) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/(\d),(\d{3})\b/g, '$1$2') // «$2,100» es un número, no dos
    .replace(/[^a-z0-9ñ$§,;+ ]+/g, ' ')
    .replace(/([,;+])/g, ' $1 ')
    .replace(/\s+/g, ' ')
    .trim();

const LUGARES =
  'Acapulco,Aguascalientes,Baja California Sur,Baja California,Cabo San Lucas,Campeche,Cancún,Celaya,Chetumal,Chiapas,Chihuahua,Chilpancingo,Ciudad de México,CDMX,Ciudad Juárez,Coahuila,Colima,Cuernavaca,Culiacán,Durango,Ecatepec,Ensenada,Estado de México,Guadalajara,Guanajuato,Hermosillo,Hidalgo,Iguala,Irapuato,Jalisco,La Paz,León,Los Cabos,Matamoros,Mazatlán,Mérida,Mexicali,Michoacán,Monterrey,Morelia,Morelos,Nayarit,Nuevo León,Oaxaca,Pachuca,Playa del Carmen,Puebla,Puerto Vallarta,Querétaro,Quintana Roo,Reynosa,Saltillo,San Luis Potosí,San Miguel de Allende,Sinaloa,Sonora,Tabasco,Tamaulipas,Tampico,Tapachula,Taxco,Tepic,Tijuana,Tlaxcala,Tlaquepaque,Toluca,Torreón,Tulum,Tuxtla Gutiérrez,Uruapan,Veracruz,Villahermosa,Xalapa,Yucatán,Zacatecas,Zapopan,Zihuatanejo'
    .split(',')
    .map((nombre) => [nombre, new RegExp(`\\b${limpia(nombre)}\\b`)])
    .sort((a, b) => b[0].length - a[0].length);
const buscaLugar = (s) => (LUGARES.find(([, re]) => re.test(s)) || [])[0];

/* ── números escritos: «veinticinco», «treinta y dos», «una docena», «un par» ── */
const UNIDADES =
  'cero un dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciseis diecisiete dieciocho diecinueve veinte veintiun veintidos veintitres veinticuatro veinticinco veintiseis veintisiete veintiocho veintinueve'
    .split(' ')
    .reduce((m, w, i) => ({ ...m, [w]: i }), { una: 1, uno: 1, veintiuno: 21, veintiuna: 21 });
const DECENAS = { treinta: 30, cuarenta: 40, cincuenta: 50, sesenta: 60, setenta: 70, ochenta: 80, noventa: 90 };
const CIENTOS = { cien: 100, ciento: 100, cientos: 100, doscientas: 200, doscientos: 200, quinientas: 500, mil: 1000 };
const numeros = (s) =>
  s
    .replace(/\bmedia docena( de)?\b/g, ' 6 ')
    .replace(/\b(\d+|una?|dos|tres) docenas?( de)?\b/g, (_, n) => ` ${12 * (+n || UNIDADES[n])} `)
    .replace(/\bdocena( de)?\b/g, ' 12 ')
    .replace(/\b(un )?par( de)?\b/g, ' 2 ')
    .replace(
      /\b(treinta|cuarenta|cincuenta|sesenta|setenta|ochenta|noventa)( y (un|una|uno|dos|tres|cuatro|cinco|seis|siete|ocho|nueve))?\b/g,
      (_, d, _y, u) => ` ${DECENAS[d] + (u ? UNIDADES[u] : 0)} `,
    )
    .replace(/\b(cien|ciento|cientos|doscient[ao]s|quinientas|mil)\b/g, (w) => ` ${CIENTOS[w]} `)
    .replace(/\b[a-z]+\b/g, (w) => (w in UNIDADES ? String(UNIDADES[w]) : w));

/* ── fecha: «para el 6 de enero», «24/12», «el viernes», «Navidad» ── */
const MES = 'enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|setiembre|octubre|noviembre|diciembre';
const DIA = 'lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado|domingo';
const RE_FECHA = new RegExp(
  '(?:\\b(?:para|antes de|a m[aá]s tardar|llegue|el d[ií]a)\\s+)*(?:\\b(?:el|la|este|esta|del|al)\\s+)*(' +
    [
      `(?:${DIA})?\\s*\\d{1,2}\\s+de\\s+(?:${MES})(?:\\s+de[l]?\\s+\\d{4})?`,
      '\\d{1,2}/\\d{1,2}(?:/\\d{2,4})?',
      `(?:${DIA})(?:\\s+(?:que viene|pr[oó]ximo))?`,
      'pasado ma[ñn]ana',
      'nochebuena|navidad|a[ñn]o nuevo|d[ií]a de reyes|reyes magos|san valent[ií]n|d[ií]a de las madres|d[ií]a del padre|fin de semana|fin de a[ñn]o',
      `(?:pr[oó]xim[ao]|siguiente) semana|semana que viene|fin(?:es)? de (?:${MES})`,
    ].join('|') +
    ')(?![\\p{L}\\d])',
  'iu',
);

/* ── texto para grabar: entre comillas, «con el nombre…», «que diga…», «para Ana» ── */
const FIN_TEXTO =
  '(?=\\s*(?:[,.;:!?\\n]|$)|\\s+y\\s+(?:una?|otr[ao]s?|\\d+|dos|tres|cuatro|la|las|el|botella|oro|plata|con|que|m[aá]ndala|env[ií]ala)(?![\\p{L}])|\\s+(?:con|para|en|por|a)\\s|\\s+(?:botella|gracias|porfa|por favor)(?![\\p{L}]))';
const NO_ES_TEXTO =
  /^(?:o|y|que|para|especial\w*|personaliz\w*|de(?: la| el)?|en(?: la)?|va|lleva\w*|cu[aá]nt\w*|puede\w*|tiene\w*|se|es|grabad\w*|del?|la caja|cost\w*|cuesta\w*|por|si|no|hay|incluid\w*|completos?|empresa|marca|mi|su|tu|ustedes|usted)(?![\p{L}])/iu;
const PUNTO = '\u2024'; // guarda el lugar del punto en «A.B.» mientras se busca el final del texto
const NOMBRE = '[A-ZÁÉÍÓÚÑ][\\p{L}]+';
const LISTA_NOMBRES = new RegExp(
  `(?:(?:con\\s+)?los\\s+nombres(?:\\s+de)?\\s*:?|\\bpara)\\s+(${NOMBRE}(?:\\s*,\\s*${NOMBRE})*(?:\\s*,)?\\s+y\\s+${NOMBRE})(?![\\p{L}])`,
  'gu',
);
const PERSONA = new RegExp(
  `((?:se\\s+llama|llamad[ao]|\\bmi\\s+(?:espos|novi|herman|hij|amig|jef|t[ií]|abuel|suegr|prim|cuñad|mam|pap|comadr|compadr)[\\p{L}]*,?)(?=\\s+[A-ZÁÉÍÓÚÑ])|\\bpara(?=\\s+Rosa(?![\\p{L}])))\\s+(${NOMBRE}(?:\\s+${NOMBRE})*)`,
  'gu',
);
function sacaTextos(orig) {
  const textos = [],
    citas = [];
  const guarda = (x) => ` §${textos.push(x.replaceAll(PUNTO, '.').replace(/\s+/g, ' ').trim()) - 1} `;
  let t = orig.replace(/["“”«»]\s*([^"“”«»]{1,60}?)\s*["“”«»]/g, (_, x) => {
    citas.push(x.trim());
    return guarda(x);
  });
  const pers = /per[sz]onali[sz]|con (el )?nombre|§/i.test(t);
  /* «A.B.»: que el punto no corte las iniciales */
  t = t.replace(/(?<![\p{L}])(?:[A-ZÑ]\.\s?){2,4}/gu, (x) => x.replace(/\s/g, '').replace(/\./g, PUNTO) + ' ');
  /* «con los nombres Ana, Luis y Pedro», «para Ana, Luis y Pedro» */
  t = t.replace(LISTA_NOMBRES, (todo, x) =>
    pers && !buscaLugar(limpia(x)) ? guarda(x) : todo,
  );
  /* «mi esposa, se llama Rosa», «una Plata para Rosa»: es una persona, no una botella */
  t = t.replace(PERSONA, (_, antes, x) => (pers ? `${antes} ${guarda(x)}` : `${antes} `));
  let nombre;
  t = t.replace(
    /\b(?:me llamo|mi nombre es|a nombre de|soy(?= [A-ZÁÉÍÓÚÑ]))\s+([\p{L}]+(?:\s+[A-ZÁÉÍÓÚÑ][\p{L}]+){0,3})/u,
    (todo, x) => (buscaLugar(limpia(x)) || /^(de|una?|el|la|mayor|menor)$/i.test(x) ? todo : ((nombre = x), ' ')),
  );
  const dispara = new RegExp(
    "((?:con\\s+)?(?:(?:el|los|la|las|un|mi|su|tu)\\s+)?(?:nombres?|letras|iniciales|leyenda|frase|texto)(?:\\s+(?:de|del|que\\s+digan?|sea|es|son|a|por|dice))*\\s*:?|(?:que\\s+)?(?:digan?|dice)\\s*:?|grabad[oa]s?\\s+con)\\s+([\\p{L}\\d&][\\p{L}\\d &.'’\u2024-]*?)" +
      FIN_TEXTO,
    'giu',
  );
  t = t.replace(dispara, (todo, gatillo, x) =>
    NO_ES_TEXTO.test(x) || x.length > 60 || (/^grabad/i.test(gatillo) && /^(oro|plata|oro rosa|oro 24 ?k)$/i.test(x))
      ? todo
      : ` @texto ${guarda(x)}`,
  );
  /* «una caja personalizada para Ana y otra para Luis»: solo si el nombre viene con mayúscula */
  if (/per[sz]onali[sz]|con nombre|§/i.test(t))
    t = t.replace(
      /\bpara\s+((?:[A-ZÁÉÍÓÚÑ][\p{L}]+|[A-Z]\.)(?:\s+(?:y\s+)?(?:[A-ZÁÉÍÓÚÑ][\p{L}]+|[A-Z]\.))*)/gu,
      (todo, x) => (buscaLugar(limpia(x)) || RE_FECHA.test(x) ? todo : guarda(x)),
    );
  return { t, textos, citas, nombre };
}

/* ── de frase a símbolos: @plata @oro @rosa @caja @pers, números y conectores ── */
const simbolos = (s) =>
  numeros(
    s
      /* «la caja de $2,100», «la de 800»: el precio dice cuál es */
      .replace(/\b(cajas?|botellas?|las?|una) (?:de|que cuesta|que vale) (?:\$ ?)?(\d{3,4})\b(?: pesos)?/g, (todo, que, $) => {
        const con = N.prod.filter((p) => p.$ == $);
        return con.length == 1 ? `${que == 'una' ? 1 : ''} @${con[0].id} ` : con.length ? `${que} ` : todo;
      })
      .replace(/\$ ?\d[\d,]*/g, ' ')
      .replace(/\b(\d+) ?x\b/g, ' $1 ')
      .replace(/\bx ?(\d+)\b/g, ' x $1 ')
      .replace(
        /\b\d+ ?(ml|mililitros|litros?|anos|ano|grados?|dias|horas|hrs|pesos|cm|km|minutos|semanas|meses)\b/g,
        ' ',
      )
      .replace(/\b(24|veinticuatro) ?(k|kilates|quilates)\b/g, ' ')
      .replace(
        /\b(cajas?|estuches?|regalos?|paquetes?)( de regalo)?( de madera)? ?(per[sz]onali[sz]ad[ao]s?|con (el |mi |su |un |tu )?(nombres?|letras?|iniciales)|grabad[ao]s?)\b/g,
        ' @pers ',
      )
      .replace(/\bper[sz]onali[sz]\w*\b/g, ' @pers ')
      .replace(/\b(oros? (de )?rosas?|oro rosad[ao]s?|rosas?|rosad[ao]s?|rose( gold)?)\b/g, ' @rosa ')
      .replace(/\b(platas?|platead[ao]s?|platta|plta|silver)\b/g, ' @plata ')
      .replace(/\b(oros?|dorad[ao]s?|gold|orro)\b/g, ' @oro ')
      .replace(/\b(cajas?|estuches?)( de regalo)?( de madera)?( normal(es)?| sencillas?| sin nombre)?\b/g, ' @caja ')
      .replace(/@texto/g, ' con '),
  )
    .replace(
      /\b(\d+) de cada( una| uno| edicion)?\b|\bcada una de las (3|ediciones)\b/g,
      (_, n) => ` ${n || 1} @plata + ${n || 1} @oro + ${n || 1} @rosa `,
    )
    .replace(
      /\b(las|los) 3( botellas?| ediciones| versiones| mezcales)?(?= *($|[,;+]| a | para | por ))/g,
      ' 1 @plata + 1 @oro + 1 @rosa ',
    )
    .replace(/\s+/g, ' ')
    .trim();

/* se corrige a media frase: «5 de oro, mejor 4», «2 oro, no, mejor 3 plata» */
const DUDA = '(?: ,)?(?: (?:no|perdon|digo|bueno|ay)(?: ,)?)*(?: (?:mejor|no|perdon|digo))(?: ,)?(?: (?:que sean|solo|dicho))?';
const RE_CORRIGE_N = new RegExp(`(\\d+) ((?:de )?@\\w+)${DUDA} (\\d+)(?! *(?:de )?@)`);
const RE_CORRIGE_ED = new RegExp(`(?:\\d+ )?(?:de )?@(?:plata|oro|rosa)${DUDA} ((?:con )?(?:la |el |una )?(?:\\d+ )?(?:de )?@(?:plata|oro|rosa))`);
const corrige = (x) => {
  if (/\b(no (quiero|me|le)|quita\w*|elimina\w*|borra\w*|cambia\w*|en (vez|lugar))\b/.test(x)) return x;
  return x.replace(RE_CORRIGE_N, '$3 $2').replace(RE_CORRIGE_ED, '$1');
};

const RE_NIEGA = /^(quita\w*|elimina\w*|borra\w*|cancela\w*|saca\w*|retira\w*)$/;
const RE_AFIRMA =
  /^(quiero|dame|agrega\w*|pon|ponme|ponle|anade\w*|deja\w*|manda\w*|solo|solamente|mejor|sino|pero|necesito|llevo|suma\w*)$/;

/* interpreta(texto) → { renglones, cambio, sueltas, ambiguo, otra, quitaUna, vacia, texto, ciudad, fecha, s } */
function interpreta(orig) {
  const fecha = (orig.match(RE_FECHA) || [])[1];
  const { t, textos, citas, nombre } = sacaTextos(fecha ? orig.replace(RE_FECHA, ' ') : orig);
  const s = limpia(orig);
  let c = limpia(t);
  const ciudad = buscaLugar(c);
  if (ciudad) c = c.replace(LUGARES.find(([n]) => n == ciudad)[1], ' ');
  const x = corrige(simbolos(c));
  const sal = { renglones: [], ciudad, fecha: fecha && fecha.trim(), textos, nombre, s, x, sueltas: 0 };

  if (
    !/\b(puedo|puede|podria|como|si)\b.*\bcancel|\bdespues de\b/.test(s) &&
    /\b(borra|cancela|quita|elimina|vacia|limpia)\w*\b.*\b(todo|pedido|carrito)\b|\bempezar de (nuevo|cero)\b|^vacia\w*$/.test(
      s,
    ) &&
    !/@/.test(x)
  )
    return { ...sal, vacia: true };

  /* cambios: «cambia la oro por plata», «mejor una plata», «plata en vez de oro» */
  const ED = '@(plata|oro|rosa)';
  let m;
  if (
    (m = x.match(
      new RegExp(
        `cambia\\w*(?: \\w+)*? (?:(\\d+) )?${ED}(?: \\w+)*? (?:por|a) (?:\\w+ )*?(?:(\\d+) )?(?:de )?(?:la |el )?${ED}`,
      ),
    ))
  )
    return { ...sal, cambio: { de: m[2], a: m[4], n: +m[3] || 0 } };
  if ((m = x.match(new RegExp(`(?:en vez|en lugar) de (?:\\w+ )*?${ED},?(?: \\w+)*? (?:(\\d+) )?${ED}`))))
    return { ...sal, cambio: { de: m[1], a: m[3], n: +m[2] || 0 } };
  if ((m = x.match(new RegExp(`(?:(\\d+) )?${ED}(?: \\w+)*? (?:en vez|en lugar) de (?:\\w+ )*?${ED}`))))
    return { ...sal, cambio: { de: m[3], a: m[2], n: +m[1] || 0 } };
  if ((m = x.match(new RegExp(`\\bcambia\\w*(?: \\w+)*? (?:por|a) (?:\\w+ )*?(?:(\\d+) )?(?:de )?${ED}`))))
    return { ...sal, cambio: { a: m[2], n: +m[1] || 0, botella: /\bbotella\b/.test(x.split('@')[0]) } };
  if (
    (m = x.match(
      new RegExp(`^(?:no |ay |perdon |oye |, )*mejor (?:\\w+ )*?(?:(\\d+) )?(?:de )?(?:la |el )?${ED}[ .]*$`),
    )) &&
    !/@(caja|pers)/.test(x)
  )
    return { ...sal, cambio: { a: m[2], n: +m[1] || 0 } };
  if (
    textos.length &&
    /\b(cambia|corrige|pon)\w*\b.*\b(nombre|letras|texto)\b|^(el nombre|que diga|dice|nombre)\b/.test(s) &&
    !/@(plata|oro|rosa|caja|pers)/.test(x)
  )
    return { ...sal, texto: textos[0] };

  if (
    (m = x.match(
      /^(?:no |, )*(?:mejor|que sean|ahora|solo|deja\w*(?: en)?|cambia\w* a)(?: que sean| solo)? (\d+)(?: nada mas| botellas?)?$/,
    ))
  )
    return { ...sal, fija: +m[1] };
  if ((m = x.match(/^no ,? ?(\d+)$|\ben (?:vez|lugar) de \d+ (?:[a-z,]+ )*(\d+)$/))) return { ...sal, fija: +(m[1] || m[2]) };

  /* renglones */
  const w = x.replace(/§ ?(\d+)/g, '§$1').split(' ');
  let num = null,
    quita = false,
    caja = null,
    liga = false,
    corte = false,
    otra = false,
    mas = false,
    genericas = 0;
  const L = sal.renglones;
  const nuevo = (id, n) => {
    const r = { id, n: n || 1, claro: !!n, quita, mas: mas || otra, botellas: [], textos: [] };
    L.push(r);
    return r;
  };
  for (let i = 0; i < w.length; i++) {
    const k = w[i],
      sig = w[i + 1] || '';
    if (/^\d+$/.test(k)) {
      const ultimo = L[L.length - 1];
      /* «oro 3, plata 2» */
      if (
        ultimo &&
        !ultimo.claro &&
        /^@/.test(w[i - 1] || '') &&
        !/^(@|de$|con$|botellas?$|mas$)/.test(sig) &&
        !esCaja(ultimo.id)
      ) {
        ultimo.n = +k;
        ultimo.claro = true;
      } else if (+k > 0) num = +k;
    } else if (/^x$|^por$/.test(k) && /^@/.test(w[i - 1] || '') && /^\d+$/.test(sig) && (k == 'x' || !/^@/.test(w[i + 2] || ''))) {
      const ultimo = L[L.length - 1];
      if (ultimo && !ultimo.claro) {
        ultimo.n = +sig;
        ultimo.claro = true;
        i++;
      }
    } else if (
      RE_NIEGA.test(k) ||
      (k == 'no' && /^(quiero|me|le|agregues|pongas|@\w+)$/.test(sig)) ||
      (k == 'ya' && sig == 'no') ||
      (k == 'sin' && /^@|^la$|^el$/.test(sig)) ||
      (k == 'nada' && sig == 'de')
    ) {
      quita = true;
      caja = null;
      num = null;
      if (/^(no|ya)$/.test(k)) while (/^(no|quiero|me|le|agregues|pongas|des)$/.test(w[i + 1] || '')) i++;
    } else if (RE_AFIRMA.test(k)) {
      quita = false;
      if (/^(agrega|anade|suma)/.test(k)) mas = true;
    } else if (/^(mas|tambien|ademas)$/.test(k)) {
      const ultimo = L[L.length - 1];
      if (k == 'mas' && num && !/^(@|de$)/.test(sig) && !ultimo) {
        sal.otra = num;
        num = null;
      } else if (k == 'mas' && ultimo && !/^(@|\d)/.test(sig)) ultimo.mas = true;
      else mas = true;
      corte = true;
    } else if (/^otr[ao]s?$/.test(k)) {
      otra = true;
      num = num || (/^\d+$/.test(sig) ? null : 1);
      /* «una caja para mi mamá y otra para mi suegra» */
      const resto = w.slice(i + 1);
      const fin = resto.findIndex((q) => /^(y|,|;|\+)$/.test(q));
      if (caja && !quita && sig == 'para' && !(fin < 0 ? resto : resto.slice(0, fin)).some((q) => /^[@§]/.test(q))) {
        caja = nuevo(caja.id, num);
        num = null;
        otra = false;
      }
    } else if (/^(y|e|,|;|\+)$/.test(k)) {
      corte = true;
      liga = false;
    } else if (/^(con|de|la|el|edicion|botellas?|mezcal(es)?|hojuelas)$/.test(k)) {
      if (k == 'con' || k == 'de' || /^botella/.test(k)) liga = k == 'con' ? 'con' : liga || k;
      if (/^(botellas?|mezcal(es)?)$/.test(k) && num) genericas = num;
    } else if (/^§\d+$/.test(k)) {
      const txt = textos[+k.slice(1)];
      if (caja) {
        caja.id = 'pers';
        caja.textos.push(txt);
        if (caja.textos.length > caja.n) caja.n = caja.textos.length;
      } else sal.texto = txt;
      num = null;
      otra = false;
    } else if (/^@(caja|pers)$/.test(k)) {
      const id = k.slice(1);
      if (caja && !num && !otra && id == 'pers' && !corte) caja.id = 'pers';
      else caja = nuevo(id, num);
      caja.sinPieza = 0;
      num = null;
      liga = false;
      corte = false;
      otra = false;
    } else if (/^@(plata|oro|rosa)$/.test(k)) {
      const ed = k.slice(1);
      const libres = caja ? caja.n - caja.botellas.length : 0;
      const pega =
        caja &&
        !caja.quita &&
        (num
          ? liga == 'con'
            ? true
            : liga && caja.n > 1 && num <= libres
          : liga ||
            (corte && caja.n > 1 && caja.reparte) ||
            /* «con las iniciales AB y oro»: es la botella de esa caja */
            (corte && !otra && !mas && caja.n == 1 && !caja.botellas.length && caja.textos.length));
      if (pega) {
        if (num) {
          if (num > libres) {
            if (otra || liga == 'con') caja.n += num - libres;
          }
          for (let j = 0; j < num && caja.botellas.length < caja.n; j++) caja.botellas.push(ed);
        } else if (caja.reparte && corte) {
          /* «2 cajas con oro y plata»: una de cada una */
          caja.reparte.push(ed);
          caja.botellas = caja.reparte.length == caja.n ? [...caja.reparte] : [];
        } else {
          caja.reparte = [ed];
          while (caja.botellas.length < caja.n) caja.botellas.push(ed);
        }
      } else {
        const r = nuevo(ed, num);
        if (genericas > 1 && num == genericas) r.generica = genericas;
        caja = null;
      }
      num = null;
      liga = false;
      corte = false;
      otra = false;
    } else if (/^(cambia\w*|mejor)$/.test(k)) corte = true;
  }
  for (const r of L) {
    /* «2 cajas para Ana y Luis»: un nombre en cada caja */
    if (r.n > 1 && r.textos.length == 1 && !citas.includes(r.textos[0])) {
      const partes = r.textos[0].split(/\s*,\s*(?:y\s+)?|\s+y\s+/);
      if (partes.length > 1 && partes.length <= r.n) r.textos = partes;
    }
    /* «se llama Rosa, quiero una caja personalizada» */
    if (r.id == 'pers' && r.n == 1 && !r.textos.length && !r.quita && sal.texto && L.filter((q) => q.id == 'pers').length == 1)
      r.textos.push(sal.texto);
  }
  /* «3 botellas de oro y plata»: no se sabe cuántas de cada una */
  const g = L.findIndex((r) => r.generica);
  if (g >= 0 && L[g + 1] && !L[g + 1].claro && !esCaja(L[g + 1].id)) {
    sal.ambiguo = { n: L[g].generica, ids: L.slice(g).map((r) => r.id) };
    sal.renglones = [];
  }
  /* «1 caja y 1 botella»: falta saber cuál */
  if (L.length && L.every((r) => esCaja(r.id) && !r.quita)) sal.faltan = +(x.match(/(?:y|,|\+|mas) (\d+) botellas?$/) || [])[1] || 0;
  /* «2 botellas, una de oro y una de plata»: el 2 solo anuncia */
  if (!L.length) {
    if (/\botr[ao]s?\b/.test(x) && !/§/.test(x)) sal.otra = num || 1;
    else if (quita && (num || /\b(ultima|esa|eso|la)\b/.test(x))) sal.quitaUna = num || 1;
    else sal.sueltas = genericas || (num && /^\D*\d+\D*$/.test(x) ? num : 0);
  }
  return sal;
}

/* ── el pedido ── */
const Pedido = (() => {
  let botellas, cajas, ultimo;
  const vacia = () => {
    botellas = { plata: 0, oro: 0, rosa: 0 };
    cajas = [];
    ultimo = null;
  };
  vacia();
  const cuenta = (id) => (esCaja(id) ? cajas.filter((c) => c.tipo == id).length : botellas[id]);
  const piezas = () => N.prod.reduce((a, p) => a + cuenta(p.id), 0);
  const subtotal = () => N.prod.reduce((a, p) => a + cuenta(p.id) * p.$, 0);
  const total = () => subtotal() + N.envio;
  const mete = (tipo, n, botella = null, texto = '') => {
    for (let i = 0; i < n && cuenta(tipo) < TOPE; i++) cajas.push({ tipo, botella, texto });
  };
  /* al bajar la cantidad se van primero las cajas sin llenar, y de esas la última */
  const saca = (tipo, n, botella) => {
    for (let i = 0; i < n; i++) {
      const van = cajas.filter((c) => c.tipo == tipo && (!botella || c.botella == botella));
      if (!van.length) return;
      const peso = (c) => (c.botella ? 1 : 0) + (c.texto ? 2 : 0);
      cajas.splice(cajas.indexOf(van.reduce((a, c) => (peso(c) <= peso(a) ? c : a))), 1);
    }
  };
  const pon = (id, n) => {
    n = Math.min(TOPE, Math.max(0, n));
    if (esCaja(id)) {
      const hay = cuenta(id);
      n > hay ? mete(id, n - hay) : saca(id, hay - n);
    } else botellas[id] = n;
    if (n) ultimo = id;
  };
  const sinBotella = () => cajas.filter((c) => !c.botella);

  /* aplica lo interpretado y devuelve frases con lo que cambió */
  function aplica(p) {
    const hechos = [],
      sumadas = {},
      di = (n, id) => `${n} × ${producto(id).n}`;
    if (p.vacia) {
      vacia();
      return ['Listo, tu pedido quedó vacío.'];
    }
    if (p.cambio) {
      const { a } = p.cambio;
      let de = p.cambio.de || (METAL.includes(ultimo) && ultimo) || METAL.filter((k) => botellas[k])[0];
      const conCaja = cajas.filter((c) => (p.cambio.de ? c.botella == p.cambio.de : true));
      if ((p.cambio.botella || esCaja(ultimo) || !de || !botellas[de]) && conCaja.length) {
        conCaja.forEach((c) => (c.botella = a));
        return [`Listo, ${conCaja.length > 1 ? 'las cajas van' : 'la caja va'} con la ${producto(a).n}.`];
      }
      if (!de || !botellas[de]) {
        pon(a, botellas[a] + (p.cambio.n || 1));
        return [`Agregué ${di(p.cambio.n || 1, a)}.`];
      }
      if (de == a) {
        if (p.cambio.n) pon(a, p.cambio.n);
        return [`Quedan ${di(botellas[a], a)}.`];
      }
      const n = p.cambio.n || botellas[de];
      botellas[de] = 0;
      pon(a, botellas[a] + n);
      return [`Cambié la ${producto(de).n} por ${di(n, a)}.`];
    }
    if (p.fija) {
      if (!ultimo) return [];
      pon(ultimo, p.fija);
      return [`Quedan ${di(cuenta(ultimo), ultimo)}.`];
    }
    if (p.otra) {
      if (!ultimo) return [];
      if (esCaja(ultimo)) {
        const c = cajas.filter((k) => k.tipo == ultimo).pop();
        mete(ultimo, p.otra, c && c.botella);
      } else pon(ultimo, botellas[ultimo] + p.otra);
      return [`Agregué ${di(p.otra, ultimo)}.`];
    }
    if (p.quitaUna) {
      if (!ultimo || !cuenta(ultimo)) return [];
      pon(ultimo, cuenta(ultimo) - p.quitaUna);
      return [`Quité ${di(p.quitaUna, ultimo)}.`];
    }
    if (p.texto && !p.renglones.length) {
      const c = cajas.filter((k) => k.tipo == 'pers');
      const cual = c.find((k) => !k.texto) || c[c.length - 1];
      if (cual) {
        cual.texto = p.texto;
        return [`Listo, la caja dice «${p.texto}».`];
      }
      return [];
    }
    /* contestó cuál botella va en la caja: «con plata», «la oro» */
    const solo = p.renglones[0];
    if (
      p.renglones.length == 1 &&
      METAL.includes(solo.id) &&
      !solo.claro &&
      !solo.mas &&
      !solo.quita &&
      sinBotella().length &&
      !/\b(quiero|agrega\w*|suma\w*)\b/.test(p.s)
    ) {
      const l = sinBotella();
      l.forEach((c) => (c.botella = solo.id));
      return [`Listo, ${l.length > 1 ? 'las cajas van' : 'la caja va'} con la ${producto(solo.id).n}.`];
    }
    for (const r of p.renglones) {
      if (r.quita) {
        const hay = cuenta(r.id),
          n = r.claro ? Math.min(r.n, hay) : hay;
        if (!hay) continue;
        esCaja(r.id) ? saca(r.id, n) : pon(r.id, hay - n);
        hechos.push(`Quité ${di(n, r.id)}.`);
      } else if (!esCaja(r.id)) {
        const hay = botellas[r.id],
          antes = p.renglones.slice(0, p.renglones.indexOf(r)).some((q) => q.id == r.id && !q.quita);
        const suma = r.mas || antes || !r.claro;
        const n = suma ? hay + r.n : r.n;
        pon(r.id, n);
        if (antes && sumadas[r.id]) {
          hechos[hechos.indexOf(`Agregué ${di(sumadas[r.id], r.id)}.`)] = `Agregué ${di((sumadas[r.id] += r.n), r.id)}.`;
          continue;
        }
        if (!hay || suma) sumadas[r.id] = r.n;
        hechos.push(
          hay && !suma
            ? hay == n
              ? `Ya llevabas ${di(n, r.id)}.`
              : `Quedan ${di(n, r.id)}, en lugar de ${hay}.`
            : `Agregué ${di(r.n, r.id)}.`,
        );
      } else {
        const vacias = cajas.filter((c) => c.tipo == r.id && !c.botella);
        if (!r.claro && !r.mas && vacias.length && r.botellas.length) {
          vacias.forEach((c, i) => {
            c.botella = r.botellas[i] || r.botellas[0];
            if (r.textos[i]) c.texto = r.textos[i];
          });
          hechos.push(
            `Listo, ${vacias.length > 1 ? 'las cajas van' : 'la caja va'} con la ${producto(r.botellas[0]).n}.`,
          );
        } else {
          for (let i = 0; i < r.n; i++) mete(r.id, 1, r.botellas[i] || null, r.textos[i] || '');
          /* dos renglones de la misma caja se cuentan juntos */
          if (sumadas[r.id]) hechos.splice(hechos.indexOf(`Agregué ${di(sumadas[r.id], r.id)}.`), 1);
          sumadas[r.id] = (sumadas[r.id] || 0) + r.n;
          hechos.push(`Agregué ${di(sumadas[r.id], r.id)}.`);
        }
        ultimo = r.id;
      }
    }
    return hechos;
  }

  /* cambios sobre lo que ya está, sin sumar piezas */
  const cambiaCaja = (tipo) => {
    const c = cajas.filter((k) => k.tipo != tipo).pop();
    if (!c) return false;
    c.tipo = ultimo = tipo;
    if (tipo == 'caja') c.texto = '';
    return true;
  };
  const metela = (tipo) => {
    const ed = METAL.includes(ultimo) && botellas[ultimo] ? ultimo : METAL.find((k) => botellas[k]);
    if (!ed) return false;
    botellas[ed]--;
    mete(tipo, 1, ed);
    ultimo = tipo;
    return ed;
  };

  /* renglones para mostrar y para WhatsApp: junta las cajas idénticas */
  function resumen() {
    const l = METAL.filter((k) => botellas[k]).map((id) => ({ id, n: botellas[id], detalle: '' }));
    for (const tipo of ['caja', 'pers']) {
      const g = new Map();
      cajas
        .filter((c) => c.tipo == tipo)
        .forEach((c) => {
          const d = [
            `botella ${c.botella ? producto(c.botella).n : 'por elegir'}`,
            tipo == 'pers' ? (c.texto ? `dice «${c.texto}»` : 'texto por definir') : '',
          ]
            .filter(Boolean)
            .join(', ');
          g.set(d, (g.get(d) || 0) + 1);
        });
      g.forEach((n, detalle) => l.push({ id: tipo, n, detalle }));
    }
    return l.map((r) => ({ ...r, nombre: producto(r.id).n, importe: r.n * producto(r.id).$ }));
  }
  return {
    vacia,
    cuenta,
    piezas,
    subtotal,
    total,
    pon,
    sinBotella,
    cambiaCaja,
    metela,
    aplica,
    resumen,
    get cajas() {
      return cajas;
    },
    get ultimo() {
      return ultimo;
    },
    foto: () => ({ botellas: { ...botellas }, cajas: cajas.map((c) => ({ ...c })), ultimo }),
    restaura(f) {
      vacia();
      if (!f) return;
      METAL.forEach((k) => (botellas[k] = Math.min(TOPE, Math.max(0, +(f.botellas || {})[k] || 0))));
      cajas = (f.cajas || [])
        .filter((c) => c && esCaja(c.tipo))
        .slice(0, 2 * TOPE)
        .map((c) => ({
          tipo: c.tipo,
          botella: METAL.includes(c.botella) ? c.botella : null,
          texto: String(c.texto || '').slice(0, 60),
        }));
      ultimo = f.ultimo || null;
    },
  };
})();
