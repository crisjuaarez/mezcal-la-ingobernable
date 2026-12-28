/* ───────── 4. Sentido: ¿la frase es para pedir, o solo platica? ─────────
   La regla de la casa, en un solo lugar: el pedido se mueve únicamente si lo que rodea al producto habla de pedir.
   En vez de listar todo lo que NO es un pedido («otra duda», «dame un segundo»), se lista lo poco que sí lo es:
   si sobra una palabra que no conocemos, no se toca nada y se pregunta. */

const palabras = (t) => new Set(t.trim().split(/\s+/));

/* palabras que caben en un pedido, sin acentos (así llegan de limpia()) */
const DE_PEDIR = palabras(`
  y e o u a al de del la el lo las los le les me te se nos un una uno unos unas con sin en por para x
  este esta estos estas ese esa esos esas eso esto ya si asi ahi aqui que son es sea sean seria serian va van
  mi mis su sus tu tus nuestro nuestra nuestros nuestras
  mas tambien ademas extra otra otro otras otros igual iguales mismo misma mismos mismas solo solamente nomas nada
  unicamente cada tal cual primero mejor ambas ambos dos par ahora ahorita total aparte suelta sueltas suelto sueltos
  pero porfa porfas porfavor plis please gracias hola buenas ah ay eh oh oye oiga oigan bueno pues entonces
  ok okay oki va vale sale dale orale claro listo perfecto excelente super genial amigo amiga brava senorita joven 
  botella botellas bot bots bote botes frasco frascos pomo pomos pieza piezas pza pzas unidad unidades caja cajas estuche estuches
  mezcal mezcales mezcalito mezcalitos edicion ediciones version versiones presentacion modelo tipo
  regalo regalos regalar pers pedido personalizada personalizadas personalizado normal normales sencilla sencillas madera
  nombre nombres letras iniciales hojuelas ml litro kilates quilates
  papa mama papas mamas padre madre padres padrinos padrino madrina hermano hermana hermanos hermanas esposo esposa novio novia
  hijo hija hijos hijas tio tia tios tias primo prima primos primas abuelo abuela abuelos suegro suegra suegros cunado cunada compadre comadre
  compadres jefe jefa jefes amigos amigas socio socia cliente clientes maestro maestra doctor doctora companero companera pareja familia
  boda fiesta cumple cumpleanos aniversario navidad posada evento reunion cena graduacion bautizo xv quince comida casa oficina
  nochebuena reyes hoy manana domicilio envio mexico ciudad normal
  soy vivo estoy llamo llama quien cual cuales primera segunda tercera cuarta quinta sexta ultima ultimo resto demas mitad
  fraccion texto dedicatoria frase leyenda sra sr lleva lleve lleven llevan diga digan dice dicen tenga traiga venga`);
/* verbos de quien compra: «dame», «mándame», «me llevo», «aparta» */
const RE_VERBO_PEDIR =
  /^(?:quer(?:er|emos|ria\w*)|voy|vamos|adquirir|probar|saber|quier[oea]\w*|quisiera\w*|queremos|querria|dame\w*|deme\w*|denme\w*|me|agreg\w*|pon(?:me|ga|gan|er|le|la|las|lo|los)?|anad\w*|llev(?:o|ar|are|amos|arme|ame)|(?:mand|envi)(?:ar\w*|[ae]n?(?:me|nos)?(?:l[ao]s?)?)|necesit(?:o|amos|aria)|ocup(?:o|amos)|apart(?:a|as|ame|amela|amelas|ala|alas|en|enme|eme|o|ar)|reserv(?:a|ame|amela|amelas|ala|alas|o|ar)|encarg(?:o|ar|ue|ueme)|sum(?:a|ale|ame|en|ar)|pid(?:o|ela|elas|elo|elos|eme)|pedir\w*|orden(?:ar|o)|compr(?:o|ar\w*|ala|alas|alo|alos|ame)|tom(?:o|are)|surt\w*|sirv\w*|vend(?:es|e|en|eme|enme)|quedo|das|da|dan|mandas|envias|vendes|agarr(?:o|ar)|apunt(?:a|ame|ala|alas|o|eme)|anot(?:a|ame|ala|alas|o|eme)|prepar(?:a|ame|ala|alas|en|eme)|pas(?:o|a|ame|eme)|regal(?:ame|eme)|junt(?:a|ame)|deja|dejame|ponganme|traeme|puedes|puede|podrias?|gustaria|encantaria|interesa\w*|busco|prefiero|escojo|elijo|pedi|echa(?:me|le|les)?(?:l[ao]s?)?|ha(?:gamos|cemos|zme|z|gan|gan me|ganme)|urgen?|separ\w*|ped(?:ir\w*|imos)|gust\w*|encant\w*|fan)$/;
const NEUTRA = /^(?:\d+|@\w+|§ ?\d+|§|[,;+$])$/;

/* sobra(x) → las palabras de la frase, ya en símbolos, que no tienen que ver con pedir */
const sobra = (x, propios = []) =>
  x
    .replace(/§ ?(\d+)/g, '§$1')
    .replace(/\bpor favor\b|\bfavor de\b|^(?:disculp[ae]|perdon\w*)\b/g, ' ')
    .replace(/\bbuen(?:os|as)? (?:dias?|tardes?|noches?)\b/g, ' ')
    .split(' ')
    .filter((w) => w && !NEUTRA.test(w) && !DE_PEDIR.has(w) && !RE_VERBO_PEDIR.test(w) && !propios.includes(w));
/* los nombres de persona no estorban: «una con oro para Ana» */
const nombresPropios = (orig) =>
  [...orig.matchAll(/(?<=[\p{L},:]\s+)\p{Lu}\p{L}+|\p{L}+/gu)]
    .map((m) => m[0])
    .filter((w, i) => (/^\p{Lu}/u.test(w) && i > 0) || NOMBRES.has(limpia(w)))
    .map(limpia);

/* «una foto de la caja», «mi vecino compró 2 de oro»: lo que hay entre el verbo (o la coma) y el producto no es de un pedido */
const ARRANCA =
  /^(?:quier[oea]\w*|quisiera\w*|dame|deme|denme|agreg\w*|ponme|llevo|mandame|mandeme|enviame|necesito|ocupo|apartame|aparta|sumale|suma|echame|separame|[,;+]|@\w+)$/;
/* palabras de quien corrige: las resuelve cambios.js */
const DE_CAMBIAR =
  /^(?:quit\w*|borr\w*|elimin\w*|sac\w*|retir\w*|cancel\w*|cambi\w*|regres\w*|vuelv\w*|volv\w*|vez|lugar|menos|excepto|salvo|tod[ao]s?|prefier\w*|equivoq\w*|corri[jg]\w*|digo|eran?|sube|baja|esper\w*|siempre|no|verdad|vdd|perdon\w*|disculp\w*|sino|pero|bien|mete\w*|pur[ao]s?|deja\w*|incluy\w*|dentro|adentro|olvid\w*|creo|crei|pense|dije)$/;
const hablaDePedir = (x, propios) => {
  const w = x.replace(/§ ?(\d+)/g, '§$1').split(' ');
  let desde = 0;
  for (let i = 0; i < w.length; i++) {
    if (/^[@§]/.test(w[i]) && sobra(w.slice(desde, i).join(' '), propios).some((q) => !DE_CAMBIAR.test(q)))
      return false;
    if (ARRANCA.test(w[i])) desde = i + 1;
  }
  return true;
};

/* «otra» es una pieza más solo si es lo que se pide: no «para otra persona», «otra vez» ni «otro pedido» */
const pideOtra = (x, propios) =>
  !sobra(x, propios).length &&
  !/\botr[ao]s? (?:pedido|vez|dia)\b/.test(x) &&
  !/\b(?:para|de|en|es|a|por|con|la|el|las|los|del|al) otr[ao]s?\b/.test(x) &&
  !/\bun[ao] mas para\b/.test(x);

/* «dame 2», «las 3 por favor»: contestó solo cuántas */
const soloCantidad = (x) => {
  const w = x.split(' '),
    i = w.findIndex((q) => /^\d+$/.test(q));
  return (
    i >= 0 &&
    w
      .slice(0, i)
      .every(
        (q) =>
          /^(?:y|si|ok|va|sale|dale|bueno|pues|entonces|mejor|me|las|los|son|serian|solo|nomas|unas|como|con|por|favor|,)$/.test(
            q,
          ) ||
          (RE_VERBO_PEDIR.test(q) && !/^(?:puedes?|podrias?|saber|vend\w*|tomo|tomare|regal\w*)$/.test(q)),
      ) &&
    w
      .slice(i + 1)
      .every((q) =>
        /^(?:de|esas|esos|ellas|ellos|botellas?|piezas?|cajas?|mezcales|por|favor|porfa|gracias|nada|mas|a|y|ya|,)$/.test(
          q,
        ),
      )
  );
};

/* ── contestó a un precio: ¿dijo que sí? ── */
const DICE_SI =
  /\b(?:si|sip|sipi|simon|va|vale|ok|okay|oki|sale|dale|orale|andale|arre|jalo|juega|claro|perfecto|excelente|super|listo|sobres|de acuerdo|esta bien|me parece|por supuesto|desde luego|adelante|hecho|cerramos|procede\w*|le entro|me late|con gusto|confirm(?:o|ado|amos))\b/;
const QUIERE_COMPRAR =
  /\b(?:echamel[ao]s?|quier\w*|queremos|quisier\w*|(?:me )?l[ao]s? (?:llevo|quedo|tomo|compro|pido)|me llev\w*|llevo|compr(?:o|ar\w*|al\w*|emos)|pid\w*|pedir\w*|mand[ae]\w*|envi[ae]\w*|apart\w*|reserv\w*|agreg\w*|anad\w*|pon(?:l\w*|me\w*|ga\w*)?|encarg\w*|orden\w*|ha(?:go|gamos|zme|cer|ga)|dame\w*|deme\w*|apunt\w*|anot\w*|surt\w*|prepar\w*|es[ao]s? mer[ao]s?|cerramos|cierro)\b/;
const FRENA =
  /\b(?:no|ni|nunca|tampoco|luego|despues|rato|ratito|todavia|aun|pens\w*|piens\w*|chec\w*|consult\w*|aviso|avisar|ver|veo|vere|caro|cara|caras|caros|duda|si acaso|quiza\w*|tal vez|a lo mejor)\b/;
/* además de lo que cabe en un pedido, lo que se dice al cerrar un trato */
const DE_CERRAR = palabras(`
  sip sipi simon arre jalo juega sobres andale orale hecho trato cerramos cierro cerrar adelante procede procedan procedemos
  acuerdo bien parece late supuesto desde luego entro gusto confirmo confirmado confirmamos
  hago hagamos hazme haz haga hacer pedido compra orden carrito esas esos mero mera meras meros mismito
  quedo tomo interesan interesa encantan gustan gusta vamos venga pasa todas todo todos completo completa`);

/* acepta(p) → 'si' · 'duda' (parece que sí, pero dijo algo más) · null */
function acepta(p) {
  if (
    p.pregunta ||
    FRENA.test(p.s) ||
    /\botr[ao]s?\b|^(?:(?:ok|bueno|muchas|mil|,) ?)*gracias$|^(?:esta )?(?:bien )?asi\b|^ah\b|\bte (?:confirmo|aviso)\b/.test(
      p.s,
    )
  )
    return null;
  /* «agrega una dedicatoria»: pide otra cosa */
  if (
    /\b\d+ (?!de |(?:es[ao]s?|botellas?|cajas?|piezas?|mezcales|por|porfa|y|a|para|mas|gracias)\b|[,;+@])\S/.test(p.x)
  )
    return null;
  const compra = QUIERE_COMPRAR.test(p.s);
  if (!compra && !DICE_SI.test(p.s)) return null;
  const resto = sobra(p.x, p.propios).filter((w) => !DE_CERRAR.has(w));
  if (!compra && /\bgracias\b/.test(p.s) && !/\bpor favor\b/.test(p.s)) return 'duda';
  if (!resto.length) return compra ? 'si' : 'va';
  return compra ? 'duda' : null;
}
