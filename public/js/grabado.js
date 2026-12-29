/* ───────── 4. Grabado: lo que va escrito en la caja ─────────
   Una placa mal grabada no tiene arreglo. Por eso aquí se separa el texto de las indicaciones («en mayúsculas», «con h»),
   se cuentan los nombres contra las cajas y, si algo no parece nombre, Brava pregunta antes de anotarlo. */

/* nombres comunes: sirven para saber si «ana» o «Chuy» es un nombre; los que no están se confirman con quien compra */
const NOMBRES = new Set(
  `
  abel abigail abner abraham abril abundio adalberto adan adela adelaida adelina adolfina adolfo adrian adriana
  agapito agripina agustin aida aileen ailyn alan alana alba alberto albino aldair aldo alejandra alejandro alejo
  alex alexa alexis alfonsina alfonso alfreda alfredo alicia alin alina alisson alma alondra alonso altagracia
  alvaro amadeo amador amairani amalia amanda amaranta amaya ambrosio amelia america amparo ana anabel anahi anaid
  analy anastasia anastasio andrea andres anel angel angela angeles angelica angelita angelito aniceto anita anna
  anselma anselmo antelmo antonella antonia antonieta antonino antonio apolinar apolonia apolonio aquiles araceli
  arantza aranza arcadio arcelia ariadna ariadne ariana ariel arlen arleth armando armida arnoldo arnulfo arsenio
  artemio artemisa arturo asael ascension astrid athena augusta aurelia aureliano aurelio aurora axel ayelen
  azucena balbina baldomero baltazar barbara bartola bartolo basilio beatriz belen belinda benigno benita benito
  benjamin benjamina berenice bernabe bernarda bernardina bernardo bertha bertin beto betsabe betsy betty bety
  bibiana blanca blas bonifacio brandon brauilio braulio brayan brenda brianda briseida brissa britany bruno
  bulmaro calixto camila camilo candelaria candelario carina caritina carla carlos carlota carmela carmelita
  carmelo carmen carmina caro carolina carolyn casandra casimiro catalina catarina cayetano cecilia cecilio
  ceferino celedonio celestino celia celina celso cenobio cesar chabela chabelita chabelo chago charo chava
  chavela chavita chayo checo chela chelo chema chencho chepe chepo chicho chila chole chona chonita christian
  chucha chuchita chucho chuy chuyita cipriano cira ciro citlali clara clarisa claudia claudio clementina cleofas
  cleotilde clotilde concepcion conchita conrado constantino constanza consuelo cornelio cosme crescencio cris
  crisanto crispin cristian cristina cristobal cristofer cruz cuauhtemoc cutberto dafne dagoberto damaris damian
  dana danae daniel daniela danielita danielito danilo danna dante daria darinka dario david dayana debora deisy
  delfina delfino delia delma demetrio denise denisse derek desiderio diana diego dilan dimas dionisia dionisio
  dolores domingo domitila donaciano donaji donato dora dorotea doroteo dylan eder edgar edith edna edson eduardo
  eduviges edwin efigenia efrain efren eladio elba eleazar elena eleonor eleuterio eli elia eliana elias eliazar
  elida eligio elina elisa elisabet elisea eliseo eliza elizabeth elodia eloina eloisa eloy elpidio elsa elsy
  elvia elvira elvis elya emanuel emelia emely emerenciana emeterio emilia emiliana emiliano emilio emir emma
  emmanuel enedina eneida enoc enrique enriqueta epifania epifanio epigmenio erasmo erendira eriberto eric erick
  ericka erika ernestina ernestino ernestito ernesto esau escolastica esdras esmeralda esperancita esperanza
  esteban estefani estefania estefany estela estelita estephanie estevan esther estrella ethan euclides eudocia
  eufemia eufrasio eugenia eugenio eulalia eulalio eulogio eunice eusebia eusebio eustaquio eustolia eutimio eva
  evangelina evaristo evelia evelin evelina evelyn everardo ezequias ezequiel fabian fabio fabiola fabricio fatima
  faustina faustino favian febe federica federico felicia feliciana feliciano felicitas felipe felix fer fermin
  fermina fernanda fernando ferran fidel fidela fidelia fidencio filemon filiberto filomena filomeno finita
  fiorella flavia flavio flor florencio florentina florentino florina fortino fortunato fran franchesca francisca
  francisco frida froylan fulgencio gabi gabino gabriel gabriela gabrielito gael gaspar gaudencio genaro genoveva
  georgina geovanni geraldine geraldo gerardo german gertrudis getsemani gianna gibran gilberto gilda ginna
  giovana giovanna giovanni gisela gladis gladys glenda gloria godofredo gonzalo goyo graciano graciela gregoria
  gregorio greta griselda guadalupana guadalupe gualberto guicho guillermina guillermito guillermo gumaro
  gumersindo gus gustavito gustavo haide haydee hazael hector heidi helen helena helio heliodoro heraclio
  heriberto herlinda hermelinda hermenegildo hermila herminia herminio hernan higinio hilario hilda hipolita
  hipolito homero honoria honorio horacio hortencia hortensia huberto hugo humberto ian idalia ifigenia ignacia
  ignacio ignacito iker ildefonso ileana ilse imanol imelda indalecio indira ines ingrid iraida irais iram irasema
  irene iridian iris irma irvin irving isaac isabel isabela isabelita isabella isai isaias isauro isela isidora
  isidoro isidro ismael isolda israel itzel ivan ivanna iveth ivette ivonne izabel izel jaciel jacinta jacinto
  jacob jacobo jacqueline jael jaime jair jairo janet janeth jaqueline jared jasmin javier jaziel jazmin jazmine
  jeannette jenifer jennifer jenny jennyfer jeremias jeremy jeronimo jessica jesus jesusa jesusita jhonatan jhony
  jimena joab joana joanna joaquin joaquina joceline jocelyn joel johana johanna jonas jonatan jonathan jorge
  jorgito josafat jose josefa josefina joselin joselito joselyn josias josselyn josue jovana jovita juan juana
  juancho juanita juanito juanjo juanpa judit judith julia julian juliana juliancito julieta julieth juliette
  julio julissa justina justiniano justino juvencio juventino karely karen karime karina karla karol karolina
  katherine katia katya keila kenia kenya kevin kiara kike kikin kimberly krystal laila lalis lalito lalo landy
  lara laura laureano lauren laurencio laurita lauro lavinia lazaro leandra leandro leidy leila lenin leo leobardo
  leocadia leocadio leona leonarda leonardo leonel leonides leonila leonor leonora leopolda leopoldo leovigildo
  lesli leslie leslye leticia letizia lety leydi libia liborio licha lidia ligia lili lilia lilian liliana
  lilibeth linda lino lisandro lisbeth lisette livia lizandro lizbeth lizeth lizette llanet loida lola lolita lore
  lorena lorenza lorenzo loreta lourdes lucas lucero lucha lucia luciana luciano lucina lucio lucrecia lucrecio
  ludivina luis luisa luisana luisito lulu lupe lupillo lupita luz macarena macario macedonio maciel madai mafer
  magali magaly magda magdalena maite malena mandy manolo manuel manuela manuelito marbella marcela marcelina
  marcelino marcelo marcia marcial marciano marco marcos margarita margarito mari maria mariajose mariana
  marianela mariangel marianita mariano maribel maricarmen maricela maricruz mariela marielena marielos marilu
  marilyn marina mario marisa marisela marisol maritza marlen marlene marlon marta martha martin martina martita
  maruca mary mateo matheo matias matilde matildes maura mauricio mauro maximiliano maximina maximino mayela
  mayolo mayra mayte meche medardo melania melany melchor melina melisa melissa melquiades memo mercedes meztli
  micaela miguel miguelangel miguelito mikaela mildred milton minerva miranda mirella mireya miriam mirna mirta
  misael mitzi modesta moises monica monse monserrat montse montserrat myriam myrna nabor nadia nadya nahomi nahum
  nancy naomi narcisa narciso natacha natalia natalie nataly natanael nayeli nayely nazareth nazario neftali neidy
  nelida nelly nelson nemesio nereida nereo nery nestor nicanor nico nicolas nicolasa nicole nidia nilda ninfa noe
  noel noelia noemi noemy nohemi nora norberta norberto norma obdulia obed octavio odalis odette odilia ofelia
  ofir olaf olegario olga oliver olivia olivo omar ondina onofre oralia oriana orlando oscar osiris osmar osvaldo
  oswaldo otilia otilio otto oyuki pablo paco pamela panchito pancho pancracio pandora paola pascual patricia
  patricio patrocinio paty paula paulette paulina paulino paulo pedro pepe pepito perla petra petronila petronilo
  pilar placida placido plutarco ponciano porfiria porfirio prisca priscila prisciliano priscilla procoro
  prudenciana prudencio quetzal quetzalli quintin quique rafa rafael rafaela rafita ramiro ramon ramona ramses
  raquel raul raymunda raymundo raziel rebeca regina regino reinaldo renata rene reyna reynalda reynaldo ricarda
  ricardito ricardo rigo rigoberto rita robert roberta robertito roberto rocio rodolfo rodrigo rogelia rogelio
  rolando rolo roman romelia romina romualdo ronaldo roque rosalba rosalia rosalina rosalinda rosana rosario
  rosaura roselia rosella rosenda rosendo rosita rosy roxana ruben rufina rufino ruperto ruth rutilio sabas sabina
  sabino sabrina salma salome salomon salvador samantha samara samuel sandra sandro santi santiaga santiago
  santino santos sara sarahi sarai saray saturnina saturnino saul sayuri sebastian sebastiana secundino selena
  selene serafin serafina sergio severiana severiano severino sharon sheila sidronio sigifredo silvano silverio
  silvestre silvia silvina simona siomara sixto sobeida socorro sofi sofia solange soledad sonia stefany
  stephanie sully susana susy tabata tacho tadea tadeo tamara tania tavo telesforo telma temo tencha teo teodora
  teodoro teodulo teofila teofilo tere terencia teresa teresita thelma tiburcia tiburcio timoteo tirso toby tomas
  tomasa tomasito tona tonito tono toribio toño trini triny tristan ubaldo ulices ulises urias uriel ursula
  valentin valentina valeria valeriano valerio vanessa vania venancio verenice veronica vianey vicenta vicente
  vicky victor victoria victorino vidal vilma virgilio virginia virginio viridiana vivian viviana vladimir walter
  wanda wendoly wendolyn wendy wilbert wilfrido william wilma xavier ximena ximenita xiomara xochilt xochitl
  yadhira yadira yael yahaira yahir yair yamile yamilet yanet yaneth yareli yaretzi yasmin yazmin yesenia yesica
  yessenia yobana yolanda yoli yolis yolotl yoselin yosselin yovana yuliana yulissa yunuen yuri yuridia zacarias
  zahid zahira zaida zaira zenaida zenon zita zoe zoila zoraida zuleica zuleima zulema zulma zury`
    .trim()
    .split(/\s+/),
);
/* también son palabras comunes: solo cuentan como nombre si van con mayúscula */
const NOMBRES_AMBIGUOS = new Set(
  `simon abril amado asuncion augusto azalea azul bautista brisa camelia candida candido celeste clemencia clemente concha
  cristal cristo dalia dulce encarnacion facundo fausto felicidad florencia franco gema genesis gil grace inocencio
  jordan judas justo libertad lila lluvia magnolia maximo mayte milagros modesto mona mundo natividad paloma patria paz
  perla piedad prudencia refugio reina rey reyes roldan romeo rosa ruby santana serena sol toto trinidad urbano
  valente venustiano vera violeta`.split(/\s+/),
);
/* acompañan a un nombre: «Don Chuy», «Familia Ruiz», «Ana y Luis de la Cruz» */
const CON_NOMBRE =
  /^(?:y|e|de|del|la|las|los|el|don|dona|sr|sra|srita|srta|lic|dr|dra|ing|arq|prof|profa|mtro|mtra|gral|familia|fam|san|santa|jr|ii|iii|iv)$/;
const PARIENTE =
  /^(?:papa|mama|papi|mami|abuel[oa]s?|abuelit[oa]s?|ti[oa]s?|padrin[oa]s?|madrinas?|compadres?|comadres?|jefe|jefa|suegr[oa]s?|amor|herman[oa]s?|hij[oa]s?|espos[oa])$/;

/* pareceNombre(«Ana y Luis») → 'si' · 'duda' (hay que preguntar) · 'no' (está platicando) */
function pareceNombre(dicho) {
  const w = dicho
    .replace(/[.,&¡!¿?"«»“”]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  const f = w.map((x) => limpia(x));
  if (!w.length || w.length > 6 || dicho.length > 40) return 'no';
  /* iniciales: «AB», «J.M.R.», «A & L» */
  if (/^(?:[A-ZÑ]\.?\s?){2,4}$/.test(dicho.trim()) || /^[A-ZÑ]\s*[&y]\s*[A-ZÑ]$/.test(dicho.trim())) return 'si';
  const propias = w.filter((_, i) => !CON_NOMBRE.test(f[i]) && !PARIENTE.test(f[i]));
  if (!propias.length) return f.some((x) => PARIENTE.test(x)) ? 'si' : 'no';
  if (propias.every((x) => NOMBRES.has(limpia(x)) || (/^\p{Lu}/u.test(x) && NOMBRES_AMBIGUOS.has(limpia(x)))))
    return 'si';
  /* dos palabras con mayúscula, o un título y un apellido: «Grupo Altamira», «Familia Gómez» */
  const conMayuscula = propias.every((x) => /^[\p{Lu}\d]/u.test(x));
  if (conMayuscula && (propias.length > 1 || propias.length < w.length)) return 'si';
  if (
    conMayuscula &&
    w.length == 1 &&
    !NO_ES_NOMBRE.test(f[0]) &&
    f[0].length > 2 &&
    !/^(.)\1+$|^(?:ja|je|ji|ha)+/.test(f[0])
  )
    return 'duda';
  if (DEDICATORIA.test(limpia(dicho)))
    return w.slice(1).some((x, i) => /^\p{Lu}/u.test(x) || PARIENTE.test(f[i + 1])) ? 'si' : 'duda';
  if (NO_ES_NOMBRE.test(limpia(dicho)) || RE_VERBO_PEDIR.test(f[0]) || w.length > 3 || /\d/.test(dicho)) return 'no';
  return /^(?:(?:ja|je|ji|ha|xd)+|m+|a|ah|eh|uy|ay|pues|tal|es|en|te|me|se|lo|esta|estoy|son|somos|hay|ya|mi|otr[ao]|a?rriba|viva)$/.test(
    f[0],
  )
    ? 'no'
    : 'duda';
}

/* indicaciones que vienen pegadas al texto; no se graban */
const ESTILO =
  '(?:may[uú]sculas?|min[uú]sculas?|cursivas?|negritas?|manuscritas?|g[oó]ticas?|it[aá]licas?|imprenta|molde|grandes?|chic[ao]s?|dorad[ao]s?|platead[ao]s?|bonit[ao]s?|elegantes?|sencillas?|blancas?|negras?)';
const RE_INDICA = new RegExp(
  `\\s*[,;(]?\\s*(?:pero\\s+|todo\\s+|y\\s+|escrit[ao]\\s+)*(?:${[
    `(?:en|con)\\s+(?:puras?\\s+)?(?:letras?\\s+)?(?:de\\s+)?${ESTILO}(?:\\s+${ESTILO})?`,
    '(?:con|sin)\\s+(?:el\\s+)?(?:acentos?|tildes?)(?:\\s+en\\s+.{1,14})?',
    '(?:con|sin)\\s+(?:una\\s+(?:sola\\s+)?|doble\\s+|dos\\s+)?(?:[a-zñ]|ene|ele|hache|zeta|ese|ce|be|uve|ka|ye)(?:\\s+(?:al\\s+(?:final|principio)|intermedia|chica|grande|de\\s+\\p{L}+))?',
  ].join('|')})\\s*\\)?\\s*$`,
  'iu',
);
const RE_REMATE =
  /\s*,?\s+(?:y\s+)?(?:ya(?:\s+(?:est[aá]|quedar[ií]a|con\s+eso|(?:ser[ií]a|es)\s+todo|nada\s+m[aá]s))?|(?:eso\s+)?(?:es|ser[ií]a)\s+todo|nada\s+m[aá]s|nom[aá]s|solo\s+eso|en\s+(?:ese\s+)?orden|respectivamente|listo|punto|por\s+favor|porfa(?:vor)?|gracias|plis)\s*$/iu;

let letraDudosa = false; // dijo «con h», «sin acento»: se le pide que revise cómo quedó
/* limpiaGrabado(«José Luis en mayúsculas») → { texto: «JOSÉ LUIS», nota: «» } */
function limpiaGrabado(x) {
  let texto = x.trim().replace(/^["“”«»'‘]+\s*|\s*["“”«»'’]+$/g, ''),
    nota = '',
    antes;
  do {
    antes = texto;
    if (!/^(?:mil|muchas|infinitas)\s+gracias$/iu.test(texto)) texto = texto.replace(RE_REMATE, '');
    const m = RE_INDICA.exec(texto);
    if (m && m.index) {
      const que = m[0].toLowerCase();
      texto = texto.slice(0, m.index);
      if (/may[uú]sculas/.test(que)) texto = texto.toUpperCase();
      else if (/acento|tilde/.test(que) || !new RegExp(ESTILO, 'i').test(que)) letraDudosa = true;
      else if (/min[uú]s/.test(que)) texto = texto.toLowerCase();
      else if (new RegExp(ESTILO, 'i').test(que))
        nota = que.replace(/^[\s,;(]*(?:(?:pero|todo|y|escrit[ao])\s+)*(?:en|con)\s+|[)\s]+$/g, '');
    }
  } while (texto != antes);
  return { texto: texto.replace(/(?:[\s,;]+(?:a|para|en|con|y|de)?)+$/i, ''), nota };
}

/* ── varios nombres para varias cajas ── */
const ORDINAL = {
  primera: 0,
  segunda: 1,
  tercera: 2,
  cuarta: 3,
  quinta: 4,
  sexta: 5,
  septima: 6,
  octava: 7,
  novena: 8,
  decima: 9,
};
const RE_CUAL_CAJA =
  /(?:(?<=^|\s)(\d)\s*[.):-]+(?=\s*\p{L}))|(?<!\p{L})(?:y\s+)?(?:(?:en|a|para|que)\s+)?(?:(?:la|una|el)\s+)?(?:caja\s+)?(primera|segunda|tercera|cuarta|quinta|sexta|s[eé]ptima|octava|novena|d[eé]cima|[uú]ltima|(?:caja|n[uú]mero|la)\s+(\d)(?=\s)|(\d)(?:a|ra|da|ta)(?!\p{L})|(?<=(?:^|[\s,:;]))una|otra)(?!\p{L})(?:\s+caja)?/giu;
const RE_AL_REVES =
  /(?<=^|[\s,;])((?:(?:don|do[ñn]a)\s+)?\p{Lu}[\p{L}]+(?:\s+(?:y\s+)?\p{Lu}\p{L}+)*)\s+en\s+(?:la\s+)?(una|otra|primera|segunda|tercera|cuarta|quinta|[uú]ltima)(?!\p{L})/gu;
const RE_DICE =
  /^[\s,:;]*(?:que\s+)?(?:(?:va\s+|es\s+)?(?:para|con|a)|diga|dice|digan|lleve|lleva|tenga|sea|es|va|ponle|gr[aá]b\p{L}+|escr[ií]b\p{L}+)?(?!\p{L})\s*(?:(?:el|la|los|las)\s+)?(?:(?:nombres?|letras|iniciales|frase|texto)\s+(?:de\s+)?)?(?:(?:para|de)\s+)?/iu;
const RE_SU_BOTELLA =
  /[\s,]*(?:(?:y|que)\s+)?(?:con|de|en|lleva|lleve)\s+(?:(?:la|una|botella|mezcal|de)\s+)*(oro\s+rosa|oro|plata|rosa)(?:\s+24\s?k)?(?!\p{L})[\s\S]*$/iu;

/* «…, 1 Oro», «y dos cajas»: ya es otra cosa del pedido. «otra de plata que diga Luis» no */
const RE_OTRA_COSA =
  /[\s,]+(?:(?:y|m[aá]s|tambi[eé]n)\s+)*(?:(?:una?|otra|\d+|dos|tres|cuatro)\s+(?:m[aá]s\s+)?(?:botellas?\s+)?(?:de\s+)?(?:oro(?:\s+rosa)?|plata|rosa)(?!\s+(?:que|para|con|dice)(?!\p{L}))|(?:\d+|dos|tres|cuatro)\s+(?:cajas?|botellas?))(?!\p{L})/iu;
/* nombresPorCaja(«la primera dice Ana y la segunda Luis») → [{ i, texto, botella }]
   i: a cuál caja va (null si no lo dijo; -1 la última). null si la frase no reparte nombres. */
function nombresPorCaja(frase, falta) {
  /* «1 Ana 2 Luis» */
  if (!/(?:caja|n[uú]mero)\s+\d/i.test(frase)) frase = frase.replace(/(^|\s)(\d)\s+(?=\p{Lu}\p{Ll})/gu, '$1$2. ');
  /* «Ana en una y Luis en la otra» es «una Ana, otra Luis» */
  const alReves = [...frase.matchAll(RE_AL_REVES)];
  if (alReves.length > 1) frase = alReves.map((m) => `${m[2]} ${m[1]}`).join(', ');
  /* «una para Ana y otra para Luis, y una Plata»: de ahí en adelante ya no son nombres */
  const sigue = RE_OTRA_COSA.exec(frase);
  if (
    sigue &&
    /(?<!\p{L})(?:una|otra|primera|segunda)(?!\p{L})/iu.test(frase.slice(0, sigue.index)) &&
    /\p{L}/u.test(frase.slice(0, sigue.index))
  )
    frase = frase.slice(0, sigue.index);
  const l = [...frase.matchAll(RE_CUAL_CAJA)];
  if (!l.length || (l.length < 2 && !falta && /^(?:una|otra)$/.test(limpia(l[0][2] || '')))) return null;
  const dichas = [];
  for (const [k, m] of l.entries()) {
    let x = frase.slice(m.index + m[0].length, k + 1 < l.length ? l[k + 1].index : undefined).replace(/^[\s,:;]*/, ' ');
    const antes = RE_SU_BOTELLA.exec(x.replace(RE_DICE, ''))
      ? null
      : /^\s*(?:con|de)\s+(oro\s+rosa|oro|plata|rosa)(?!\p{L})\s*/iu.exec(x);
    let botella = antes && antes[1];
    if (antes) x = x.slice(antes[0].length);
    x = x.replace(RE_DICE, '');
    const suya = RE_SU_BOTELLA.exec(x);
    if (suya) {
      botella = suya[1];
      x = x.slice(0, suya.index);
    }
    x = x.replace(/[\s,;.]+(?:(?:y|e|vivo|es|todo|m[aá]s|tambi[eé]n)[\s,;.]*)*$/iu, '').replace(/^["“«]|["”»]$/g, '');
    const { texto } = limpiaGrabado(x);
    if (!texto || pareceNombre(texto) == 'no') return null;
    const cual = limpia(m[2] || m[1]);
    dichas.push({
      i:
        cual == 'ultima'
          ? -1
          : cual in ORDINAL
            ? ORDINAL[cual]
            : (+m[1] || +m[3] || +m[4] || 0) - 1 < 0
              ? null
              : (+m[1] || +m[3] || +m[4]) - 1,
      texto,
      botella: botella ? (/rosa/i.test(botella) ? 'rosa' : botella.toLowerCase()) : null,
    });
  }
  return dichas;
}
/* «Ana y Luis con oro, Beto con plata» → a cada nombre su botella */
const NOM_ = "\\p{Lu}[\\p{L}'’]+";
const RE_CON_BOTELLA = new RegExp(
  `(${NOM_}(?:(?:\\s*,\\s*|\\s+y\\s+|\\s+)${NOM_})*)\\s+(?:con|lleva|llevan|quiere|de)\\s+(?:(?:la|una|botella|de)\\s+)*(oro\\s+rosa|oro|plata|rosa)(?!\\p{L})`,
  'gu',
);
const nombresConBotella = (frase) =>
  [...frase.matchAll(RE_CON_BOTELLA)].flatMap((m) =>
    parteNombres(m[1]).map((texto) => ({ i: null, texto, botella: /rosa/.test(m[2]) ? 'rosa' : m[2] })),
  );
/* «Ana, Luis y Pedro» → tres nombres */
const parteNombres = (x) =>
  x
    .split(/\s*[,;\n/]\s*(?:y\s+|e\s+)?|\s+y\s+|\s+e\s+(?=I)/)
    .map((q) =>
      q
        .replace(
          /^\s*(?:(?:que\s+)?(?:dicen|digan|diga|dice|llevan|lleven|son|ser[ií]an)\s*:?\s+)?(?:para\s+)?(?:(?:el|la)\s+)?(?=["“«]?\p{Lu})/u,
          '',
        )
        .trim()
        .replace(/^["“”«»]+|["“”«»]+$/g, ''),
    )
    .filter(Boolean);

/* ── texto para grabar: entre comillas, «con el nombre…», «que diga…», «para Ana» ── */
const FIN_TEXTO =
  '(?=\\s*(?:[,.;:!?\\n]|$)|\\s+y\\s+(?:una?|otr[ao]s?|\\d+|dos|tres|cuatro|la|las|el|botella|oro|plata|con|que|m[aá]ndala|env[ií]ala)(?![\\p{L}])|\\s+(?:y\\s+tambi[eé]n|tambi[eé]n|m[aá]s\\s+(?:\\d|una?|otr[ao]|dos|tres|cuatro|cinco)|todo\\s+a|es\\s+para|vivo)(?![\\p{L}])|\\s+(?:con|para|en|por|a)\\s|\\s+(?:antes\\s+del?|hasta)\\s|\\s+(?:botella|gracias|porfa|por favor)(?![\\p{L}]))';
/* lo que va después de «que diga…» puede llevar comas y «para», «por» o «con»: solo lo corta algo que ya sea del pedido */
const ES_PEDIDO =
  '(?:una?|otr[ao]s?|\\d+|dos|tres|cuatro|quiero|m[aá]nd\\w*|env[ií]\\w*|agr[eé]ga\\w*|que|con|es|son|botella|oro|plata|soy|me\\s+llamo|a\\s+nombre|las?\\s+(?:otr|de|con|caja|botella|dos|\\d)\\w*|el\\s+otro)';
const FIN_LARGO = new RegExp(
  '^(?:' +
    [
      '\\s*$',
      '\\s*[;:?\\n]',
      '\\s*\\.(?:\\s|$)',
      `\\s*,?\\s+y\\s+(?:tambi[eé]n\\s+)?${ES_PEDIDO}(?!\\p{L})`,
      '\\s*,?\\s+(?:m[aá]s|tambi[eé]n)\\s+(?:\\d|una?|otra|dos|tres|cuatro|cinco)(?!\\p{L})',
      '\\s*,?\\s+todo\\s+a\\s',
      `\\s*,\\s*(?:y\\s+)?(?:${ES_PEDIDO}|a|en|de|por\\s+favor|porfa|gracias|todas?|para\\s+(?:mandar|enviar|entregar|el\\s+\\d|el\\s+d[ií]a))(?!\\p{L})`,
      '\\s+(?:con|de|en)\\s+(?:(?:la|una|el|un|botella|de|mezcal)\\s+)*(?:oro|plata|rosa|botella|edici[oó]n)(?!\\p{L})',
      '\\s+para\\s+(?:(?:el|la|este|esta)\\s+)?(?:\\d|d[ií]a|lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado|domingo|ma[ñn]ana|hoy|navidad|nochebuena|reyes|fin\\s+de|pr[oó]xim|mandar|enviar|entregar)',
      '\\s+(?:por\\s+favor|porfa|a\\s+nombre\\s+de)(?!\\p{L})',
      /* «…40 antes del 10 de enero», «…, vivo en Puebla», «… con envío a Mérida» */
      '\\s*,?\\s+(?:antes\\s+del?\\s|con\\s+(?:el\\s+)?env[ií]o(?!\\p{L})|(?:yo\\s+)?vivo\\s+en\\s|y?\\s*m[aá]nda(?:la|lo|las|los|mela|melo)(?!\\p{L}))',
      /* «… para mi papá»: es para quién */
      `\\s*,?\\s+(?:es\\s+)?para\\s+(?:regal(?:o|ar)|(?:mis?|un[ao]?|nuestr[ao]s?)\\s+(?!(?:amor|vida|cielo|coraz[oó]n|coraz|reina|rey|alma)(?!\\p{L}))\\p{L})`,
      '\\s*,\\s+para\\s+\\p{L}+(?:\\s+\\p{L}+)?\\s*(?:[,.!]|$)',
    ].join('|') +
    ')',
  'iu',
);
/* corta(«Ana, a Monterrey») → «Ana» */
function hastaElPedido(x) {
  let fin = 0;
  while (fin < x.length && !FIN_LARGO.test(x.slice(fin))) fin++;
  const f = pliega(x.slice(0, fin));
  for (const m of f.matchAll(RE_LUGAR)) {
    const antes = /(?: *,| (?:a|para|en|hasta|es para)) +$/.exec(f.slice(0, m.index));
    if (antes && antes.index) return x.slice(0, antes.index);
  }
  return x.slice(0, fin);
}
const NO_ES_TEXTO =
  /^(?:(?:mejor|pues|entonces|porfa|por favor|gracias)(?=\W*$)|(?:te|se|les?)\s+l[oa]s?\s+(?:paso|pasamos|mando|mandamos|digo|doy|escribo|env[ií]o|confirmo|dicto|aviso)|(?:luego|despu[eé]s|al\s+rato|todav[ií]a|a[uú]n)\s+(?:te|se|les?|no|los?|las?)(?![\p{L}])|o|y|que|para|nada|algo|dorad[ao]s?|platead[ao]s?|cursivas?|may[uú]sculas?|min[uú]sculas?|grandes?|bonit[ao]s?|elegantes?|g[oó]ticas?|negras?|blancas?|especial\w*|personaliz\w*|de(?: la| el)?|en(?: la)?|va|lleva\w*|cu[aá]nt\w*|puede\w*|tiene\w*|se|es|grabad\w*|del?|la caja|cost\w*|cuesta\w*|por|si|no|hay|incluid\w*|cabe|caben|cab[ií]an?|son|van|m[aá]xima|m[ií]nima|completos?|empresa|marca|mis?|sus?|tus?|nuestr[ao]s?|cada|ustedes|usted|qui[eé]n(?:es)?)(?![\p{L}])/iu;
/* «que diga el nombre de cada uno», «con mis iniciales»: todavía no dice cuáles */
const NO_DICE_CUAL =
  /^\s*(?:el|los|las|un|su|sus|mi|mis)\s+(?:nombres?|iniciales|apellidos?)(?:\s+(?:completos?|de\s+(?:cada\s+(?:un[oa]|quien)|(?:la|mi|el|mis|su|sus|los|las)\s+\p{Ll}+|ellos|ellas|todos)))?[\s.]*$/u;
const noEsTexto = (x) => NO_ES_TEXTO.test(x) || NO_DICE_CUAL.test(x);
const PUNTO = '\u2024'; // guarda el lugar del punto en «A.B.» mientras se busca el final del texto
const NOMBRE = '[A-ZÁÉÍÓÚÑ][\\p{L}]+';
const NOMBRE_L = `${NOMBRE}(?:\\s+${NOMBRE})*`; // «María Fernanda»
/* «una que diga Mariana, otra Fernanda y otra Ximena» → tres nombres */
const RE_UNA_OTRA = new RegExp(
  `(?<!\\p{L})(?:una|otra|uno|otro|la\\s+(?:primera|segunda|tercera|cuarta|[uú]ltima))\\s+(?:(?:que\\s+)?(?:diga|dice|lleve|sea)\\s+|(?:con|para|de)\\s+)?(?!(?:Oro|Plata|Rosa)(?!\\p{L}))(${NOMBRE_L})`,
  'gu',
);
const unaPorNombre = (frase) => [...frase.matchAll(RE_UNA_OTRA)].map((m) => m[1]);
const LISTA_NOMBRES = new RegExp(
  `(?:(?:con\\s+|que\\s+digan\\s+)?(?:los\\s+)?nombres?(?:\\s+(?:de|son|ser[ií]an|van\\s+a\\s+ser))?\\s*:?|\\bpara)\\s+(${NOMBRE_L}(?:\\s*,\\s*${NOMBRE_L})*(?:\\s*,)?\\s+y\\s+${NOMBRE_L}|${NOMBRE_L}(?:\\s*,\\s*${NOMBRE_L}){2,})(?![\\p{L}])`,
  'gu',
);
const PERSONA = new RegExp(
  `((?:[Ss]e\\s+llama|llamad[ao]|\\bmi\\s+(?:espos|novi|herman|hij|amig|jef|t[ií]|abuel|suegr|prim|cuñad|mam|pap|comadr|compadr)[\\p{L}]*,?)(?=\\s+(?!(?:Oro|Plata)(?![\\p{L}]))[A-ZÁÉÍÓÚÑ])|\\bpara(?=\\s+Rosa(?![\\p{L}])))\\s+(${NOMBRE}(?:\\s+${NOMBRE})*(?:\\s+y\\s+${NOMBRE})?)`,
  'gu',
);
const esPregunta = (s) =>
  /[¿?]/.test(s) ||
  /^\s*y\s+si\s+(?:mejor|en\s+vez|en\s+lugar|fueran?|son|llevo|compro|quito|cambio|agrego)(?!\p{L})/iu.test(s) ||
  /(?<!\p{L})(?:quisiera|me\s+gustar[ií]a|quiero|necesito)\s+saber(?!\p{L})/iu.test(s) ||
  /^\W*(?:y\s+)?(?:cu[aá]nt|qué\s|que\s+(?:es|son|trae|incluye|lleva|precio|diferencia|mezcal|tan|tal|pasa|hora|botella|caja|tiene|significa|presentaci|envi|m[eé]todo|formas?|hay|cuesta|vale|costo|grados)|c[oó]mo|d[oó]nde|cu[aá]l|se\s+puede|puedo|hay\s|tienen|quisiera\s+saber|quiero\s+saber)/iu.test(
    s,
  );
const RE_GRABA =
  /(?<!\p{L})(?:que\s+)?(?:(?:le|les|lo|la|me)\s+)?(?:gr[aá]b(?:a|e|en|ar|an|as)(?:me|le|les|lo|la)*|escr[ií]b(?:e|a|an|ir|en|as)(?:me|le|les|lo)*|inscr[ií]b\p{L}+|r[oó]tul\p{L}+)\s*:?\s+(?!(?:en|con|de|que|para|por|y|a|algo|esto|eso|la\s+(?:caja|placa|botella)|§)(?!\p{L}))(?=(\p{L}+))/giu;
const RE_SIN_TEXTO =
  /(?<!\p{L})(?:que\s+)?no\s+(?:diga|lleve|tenga|le\s+(?:pongas?|pongan|graben|grabes?))\s+(?:nada|nombre|texto|letras)|(?<!\p{L})sin\s+(?:nada\s+)?(?:grabar|grabado|texto|letras)(?!\p{L})/iu;
const RE_LETRA =
  /[\s,]*(?:pero\s+)?con\s+(?:las\s+|la\s+)?letras?\s+(?:de\s+(?:color\s+)?)?(dorad[ao]s?|platead[ao]s?|cursivas?|manuscritas?|g[oó]ticas?|grandes?|chic[ao]s?|bonit[ao]s?|elegantes?|negras?|blancas?|oro|plata)(?!\p{L})/iu;
/* «una caja con Oro para mi hermano Daniel, que diga "Danielito 40"»: Daniel la recibe; lo que se graba es lo otro */
const RE_OTRA_PIEZA =
  /(?=(?<![\p{L}\d§])(?:una?|otr[ao]|\d+|dos|tres|cuatro|cinco|seis)\s+(?:cajas?|estuches?|m[aá]s|para|que|con|de(?!\s+(?:ene|feb|mar|abr|may|jun|jul|ago|sep|oct|nov|dic))|personali\p{L}+)(?!\p{L}))/iu;
function sinDestinatarios(t, textos, destino) {
  if (!destino.size || destino.size == textos.length) return { t, textos };
  const fuera = new Set();
  const cortada = t.split(RE_OTRA_PIEZA).map((tramo) => {
    const van = [...tramo.matchAll(/§(\d+)/g)].map((m) => +m[1]);
    const varias = /^(?:\d+|dos|tres|cuatro|cinco|seis)\s/iu.test(tramo) && !/^1\s/.test(tramo);
    if (varias || van.every((k) => destino.has(k))) return tramo;
    return tramo.replace(/§(\d+)/g, (todo, k) => (destino.has(+k) ? (fuera.add(+k), ' ') : todo));
  });
  if (!fuera.size) return { t, textos };
  const quedan = textos.map((_, k) => k).filter((k) => !fuera.has(k));
  return {
    t: cortada.join('').replace(/§(\d+)/g, (_, k) => `§${quedan.indexOf(+k)}`),
    textos: quedan.map((k) => textos[k]),
  };
}
function sacaTextos(orig) {
  const pregunta = esPregunta(orig);
  orig = orig.replace(/(?<!\p{L})(pa|q)(?=\s)/giu, (x) => (/^q/i.test(x) ? 'que' : 'para'));
  /* «a nombre de mi hermana, Paola Rivas» */
  orig = orig.replace(/(a\s+nombre\s+de)\s+mi\s+\p{Ll}+\s*,?\s+(?:que\s+)?(?:se\s+llama\s+)?(?=\p{Lu})/gu, '$1 ');
  /* «texto: "Feliz cumpleaños", …, nombre: Laura Pineda»: el segundo es quien compra */
  orig = orig.replace(
    /((?:texto|diga|frase|leyenda|dice)(?!\p{L}).+?[,;.\n]\s*)(?:(?:mi\s+)?nombre|recibe|destinatario|cliente|a\s+nombre)\s*:\s*(?=\p{Lu})/isu,
    '$1a nombre de ',
  );
  const textos = [],
    citas = [],
    destino = new Set(); // los textos que solo dicen para quién es
  let nota = '';
  const guarda = (x, literal) => {
    const crudo = x.replaceAll(PUNTO, '.').replace(/\s+/g, ' ').trim();
    const l = literal ? { texto: crudo, nota: '' } : limpiaGrabado(crudo);
    nota = l.nota || nota;
    return ` §${textos.push(l.texto || crudo) - 1} `;
  };
  /* «grábale Ernesto», «escríbele: Ana» es «que diga Ernesto»; «que no diga nada» no trae texto */
  const sinTexto = RE_SIN_TEXTO.test(orig);
  if (sinTexto) orig = orig.replace(RE_SIN_TEXTO, ' ');
  if (!pregunta)
    orig = orig.replace(
      /(?<!\p{L})(?:(?:me|le|les|lo|la|que)\s+)*[Gg]r[aá]b\p{L}+\s+con\s+(?!Oro|Plata|Rosa)(?=\p{Lu})/gu,
      'que diga ',
    );
  if (!pregunta)
    orig = orig.replace(RE_GRABA, (todo, sigue) =>
      /^(?:el|las?|los|su|mi|un[ao]?)$/i.test(sigue || '') ? ' ' : 'que diga ',
    );
  /* «ponle Feliz aniversario, mamá» */
  if (!pregunta)
    orig = orig.replace(
      /(?<!\p{L})(?:p[oó]n(?:le|gale|ganle|er)?|le\s+pon(?:es|en|gas|gan)|que\s+lleve)\s*:?\s+(?=(?:feliz|felices|felicidades|te\s+(?:amo|quiero|queremos)|con\s+(?:amor|cari[ñn]o)|gracias\s+por|para\s+(?:el|la)\s+mejor)(?!\p{L}))/giu,
      'que diga ',
    );
  /* «el de mi jefe con el nombre Armando y el de su esposa con Beatriz» */
  if (!pregunta)
    orig = orig.replace(
      /((?:con|lleva)\s+el\s+nombre\s+(?:de\s+)?\p{Lu}.*?\s+y\s+(?:el|la)\s+de\s+(?:mi|su)\s+\p{Ll}+\s+)con\s+(?=\p{Lu}(?!ro(?!\p{L})|lata|osa(?!\p{L})))/gu,
      '$1que diga ',
    );
  /* «ponle a la caja Mi amor» */
  if (!pregunta)
    orig = orig.replace(
      /(?<!\p{L})(?:p[oó]n(?:le|gale|ganle|er)?|escr[ií]b\p{L}*|gr[aá]b\p{L}*)\s+(?:a|en)\s+(?:la|mi)\s+(?:caja|placa)\s*:?\s+(?=\p{Lu}(?!ro(?!\p{L})|lata|osa(?!\p{L})))/gu,
      'que diga ',
    );
  /* «con letras doradas», «con letra cursiva»: es una indicación */
  orig = orig.replace(RE_LETRA, (_, que) => {
    nota = `letra ${que.toLowerCase()}`;
    return ' ';
  });
  let t = orig
    .replace(/\p{Extended_Pictographic}|\uFE0F/gu, ' ')
    .replace(/["“”«»]\s*([^"“”«»]{1,60}?)\s*["“”«»]/g, (_, x) => {
      citas.push(x.trim());
      return guarda(x, true);
    });
  const pers = /per[sz]onali[sz]|con (el |su |los )?nombre|§/i.test(t) || Pedido.cuenta('pers') > 1;
  /* «A.B.»: que el punto no corte las iniciales */
  t = t.replace(/(?<![\p{L}])(?:[A-ZÑ]\.\s?){2,4}/gu, (x) => x.replace(/\s/g, '').replace(/\./g, PUNTO) + ' ');
  t = t.replace(
    /(?<!\p{L})(dra?|lic|ing|sr(?:a|es)?|srta|profa?|arq|mtr[oa]|fam|gral|st[oa]|jr)\.(?=\s+\p{L})/giu,
    `$1${PUNTO}`,
  );
  /* «que diga…», «con la frase…»: se guarda completo, con comas y todo */
  t = t.replace(
    /((?:que\s+)?(?<!\p{L})(?<!(?<!\p{L})no\s+)(?:digan?|dice)|(?<!\p{L})(?:leyenda|frase|dedicatoria|texto)(?:\s+(?:de|que\s+digan?|es|sea))?)\s*:?\s+(?=[¡¿]?[\p{L}\d])([\s\S]+)/giu,
    function largo(todo, gatillo, cola) {
      let x = hastaElPedido(cola);
      /* «Danielito 40 para Daniel»: Daniel la recibe; «Feliz vida para Ana» sí es la frase */
      const recibe =
        /^(?!\s*(?:[Dd]e|[Cc]on|[Uu]n|[Pp]ara|[Ff]eli\p{L}+|[Gg]racias|[Ss]alud|[Pp]or|[Hh]echo|[Tt]odo)\s)(.*\S)\s+para\s+\p{Lu}\p{Ll}+(?:\s+\p{Lu}\p{Ll}+)?\s*$/u.exec(
          x,
        );
      if (recibe) x = recibe[1];
      const suelto = x.trim(),
        resto = cola.slice(x.length);
      /* puede haber otro «que diga…» más adelante */
      const sigue = () =>
        resto.replace(/((?:que\s+)?(?<!\p{L})(?:digan?|dice))\s*:?\s+(?=[¡¿]?[\p{L}\d])([\s\S]+)/giu, largo);
      const conMayuscula = /^[¡¿]?[A-ZÁÉÍÓÚÑ\d]/.test(suelto);
      if (
        !suelto ||
        suelto.length > 60 ||
        (noEsTexto(suelto) && !conMayuscula) ||
        (pregunta && !conMayuscula) ||
        /^§|@texto/.test(suelto)
      )
        return `${gatillo} ${x}${sigue()}`;
      x = /^[¡¿]/.test(suelto) ? suelto : suelto.replace(/[!?.]+$/, '');
      return ` @texto ${guarda(x)}${sigue()}`;
    },
  );
  /* «con los nombres Ana, Luis y Pedro», «para Ana, Luis y Pedro» */
  t = t.replace(LISTA_NOMBRES, (todo, x) => (pers && !esLugar(x) ? guarda(x) : todo));
  /* «3 cajas personalizadas con oro: Ana, Beto y Caro» */
  if (pers || /(?<!\p{L})cajas?(?!\p{L})[^:]*:/iu.test(t))
    t = t.replace(
      new RegExp(
        `:\\s+(${NOMBRE_L}(?:\\s*,\\s*${NOMBRE_L})*(?:\\s*,)?\\s+y\\s+${NOMBRE_L})(?=\\s*(?:[.,;!]|$)|\\s+(?:vivo|todo|con|a|para|es|m[aá]s|y|por|gracias)(?!\\p{L}))`,
        'gu',
      ),
      (todo, x) => (esLugar(x) ? todo : guarda(x)),
    );
  /* «mi esposa, se llama Rosa», «una Plata para Rosa»: es una persona, no una botella */
  /* «con los nombres de los novios, Diego & Valeria», «el nombre de mi empresa: Grupo Altamira S.A. de C.V.» */
  t = t.replace(
    /(?:con\s+)?(?:(?:el|los|la|las)\s+)?(?:nombres?|iniciales|letras|frase)\s+de\s+(?:mis?|las?|el|los|sus?|nuestr[ao]s?)\s+\p{Ll}+(?:\s+\p{Ll}+)?\s*[,:]\s*(\p{Lu}[\p{L}.&\u2024'’]*(?:\s+(?:(?:de|del|la|los|y|&|e)\s+)*\p{Lu}[\p{L}.&\u2024'’]*)*)/gu,
    (todo, x) => (esLugar(x) ? todo : ` @texto ${guarda(x)}`),
  );
  /* «él se llama Memo y ella Lulú» */
  t = t.replace(/(\s+y\s+)(?:ella|[eé]l|su\s+\p{Ll}+)\s+(?:se\s+llama\s+)?(?=\p{Lu}\p{Ll})/gu, '$1');
  let persona = '';
  t = t.replace(PERSONA, (_, antes, x) => {
    if (/\bpara\s|\bllama/i.test(orig)) persona = x;
    if (!pers) return `${antes} `;
    destino.add(textos.length);
    return `${antes} ${guarda(x)}`;
  });
  let nombre;
  /* «Me llamo Laura Méndez», «a nombre de juan pérez», «soy Rosa» */
  t = t.replace(
    /(?<!\p{L})(?:me\s+llamo|mi\s+nombre(?:\s+completo)?(?:\s+es|\s*:)|(?:va\s+|est[aá]\s+)?a\s+nombre\s+de|(soy))\s+((?:(?:dra?|lic|ing|srt?a?|prof|arq|mtr[oa]|ma|\p{L})\.|\p{L}+)(?:\s+(?!(?:y|e|de(?!\s+la\s|l\s|\s+los\s)|en|a|con|para|por|soy|vivo|estoy|quiero|quisiera|queremos|necesit\p{L}+|ocup\p{L}+|busc\p{L}+|m[aá]nd\p{L}+|dame|me|nos|le|les|te|una?|dos|tengo|mi|desde|gracias|porfa)(?!\p{L}))(?:(?:ma|\p{L})\.|\p{L}+)){0,4})/giu,
    (todo, soy, x) => {
      if (soy && /^(?:el|la)\s+\p{Lu}/u.test(x)) x = x.replace(/^\S+\s+/, '');
      if (soy && !/^[A-ZÁÉÍÓÚÑ]/.test(x)) return todo;
      if (esLugar(x) || /^(de|del|una?|uno|el|la|los|mayor|menor|nuev[oa]|alguien|qui[eé]n(es)?)(\s|$)/i.test(x))
        return todo;
      nombre = titulo(x.trim());
      return ' ';
    },
  );
  const dispara = new RegExp(
    "(?<!(?<!\\p{L})sin\\s+(?:(?:el|los|la|las|su|mi)\\s+)?)((?:con\\s+)?(?:(?:el|los|la|las|un|mi|su|tu)\\s+)?(?:nombres?|letras|iniciales|leyenda|frase|texto)(?:\\s+(?:de|del|que\\s+digan?|sean?|es|son|ser[ií]an?|ser[aá]n?|van?\\s+a\\s+ser|a|por|dice))*\\s*:?|(?:que\\s+)?(?<!(?<!\\p{L})no\\s+)(?:digan?|dice)\\s*:?|grabad[oa]s?(?:\\s+con)?)\\s+([\\p{L}\\d&][\\p{L}\\d &.'’\u2024-]*?)" +
      FIN_TEXTO,
    'giu',
  );
  t = t.replace(dispara, (todo, gatillo, x) =>
    noEsTexto(x) ||
    (/nombre|letras|iniciales/i.test(gatillo) && /^(?:el|las?|los)\s+\p{Ll}/u.test(x)) ||
    x.length > 60 ||
    (pregunta && !/^[A-ZÁÉÍÓÚÑ\d]/.test(x)) ||
    (/^grabad/i.test(gatillo) && /^(oro|plata|oro rosa|oro 24 ?k)$/i.test(x))
      ? todo
      : ` @texto ${guarda(x)}`,
  );
  /* «una dice Ana, la otra Luis» */
  if (textos.length)
    t = t.replace(new RegExp(`(?<=(?:la|y)\\s+otra)\\s+(${NOMBRE}(?:\\s+${NOMBRE})*)`, 'gu'), (todo, x) =>
      esLugar(x) ? todo : guarda(x),
    );
  /* «una caja personalizada para Ana y otra para Luis»: solo si el nombre viene con mayúscula */
  if (/per[sz]onali[sz]|con nombre|§/i.test(t))
    t = t.replace(
      /\bpara\s+((?:[A-ZÁÉÍÓÚÑ][\p{L}]+|[A-Z]\.)(?:\s+(?:y\s+)?(?:[A-ZÁÉÍÓÚÑ][\p{L}]+|[A-Z]\.))*)/gu,
      (todo, x) => {
        if (esLugar(x) || RE_FECHA.test(todo)) return todo;
        destino.add(textos.length);
        return guarda(x);
      },
    );
  return { ...sinDestinatarios(t, textos, destino), citas, nombre, sinTexto, nota, persona };
}

/* ── Rosa también es nombre ──
   «Carlos, Ana, Miguel, Rosa y Pedro», «mi mamá Rosa», «la de Rosa con Plata»: en esas frases no es la botella. Mientras se lee
   el turno va con otro nombre, que ninguna regla confunde con una edición, y al contestar vuelve a ser Rosa. */
const OTRA_ROSA = 'Rosaura';
let hayRosa = false; // ya apareció una persona que se llama Rosa: lo que se guardó para después puede traer el otro nombre
const DE_ELLA =
  '(?:mam[aá]|mami|ma|jefa|jefita|t[ií]a|abuel(?:it)?a|suegra|espos(?:it)?a|herman(?:it)?a|hij(?:it)?a|novia|amiga|prima|comadre|madrina|nuera|sobrina|cu[ñn]ada|maestra|doctora|dra\\.?|licenciada|lic\\.?|se[ñn]ora|sra\\.?|srita\\.?|do[ñn]a|nana|vecina|clienta|nieta|ahijada|patrona|compa[ñn]era)';
const NOMBRE_JUNTO =
  '(?!(?:Oro|Plata|Rosa|Caja|Botella|Una?|Dos|Tres|Quiero|Dame|Para|Con|La|Las|Y)(?!\\p{L}))\\p{Lu}\\p{Ll}{2,}';
const ES_ROSA = [
  /* junto a otros nombres */
  new RegExp(
    `(?<=(?<!\\p{L})${NOMBRE_JUNTO}\\s*(?:,|,?\\s+(?:y|e))\\s*)Rosa(?=\\s*(?:[,.;!?)]|$|y\\s|con\\s|en\\s))`,
    'gu',
  ),
  new RegExp(
    `(?<!\\p{L}|[Oo]ro\\s+|(?:una?|la|el|de|con|\\d)\\s+)Rosa(?=\\s*(?:,|,?\\s+(?:y|e))\\s*${NOMBRE_JUNTO}(?!\\p{L}))`,
    'gu',
  ),
  /* le toca una botella: «Rosa con Plata», «Rosa: Oro», «la de Rosa con Oro» */
  /(?<!\p{L}|[Oo]ro\s+|(?:una?|\d|con|en)\s+|(?<!(?:caja|la)\s)de\s+|(?<=\s)la\s+)Rosa(?=\s*(?::|-|–)?\s*(?:con\s+|en\s+|que\s+sea\s+|mejor\s+)(?:la\s+|el\s+)?(?:de\s+)?(?:[Oo]ro|[Pp]lata|[Rr]osa)(?!\p{L}))/gu,
  /(?<!\p{L}|[Oo]ro\s+|(?:una?|\d|con|en|de|la)\s+)Rosa(?=\s*(?::|-|–)?\s*(?:[Oo]ro|[Pp]lata)(?!\p{L}))/gu,
  /* cómo se llama */
  /(?<=(?<!\p{L})(?:se\s+llama|me\s+llamo|soy|nombre\s+(?:de|es)|nombre\s*:|de\s+parte\s+de)\s+(?:do[ñn]a\s+)?)[Rr]osa(?!\p{L})/gu,
];
const ROSA_DE_ELLA = new RegExp(
  `(?<=(?<!\\p{L})${DE_ELLA}\\s*,?\\s+)Rosa(?=\\s*(?:[,.;!?)]|$|y\\s|con\\s|en\\s|que\\s))`,
  'gu',
);
const ELLA_CON = new RegExp(`(?<!\\p{L})${DE_ELLA}\\s*,?\\s+(?:(?:una?|la|de|con)\\s+)*(?:oro|plata)(?!\\p{L})`, 'iu');
const vuelveRosa = (x) =>
  typeof x == 'string'
    ? x
        .replace(/Rosaura/g, 'Rosa')
        .replace(/rosaura/g, 'rosa')
        .replace(/ROSAURA/g, 'ROSA')
    : x;
/* la misma frase, con la persona ya cambiada de nombre */
function sinRosaPersona(orig) {
  if (/rosaura/i.test(orig) || Pedido.cajas.some((c) => /rosaura/i.test(c.texto || ''))) return orig;
  let t = ES_ROSA.reduce((q, re) => q.replace(re, OTRA_ROSA), orig);
  if (!ELLA_CON.test(t)) t = t.replace(ROSA_DE_ELLA, OTRA_ROSA);
  /* ya lleva una caja que dice Rosa: «la de Rosa mejor con Plata», «quita la de Rosa» */
  if (Pedido.cajas.some((c) => /(?<!\p{L})Rosa(?!\p{L})/u.test(c.texto || '')))
    t = t.replace(/(?<=(?<!\p{L})(?:la\s+(?:caja\s+)?de|a|para)\s+)Rosa(?!\p{L})/gu, OTRA_ROSA);
  return t;
}
const aRosaura = (x) => (x || '').replace(/(?<!\p{L})Rosa(?!\p{L})/gu, OTRA_ROSA);
function conNombreRosa(orig, lee) {
  if (/rosaura/i.test(orig) || Pedido.cajas.some((c) => /rosaura/i.test(c.texto || ''))) return lee(orig);
  const t = sinRosaPersona(orig);
  if (t != orig) hayRosa = true;
  if (!hayRosa) return lee(orig);
  if (t != orig)
    Pedido.cajas.forEach((c) => {
      if (c.texto) c.texto = c.texto.replace(/(?<!\p{L})Rosa(?!\p{L})/gu, OTRA_ROSA);
      if (c.para) c.para = c.para.replace(/(?<!\p{L})Rosa(?!\p{L})/gu, OTRA_ROSA);
    });
  const r = lee(t);
  Pedido.cajas.forEach((c) => {
    c.texto = vuelveRosa(c.texto);
    if (c.para) c.para = vuelveRosa(c.para);
  });
  for (const k in datos) datos[k] = vuelveRosa(datos[k]);
  for (const k of ['t', 'c', 'd', 'q']) if (r[k]) r[k] = [r[k]].flat().map(vuelveRosa);
  return r;
}
