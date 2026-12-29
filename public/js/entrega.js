/* ───────── 7h. Entrega: a dónde va, quién recibe y para cuándo ─────────
   Se lee aparte y antes que el pedido: «calle Allende 45» no son 45 botellas, ni «entre Durango y Colima» dos destinos.
   Lo que no se sabe dónde va se guarda tal como lo escribió; nada de lo que dijo se pierde. */

/* «FAM. ORTIZ», «Sra. Blanca», «Av. Juárez»: ese punto no acaba la oración. Se cambia por una letra que nadie escribe y al final regresa */
const PUNTITO = '\uA4F8';
const ABREVIA =
  /(?<!\p{L})(fam|sra?|srta|sres|dra?s?|lic|lics|ing|arq|prof|profa|mtr[oa]|gral|cap|sta|sto|ma|c\.?p|av|avda|col|n[uú]m|no|int|ext|depto|dpto|fracc|priv|prol|blvd|calz|carr|cda|cd|edo|edif|ofna?|mz|mza|lt|ote|pte|nte|esq|tel|cel|lib|jr|vda)\.(?=\s*[\p{L}\d#])/giu;
const guardaPuntos = (x) => x.replace(ABREVIA, (_, a) => a.replace(/\./g, PUNTITO) + PUNTITO);
/* al pedido solo le estorban los de «FAM. ORTIZ», en mayúsculas; «lic.» y «Sra.» ya los sabe leer */
const paraElPedido = (x) =>
  x.replace(new RegExp(`(\\p{L}+?)${PUNTITO}`, 'gu'), (m, a) => (/^\p{Lu}{2,}$/u.test(a) ? m : `${a}.`));
const regresaPuntos = (x) => (typeof x == 'string' ? x.replaceAll(PUNTITO, '.') : x);

/* ciudades que también son otra cosa, un nombre o una calle: solo cuentan si dice que va para allá */
const PUEBLOS = new Map(
  `Loreto,Apizaco,Tejupilco,Huamantla,Chiautempan,Zacatelco,Linares,Escobedo,General Escobedo,García,Santa Catarina,Guadalupe,Allende,
  Cadereyta,Montemorelos,Sabinas,Sabinas Hidalgo,Múzquiz,Ramos Arizpe,Parras,San Pedro de las Colonias,Lerdo,Jerez,Río Grande,Jalpa,Calera,Guadalupe Zacatecas,
  Santiago,Santiago Papasquiaro,San Luis Río Colorado,Agua Prieta,Cananea,Caborca,Empalme,Magdalena de Kino,Loma Bonita,
  Tuxtepec,Matías Romero,Santa Cruz Huatulco,Santa María Huatulco,Mitla,Tlacolula,Ixtlán,Ciudad Hidalgo,Hidalgo del Parral,Ciudad Cuauhtémoc,Cuauhtémoc,Camargo,
  Jiménez,Nuevo Casas Grandes,Casas Grandes,Ojinaga,Guachochi,Creel,Ciudad Mante,El Mante,Ciudad Madero,Altamira,Río Bravo,Valle Hermoso,
  San Fernando,Miguel Alemán,Ciudad Guzmán,Zapotlán el Grande,Autlán,Autlán de Navarro,Puerto Morelos,Isla Mujeres,Bacalar,Felipe Carrillo Puerto,
  Arandas,San Juan de los Lagos,Tequila,Ameca,Tala,El Salto,Zapotlanejo,Atotonilco,Encarnación de Díaz,Teocaltiche,Jocotepec,Ajijic,
  Villa de Álvarez,Tecomán,Armería,Compostela,Bucerías,Nuevo Vallarta,Santiago Ixcuintla,Ixtlán del Río,Acaponeta,
  Sahuayo,Jiquilpan,Los Reyes,Tacámbaro,Maravatío,Ciudad Lázaro Cárdenas,Quiroga,Puruándiro,Zacapu,Cotija,
  San Francisco del Rincón,Purísima del Rincón,Moroleón,Uriangato,Yuriria,Valle de Santiago,Cortazar,Villagrán,Acámbaro,San Luis de la Paz,San Felipe,Comonfort,Apaseo el Grande,Apaseo el Alto,
  Corregidora,El Marqués,Cadereyta de Montes,Amealco,Jalpan,Tolimán,Pedro Escobedo,
  Tula,Tula de Allende,Tizayuca,Huejutla,Ixmiquilpan,Actopan,Apan,Zimapán,Mineral de la Reforma,Tepeji del Río,
  Tepeapulco,Ciudad Sahagún,Zacualtipán,Atotonilco el Grande,Mineral del Monte,Real del Monte,Huasca,Huasca de Ocampo,
  San Martín Texmelucan,Huauchinango,Teziutlán,Zacatlán,Izúcar de Matamoros,Amozoc,Tecamachalco,Cuetzalan,Acatzingo,Tepeaca,Chignahuapan,
  Córdoba,Fortín,Fortín de las Flores,Tuxpan,Túxpam,San Andrés Tuxtla,Catemaco,Santiago Tuxtla,Cosamaloapan,Tierra Blanca,Agua Dulce,Las Choapas,Acayucan,Perote,Coatepec,Xico,Huatusco,Naranjos,Pánuco,Álamo,Alvarado,Cosoleacaque,Banderilla,Medellín,
  Cárdenas,Macuspana,Paraíso,Huimanguillo,Teapa,Tenosique,Cunduacán,Nacajuca,Jalpa de Méndez,Emiliano Zapata,Balancán,Centla,Frontera,
  Champotón,Escárcega,Calkiní,Hecelchakán,Progreso,Ticul,Tekax,Motul,Umán,Kanasín,Izamal,Oxkutzcab,
  Palenque,Ocosingo,Tonalá Chiapas,Arriaga,Villaflores,Chiapa de Corzo,Huixtla,Cintalapa,Ocozocoautla,Comitán de Domínguez,Las Margaritas,Mapastepec,Pijijiapan,
  Cuautla Morelos,Jojutla,Puente de Ixtla,Yecapixtla,Tlaltizapán,Emiliano Zapata Morelos,Tlayacapan,
  Lerma,Zinacantepec,Tenancingo,Ixtapan de la Sal,Atlacomulco,Jilotepec,Huehuetoca,Cuautitlán,Tepotzotlán,Nicolás Romero,Villa Nicolás Romero,La Paz Estado de México,Los Reyes la Paz,Ixtlahuaca,San Mateo Atenco,Ocoyoacac,Tonatico,Malinalco,Tenango del Valle,Tenango,Amecameca,Otumba,Acolman,Texcoco de Mora,Jaltenco,Zinacantepec,Temascalcingo,El Oro,Coatepec Harinas,Almoloya,Almoloya de Juárez,Melchor Ocampo,Teoloyucan,Tultepec,
  Álvaro Obregón,Benito Juárez,Gustavo A Madero,Miguel Hidalgo,Venustiano Carranza,Magdalena Contreras,La Magdalena Contreras,Cuajimalpa de Morelos,
  San Quintín,Playas de Rosarito,San Felipe Baja California,Guerrero Negro,Santa Rosalía,Todos Santos,Ciudad Constitución,Comondú,
  Guamúchil,El Fuerte,Escuinapa,Rosario,El Rosario,Navolato,Concordia,Ahome,Cosalá,
  Matehuala,Rioverde,Río Verde,Tamazunchale,Ébano,Soledad de Graciano Sánchez,Cerritos,Cárdenas San Luis Potosí,Xilitla,
  Pabellón de Arteaga,Jesús María,Rincón de Romos,Calvillo,Asientos,Tequexquiapan,
  Zihuaquio,Coahuayutla,La Unión,Petacalco,Técpan,San Jerónimo,San Marcos,Copala,Cuajinicuilapa,Tlapehuala,Tlalchapa,Cutzamala,Zirándaro,Tepecoacuilco,Atoyac,Mochitlán,Tlacotepec,Ajuchitlán,Olinalá,Huamuxtitlán,
  Pinos,Fresnillo de González Echeverría,Sombrerete,Nochistlán,Tlaltenango,Juchipila,Loreto Zacatecas,Loreto Baja California Sur,Victoria`
    .replace(/\s*\n\s*/g, '')
    .split(/,\s*/)
    .map((n) => [limpia(n), n]),
);
const E_VIA =
  '(?:calles?|c\\/|av(?:enida|da)?ꓸ?|priv(?:ada)?ꓸ?|cerrada|cdaꓸ?|boulevard|bulevar|blvdꓸ?|calzada|calzꓸ?|carr(?:etera)?ꓸ?|andador|callej[oó]n|prol(?:ongaci[oó]n)?ꓸ?|circuito|paseo|perif[eé]rico|camino|libramiento|libꓸ|autopista)';
const E_COL =
  '(?:col(?:onia)?ꓸ?|fracc(?:ionamiento)?ꓸ?|barrio|residencial|unidad\\s+habitacional|ejido|rancher[ií]a|comunidad|coto|privadas?\\s+de|conjunto)';
const E_DENTRO =
  '(?:dep(?:ar)?ta?mento|depa|deptoꓸ?|dptoꓸ?|interior|intꓸ?|exterior|extꓸ?|piso|edificio|edifꓸ?|edꓸ|torre|local|oficina|ofꓸ?|ofnaꓸ|consultorio|casa|mza?ꓸ?|manzana|ltꓸ?|lote|smꓸ?|supermanzana|n[uú]m(?:ero)?ꓸ?|noꓸ|nave|bodega|plaza|km|kil[oó]metro)';
const E_CP = '(?:cꓸ?\\s*pꓸ?|c[oó]digo\\s+postal|c[oó]digo)\\s*:?\\s*(?:es\\s+(?:el\\s+)?)?\\d{5}(?!\\d)';
const E_TEL =
  '(?:(?:mi|su|el|un|con)\\s+)*(?:n[uú]mero\\s+de\\s+)?(?:tel(?:[eé]fono)?ꓸ?|cel(?:ular)?ꓸ?|whats(?:app?)?|wats(?:app?)?|m[oó]vil|n[uú]m(?:ero)?ꓸ?)(?:\\s+(?:es|de\\s+(?:ella|[eé]l|contacto|quien\\s+recibe)))*\\s*:?\\s*(?:el\\s+)?';
const E_NUMTEL = '(?:\\+?52[\\s-]*)?(?:\\d[\\s().-]*){9}\\d(?!\\d)';
const E_RECIBE =
  '(?:(?:lo|la|los|las|quien|qui[eé]n|el\\s+que|la\\s+que|que)\\s+)*(?:recib(?:e|en|a|an|ir[aá]n?)|va\\s+a\\s+recibir(?:l[oa]s?)?)(?:\\s+es(?:\\s+a)?)?(?:\\s*:)?|a\\s+nombre\\s+de\\s*:?|a\\s+mi\\s+nombre\\s*[:,]?|env[ií][\\p{L}]*\\s+a\\s*:|(?:nombre|destinatari[oa]|recibe|atenci[oó]n|at[nt]ꓸ?)\\s*:|entreg[\\p{L}]*\\s+(?:a|con)(?=\\s+(?:la\\s+|el\\s+)?(?:\\p{L}+ꓸ|mi\\s|do[ñn]a|don\\s|se[ñn]or))|soy(?=\\s+(?:la\\s+|el\\s+)?(?:se[ñn]or|do[ñn]a|don\\s|licꓸ|ingꓸ|drꓸ|draꓸ|arqꓸ|sraꓸ|srꓸ))|con\\s+(?=mi\\s+(?:sobrin|prim|herman|ti|cu[ñn]ad|vecin|amig|suegr|abuel|espos|comadr|compadr)[oae]?\\s+\\p{L})';
const E_PARIENTE =
  /^mi\s+(?:cu[ñn]ad[oa]|espos[oa]|herman[oa]|mam[aá]|pap[aá]|madre|padre|hij[oa]|t[ií][oa]|suegr[oa]|abuel[oa]|sobrin[oa]|prim[oa]|novi[oa]|amig[oa]|comadre|compadre|asistente|secretari[oa]|jef[ea]|vecin[oa]|marido|mujer|pareja|nuera|yerno|nana|soci[oa]|colega)(?!\p{L})/iu;
const E_TITULO =
  /^(?:(?:la|el)\s+)?(?:(?:lic|sra?|srta|dra?|ing|arq|profa?|mtr[oa]|cap|gral)ꓸ|c\.?p\.?(?=\s\p{L})|licenciad[oa]|ingenier[oa]|arquitect[oa]|doctora?|se[ñn]ora?|se[ñn]orita|profesora?|maestr[oa]|do[ñn]a|don|cont(?:ador|adora))(?!\p{L})/iu;
const E_NO_NOMBRE = new Set(
  'tel telefono cel celular whats whatsapp numero num calle av avenida col colonia cp codigo en para con a que por porque pero entre gracias favor porfa es son vive vivo esta el la los las un una uno dos tres quien si no lo le mi su y o tambien quiero va mandar envio enviar fecha direccion ciudad'.split(
    ' ',
  ),
);
/* lee un nombre a partir de `t`: { nombre, fin }. Se detiene en el teléfono, la calle, la fecha o la coma */
function leeQuien(t, mixta) {
  let i = /^[\s:]*/.exec(t)[0].length;
  const pone = [];
  let par = '';
  const par_ = E_PARIENTE.exec(t.slice(i));
  if (par_) {
    par = par_[0];
    i += par.length;
    i += /^\s*,?\s*/.exec(t.slice(i))[0].length;
  }
  const tit = E_TITULO.exec(t.slice(i));
  if (tit) {
    pone.push(tit[0].replace(/^(?:la|el)\s+/i, ''));
    i += tit[0].length;
  }
  let fin = i;
  const RE = /\s*(?:([\p{L}.'’-]+))([,;:.!?]*)/uy;
  RE.lastIndex = i;
  let m,
    n = 0,
    cola = [];
  while (n < 6 && (m = RE.exec(t))) {
    const w = m[1].replace(/[.]+$/, ''),
      liga = /^(?:de|del|la|las|los|san|santa|y|e)$/iu.test(w);
    if (!w) break;
    if (liga) {
      if (!pone.length && !cola.length && !/^(?:san|santa)$/i.test(w)) break;
      const sig = /^\s+(?:(?:la|las|los|el)\s+)?([\p{L}.'’]+)/u.exec(t.slice(RE.lastIndex));
      if (
        !sig ||
        m[2] ||
        (mixta && !/^\p{Lu}/u.test(sig[1])) ||
        E_NO_NOMBRE.has(limpia(sig[1])) ||
        (/^[ye]$/i.test(w) && !/^\p{Lu}/u.test(sig[1]))
      )
        break;
      cola.push(w);
      continue;
    }
    if (E_NO_NOMBRE.has(limpia(w)) || (mixta && !/^\p{Lu}/u.test(w))) break;
    pone.push(...cola, w);
    cola = [];
    n++;
    fin = RE.lastIndex;
    if (m[2]) break;
  }
  if (!n && !tit) return par ? { nombre: '', pariente: par, fin: i } : null;
  if (!n && !/^(?:se[ñn]or|do[ñn]a|don)/i.test(pone[0] || '')) return null;
  const nombre = pone.join(' ').replace(/\s+/g, ' ');
  return { nombre: mixta ? nombre : /[a-z]/.test(nombre) ? titulo(nombre) : nombre, pariente: par, fin };
}

/* ── fechas dichas de otra forma ── */
const F_DIA =
  '(?:(?:[12]?\\d|3[01]|0\\d)(?!\\d)|primero|uno|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|trece|catorce|quince|diecis[eé]is|diecisiete|dieciocho|diecinueve|veinte|veinti[uú]n[oa]?|veintid[oó]s|veintitr[eé]s|veinticuatro|veinticinco|veintis[eé]is|veintisiete|veintiocho|veintinueve|treinta(?:\\s+y\\s+uno)?)';
const F_MES =
  '(?:ene(?:ro)?|feb(?:rero)?|mar(?:zo)?|abr(?:il)?|mayo|jun(?:io)?|jul(?:io)?|ago(?:sto)?|sept?(?:iembre)?|setiembre|oct(?:ubre)?|nov(?:iembre)?|dic(?:iembre)?)(?!\\p{L})\\.?';
const F_SEM = '(?:lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado|domingo)';
const RE_FECHAS = new RegExp(
  `(?<![\\p{L}\\d#])(?:(${F_SEM})\\s+(?:d[ií]a\\s+)?)?(?:(${F_DIA})\\s*(?:de\\s+|del?\\s+mes\\s+de\\s+|\\s)\\s*(${F_MES})(?:\\s+(?:de[l]?\\s+)?20\\d\\d)?|(\\d{1,2})(?:[-/](?=\\d{1,2}(?!\\d))|\\.(?=\\d{1,2}\\.20\\d\\d))(\\d{1,2})(?:[-/.](?:20)?\\d{2})?(?![\\d-]))`,
  'giu',
);
const mesDe = (x) => MES.split('|').find((m) => m != 'setiembre' && m.startsWith(limpia(x).slice(0, 3))) || '';
const diaDe = (x) => (/^\d/.test(x) ? +x : /^primero/i.test(x) ? 1 : +numeros(limpia(x)).trim());
/* leeFechas(texto) → { fecha, simple, hasta: [[i, f]…] } o null si no dice nada fuera de lo común */
function leeFechas(orig, sabia) {
  const l = [];
  for (const m of orig.matchAll(RE_FECHAS)) {
    const dia = m[2] ? diaDe(m[2]) : +m[4],
      mes = m[3] ? mesDe(m[3]) : MES.split('|').filter((x) => x != 'setiembre')[m[5] - 1];
    if (!dia || dia > 31 || !mes) continue;
    l.push({
      i: m.index,
      f: m.index + m[0].replace(/(?<=\p{L}{4})\.$/u, '').length,
      dia,
      mes,
      sem: m[1] ? m[1].toLowerCase() : '',
    });
  }
  const antesDe = (k) => orig.slice(Math.max(0, k - 40), k),
    NIEGA = /(?<!\p{L})no\s+(?:(?:es|era|para|sea|el|la|d[ií]a)\s+)*$/iu,
    LO_QUIERE =
      /(?:necesit\p{L}*|ocup\p{L}*|quier\p{L}*|lleg\p{L}*|para|antes\s+del?|entreg\p{L}*|mand\p{L}*)\s+(?:(?:que|sea|el|la|d[ií]a|lo|l[ao]s|a\s+m[aá]s\s+tardar)\s+)*$/iu,
    EVENTO =
      /(?:fiesta|cumple\p{L}*|boda|evento|aniversario|bautizo|graduaci[oó]n|posada|reuni[oó]n|cena|es|son)\s+(?:(?:es|son|el|la|d[ií]a|en)\s+)*$/iu;
  const ult = l.length && l[l.length - 1],
    mes0 = ult ? l[0].mes : MES.split('|').find((x) => limpia(sabia || '').includes(x));
  /* «…pero la necesito el 28», «no, es el 15», «el jueves 14»: el mes es el que ya se dijo */
  const DIA_SOLO = new RegExp(
    `(?<=(?<!\\p{L})(?:el|del|al|d[ií]a|${F_SEM})\\s+(?:d[ií]a\\s+)?)(${F_DIA})(?![\\p{L}\\d])(?!\\s*(?:de\\s+(?:${F_MES}|plata|oro|rosa|mayo)|[-/.:]\\d|\\s*(?:cajas?|botellas?|platas?|oros?|rosas?|piezas?|${F_MES}|a[ñn]os|d[ií]as|horas?|hrs|am|pm)(?!\\p{L})))`,
    'giu',
  );
  const sueltos = [];
  if (mes0 || new RegExp(`(?<!\\p{L})${F_SEM}\\s+\\d`, 'iu').test(orig))
    for (const m of orig.matchAll(DIA_SOLO)) {
      const dia = diaDe(m[1]);
      if (!dia || dia > 31 || l.some((x) => m.index >= x.i && m.index < x.f)) continue;
      const sem = new RegExp(`(${F_SEM})\\s+(?:d[ií]a\\s+)?$`, 'iu').exec(orig.slice(0, m.index));
      sueltos.push({
        i: sem ? sem.index : m.index,
        f: m.index + m[1].length,
        dia,
        mes: mes0 || '',
        sem: sem ? sem[1].toLowerCase() : '',
        solo: true,
      });
    }
  const todos = [...l, ...sueltos].sort((a, b) => a.i - b.i);
  const dice = (x) => `${x.sem ? x.sem + ' ' : ''}${x.dia}${x.mes ? ` de ${x.mes}` : ''}`;
  /* «es enero», cuando antes dijo «jueves 14» */
  const soloMes = new RegExp(
      `^\\s*(?:(?:es|ser[ií]a|de|en|del?\\s+mes\\s+de|s[ií]|,)\\s+)*(${F_MES})[\\s.!]*$`,
      'iu',
    ).exec(orig),
    sinMes = new RegExp(`^(?:(${F_SEM})\\s+|el\\s+d[ií]a\\s+)?(\\d{1,2})$`, 'iu').exec(sabia || '');
  if (soloMes && sinMes) {
    const x = { sem: sinMes[1] || '', dia: +sinMes[2], mes: mesDe(soloMes[1]) };
    return { fecha: dice(x), simple: `${x.dia} de ${x.mes}`, hasta: [[0, orig.length]] };
  }
  if (!todos.length) {
    const d =
      /(?<!\p{L})(?:(?:para|es|lo\s+(?:necesito|quiero|ocupo)|llegue)\s+)+(?:para\s+)?el\s+d[ií]a\s+(\d{1,2})(?![\d/-])(?!\s*(?:de\s|\p{L}))/iu.exec(
        orig,
      );
    if (d && +d[1] <= 31) return { fecha: `el día ${+d[1]}`, simple: '', hasta: [[d.index, d.index + d[0].length]] };
    /* «para fin de mes», «a mediados de enero» */
    const m = new RegExp(
      `(?<!\\p{L})(?:para\\s+|a\\s+)*((?:la\\s+)?(?:primera|segunda|tercera|[uú]ltima)\\s+(?:semana|quincena)\\s+de\\s+${F_MES}|(?:a\\s+)?(?:fin(?:es)?|finales|principios|inicios|mediados)\\s+de\\s+(?:mes|${F_MES}|a[ñn]o))`,
      'iu',
    ).exec(orig);
    return m ? { fecha: m[1], simple: '', hasta: [[m.index, m.index + m[0].length]] } : null;
  }
  const firmes = todos.filter((x) => !NIEGA.test(antesDe(x.i)));
  if (!firmes.length) return null;
  const corrige = /(?<!\p{L})(?:perd[oó]n|digo|corrijo|mejor|no|me\s+equivoqu[eé])(?!\p{L})/iu,
    queridas = firmes.filter((x) => LO_QUIERE.test(antesDe(x.i)) && !EVENTO.test(antesDe(x.i)));
  /* «nos vamos el 8 de mayo; necesito 3 para el viernes»: para cuándo es, es el viernes */
  if (!queridas.length && new RegExp(`(?<!\\p{L})para\\s+(?:el|este)\\s+${F_SEM}(?!\\s+\\d)`, 'iu').test(orig))
    return null;
  /* «entre el 10 y el 12 de enero» */
  const entre =
    /(?<!\p{L})(?:entre|del)\s+(?:el\s+)?(?:d[ií]a\s+)?(\d{1,2})\s+(?:y|al?)\s+(?:el\s+)?(\d{1,2})\s*(?:de\s+)?/iu.exec(
      orig,
    );
  if (entre && l.length && l[l.length - 1].i <= entre.index + entre[0].length) {
    const x = l[l.length - 1];
    if (+entre[1] < x.dia)
      return {
        fecha: `entre el ${+entre[1]} y el ${x.dia} de ${x.mes}`,
        simple: `${+entre[1]} de ${x.mes}`,
        hasta: [[entre.index, x.f]],
      };
  }
  let x = queridas.length ? queridas[queridas.length - 1] : firmes[firmes.length - 1];
  if (firmes[firmes.length - 1] != x && corrige.test(orig.slice(x.f, firmes[firmes.length - 1].i)))
    x = firmes[firmes.length - 1];
  const limite = /(?<!\p{L})(?:antes\s+del?(?:\s+d[ií]a)?|a\s+m[aá]s\s+tardar(?:\s+el)?)\s+(?:el\s+)?$/iu.exec(
      antesDe(x.i),
    ),
    hora =
      /^\s*,?\s*(en\s+la\s+(?:ma[ñn]ana|tarde|noche)|por\s+la\s+(?:ma[ñn]ana|tarde|noche)|al\s+medio\s*d[ií]a|(?:a|antes\s+de|despu[eé]s\s+de)\s+las?\s+\d{1,2}(?::\d\d)?(?:\s*(?:am|pm|hrs?|de\s+la\s+(?:ma[ñn]ana|tarde|noche)))?)/iu.exec(
        orig.slice(x.f),
      );
  const PEGA =
    /(?<!\p{L})(?:(?:pero|y|que|sea|es|son|la|las|lo|los|necesit\p{L}+|ocup\p{L}+|quier\p{L}+|para|antes|del?|el|d[ií]a|a|m[aá]s|tardar|no|perd[oó]n|digo|mejor|siempre|fiesta|fecha|lleg\p{L}+)\s*,?\s*)+$/iu;
  const hasta = todos.map((q) => {
    const a = PEGA.exec(orig.slice(0, q.i));
    const art = /(?<!\p{L})(?:el|del?)\s+(?:d[ií]a\s+)?$/iu.exec(orig.slice(0, q.i));
    return [a ? a.index : q.i, q == x && hora ? q.f + hora[0].length : q.f, art ? art.index : q.i, q == x];
  });
  const fecha = `${limite ? 'antes del ' : ''}${dice(x)}${hora ? ` ${hora[1]}` : ''}`;
  return { fecha, simple: x.mes ? `${x.dia} de ${x.mes}` : '', hasta };
}

/* ── se parte el mensaje en pedazos y a cada uno se le pone qué es ── */
const E_COSA =
  '(?:c[aj]\\p{L}*|botell\\p{L}*|estuche\\p{L}*|platas?|plateada\\p{L}*|oros?|dorada\\p{L}*|rosas?|rosada\\p{L}*|mezcal\\p{L}*|personalizad\\p{L}*|piezas?)';
const E_CUENTA = '(?:una?|otr[ao]s?|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|doce|\\d{1,2})';
const E_CORTES = new RegExp(
  '(?<=^|[\\s.!?])(?=(?:' +
    [
      `(?:(?:y|que|pero)\\s+)?(?:${E_RECIBE})`,
      `(?:y\\s+)?${E_TEL}${E_NUMTEL}`,
      `(?:(?:y|en|por|es|sobre)\\s+)?(?:(?:la|mi|el)\\s+)?${E_VIA}\\s+(?!que\\s|de\\s+(?:plata|oro|regalo))[\\p{L}\\d]`,
      `(?:(?:y|en)\\s+)?(?:(?:la|mi)\\s+)?${E_COL}\\s+(?:es\\s+)?\\p{L}`,
      `(?:(?:y|con|el|mi)\\s+)*${E_CP}`,
      '(?<!(?:cꓸ?\\s*pꓸ?|postal|c[oó]digo|es)\\s*:?\\s*)\\d{5}(?=\\s*(?:$|[,?!]|\\.\\s))',
      `(?:y\\s+)?${E_DENTRO}\\s*#?\\s*\\d+(?!\\d|\\s+(?:de\\s+)?${E_COSA})`,
      `entre\\s+(?!(?:(?:la|el)\\s+)?${E_COSA}(?!\\p{L})|mis?\\s|nosotr|tod[ao]s|vari|amig|los\\s|sus?\\s|\\p{L}+\\s+(?:hermano|amig|compa|person))(?:la\\s+|las\\s+calles\\s+)?\\S+\\s+y\\s+(?:la\\s+)?\\S+`,
      'esquina\\s',
      `(?:y\\s+|e\\s+)?(?:tambi[eé]n|adem[aá]s|aparte|quiero|quisiera|agr[eé]g\\p{L}+|ponme|dame|s[uú]m\\p{L}+)\\s+(?:\\p{L}+\\s+){0,3}?(?:${E_CUENTA})\\s`,
      `y\\s+(?:tambi[eé]n\\s+)?${E_CUENTA}\\s+(?:\\p{L}+\\s+){0,2}?${E_COSA}(?!\\p{L})`,
      `(?:(?:y|es|la|lo|los|las|necesito|quiero|ocupo)\\s+)*(?:para|antes\\s+del?)\\s+(?:el|la|antes|este|esta|hoy|ma[ñn]ana|fin|mediados)(?!\\p{L})`,
      `(?:direcci[oó]n|domicilio|fecha|ciudad|env[ií]o)\\s*:`,
      'gracias|por\\s+favor|porfa(?!\\p{L})',
      'referencias?(?:\\s|:)|la\\s+referencia',
      'pregunt(?:ar?|e|en)\\s+por\\s',
    ].join('|') +
    '))',
  'giu',
);
const E_CALLE_NUM =
  /^(\p{Lu}[\p{L}.'’]*|\d{1,2}\s+de\s+\p{L}+)((?:\s+(?:de|del|la|las|los|el|y|\p{Lu}[\p{L}.'’]*|\p{Lu}))*)\s+(?:#|n[uú]m(?:ero)?ꓸ?\s*|noꓸ\s*)?\d{1,5}(?!\d)(?:\s*-?\s*[A-Z](?!\p{L}))?(?:\s+(?:sur|norte|pte|poniente|ote|oriente|nte|bis)ꓸ?)?$/u;
const E_CALLE_MIN =
  /^(?!(?:son|somos|van|de|las?|los|el|una?|que|para|mejor|solo|quiero|dame|pon|ponme|deja|quita|agrega|oro|plata|rosa|cajas?|botellas?|cumple|tiene|a[ñn]os)\s)[\p{L}.'’]{3,}(?:\s+[\p{L}.'’]+){0,3}\s+(?:#|n[uú]m(?:ero)?ꓸ?\s*|noꓸ\s*)?\d{1,5}(?!\d)(?:\s+(?:sur|norte|pte|poniente|ote|oriente|nte|bis)ꓸ?)?$/iu;
const E_FRENTE =
  /^(?:(?:y|es|la|mi|en|casa|vivo|queda|est[aá])\s+)*(?:(?:frente|enfrente|junto|atr[aá]s|a\s+un\s+lado|a\s+la\s+vuelta|cerca)\s+(?:a|al|de|del)(?!\p{L})|(?:la\s+)?referencias?(?!\p{L})|(?:el\s+)?port[oó]n\s|fachada\s|casa\s+(?:de\s+dos\s+pisos|blanc|azul|amarill|verde|roj|color|con)|(?:primer|segundo|tercer|cuarto|quinto|sexto|1er|2do|3er)\s+piso|planta\s+(?:baja|alta)|timbre\s)/iu;
const E_AVISA =
  /^(?:(?:y|que|pueden|favor\s+de)\s+)*(?:pregunt(?:ar?|e|en)\s+por\s|en\s+horario\s+de\s|en\s+la\s+(?:recepci[oó]n|caseta)|toque\p{L}*\s|tocar\s|entre\s+(?:las\s+)?\d{1,2}\s+y\s+(?:las\s+)?\d{1,2}\s*(?:am|pm|hrs?|de\s+la)|de\s+\d{1,2}\s+a\s+\d{1,2}(?:\s*(?:am|pm|hrs?))?$)/iu;
const E_DE_MAS =
  /^(?:(?:(?:y|ok|si|s[ií]|va|es|son|a|en|pa|para|quien|qui[eé]n|mi|su|sus|nuestr[oa]|la|el|lo|las|los|por|favor|porfa|gracias|hola|buenas?|buenos|d[ií]as|tardes|noches|direcci[oó]n|domicilio|casa|env[ií]o|env[ií]\p{L}*|mand\p{L}*|vivo|estoy|vive|queda|est[aá]|seria|ser[ií]a|perd[oó]n|datos|mis|estos|aqu[ií]|te|paso|van|ser|le|les|de|con|no|mejor|que|ciudad|fecha|entrega|entregar|recibir|yo|bueno|listo|claro|correcto|muchas|corrijo|digo|pedido|paquete|todo)[\s,.:;!]*)+)?$/iu;
const E_PREFIJO =
  /^(?:(?:(?:y|ok|s[ií]|va|es|son|en|a|para|por|perd[oó]n|digo|bueno|mejor|hola|que|lo|la|los|las|mi|su|nuestr[oa]|pa|direcci[oó]n|domicilio|casa|env[ií]o|entrega|env[ií]\p{L}*|m[aá]nd\p{L}*|vivo|vive|estoy|queda|est[aá]|ser[ií]a|de|ser)[\s,:]+)*(?=(?:calle|\p{L}|\d|#)))/iu;
/* un pedazo que solo dice una ciudad → cuál es */
function soloCiudad(t, suelta) {
  const x = t
    .replace(/^(?:cdꓸ?|cd)\s+(?=\p{L})/iu, 'Ciudad ')
    .replace(/(?<!\p{L})(?:cdꓸ?|cd)\s+(?=\p{L})/giu, 'Ciudad ')
    .replace(/(?<!\p{L})juares(?!\p{L})/giu, 'Juárez')
    .replace(/[.,\s]+$/, '');
  const m =
    /^(?:(?:(?:y|es|va|son|ok|s[ií]|pero|mejor|siempre|no|perd[oó]n|lo|la|los|las|todo|ser[ií]a|quiero|que|sea|env[ií]o|env[ií]\p{L}*|m[aá]nd\p{L}*|vivo|vive|estoy|aqu[ií]|soy|entrega|entreg\p{L}*|llegue|est[aá]|queda|por\s+favor|porfa|mi\s+casa|casa|pa|para(?=\s+(?:mand|env|que)))[\s,:]+)*)(?:((?:la\s+|mi\s+)?ciudad\s*(?:es|:)|(?:a|en|para|hasta|hacia|de|por|al)(?:\s+(?:el\s+)?(?:pueblo|municipio)\s+de)?)\s+)?(.+)$/iu.exec(
      x,
    );
  if (!m) return null;
  let [, va, lugar] = m;
  lugar = lugar
    .replace(/^el\s+(?=estado)/i, '')
    .replace(/\s+(?:coma|porfa|por\s+favor|gracias)(?=\s|$)/giu, '')
    .trim();
  const partes = lugar.split(/\s*,\s*|\s+(?:en|coma)\s+/iu).filter(Boolean);
  const cual = partes.map((q) => {
    const k = limpia(q);
    const l = lugares((k == 'guerrero' ? ' a ' : ' ') + q);
    if (CORTOS[k]) return CORTOS[k];
    if (l.ciudad && !l.varias && !limpia(l.resto).replace(/^a$/, '')) return l.ciudad;
    if (PUEBLOS.has(k) && (va || suelta || partes.length > 1))
      return k == 'victoria' ? 'Ciudad Victoria' : PUEBLOS.get(k);
    const est = /^(.+?)\s+(\S+(?:\s+\S+){0,2})$/u.exec(q);
    if (est && PUEBLOS.has(limpia(est[1])) && ESTADOS.has(lugares(' a ' + est[2]).ciudad))
      return `${PUEBLOS.get(limpia(est[1]))}, ${lugares(' a ' + est[2]).ciudad}`;
    return null;
  });
  if (!cual.length || cual.some((q) => !q)) {
    const pelada = /^(?:la\s+)?(?:ciudad|estado)\s+de\s+(.+)$/iu.exec(lugar);
    if (pelada) return soloCiudad(`a ${pelada[1]}`);
    /* «la ciudad es Tal»: lo que diga, aunque no esté en la lista */
    if (
      va &&
      /ciudad|municipio|pueblo/i.test(va) &&
      /^\p{L}[\p{L}.' ]{2,40}(?:,\s*\p{L}[\p{L}.' ]{2,30})?$/u.test(lugar) &&
      !lugares(lugar).ciudad
    )
      return titulo(lugar);
    /* «Tal, Oaxaca» */
    if (
      partes.length == 2 &&
      cual[1] &&
      ESTADOS.has(cual[1]) &&
      va &&
      /^\p{Lu}/u.test(partes[0]) &&
      !/\d/.test(partes[0])
    )
      return `${partes[0]}, ${cual[1]}`;
    return null;
  }
  if (cual.length == 1) return cual[0];
  if (cual.length > 2) return null;
  const [a, b] = cual;
  /* «Juárez, CDMX»: la colonia, no Ciudad Juárez */
  if (
    /^(?:CDMX|Ciudad de México)$/.test(b) &&
    /^(?:Ciudad Juárez|Condesa|Roma Norte|Narvarte|Polanco|Guerrero|Cuauhtémoc|Hidalgo)$/.test(a)
  )
    return b;
  if (a == b) return a;
  if (ESTADOS.has(b) && !a.includes(',')) return a == b ? a : `${a}, ${b}`;
  if (ESTADOS.has(a) && !b.includes(',')) return `${b}, ${a}`;
  return null;
}
const FICHA_ENTREGA = new RegExp(
  `(?:direcci[oó]n|domicilio|env[ií]o|calle|ciudad)\\s*:|${E_CP}|${E_TEL}${E_NUMTEL}`,
  'iu',
);
/* trozos(texto) → [{ t, k, …}] con k: dir, cd, nom, tel, avisa, otro */
function trozosDeEntrega(orig, sabiaCiudad) {
  const mixta = /\p{Ll}/u.test(orig) && /\p{Lu}\p{Ll}/u.test(orig);
  const t0 = orig.replace(/\s+coma\s+/giu, ', ');
  const crudos = [];
  /* lo que va entre comillas no se parte: es lo que se graba */
  for (const parte of t0.split(/([“"«][^”"»]*[”"»])/u))
    if (/^[“"«]/.test(parte)) crudos.length ? (crudos[crudos.length - 1] += parte) : crudos.push(parte);
    else {
      const l = parte.split(/\s*[,;\n]+\s*|(?<=\d|\p{L}{2})\.\s+(?=[\p{L}\d¿¡"“])/u).flatMap((x) => x.split(E_CORTES));
      if (crudos.length && l.length && l[0] && !/^\s*[,;]/.test(parte)) crudos[crudos.length - 1] += l.shift();
      crudos.push(...l);
    }
  const sal = [];
  const anterior = () => sal[sal.length - 1];
  const mete = (crudo) => {
    let t = crudo.replace(/^[\s.:]+|[\s.?!]+$/g, '');
    if (!t) return;
    let m;
    /* teléfono */
    if ((m = new RegExp(`^(?:y\\s+)?(${E_TEL})?(${E_NUMTEL})`, 'iu').exec(t)) && (m[1] || t.length < 22)) {
      sal.push({ k: 'tel', t, tel: m[2].trim() });
      return mete(t.slice(m[0].length));
    }
    /* quien recibe */
    if ((m = new RegExp(`^(?:(?:y|que|pero|no|mejor)[\\s,]+)*(${E_RECIBE})`, 'iu').exec(t))) {
      /* «nombre: Ana» es lo que dice la caja, salvo en una ficha con dirección o teléfono */
      const q =
        !(
          /^nombre/i.test(m[1]) &&
          (hilo.texto ||
            !FICHA_ENTREGA.test(t0) ||
            (/personaliz|caj/i.test(t0) && !/(?:direcci[oó]n|domicilio|ciudad)\s*:/i.test(t0)))
        ) && leeQuien(t.slice(m[0].length), mixta);
      if (q && (q.nombre || q.pariente)) {
        const deCaja =
          /^a\s+nombre\s+de/i.test(m[1]) &&
          sal.some((x) => x.k == 'otro' && /caj|personaliz|estuch|grab/i.test(x.t)) &&
          !/(?:recib|envi)/i.test(t);
        sal.push({ k: deCaja ? 'otro' : 'nom', t: t.slice(0, m[0].length + q.fin), ...(deCaja ? {} : q) });
        return mete(t.slice(m[0].length + q.fin));
      }
      if (/^a\s+mi\s+nombre/i.test(m[1])) return sal.push({ k: 'otro', t });
    }
    if (E_AVISA.test(t)) return sal.push({ k: 'avisa', t: t.replace(/^y\s+/i, '') });
    const sin = t.replace(E_PREFIJO, '');
    const esDir = (x) =>
      new RegExp(
        `^(?:${E_VIA}\\s+(?!de\\s+(?:plata|oro|regalo))[\\p{L}\\d]|${E_COL}\\s+(?:es\\s+)?\\p{L}|${E_CP}|${E_DENTRO}\\s*#?\\s*\\d+(?!\\d|\\s+(?:de\\s+)?${E_COSA})|(?:cto|depto|depa|local)ꓸ?\\s+[A-Z]$|entre\\s+(?!mis?\\s|nosotr|tod[ao]s|vari|amig|los\\s|sus?\\s|\\p{L}+\\s+(?:hermano|amig|compa|person)|(?:el|los)\\s+\\d|(?:(?:la|el)\\s+)?${E_COSA}(?!\\p{L}))(?:la\\s+|las\\s+calles\\s+)?\\S.*\\sy\\s|esq(?:uina|ꓸ)\\s|centro(?:\\s+hist[oó]rico)?$|zona\\s+centro$|\\d{5}$|sin\\s+n[uú]mero$)`,
        'iu',
      ).test(x) || E_FRENTE.test(x);
    if (esDir(t) || (sin != t && esDir(sin))) {
      const d = (esDir(sin) ? sin : t).replace(/^(col(?:onia)?ꓸ?|referencias?)\s+es\s+/iu, '$1 ');
      /* «Av. Juárez 30 Toluca»: la ciudad, al final, después del número */
      const c =
        /^(.*?\d[\w-]*(?:\s+(?:sur|norte|pte|poniente|ote|oriente|centro))?)\s+(?:(?:en|de)\s+)?(\p{L}[\p{L}ꓸ. ]+)$/u.exec(
          d,
        );
      if (
        c &&
        !/^(?:x|y|sur|norte|pte|poniente|ote|oriente|bis|colꓸ?|centro|entre|esq\p{L}*|con)(?!\p{L})/iu.test(c[2]) &&
        !new RegExp(`^${E_COL}`, 'iu').test(d) &&
        soloCiudad(c[2])
      ) {
        sal.push({ k: 'dir', t: c[1], via: new RegExp(`^${E_VIA}`, 'iu').test(c[1]) });
        return sal.push({ k: 'cd', t: c[2], cd: soloCiudad(c[2]) });
      }
      /* «colonia Roma en CDMX», «colonia Cuauhtémoc cdmx» */
      const c3 = /^(.+?)\s+(?:en\s+(\p{L}[\p{L}. ]{2,40})|(cdmx|edomex|gdl|mty|qro|slp))$/iu.exec(d);
      if (c3 && soloCiudad(c3[2] || c3[3])) {
        sal.push({ k: 'dir', t: c3[1], via: new RegExp(`^${E_VIA}`, 'iu').test(d) });
        return sal.push({ k: 'cd', t: c3[2] || c3[3], cd: soloCiudad(c3[2] || c3[3]) });
      }
      /* «col centro Toluca» */
      const c2 = /^(col(?:onia)?ꓸ?\s+centro|centro)\s+(?:de\s+|en\s+)?(\p{L}[\p{L}. ]+)$/iu.exec(d);
      if (c2 && soloCiudad(c2[2])) {
        sal.push({ k: 'dir', t: c2[1] });
        return sal.push({ k: 'cd', t: c2[2], cd: soloCiudad(c2[2]) });
      }
      return sal.push({ k: 'dir', t: d, via: new RegExp(`^${E_VIA}`, 'iu').test(d) });
    }
    const cd = soloCiudad(t),
      conCp = /^(\d{5})\s+(\p{L}.+)$/u.exec(t);
    if (cd) return sal.push({ k: 'cd', t, cd });
    if (conCp && soloCiudad(conCp[2])) {
      sal.push({ k: 'dir', t: conCp[1] });
      return sal.push({ k: 'cd', t: conCp[2], cd: soloCiudad(conCp[2]) });
    }
    /* «2 oro a Toluca»: lo de la ciudad se aparta */
    m = /^(.+?)\s+((?:a|en|para|hasta)\s+(?:el\s+)?\p{L}[\p{L}ꓸ. ]{2,45})$/iu.exec(t);
    for (let q = m; q;) {
      const c = soloCiudad(q[2]);
      if (c) {
        sal.push({ k: 'otro', t: q[1] });
        return sal.push({ k: 'cd', t: q[2], cd: c });
      }
      const s = /^(?:a|en|para|hasta)\s+(.+?)\s+((?:a|en|para|hasta)\s+(?:el\s+)?\p{L}[\p{L}ꓸ. ]{2,45})$/iu.exec(q[2]);
      q = s && [0, q[1] + ' ' + q[2].slice(0, q[2].length - s[2].length).trim(), s[2]];
    }
    return sal.push({ k: 'otro', t });
  };
  crudos.forEach((q) => {
    const n = sal.length;
    mete(q);
    /* lo que va antes de la calle, «mi casa está en», se va con ella */
    if (sal[n] && sal[n].k != 'otro') sal[n].desde = q.trim();
  });
  /* «recibe mi mamá, Silvia Peña»: el nombre venía después de la coma */
  for (let i = 0; i + 1 < sal.length; i++)
    if (sal[i].k == 'nom' && !sal[i].nombre && sal[i + 1].k == 'otro') {
      const q = leeQuien(sal[i + 1].t, mixta);
      if (q && q.nombre && q.fin >= sal[i + 1].t.length - 1 && (!mixta || /^\p{Lu}/u.test(q.nombre))) {
        Object.assign(sal[i], { nombre: q.nombre, t: `${sal[i].t}, ${sal[i + 1].t}` });
        sal.splice(i + 1, 1);
      }
    }
  /* «Toluca, Morelos 45»: una calle sin decir «calle», si alrededor hay más datos de la entrega */
  const hay = (k) => sal.some((x) => x.k == k);
  const deEntrega = hay('dir') || hay('cd') || hay('nom') || hay('tel') || sabiaCiudad;
  sal.forEach((x, i) => {
    if (x.k != 'otro') return;
    const sin = x.t.replace(E_PREFIJO, ''),
      lado = (j) => sal[j] && ['cd', 'dir', 'tel', 'nom'].includes(sal[j].k);
    const ultima = sin.split(/\s+/)[0];
    if (
      deEntrega &&
      ((E_CALLE_NUM.test(sin) &&
        !/^(?:Son|Quiero|Dame|Oro|Plata|Rosa|Cajas?|Botellas?|Mejor|Solo|Que|Para|Enero|Febrero|Diciembre)$/.test(
          ultima,
        )) ||
        (!mixta && lado(i - 1) && E_CALLE_MIN.test(sin)) ||
        (!mixta && lado(i + 1) && sal[i + 1].k != 'nom' && !i && sal.length > 1 && E_CALLE_MIN.test(sin))) &&
      !new RegExp(
        `(?<!\\p{L})(?:${E_COSA}|a[ñn]os|diga|dice)(?!\\p{L})|${F_DIA}\\s+de\\s+${F_MES}$|^${F_MES}`,
        'iu',
      ).test(sin)
    )
      Object.assign(x, { k: 'dir', t: sin, via: true });
  });
  /* «Las Rosas», «Jardines del Valle», entre dos datos del domicilio */
  sal.forEach((x, i) => {
    let j = i + 1;
    while (sal[j] && sal[j].k == 'otro' && j < i + 3 && sal[j].t.split(/\s+/).length <= 3) j++;
    if (
      x.k == 'otro' &&
      sal[i - 1] &&
      sal[i - 1].k == 'dir' &&
      (!sal[j] || ['dir', 'cd', 'tel', 'nom'].includes(sal[j].k)) &&
      x.t.split(/\s+/).length <= 4 &&
      !E_DE_MAS.test(x.t) &&
      !/[?¿]|(?<!\p{L})(?:quiero|cu[aá]nt\p{L}*|botell\p{L}*|cajas?|plata|oro|mejor|agreg\p{L}*|quit\p{L}*|diga|gracias|si|no|para|necesito|es|son)(?!\p{L})/iu.test(
        x.t,
      )
    )
      x.k = 'dir';
  });
  /* «Victoria, Tamaulipas»: un nombre que también es ciudad, junto a su estado */
  sal.forEach((x, i) => {
    const sig = sal[i + 1];
    if (x.k == 'otro' && sig && sig.k == 'cd' && ESTADOS.has(sig.cd) && soloCiudad(x.t, true))
      Object.assign(x, { k: 'cd', cd: soloCiudad(x.t, true) });
  });
  /* «Matehuala, San Luis Potosí», «Estado de México, en Metepec» */
  for (let i = 1; i < sal.length; i++) {
    const a = sal[i - 1],
      b = sal[i];
    if (a.k != 'cd' || b.k != 'cd') continue;
    const j = soloCiudad(`a ${a.cd}, ${b.cd}`);
    if (j) {
      Object.assign(a, { t: `${a.t}, ${b.t}`, cd: j });
      sal.splice(i--, 1);
    }
  }
  return { sal, mixta };
}

/* la dirección, con sus comas y su ciudad, tal como la escribió; si hay otra cosa en medio, por partes */
function comoLaEscribio(orig, sal) {
  const i = sal.findIndex((x) => x.k == 'dir');
  let f = i;
  while (sal[f + 1] && ['dir', 'cd'].includes(sal[f + 1].k)) f++;
  const partes = sal.slice(i, f + 1),
    demas = sal.slice(f + 1).filter((x) => x.k == 'dir'),
    a = orig.indexOf(partes[0].t),
    z = partes[partes.length - 1].t,
    b = orig.indexOf(z, a) + z.length;
  const junta = a >= 0 && b > a && b - a < 180 ? orig.slice(a, b).trim() : partes.map((x) => x.t).join(', ');
  return [junta.replace(/^(col(?:onia)?ꓸ?|referencias?)\s+es\s+/iu, '$1 '), ...demas.map((x) => x.t)]
    .join(', ')
    .replace(/[.,\s]+$/, '');
}
/* el mismo mensaje, con lo de la entrega en blanco: lo demás conserva sus comas y sus comillas */
function tapaEntrega(orig, sal, entera, dejaCiudad) {
  const t0 = orig.replace(/\s+coma\s+/giu, ', ');
  let i = 0,
    van = t0;
  for (const x of sal) {
    const seQueda =
      dejaCiudad && x.k == 'cd' && /^(?:en|a|para|hasta)\s/iu.test(x.t) && lugares(` ${x.t}`).ciudad == x.cd;
    if (seQueda || (x.k == 'otro' && !(entera && entera.includes(x.t.replaceAll(PUNTITO, '.'))))) {
      const a = t0.indexOf(x.t, i);
      if (a < 0) return null;
      i = a + x.t.length;
      continue;
    }
    const fin = x.t.split(', ').pop(),
      ini = x.desde && t0.indexOf(x.desde, i) >= 0 ? t0.indexOf(x.desde, i) : t0.indexOf(x.t.split(', ')[0], i),
      z = t0.indexOf(fin, Math.max(ini, 0));
    if (ini < 0 || z < 0) return null;
    van = tapa(van, ini, z + fin.length);
    i = z + fin.length;
  }
  return van
    .replace(/\s*(?:,\s*){2,}/g, ', ')
    .replace(/(?:[.;]\s*){2,}/g, '. ')
    .replace(/,\s*(?=[.;])/g, '')
    .replace(/\s{2,}/g, ' ')
    .replace(/^[\s,.;:]+|[\s,;:]+$/g, '');
}
/* apartaEntrega(texto) → null si no trae nada que apartar; si no, { queda, pon, dicho, varios } */
function apartaEntrega(frase) {
  /* «cambia la dirección a Tonalá» dice a dónde va */
  const orig = frase.replace(
    /^\s*(?:(?:no|mejor|oye|y|perd[oó]n)[\s,]+)*(?:me\s+)?(?:puedes\s+)?c[aá]mbi\p{L}*\s+(?:la\s+|el\s+)?(?:direcci[oó]n|ciudad|env[ií]o|domicilio|destino|entrega)\s+(?=(?:a|por|para)\s)/iu,
    '',
  );
  if (/[?¿]/.test(orig) && !/\d/.test(orig)) return null;
  if (
    /^\s*(?:(?:hola|oye|disculpa|y)[\s,]+)*(?:env[ií]an|mandan|llegan|entregan|hacen\s+env[ií]os?)(?!\p{L})/iu.test(
      orig,
    )
  )
    return null;
  const { sal } = trozosDeEntrega(orig, !!datos.ciudad);
  const de = (k) => sal.filter((x) => x.k == k);
  /* «Parque Industrial Querétaro nave 14, Santa Rosa»: si la otra lectura del domicilio lo trae más completo, va ésa */
  const entera = (domicilio(orig.replaceAll(PUNTITO, '.')).direccion || '').replace(E_PREFIJO, ''),
    mia = de('dir').length ? comoLaEscribio(orig, sal).replaceAll(PUNTITO, '.') : '',
    masEntera =
      mia &&
      de('dir').some((x) => x.via || /^(?:nave|bodega|plaza|local|km)/i.test(x.t)) &&
      entera.length > mia.length &&
      entera.endsWith(mia) &&
      !P_COSA.test(entera.replace(/santa\s+rosa/gi, '')) &&
      entera.length < 170 &&
      !de('nom').some((x) => entera.includes(x.t)) &&
      !de('tel').length;
  const resto = de('otro')
    .filter((x) => !(masEntera && entera.includes(x.t.replaceAll(PUNTITO, '.'))))
    .map((x) => x.t);
  const pide = resto.some((x) => P_COSA.test(x) || /["“«]/.test(x));
  const cds = [...new Set(de('cd').map((x) => x.cd))],
    viejo = lugares(orig);
  const PERDON = /(?<!\p{L})(?:no|perd[oó]n|mejor|digo|corrijo|siempre)(?!\p{L})/iu;
  const direccion = de('dir'),
    nom = de('nom'),
    tel = de('tel'),
    avisa = de('avisa');
  const datosDe = direccion.length + nom.length + tel.length + avisa.length;
  /* ya va a varios destinos: lo que diga de cada uno se guarda con sus palabras */
  const unico =
    datos.destinos &&
    cds.length == 1 &&
    /(?<!\p{L})(?:tod[oa]s?|ambas|juntas?|las\s+(?:dos|tres)|un\s+solo)(?!\p{L})/iu.test(orig);
  if (unico)
    return {
      queda: '',
      unico,
      pon: { ciudad: cds[0], direccion: direccion.length ? mia : '' },
      dicho: ['cd', ...(direccion.length ? ['dir'] : [])],
    };
  if (datos.destinos && (datosDe || cds.length) && !pide && !E_QUITA.test(orig))
    return { queda: '', varios: orig.trim() };
  /* a dónde va cada cosa lo lee el pedido; aquí solo se guarda lo que dijo */
  if (cds.length > 1 && !PERDON.test(orig)) return null;
  const cabenEnUna =
    cds.length == 1 && viejo.varias && viejo.ciudad.split(' y ').every((n) => cds[0].includes(n.split(',')[0]));
  if (
    viejo.varias &&
    !cabenEnUna &&
    (pide || (cds.length == 1 && !datosDe)) &&
    !PERDON.test(orig) &&
    !direccion.some((x) => lugares(x.t).ciudad)
  )
    return null;
  /* un pueblo que no está en la lista, con su estado: «a Xochistlahuaca, Guerrero» */
  if (cds.length == 1 && !datosDe && ESTADOS.has(cds[0]) && (viejo.ciudad || '').endsWith(`, ${cds[0]}`)) return null;
  const cd = cds[cds.length - 1];
  const sinDir = tapaEntrega(orig, sal, masEntera && entera) ?? resto.join(', '),
    sinCitas = sinDir.replace(/["“«][^"”»]*["”»]/gu, (x) => ' '.repeat(x.length));
  const num = /(?<!\p{L})n[uú]mero\s+(?:de\s+(?:la\s+)?casa\s+)?(?:es|era)\s+(?:el\s+)?(\d{1,5})(?!\d)/iu.exec(
    orig.replace(new RegExp(PUNTITO, 'g'), '.'),
  );
  /* se le preguntó qué dice la caja y contestó «14.02.2027»: eso se graba */
  const fe =
    (hilo.texto ||
      (Pedido.cuenta('pers') &&
        /(?<!\p{L})(?:(?:pon|grab|agreg|lleve|escrib)\p{L}*|diga)\s(?:.*\s)?fecha(?!\p{L})|^\s*(?:(?:y|con|tambi[eé]n)\s+)+(?:la|su|una)\s+fecha\s/iu.test(
          orig,
        ))) &&
    !/(?<!\p{L})(?:para|antes|llegue|necesito)(?!\p{L})/iu.test(sinDir)
      ? null
      : leeFechas(sinCitas, datos.fecha);
  const simpleYa = (() => {
    const m = RE_FECHA.exec(sinDir);
    return m && fe && limpia(m[1]) == limpia(fe.fecha) && !/(?<!\p{L})no(?!\p{L})/iu.test(sinDir);
  })();
  const era = limpia(datos.ciudad || '').split(' ,')[0],
    seMuda =
      cd && era && datos.direccion && !direccion.length && !limpia(cd).startsWith(era) && !era.startsWith(limpia(cd));
  const ciudadNueva = cd && (viejo.ciudad != cd || datosDe || seMuda || orig != frase);
  if (num && datos.direccion && /\d/.test(datos.direccion) && !direccion.length)
    return { queda: '', pon: { direccion: datos.direccion.replace(/\d+/, num[1]) }, dicho: ['dir'] };
  if (!datosDe && !(fe && !simpleYa) && !ciudadNueva) return null;
  const pon = {},
    dicho = [];
  if (direccion.length) {
    const calle = direccion.some((x) => x.via),
      suelto = masEntera ? entera : comoLaEscribio(orig, sal),
      ya = datos.direccion;
    const cp = /\d{5}/.exec(suelto);
    pon.direccion =
      !ya || calle
        ? suelto
        : new RegExp(`^${E_CP}$|^\\d{5}$`, 'iu').test(suelto) && /(?<!\d)\d{5}(?!\d)/.test(ya)
          ? ya.replace(/(?<!\d)\d{5}(?!\d)/, cp[0])
          : `${ya}, ${suelto}`;
    /* «colonia Roma» y luego «Orizaba 45»: es la misma, en partes */
    if (ya && calle && !/\d/.test(ya)) pon.direccion = `${suelto}, ${ya}`;
    dicho.push('dir');
  }
  if (nom.length) {
    const q = nom[nom.length - 1];
    if (q.nombre) pon.nombre = q.nombre;
    else pon.indica = `recibe ${q.pariente}`;
    dicho.push('nom');
  }
  if (tel.length) {
    pon.tel = tel[tel.length - 1].tel;
    dicho.push('tel');
  }
  if (avisa.length) {
    pon.indica = [pon.indica, ...avisa.map((x) => x.t)].filter(Boolean).join('; ');
    dicho.push('avisa');
  }
  if (cd) {
    pon.ciudad = cd;
    dicho.push('cd');
    /* cambió de ciudad: la calle de la otra ya no sirve */
    if (seMuda) {
      pon.direccion = '';
      dicho.push('sinDir');
    }
  }
  /* la fecha buena, dicha de la manera más simple y en su mismo lugar; las otras se quitan */
  const conFecha = (t, f_) => {
    if (!f_ || !t) return t;
    return f_.hasta
      .slice()
      .sort((a, b) => b[0] - a[0])
      .reduce(
        (q, [i, f, j = i, buena = f_.hasta.length == 1]) =>
          /* «antes del 10 de enero» ya se lee bien: se queda como la escribió */
          buena && new RegExp(`\\d{1,2}\\s+de\\s+(?:${MES})`, 'iu').test(q.slice(j, f))
            ? q
            : `${q.slice(0, j)} ${buena && f_.simple ? `el ${f_.simple}` : ''} ${q.slice(f)}`,
        t,
      );
  };
  const recoge = (t) =>
    t
      .replace(/\s*,(?:\s*,)+/g, ',')
      .replace(/\s{2,}/g, ' ')
      .replace(/^[\s,.]+|[\s,]+$/g, '');
  let vacia = sinDir;
  if (fe) {
    pon.fecha = fe.fecha;
    dicho.push('fecha');
    vacia = fe.hasta
      .slice()
      .sort((a, b) => b[0] - a[0])
      .reduce((t, [i, f]) => `${t.slice(0, i)} ${t.slice(f)}`, vacia);
  }
  let queda = '';
  if (!E_DE_MAS.test(recoge(vacia))) {
    /* si ya se entiende a dónde va, la ciudad se queda donde la escribió */
    const con = tapaEntrega(orig, sal, masEntera && entera, true) ?? sinDir,
      suya = cd && (lugares(con).ciudad || '') == cd;
    queda = suya ? con : sinDir;
    const f2 =
      fe &&
      (suya
        ? leeFechas(
            queda.replace(/["“«][^"”»]*["”»]/gu, (x) => ' '.repeat(x.length)),
            datos.fecha,
          )
        : fe);
    queda = recoge(conFecha(queda, f2));
    if (cd && !suya) queda += `, a ${cd}`;
  } else {
    /* «sí, a nombre de Juan»: acepta y de paso dice quién recibe */
    const dale =
      /^\s*(s[ií]+|claro(?:\s+que\s+s[ií])?|dale|va|ok|sale|correcto|exacto|as[ií]\s+es|perfecto|de\s+acuerdo|est[aá]\s+bien)(?!\p{L})/iu.exec(
        orig,
      );
    if (dale && (hilo.queda || hilo.orden || hilo.accion || hilo.renglones || hilo.cotizo)) queda = dale[1];
  }
  return { queda, pon, dicho };
}
const E_QUITA = /(?<!\p{L})(?:quit\p{L}*|cancel\p{L}*|borr\p{L}*|elimin\p{L}*|sac[ao]\p{L}*|ya\s+no)(?!\p{L})/iu;
/* lo que se anotó, dicho con sus palabras */
function diceEntrega({ pon, dicho }) {
  const tiene = (k) => dicho.includes(k);
  return [
    tiene('nom') && (pon.nombre ? `recibe ${esc(pon.nombre)}` : esc(pon.indica)),
    tiene('cd') && `va a ${esc(pon.ciudad)}`,
    tiene('dir') && `dirección, ${esc(pon.direccion)}`,
    tiene('tel') && `teléfono ${esc(pon.tel)}`,
    tiene('avisa') && `«${esc(pon.indica)}»`,
  ].filter(Boolean);
}
function anotaEntrega(e) {
  if (e.varios) {
    datos.destinos = `${datos.destinos}; ${e.varios}`.slice(0, 480);
    return;
  }
  const { indica, ...resto } = e.pon;
  Object.assign(datos, resto);
  if (e.unico) datos.destinos = '';
  if (e.pon.ciudad) datos.exterior = '';
  if (indica && !(datos.indica || '').includes(indica))
    datos.indica = [datos.indica, indica].filter(Boolean).join('; ').slice(0, 200);
}
/* solo dio datos de la entrega: se anotan, se le leen y lo que estaba pendiente sigue ahí */
function soloEntrega(e) {
  const pendiente = hilo,
    chips = ofrecidas;
  anotaEntrega(e);
  const lineas = e.varios
    ? [`Anotado tal como lo dijiste: «${esc(e.varios)}». Va en el mensaje de tu pedido.`]
    : [
        diceEntrega(e).length ? `Anotado: ${diceEntrega(e).join('; ')}.` : '',
        e.dicho.includes('fecha') ? alcanza(datos.fecha) : '',
        e.dicho.includes('sinDir')
          ? `Quité la dirección anterior, era de otra ciudad. Escríbeme la de ${esc(e.pon.ciudad)}.`
          : '',
      ].filter(Boolean);
  if (pendiente.queda || pendiente.lecturas || pendiente.texto || pendiente.accion || pendiente.orden) {
    hilo = pendiente;
    return {
      t: lineas,
      c: [],
      d: pendiente.queda
        ? [`Y tu pedido, ¿queda así? <b>${pendiente.van}</b>.`]
        : pendiente.lecturas
          ? ['Y de tu pedido, ¿cuál de las dos es?']
          : pendiente.texto
            ? ['Falta lo que va escrito en la caja. ¿Qué le ponemos?']
            : [],
      q: chips,
      ...(pendiente.lecturas ? { dos: pendiente.lecturas.map((x) => x.queda) } : {}),
    };
  }
  hilo = {};
  if (!Pedido.piezas())
    return { t: [...lineas, 'Va en tu pedido en cuanto lo armes. ¿Qué te mando?'], c: ['precios'], q: [] };
  const falta = !datos.ciudad && !datos.exterior ? ['¿A qué ciudad va?'] : [],
    [primera, ...otras] = lineas;
  return /^Anotado:/.test(primera || '')
    ? { ...cierra(primera), t: [...cierra(primera).t, ...otras, ...falta] }
    : { t: [...lineas, ...falta], c: ['pedido'], q: [] };
}
/* «quiero 1 Plata para Toluca» y después «y otra Plata para Morelia»: el segundo destino no borra al primero */
function sumaDestino(orig, iba, sabia) {
  if (!iba.piezas || !sabia.ciudad || !datos.ciudad || / y /.test(datos.ciudad) || /[?¿]/.test(orig)) return null;
  const base = (x) => limpia(x).split(' ,')[0];
  if (base(sabia.ciudad) == base(datos.ciudad) || !P_COSA.test(orig)) return null;
  if (
    !/^\s*(?:(?:ah|ok|s[ií]|bueno|pero|oye|ahora)[\s,]+)*(?:y|tambi[eé]n|adem[aá]s|aparte|otr[ao]s?|m[aá]s|agr[eé]ga\p{L}*|s[uú]ma\p{L}*)(?!\p{L})|(?<!\p{L})(?:tambi[eé]n|adem[aá]s|aparte|otr[ao]s?)(?!\p{L})/iu.test(
      orig,
    )
  )
    return null;
  datos.destinos =
    `${describe(cosasDe(iba))} a ${[sabia.ciudad, sabia.direccion, sabia.nombre && `recibe ${sabia.nombre}`].filter(Boolean).join(', ')}; ${regresaPuntos(orig.trim())}`.slice(
      0,
      480,
    );
  datos.ciudad = `${sabia.ciudad} y ${datos.ciudad}`;
  datos.direccion = '';
  datos.nombre = '';
  return `Ya van a dos ciudades: ${esc(datos.destinos)}. El total trae un solo envío; confirma por WhatsApp cuánto sería: ${dato('variosEnvios', 'costo con varios destinos')}.`;
}
/* «la Plata para Veracruz y la Rosa para Xalapa»: reparte lo que ya lleva, no pide otras */
function reparteLoSuyo(orig, foto) {
  if (!foto.piezas || /[?¿]/.test(orig) || !P_COSA.test(orig) || !lugares(orig).varias) return null;
  if (
    /(?<!\p{L})(?:otr[ao]s?|m[aá]s|tambi[eé]n|adem[aá]s|agreg\p{L}*|s[uú]m\p{L}*|quiero|dame|mejor)(?!\p{L})/iu.test(
      orig,
    )
  )
    return null;
  const partes = orig.split(/\s+y\s+|\s*[,;]\s*/iu).filter((x) => P_COSA.test(x));
  if (
    partes.length < 2 ||
    !partes.every((x) => /^\s*(?:(?:y|que|manda\p{L}*|env[ií]a\p{L}*)\s+)*(?:la|las|el|los)\s/iu.test(x))
  )
    return null;
  const eds = METAL.filter((k) => foto.botellas[k] || foto.cajas.some((c) => c.botella == k)),
    dichas = METAL.filter((k) =>
      new RegExp(k == 'oro' ? '(?<!\\p{L})oros?(?!\\p{L})(?!\\s+rosa)' : `(?<!\\p{L})${k}s?(?!\\p{L})`, 'iu').test(
        orig,
      ),
    );
  if (dichas.some((k) => !eds.includes(k))) return null;
  datos.ciudad = lugares(orig).ciudad;
  datos.destinos = orig.trim().slice(0, 480);
  hilo = {};
  return {
    t: [
      `Anotado qué va a dónde: «${esc(regresaPuntos(datos.destinos))}». El total trae un solo envío de ${$(N.envio)}; confirma por WhatsApp cuánto sería: ${dato('variosEnvios', 'costo con varios destinos')}.`,
    ],
    c: ['pedido'],
    q: [],
  };
}
/* «quita la de Tonalá»: lo que iba para allá, y ese destino */
function quitaDestino(orig, foto) {
  if (!datos.destinos || !E_QUITA.test(orig) || /[?¿]/.test(orig)) return null;
  const cual = lugares(orig).ciudad;
  if (!cual || / y /.test(cual)) return null;
  const base = limpia(cual).split(' ,')[0],
    f = pliega(datos.destinos),
    l = [...f.matchAll(RE_LUGAR)].map((m) => ({
      n: limpia(lugares(` a ${m[1]}`).ciudad || m[1]),
      i: m.index,
      f: m.index + m[1].length,
    })),
    k = l.findIndex((x) => x.n.startsWith(base));
  if (k < 0 || l.length < 2) return null;
  const parte = datos.destinos.slice(k ? l[k - 1].f : 0, l[k].f),
    r = otraLectura(parte.replace(/^[\s,;]*(?:y\s+)?/i, ''), {
      ...foto,
      piezas: 0,
      botellas: { plata: 0, oro: 0, rosa: 0 },
      cajas: [],
    }),
    van = cosasDeFoto(foto);
  if (!r || !r.items.length) return null;
  for (const x of r.items) {
    const i = van.findIndex(
      (y) => y.tipo == x.tipo && y.botella == x.botella && limpia(y.texto || '') == limpia(x.texto || ''),
    );
    if (i < 0) return null;
    van.splice(i, 1);
  }
  if (!van.length) return null;
  const queda = l.filter((_, i) => i != k).map((x) => lugares(` a ${x.n}`).ciudad || titulo(x.n));
  datos.ciudad = juntaY([...new Set(queda)]);
  datos.destinos = queda.length > 1 ? datos.destinos.replace(parte, '').replace(/^[\s,;]*(?:y\s+)?/i, '') : '';
  ponCosas(van);
  hilo = {};
  return cierra(
    `Quité lo que iba a ${esc(cual)}: ${esc(
      describe(
        cosasDe({
          botellas: Object.fromEntries(
            METAL.map((m) => [m, r.items.filter((x) => x.tipo == 'suelta' && x.botella == m).length]),
          ),
          cajas: r.items.filter((x) => x.tipo != 'suelta'),
        }),
      ),
    )}. Lo demás va a ${esc(datos.ciudad)}.`,
  );
}
/* «que diga ana, todo en minúsculas»: cómo se escribe no es parte de lo que dice */
const E_CASO =
  /\s*,?\s*(?:(?:pero|y|todo|escrito|va|que\s+vaya|que\s+sea)\s+)*(?:en\s+(?:puras?\s+|letras\s+)?|con\s+puras\s+)(min[uú]sculas?|may[uú]sculas?)(?!\p{L})/iu;
let caso = '';
function quitaCaso(orig) {
  const m = E_CASO.exec(orig);
  if (
    !m ||
    !(
      hilo.texto ||
      Pedido.cuenta('pers') ||
      /(?<!\p{L})(?:diga|dice|nombre|letras|grab\p{L}*|personaliz\p{L}*)(?!\p{L})/iu.test(orig)
    )
  )
    return orig;
  caso = /^min/i.test(m[1]) ? 'min' : 'may';
  return orig
    .replace(E_CASO, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();
}
/* una caja recién escrita: sin lo que no es del nombre, y con las letras que pidió */
const SOBRA_ATRAS =
  /\s+(?:pero|porfa|tambi[eé]n|(?:con|sin)\s+(?:y\s+griega|i\s+latina|hache|h|acento|z|s|c|v|b|doble\s+\p{L}))$/iu;
function pasaEnLimpio(r, iba, orig) {
  const era = new Set(iba.cajas.map((c) => c.texto)),
    citado = /["“«]/.test(orig);
  const arregla = (c) => {
    if (!c.texto || era.has(c.texto)) return;
    let t = c.texto;
    if (!citado)
      t =
        t
          .replace(SOBRA_ATRAS, '')
          .replace(TEXTO_RARO_2, (x) => x.replace(/^(?:a|al|que\s+sea|que\s+diga|le\s+ponemos|ponle)\s+/u, '')) || t;
    if (caso) t = caso == 'min' ? t.toLowerCase() : t.toUpperCase();
    if (t == c.texto) return;
    const cambia = (x) =>
      typeof x == 'string'
        ? x
            .replaceAll(`«${esc(c.texto)}»`, `«${esc(t)}»`)
            .replaceAll(`«${c.texto}»`, `«${t}»`)
            .replaceAll(`"${c.texto}"`, `"${t}"`)
        : x;
    ['t', 'd', 'q'].forEach((k) => r[k] && (r[k] = r[k].map(cambia)));
    if (hilo.van) hilo.van = cambia(hilo.van);
    if (hilo.lecturas) hilo.lecturas.forEach((x) => (x.van = cambia(x.van)));
    ofrecidas = ofrecidas.map(cambia);
    c.texto = t;
  };
  [
    ...Pedido.cajas,
    ...(hilo.queda ? hilo.queda.cajas : []),
    ...(hilo.lecturas || []).flatMap((x) => x.queda.cajas),
  ].forEach(arregla);
  if (!hilo.queda && !hilo.lecturas && !hilo.texto) caso = '';
  return r;
}
/* al terminar el turno, los puntos regresan a su lugar */
function conSusPuntos(r) {
  Pedido.cajas.forEach((c) => ['texto', 'para'].forEach((k) => c[k] && (c[k] = regresaPuntos(c[k]))));
  Object.keys(datos).forEach((k) => (datos[k] = regresaPuntos(datos[k])));
  ofrecidas = ofrecidas.map(regresaPuntos);
  return Object.fromEntries(Object.entries(r).map(([k, v]) => [k, Array.isArray(v) ? v.map(regresaPuntos) : v]));
}
