/* ───────── 5. Intérprete: de la frase al pedido ─────────
   `interpreta(texto)` cambia la frase por símbolos (@oro, @caja, números, §texto) y los lee en renglones.
   No conoce el pedido actual: los cambios sobre lo que ya se lleva están en cambios.js.
   Regla de la casa: ante la duda se pregunta o se cobra de menos, nunca de más. */

/* ── de frase a símbolos: @plata @oro @rosa @caja @pers, números y conectores ── */
const simbolos = (s) =>
  cuentas(
    numeros(
      s
        /* «la caja de $2,100», «la de 800»: el precio dice cuál es */
        .replace(
          /\b(cajas?|botellas?|las?|una) (?:de|que cuesta|que vale) (?:\$ ?)?(\d{3,4})\b(?: pesos)?/g,
          (todo, que, $) => {
            const con = N.prod.filter((p) => p.$ == $);
            return con.length == 1 ? `${que == 'una' ? 1 : ''} @${con[0].id} ` : con.length ? `${que} ` : todo;
          },
        )
        .replace(/\b(\d+|una?|dos|tres|cuatro|cinco) (?:de|de a) (?:\$ ?)?(\d{3,4})\b/g, (todo, n, $) => {
          const con = N.prod.filter((p) => p.$ == $);
          return con.length == 1 ? `${n} @${con[0].id} ` : todo;
        })
        .replace(/^(?:la|las|el|una) de regalo\b/, ' caja ')
        .replace(/\$ ?\d[\d,]*/g, ' ')
        .replace(/\b(\d+) ?x\b/g, ' $1 ')
        .replace(/\bx ?(\d+)\b/g, ' x $1 ')
        /* «$700», «en 700»: es un precio, no una cantidad */
        .replace(/\b(en|a|por) \d{3,4}\b(?! (?:botell|caj|piez|de |oro|plata|rosa))/g, ' ')
        /* «el normal, no el rosa» habla del oro */
        .replace(/\b(el|la|los|las|un|una|\d+) normal(es)?\b(?=.*\brosa)/g, (todo, n) =>
          /caja/.test(s) ? todo : `${n} oro`,
        )
        .replace(/\b(sin|no|nada de) (quiero )?per[sz]onali[sz]\w*/g, ' normal ')
        .replace(
          /\b\d+ ?(ml|mililitros|litros?|anos|ano|grados?|dias|horas|hrs|pesos|cm|km|minutos|semanas|meses)\b/g,
          ' ',
        )
        .replace(/\b(24|veinticuatro) ?(k|kilates|quilates)\b/g, ' ')
        .replace(
          /\b(cajas?|estuches?|regalos?|paquetes?)( de regalo)?( de madera)?( esas?| la| que es)? ?(per[sz]onali[sz]ad[ao]s?|con (el |mi |su |un |tu )?(nombres?|letras?|iniciales)|grabad[ao]s?)\b/g,
          ' @pers ',
        )
        .replace(/\bper[sz]onali[sz]\w*\b/g, ' @pers ')
        .replace(/\b(oros? (de )?rosas?|oro rosad[ao]s?|rosas?|rosad[ao]s?|rose( gold)?)\b/g, ' @rosa ')
        .replace(/\b(platas?|platead[ao]s?|platta|plta|silver)\b/g, ' @plata ')
        .replace(/\b(oros?|dorad[ao]s?|amarill[ao]s?|gold|orro)\b/g, ' @oro ')
        .replace(/\b(cajas?|estuches?)( de regalo)?( de madera)?( normal(es)?| sencillas?| sin nombre)?\b/g, ' @caja ')
        .replace(/\b(por|a|quiero|mejor|dame) las? de regalo\b/g, ' $1 @caja ')
        .replace(/@texto/g, ' con '),
    )
      .replace(
        /\b(\d+) de cada( una| uno| 1| edicion)?\b|\bcada una de las (3|ediciones)\b/g,
        (_, n) => ` ${n || 1} de @plata + ${n || 1} de @oro + ${n || 1} de @rosa `,
      )
      .replace(
        /\b(las|los) 3( botellas?| ediciones| versiones| mezcales)?(?= *($|[,;+]| a | para | por ))/g,
        ' 1 @plata + 1 @oro + 1 @rosa ',
      )
      .replace(/\s+/g, ' ')
      .trim(),
  );

/* ── cuentas dichas con palabras: «3 y 3», «la mitad y la mitad», «las demás», «una de regalo y una personalizada» ── */
const SEPARA = '(?: ?(?:,|;|y|\\+))+ ?';
const METAL_ = '@(?:plata|oro|rosa)';
const CON_ = '(?:(?:con|de|en|es|sean?|son|van?|la|el|lleva|llevan|botella) )*';
const RE_MITADES = new RegExp(
  `(?:(?:que )?(?:sea |sean |seria |serian )?(?:la )?mitad${SEPARA}(?:la )?mitad|(?:la )?mitad) ${CON_}(${METAL_})(?:${SEPARA}|(?= (?:la )?(?:otra )?mitad) )(?:la )?(?:otra )?(?:mitad )?${CON_}(${METAL_})`,
);
const RE_PAREJAS = new RegExp(`(\\d+)${SEPARA}(\\d+) ${CON_}(${METAL_})${SEPARA}${CON_}(${METAL_})`);
const RE_DEMAS = new RegExp(
  `(?:las demas|los demas|el resto|las otras|los otros|las que (?:faltan|quedan)|las? restantes?)(?: (\\d+))? ${CON_}(${METAL_})`,
);
let porRepartir = 0; // piezas que ya dijo sin decir de cuál: «10 botellas» → «mitad y mitad»
function cuentas(x) {
  /* «una caja para Fernanda con su nombre» */
  if (/\bcon su nombre\b/.test(x) && !/@pers/.test(x)) x = x.replace('@caja', '@pers');
  const van = () =>
    +(x.match(/(\d+) @(?:caja|pers)/) || [])[1] ||
    (/@(caja|pers)/.test(x) ? 0 : Pedido.sinBotella().length) ||
    +(x.match(/(\d+) (?:botellas|mezcales|piezas)/) || [])[1] ||
    porRepartir;
  /* «Plata 2 Oro 1»: el número va después */
  if (/^(?:@\w+ \d+[ ,;+y]*){2,}$/.test(x)) return x.replace(/(@\w+) (\d+)/g, '$2 $1');
  return (
    x
      .replace(/\b(ambas|ambos)\b/g, 'las 2')
      .replace(RE_PAREJAS, '$1 $3 + $2 $4')
      .replace(RE_MITADES, (todo, a, b) => {
        const n = van();
        return n > 1 ? `${Math.ceil(n / 2)} de ${a} + ${Math.floor(n / 2)} de ${b}` : todo;
      })
      .replace(RE_DEMAS, (todo, n, a, i) => {
        const dichas = [...x.slice(0, i).matchAll(/(\d+) (?:con |de |la )*@(?:plata|oro|rosa)/g)].reduce(
          (s, m) => s + +m[1],
          0,
        );
        const faltan = +n || van() - dichas;
        return faltan > 0 ? `${faltan} ${a}` : todo;
      })
      /* «la otra con plata», cuando quedan cajas sin botella */
      .replace(new RegExp(`\\b(?:la |el )?otr[ao] ${CON_}(${METAL_})`), (todo, a) =>
        !/@(caja|pers)/.test(x) && Pedido.sinBotella().length ? `1 ${a}` : todo,
      )
      .replace(/\b(\d+) (?:de regalo|normal(?:es)?|sencillas?|sin nombre)\b/g, (todo, n) =>
        /@(caja|pers)/.test(x) ? `${n} @caja` : todo,
      )
  );
}
/* «una de oro en caja de regalo» es una caja con Oro, no una botella y una caja */
const RE_EN_CAJA = new RegExp(
  `(?:(\\d+) )?(?:(?:botellas?|mezcal|de|la|el) )*@(plata|oro|rosa) (?:en|con|dentro de)( (?:su|sus|la|una|1))? @(caja|pers)(?! (?:(?:con|de|botella|la) )*${METAL_})`,
  'g',
);
const RE_CADA_CAJA = new RegExp(
  `^(.*${METAL_}.*?),? ?(?:cada (?:una|1)|las \\d+|todas|(?<=@plata \\+ \\d+ de @oro \\+ \\d+ de @rosa )) ?en (?:su |una |1 )?@(caja|pers)`,
);
const enSuCaja = (x) =>
  x
    .replace(RE_CADA_CAJA, (_, antes, tipo) =>
      antes.replace(
        new RegExp(`(?:(\\d+) )?(?:de )?@(plata|oro|rosa)`, 'g'),
        (_q, n, m) => `${n || 1} @${tipo} con @${m}`,
      ),
    )
    .replace(RE_EN_CAJA, (todo, n, m, uno, tipo) =>
      +n > 1 && / (una|1)$/.test(uno || '') ? todo : `${n || ''} @${tipo} con @${m}`,
    )
    .replace(/\s+/g, ' ')
    .trim();

/* se corrige a media frase: «5 de oro, mejor 4», «2 oro, no, mejor 3 plata» */
const DUDA =
  '(?: ,)?(?: (?:no|perdon|digo|bueno|ay)(?: ,)?)*(?: (?:mejor|no|perdon|digo))(?: ,)?(?: (?:que sean|solo|dicho))?';
const RE_CORRIGE_N = new RegExp(`(\\d+) ((?:de )?@\\w+)${DUDA} (\\d+)(?! *(?:de )?@)`);
const RE_CORRIGE_ED = new RegExp(
  `(?:\\d+ )?(?:de )?@(?:plata|oro|rosa)${DUDA} ((?:con )?(?:la |el |una )?(?:\\d+ )?(?:de )?@(?:plata|oro|rosa))`,
);
const corrige = (x) => {
  /* «el normal, no el rosa»: descarta, no corrige */
  if (/\bno (el|la|los|las) @\w+$/.test(x)) return x;
  if (/\b(no (quiero|me|le)|quita\w*|elimina\w*|borra\w*|cambia\w*|en (vez|lugar))\b/.test(x)) return x;
  /* «las rosas mejor que sean plata» habla de lo que ya lleva: lo resuelve cambios.js */
  if (Pedido.piezas() && /^(la|las|el|los) @\w+ mejor (que )?sean? /.test(x)) return x;
  /* «5 de oro y 3 de plata, no, 4 de oro y 3 de plata»: vale lo último */
  const vuelta = x.match(/^(.*@.*?) , (?:no|perdon|digo|mejor|mas bien)(?: ,)?(?: mejor)? (\d.*@.*)$/);
  const ids = (t) => [...new Set(t.match(/@\w+/g))];
  if (vuelta && ids(vuelta[1]).length > 1 && ids(vuelta[1]).every((id) => ids(vuelta[2]).includes(id)))
    return vuelta[2];
  return x.replace(RE_CORRIGE_N, '$3 $2').replace(RE_CORRIGE_ED, '$1');
};

const RE_NIEGA = /^(quita\w*|elimina\w*|borra\w*|cancela\w*|saca\w*|retira\w*)$/;
const RE_AFIRMA =
  /^(quiero|dame|agrega\w*|pon|ponme|ponle|anade\w*|deja\w*|manda\w*|solo|solamente|mejor|sino|pero|necesito|llevo|suma\w*)$/;

/* interpreta(texto) → { renglones, x, s, st, textos, texto, nombre, ciudad, varias, direccion, fecha, todas, sueltas, otra, ambiguo, faltan }
   x: la frase en símbolos · s: la frase limpia · st: la frase limpia sin nombres ni textos, para buscar el tema */
function interpreta(frase, piezas = 0) {
  porRepartir = piezas;
  const orig = frase.normalize('NFC');
  const casa = domicilio(orig);
  const { t: sinTexto, textos, citas, nombre } = sacaTextos(casa.resto);
  const fecha = (sinTexto.match(RE_FECHA) || [])[1];
  const t = fecha ? sinTexto.replace(RE_FECHA, (q) => ' '.repeat(q.length)) : sinTexto;
  const lugar = lugares(t);
  const x = corrige(simbolos(limpia(lugar.resto)));
  const s = limpia(orig);
  const sal = {
    renglones: [],
    x,
    s,
    st: limpia(t.replace(/@texto|§\d+/g, ' ')),
    textos,
    nombre,
    ciudad: casa.ciudad || lugar.ciudad,
    varias: !casa.ciudad && lugar.varias,
    direccion: casa.direccion,
    cp: casa.cp,
    fecha: fecha && fecha.trim().replace(/^(\d+)$/, 'el día $1'),
    todas: /\b(digan|todas|todos|iguales|cada una|con el mismo|la misma)\b/.test(s),
    sueltas: 0,
    mitades: /\bmitad\b/.test(x) && RE_MITADES.test(x),
  };
  return leeRenglones(sal, enSuCaja(x), textos, citas);
}

/* ── lee los símbolos de izquierda a derecha y arma renglones { id, n, claro, quita, mas, botellas, textos } ── */
function leeRenglones(sal, x, textos, citas) {
  const w = x.replace(/§ ?(\d+)/g, '§$1').split(' ');
  let num = null,
    quita = false,
    caja = null,
    liga = false,
    corte = false,
    otra = false,
    mas = false,
    genericas = 0,
    cero = false,
    traY = false; // «2 cajas y 1 de plata»: la botella va aparte
  const L = sal.renglones;
  const nuevo = (id, n) => {
    const r = { id, n: n || 1, claro: !!n, quita, mas: mas || otra, botellas: [], textos: [] };
    L.push(r);
    return r;
  };
  /* lo que sigue hasta la próxima coma o «y» */
  const tramo = (i) => {
    const resto = w.slice(i + 1),
      fin = resto.findIndex((q) => /^(y|,|;|\+)$/.test(q));
    return fin < 0 ? resto : resto.slice(0, fin);
  };
  /* «3 cajas con oro: una para Ana, otra para Beto»: ya están contadas, solo dice para quién */
  const reparto = (i, n) => {
    const q = tramo(i);
    if (
      !caja ||
      quita ||
      !(caja.n > 1) ||
      q.some((z) => /^@/.test(z)) ||
      !q.some((z) => /^(para|es|va|lleva|dice|diga|sera)$/.test(z))
    )
      return false;
    caja.repartidas = (caja.repartidas || 0) + (n || 1);
    if (caja.repartidas > caja.n) caja.n = caja.repartidas;
    return true;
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
      } else if (+k == 0) cero = true;
      /* «¿tienen oro rosa? quiero dos» */ else if (
        !sig &&
        L.length == 1 &&
        !ultimo.claro &&
        METAL.includes(ultimo.id) &&
        RE_AFIRMA.test(w[i - 1] || '')
      ) {
        ultimo.n = +k;
        ultimo.claro = true;
      } else if (!reparto(i, +k)) num = +k;
    } else if (
      /^x$|^por$/.test(k) &&
      /^@/.test(w[i - 1] || '') &&
      /^\d+$/.test(sig) &&
      (k == 'x' || !/^@/.test(w[i + 2] || ''))
    ) {
      const ultimo = L[L.length - 1];
      if (ultimo && !ultimo.claro) {
        ultimo.n = +sig;
        ultimo.claro = true;
        i++;
      }
    } else if (
      RE_NIEGA.test(k) ||
      (k == 'no' && /^(quiero|me|le|agregues|pongas|@\w+)$/.test(sig)) ||
      (k == 'no' && /^(el|la|los|las)$/.test(sig) && /^@/.test(w[i + 2] || '')) ||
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
      if (reparto(i, num)) {
        num = null;
        otra = false;
      } else if (caja && !quita && sig == 'para' && !tramo(i).some((q) => /^[@§]/.test(q))) {
        /* «una caja para mi mamá y otra para mi suegra» */
        caja = nuevo(caja.id, num);
        num = null;
        otra = false;
      }
    } else if (/^(y|e|,|;|\+)$/.test(k)) {
      corte = true;
      liga = false;
      traY = /^(y|e|\+)$/.test(k);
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
      traY = false;
      num = null;
      liga = false;
      corte = false;
      otra = false;
    } else if (
      /^@/.test(k) &&
      /\b(gusta|gustan|encanta|encantan|prefiere|fan)( mucho| mas)?( de)?( el| la| los| las)?$/.test(
        w.slice(0, i).join(' '),
      )
    ) {
      sal.gusta = k.slice(1);
    } else if (/^@(plata|oro|rosa)$/.test(k)) {
      const ed = k.slice(1);
      const libres = caja ? caja.n - caja.botellas.length : 0;
      const pega =
        caja &&
        !caja.quita &&
        !(num && traY && liga != 'con' && !caja.botellas.length) &&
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
      if (partes.length > 1 && (partes.length == r.n || (partes.length < r.n && !sal.todas && r.n < 7)))
        r.textos = partes;
    }
    /* «25 cajas que digan Grupo Altamira»: el mismo texto en todas */
    if (r.n > 1 && r.textos.length == 1 && (sal.todas || r.n > 6)) r.textos = Array(r.n).fill(r.textos[0]);
    /* «se llama Rosa, quiero una caja personalizada» */
    if (
      r.id == 'pers' &&
      r.n == 1 &&
      !r.textos.length &&
      !r.quita &&
      sal.texto &&
      L.filter((q) => q.id == 'pers').length == 1
    )
      r.textos.push(sal.texto);
  }
  /* «dos cajas: una de regalo y una personalizada»: el 2 solo anuncia */
  const [anuncia, ...detalle] = L.filter((r) => !r.quita);
  if (
    anuncia &&
    detalle.length > 1 &&
    esCaja(anuncia.id) &&
    anuncia.n > 1 &&
    !anuncia.botellas.length &&
    !anuncia.textos.length
  ) {
    let suma = 0,
      k = 0;
    while (k < detalle.length && esCaja(detalle[k].id) && suma < anuncia.n) suma += detalle[k++].n;
    if (k > 1 && suma == anuncia.n) L.splice(L.indexOf(anuncia), 1);
  }
  /* «le gusta el oro, quiero una caja»: es la botella de esa caja */
  if (sal.gusta) {
    const cajas = L.filter((r) => esCaja(r.id) && !r.quita && !r.botellas.length);
    if (METAL.includes(sal.gusta) && cajas.length) cajas.forEach((r) => (r.botellas = Array(r.n).fill(sal.gusta)));
  }
  /* «3 botellas de oro y plata»: no se sabe cuántas de cada una */
  const g = L.findIndex((r) => r.generica);
  if (g >= 0 && L[g + 1] && !L[g + 1].claro && !esCaja(L[g + 1].id)) {
    sal.ambiguo = { n: L[g].generica, ids: L.slice(g).map((r) => r.id) };
    sal.renglones = [];
  }
  /* «1 caja y 1 botella»: falta saber cuál */
  if (L.length && L.every((r) => esCaja(r.id) && !r.quita))
    sal.faltan = +(x.match(/(?:y|,|\+|mas) (\d+) botellas?$/) || [])[1] || 0;
  /* «2 botellas, una de oro y una de plata»: el 2 solo anuncia */
  if (!L.length) {
    if (
      /\botr[ao]s?\b|\b(agrega|suma|anade)\w* (\d+ )?(mas|igual)/.test(x) &&
      (!/§/.test(x) || /\b(agrega\w*|suma\w*|igual|quiero|dame)\b|^y? ?otr/.test(x))
    )
      sal.otra = num || 1;
    else if (quita && (num || /\b(ultima|esa|eso|la)\b/.test(x))) sal.quitaUna = num || 1;
    else
      sal.sueltas =
        genericas ||
        +(x.match(/^(?:quiero |dame |necesito |ocupo )?(\d+) ,/) || [])[1] ||
        (num && /^\D*\d+\D*$/.test(x) ? num : 0);
  }
  sal.cero = cero || /\bfraccion\b|\bmedia botella\b|\bcopeo\b|\bpor copas?\b/.test(x);
  return sal;
}
