/* Batería de Brava: node --test tests/
   Cada caso es una plática completa; se revisa el pedido que queda, el total y lo que contesta. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const JS = new URL(process.env.SITIO || '../public/js/', import.meta.url);
const codigo = ['datos.js', 'texto.js', 'pedido.js', 'interprete.js', 'cambios.js', 'temas.js', 'brava.js']
  .map((f) => readFileSync(new URL(f, JS), 'utf8'))
  .join('\n');
const nueva = () => {
  const c = vm.createContext({});
  vm.runInContext(codigo + ';globalThis.api={responder,Pedido,textoPedido,datos:()=>datos}', c);
  return c.api;
};
const PRECIO = { plata: 800, oro: 900, rosa: 900, caja: 1800, pers: 2100 },
  ENVIO = 200;
/* 'plata 2, caja(oro) 1, pers(plata:Ana)' → lo que debe quedar */
const espera = (txt) =>
  txt
    .split(/,\s*(?![^(]*\))/)
    .filter(Boolean)
    .map((x) => {
      const [, id, bot, dice, n] = x.trim().match(/^(\w+)(?:\((\w*)(?::([^)]*))?\))?(?: (\d+))?$/);
      return { id, bot, dice, n: +(n || 1) };
    });

const PEDIDOS = [
  // cantidades
  [['quiero 3 de oro'], 'oro 3'],
  [['12 de plata y 6 de oro a Cancún'], 'plata 12, oro 6'],
  [['veinticinco platas'], 'plata 25'],
  [['2 Oro a Monterrey'], 'oro 2'],
  [['dos botellas de plata'], 'plata 2'],
  [['quiero una plata'], 'plata'],
  [['Quiero una Oro 24K'], 'oro'],
  [['dame 4 oro rosa'], 'rosa 4'],
  [['mándame tres de las de oro rosa'], 'rosa 3'],
  [['media docena de plata'], 'plata 6'],
  [['una docena de oro'], 'oro 12'],
  [['un par de platas'], 'plata 2'],
  [['treinta y dos de oro'], 'oro 32'],
  [['oro 3, plata 2'], 'oro 3, plata 2'],
  [['oro x 3'], 'oro 3'],
  [['2 botellas, una de oro y una de plata'], 'oro, plata'],
  [['una de cada una'], 'plata, oro, rosa'],
  [['2 de cada una por favor'], 'plata 2, oro 2, rosa 2'],
  [['quiero 1 botella de oro de 24k'], 'oro'],
  [['2 botellas de 750 ml de plata'], 'plata 2'],
  [['5 oros y 5 platas'], 'oro 5, plata 5'],
  [['una oro, dos plata y tres rosa'], 'oro, plata 2, rosa 3'],
  [['necesito 10 botellas de oro rosa para el sábado'], 'rosa 10'],
  [['Quiero 2 Plata y 1 Oro 24K'], 'plata 2, oro'],
  [['quiero comprar una de oro'], 'oro'],
  [['me llevo dos de plata'], 'plata 2'],
  [['quiero la plateada'], 'plata'],
  [['kiero 2 doradas'], 'oro 2'],
  [['99 de plata'], 'plata 99'],
  [['agrega 1 oro'], 'oro'],
  [['cotizame 3 plata a Mérida'], ''],
  [['3 plata + 1 oro'], 'plata 3, oro'],
  // cajas
  [['quiero una caja'], 'caja()'],
  [['una caja con oro'], 'caja(oro)'],
  [['una caja de regalo con botella de plata'], 'caja(plata)'],
  [['caja de oro rosa, quiero una'], 'caja(rosa)'],
  [['2 cajas personalizadas con oro y una caja con plata'], 'pers(oro) 2, caja(plata)'],
  [['3 cajas de regalo, 2 con oro y 1 con plata'], 'caja(oro) 2, caja(plata)'],
  [['3 cajas, 2 de oro y 1 de plata'], 'caja(oro) 2, caja(plata)'],
  [['2 cajas con oro y plata'], 'caja(oro), caja(plata)'],
  [['quiero dos cajas, una con oro y otra con rosa'], 'caja(oro), caja(rosa)'],
  [['una caja con oro y una con plata'], 'caja(oro), caja(plata)'],
  [['una caja con oro y 2 botellas de plata'], 'caja(oro), plata 2'],
  [['2 oro y una caja personalizada con plata a Monterrey'], 'oro 2, pers(plata)'],
  [['1 caja y 2 de plata'], 'caja(), plata 2'],
  [['una caja con oro personalizada'], 'pers(oro)'],
  [['4 cajas personalizadas'], 'pers() 4'],
  [['Quiero una caja personalizada'], 'pers()'],
  [['una caja normal con plata'], 'caja(plata)'],
  [['2 estuches con oro'], 'caja(oro) 2'],
  [['una perzonalizada con oro'], 'pers(oro)'],
  // nombres
  [['caja personalizada con el nombre Rosa y botella de plata'], 'pers(plata:Rosa)'],
  [['Quiero una caja personalizada con el nombre Don Ernesto para el 6 de enero a Mérida'], 'pers(:Don Ernesto)'],
  [['una caja personalizada para Ana y otra para Luis'], 'pers(:Ana), pers(:Luis)'],
  [['dos cajas personalizadas, una con oro para Ana y otra con plata para Luis'], 'pers(oro:Ana), pers(plata:Luis)'],
  [['una caja que diga "Feliz cumpleaños, papá" con oro'], 'pers(oro:Feliz cumpleaños, papá)'],
  [['caja con las iniciales JMR y botella rosa'], 'pers(rosa:JMR)'],
  [['quiero una caja con el nombre Ana y Luis'], 'pers(:Ana y Luis)'],
  [['una caja con el nombre María José con oro'], 'pers(oro:María José)'],
  [['caja personalizada con nombre Plata'], 'pers(:Plata)'],
  [['quiero una caja grabada con Oro Rosa'], 'pers(rosa)'],
  [['una caja personalizada con oro que diga Los Hernández'], 'pers(oro:Los Hernández)'],
  [['1 caja personalizada con plata, nombre: Beto'], 'pers(plata:Beto)'],
  [['2 cajas personalizadas con oro para Ana'], 'pers(oro:Ana), pers(oro)'],
  [['una caja con nombre'], 'pers()'],
  [['cuánto sería una caja con el nombre Don Beto'], ''],
  [['quiero una caja con el nombre de mi papá'], 'pers()'],
  // correcciones
  [['quiero una oro', 'mejor cámbiala por una plata'], 'plata'],
  [['una oro', 'ponme otra'], 'oro 2'],
  [['una oro', 'otra más'], 'oro 2'],
  [['una plata', 'dame otras dos'], 'plata 3'],
  [['no quiero oro, solo plata'], 'plata'],
  [['una oro', 'no quiero oro, solo plata'], 'plata'],
  [['2 oro', 'quita una'], 'oro'],
  [['2 oro y 1 plata', 'quita la oro'], 'plata'],
  [['3 oro', 'quita 2 oro'], 'oro'],
  [['2 oro', 'mejor 3 oro'], 'oro 3'],
  [['2 oro', 'mejor plata'], 'plata 2'],
  [['1 oro', 'agrega 2 oro'], 'oro 3'],
  [['1 oro', 'quiero 2 oro más'], 'oro 3'],
  [['2 oro', 'quiero 1 oro'], 'oro'],
  [['1 oro', '1 plata'], 'oro, plata'],
  [['2 oro y 2 plata', 'borra todo'], ''],
  [['2 oro', 'cancela mi pedido'], ''],
  [['2 oro', 'quita todo'], ''],
  [['2 oro', 'cambia la oro por plata'], 'plata 2'],
  [['1 oro', 'en vez de la oro dame una rosa'], 'rosa'],
  [['1 oro', 'dame plata en lugar de oro'], 'plata'],
  [['una oro', 'ya no quiero la oro'], ''],
  [['una oro y una caja', 'quita la caja'], 'oro'],
  [['quiero una caja', 'con plata'], 'caja(plata)'],
  [['quiero una caja', 'Con Oro 24K'], 'caja(oro)'],
  [['quiero una caja', 'la de oro rosa'], 'caja(rosa)'],
  [['una caja con oro', 'cambia la botella por plata'], 'caja(plata)'],
  [['una caja personalizada con oro', 'que diga Luis'], 'pers(oro:Luis)'],
  [['una caja personalizada con el nombre Ana', 'cambia el nombre a Luis'], 'pers(:Luis)'],
  [['una caja con oro', 'otra caja con plata'], 'caja(oro), caja(plata)'],
  [['una caja personalizada con oro', 'el nombre es "Tía Lupe"'], 'pers(oro:Tía Lupe)'],
  // más frases reales
  [['Hola buenas tardes, me interesan 2 de oro para Querétaro'], 'oro 2'],
  [['buenas, quisiera 3 platas y una caja con oro'], 'plata 3, caja(oro)'],
  [['me das una de plata porfa'], 'plata'],
  [['Quiero 1 de oro y 1 de plata para el 14 de febrero'], 'oro, plata'],
  [['quiero una caja personalizada con la botella de oro rosa, que diga Mamá'], 'pers(rosa:Mamá)'],
  [['quiero regalar una caja con plata a mi suegro'], 'caja(plata)'],
  [
    ['son 2 cajas personalizadas: una dice Ana y la otra dice Luis, las dos con plata'],
    'pers(plata:Ana), pers(plata:Luis)',
  ],
  [['6 cajas con oro para mis socios'], 'caja(oro) 6'],
  [['quiero 2 oro para León'], 'oro 2'],
  [['mándame 2 oro a La Paz'], 'oro 2'],
  [['una plata y una oro rosa a Ciudad de México'], 'plata, rosa'],
  [['una rosa'], 'rosa'],
  [['dos rosas y una plata'], 'rosa 2, plata'],
  [['2 oro', 'agrégame una plata'], 'oro 2, plata'],
  [['2 oro', 'súmale una caja con oro'], 'oro 2, caja(oro)'],
  [['1 plata', 'que sean 3 plata'], 'plata 3'],
  [['2 cajas con oro', 'quita una caja'], 'caja(oro)'],
  [['una caja personalizada con oro', 'quita la caja personalizada'], ''],
  [['2 cajas personalizadas con oro', 'que diga Ana'], 'pers(oro:Ana), pers(oro)'],
  [['2 cajas personalizadas con oro', 'que diga Ana', 'que diga Luis'], 'pers(oro:Ana), pers(oro:Luis)'],
  [['1 oro y 1 plata', 'cambia la plata por rosa'], 'oro, rosa'],
  [['quiero una oro', 'no, mejor plata'], 'plata'],
  [['quiero una caja', 'Con Plata', 'y una botella de oro'], 'caja(plata), oro'],
  [['una plata', 'una plata más'], 'plata 2'],
  [['3 plata', 'mejor 2'], 'plata 2'],
  [['3 plata', 'que sean 5'], 'plata 5'],
  [['2 oro', 'elimina una oro'], 'oro'],
  // se corrige a media frase
  [['ponme 5 de oro mejor 4'], 'oro 4'],
  [['quiero 3 plata, no, 2'], 'plata 2'],
  [['quiero una plata y una oro, no, mejor dos oro'], 'plata, oro 2'],
  [['una oro', 'no, dos'], 'oro 2'],
  [['3 oro', 'en lugar de 3 que sean 2'], 'oro 2'],
  // nombres de personas que parecen producto, listas e iniciales
  [['regalo para mi esposa, se llama Rosa, quiero una caja personalizada con oro rosa'], 'pers(rosa:Rosa)'],
  [['una plata para Rosa'], 'plata'],
  [['Hola soy Rosa, quiero 2 plata'], 'plata 2'],
  [['quiero 3 cajas personalizadas con los nombres Ana, Luis y Pedro'], 'pers(:Ana), pers(:Luis), pers(:Pedro)'],
  [['quiero 2 cajas personalizadas para Ana y Luis con oro'], 'pers(oro:Ana), pers(oro:Luis)'],
  [['quiero una personalizada para Ana y Luis con oro'], 'pers(oro:Ana y Luis)'],
  [['una caja personalizada con las iniciales A.B. y oro'], 'pers(oro:A.B.)'],
  [['una caja para mi mamá y otra para mi suegra'], 'caja() 2'],
  // por precio y con «x»
  [['quiero la caja de $2,100'], 'pers()'],
  [['quiero la caja de 1800 con plata'], 'caja(plata)'],
  [['quiero la de 800'], 'plata'],
  [['quiero la de 900'], ''],
  [['mi pedido es: 2x Oro, 1x Plata'], 'oro 2, plata'],
  [['2x oro'], 'oro 2'],
  [['oro x2, plata x1'], 'oro 2, plata'],
  [['quiero 1 caja y 1 botella'], 'caja()'],
  // preguntar no cambia el pedido
  [['2 oro', '¿puedo cancelar mi pedido después de pagar?'], 'oro 2'],
  [['2 oro', '¿ya salió mi pedido?'], 'oro 2'],
  [['2 oro', 'me la llevo'], 'oro 2'],
  [['tengo 2000 pesos'], ''],
  [['¿envío gratis si compro 3?'], ''],
  [['quita las cajas'], ''],
  // sigue el hilo de la plática
  [['¿Cuánto cuesta la oro?', 'la quiero'], 'oro'],
  [['¿Cuánto cuesta la oro?', 'dame 2'], 'oro 2'],
  [['cuánto sería de 2 oro 1 plata', 'ok lo quiero'], 'oro 2, plata'],
  [['cuéntame de la plata', 'agrega una'], 'plata'],
  [['quiero 2 botellas', 'de oro'], 'oro 2'],
  [['¿qué trae la caja?', 'quiero una'], ''],
  [['¿qué trae la caja?', 'quiero una', 'la personalizada'], 'pers()'],
  [['quiero regalarlo', 'la de 1800'], 'caja()'],
  [['quiero regalarlo', 'con oro'], ''],
  [['una caja personalizada con plata', 'Ana'], 'pers(plata:Ana)'],
  [['una caja personalizada con plata', 'para Ana'], 'pers(plata:Ana)'],
  [['una caja personalizada con plata', 'Feliz cumpleaños Ana'], 'pers(plata:Feliz cumpleaños Ana)'],
  [['una caja personalizada', 'Ana', 'oro'], 'pers(oro:Ana)'],
  [['2 cajas personalizadas', 'Ana y Luis'], 'pers(:Ana), pers(:Luis)'],
  [['2 cajas personalizadas', 'una con oro y otra con plata'], 'pers(oro), pers(plata)'],
  [['una caja personalizada con plata', 'gracias'], 'pers(plata)'],
  [['una caja personalizada con plata', 'no sé todavía'], 'pers(plata)'],
  [['una caja personalizada con plata', '¿cómo pago?'], 'pers(plata)'],
  [['una caja personalizada con plata', 'Toluca'], 'pers(plata)'],
  [['una caja con oro', 'mejor personalizada'], 'pers(oro)'],
  [['una personalizada con oro', 'mejor la normal'], 'caja(oro)'],
  [['una oro', 'la quiero en caja'], 'caja(oro)'],
  [['2 oro', 'ponla en caja personalizada'], 'oro, pers(oro)'],
  [['una rosa y una oro rosa'], 'rosa 2'],
  [['una oro', 'Toluca'], 'oro'],
  [['una oro', '¿Cuánto cuesta la plata?', 'gracias'], 'oro'],
  // no debe agregar nada
  [['quiero 2 botellas'], ''],
  [['3 botellas de oro y plata'], ''],
  [['1000 de oro'], ''],
  [['¿cuánto cuesta la oro?'], ''],
  [['¿cuánto cuestan 2 oros?'], ''],
  [['¿cuánto por 3 cajas con plata?'], ''],
  [['¿Qué diferencia hay entre oro y plata?'], ''],
  [['¿puede hacerme daño el oro?'], ''],
  [['¿es tóxico el oro?'], ''],
  [['¿cómo son las hojuelas de oro?'], ''],
  [['tengo 9 años de casado'], ''],
  [['¿el oro es de verdad?'], ''],
  [['oro'], ''],
  [['¿tienen plata?'], ''],
  [['me llamo Rosa'], ''],
  [['mi amiga Rosa cumple años'], ''],
  [['¿por qué comprar este y no otro mezcal?'], ''],
  [['¿puedo pagar con tarjeta de oro?'], ''],
  [['¿qué trae la caja personalizada?'], ''],
  [['¿la caja lleva botella de oro o plata?'], ''],
  [['¿cuál es mejor, oro o plata?'], ''],
  [['¿el envío a Oaxaca cuánto cuesta?'], ''],
  [['el 24 de diciembre'], ''],
  [['tengo 30 años'], ''],
  [['¿las 3 son del mismo mezcal?'], ''],
  [['quiero información'], ''],
  [['somos 12 personas'], ''],
  [['no quiero nada'], ''],
  [['¿puedo comprar 1 sola?'], ''],
];
test('pedidos: cantidad, botella, texto y total', async (t) => {
  for (const [platica, debe] of PEDIDOS)
    await t.test(platica.join('  →  '), () => {
      const { responder, Pedido } = nueva();
      platica.forEach((m) => responder(m));
      const esp = espera(debe),
        sueltas = Object.fromEntries(
          ['plata', 'oro', 'rosa'].map((k) => [k, esp.filter((e) => e.id == k).reduce((a, e) => a + e.n, 0)]),
        );
      for (const k in sueltas) assert.equal(Pedido.cuenta(k), sueltas[k], `${k}: ${JSON.stringify(Pedido.foto())}`);
      const cajas = [...Pedido.cajas];
      for (const e of esp.filter((x) => x.id == 'caja' || x.id == 'pers'))
        for (let i = 0; i < e.n; i++) {
          const j = cajas.findIndex(
            (c) =>
              c.tipo == e.id && (c.botella || '') == (e.bot || '') && (e.dice == null ? !c.texto : c.texto == e.dice),
          );
          assert.ok(j >= 0, `falta ${JSON.stringify(e)} en ${JSON.stringify(Pedido.cajas)}`);
          cajas.splice(j, 1);
        }
      assert.equal(cajas.length, 0, `sobran cajas: ${JSON.stringify(cajas)}`);
      const total = esp.reduce((a, e) => a + e.n * PRECIO[e.id], 0);
      assert.equal(Pedido.subtotal(), total);
      if (total) assert.equal(Pedido.total(), total + ENVIO);
    });
});

/* [mensaje, lo que debe decir, lo que no debe decir] */
const RESPUESTAS = [
  ['¿Esto es una estafa?', /Haces bien en preguntar/, /no lo sé/],
  ['¿Son confiables?', /mezcallaingobernable/],
  ['¿es seguro comprar aquí?', /no transfieras/],
  ['¿Tienen Instagram?', /instagram\.com\/mezcallaingobernable/],
  ['¿Qué garantía tengo si transfiero y no llega?', /se pierde o no llega/],
  ['¿y si no me llega?', /se pierde o no llega/],
  ['¿Dónde están ubicados?', /Zihuaquio/],
  ['¿cuál es su dirección?', /punto de venta/],
  ['¿cuál es su horario?', /Horario de WhatsApp/],
  ['Está muy caro', /para celebrar o para regalar/],
  ['¿Por qué comprar este y no otro mezcal?', /cupreata/],
  ['¿vale la pena?', /cupreata/],
  ['¿Diferencia entre oro y plata?', /Cambian las hojuelas/],
  ['¿puede hacerme daño el oro?', /ficha del oro/, /\$900/],
  ['¿es tóxico el oro?', /ficha del oro/],
  ['¿las hojuelas se comen?', /ficha del oro/],
  ['¿es seguro tomar plata?', /ficha del oro/],
  ['¿envían a Estados Unidos?', /Fuera del país/, /todo México/],
  ['¿hacen envíos internacionales?', /Fuera del país/],
  ['¿llega a Tijuana?', /A Tijuana sí llega/],
  ['¿Hacen envíos?', /todo México/],
  ['¿cuánto tarda?', /2 a 3 días/],
  ['Soy de Guadalajara', /A Guadalajara sí llega/],
  ['¿eres una IA?', /No soy una persona/],
  ['¿eres un robot?', /asistente automática/],
  ['¿cómo te llamas?', /Brava/],
  ['¿cuál es la capital de Francia?', /no|No/, /Plata, \$800/],
  ['¿quién ganó el mundial?', /WhatsApp/, /Zihuaquio/],
  ['cuéntame un chiste', /juego/],
  ['¿Cómo se paga?', /transferencia/],
  ['¿aceptan tarjeta?', /solo por transferencia/],
  ['¿tienen meses sin intereses?', /solo por transferencia/],
  ['¿pago contra entrega?', /solo por transferencia/],
  ['¿dan factura?', /Factura/],
  ['¿es original?', /Denominación de Origen/],
  ['¿tienen certificado?', /Certificado y lote/],
  ['¿y si llega rota?', /rota o abierta/],
  ['¿aceptan devoluciones?', /rota o abierta/],
  ['¿cuántos grados tiene?', /Graduación/],
  ['¿a qué sabe?', /Notas de cata/],
  ['¿cómo se toma?', /sorbos chicos/],
  ['¿qué es el cupreata?', /papalote/],
  ['¿cómo lo hacen?', /seis pasos/],
  ['¿quiénes son?', /manos mexicanas/],
  ['¿Cuál me recomiendas?', /Depende de para quién/],
  ['Quiero regalarlo', /Buen regalo/],
  ['es para mi papá, cumple el 15 de marzo', /15 de marzo/],
  ['¿Cuánto cuesta?', /Estos son los precios/],
  ['precios', /Estos son los precios/],
  ['¿tienen descuento por volumen?', /mayoreo/],
  ['es para una boda', /mayoreo/],
  ['¿qué trae la caja?', /botana sorpresa/],
  ['soy alérgico al cacahuate', /Alérgenos/],
  ['¿cuántos caballitos trae?', /Caballitos por caja/],
  ['estoy embarazada, ¿puedo tomar?', /pregúntale a tu médico/],
  ['tomo antibióticos', /médico/],
  ['voy a manejar', /no tomes/],
  ['¿cuánto puedo tomar?', /depende de tu cuerpo/],
  ['hola', /para ti o para regalar/],
  ['gracias', /A ti/],
  ['jugar', /quién vuela/],
  ['¿qué hacen con mis datos?', /navegador/],
  ['quiero hablar con alguien', /747 141 9114/],
  ['¿cuánto cuestan 2 oros?', /\$2,000/],
  ['¿cuánto cuesta la plata?', /\$800/],
  ['1000 de oro', /mayoreo/],
  ['3 botellas de oro y plata', /Cuántas de cada una/],
  ['quiero 2 botellas', /¿2 de cuál/],
  ['¿puedo cancelar después de pagar?', /política de cancelación/, /quedó vacío/],
  ['¿hay stock?', /existencias/],
  ['¿cuánto dura abierta?', /bien cerrada/, /reembolso/],
  ['la más barata', /Plata<\/b>, \$800/],
  ['la más cara', /Caja personalizada<\/b>, \$2,100/],
  ['quiero la de 900', /De \$900 hay 2/],
  ['tengo 2000 pesos', /2 × <b>Oro 24K<\/b>: \$2,000/],
  ['¿qué me alcanza con 500?', /menor precio/],
  ['¿el envío es gratis?', /No es gratis/],
  ['¿cuánto pesa?', /peso y medidas/],
  ['¿tienen de litro?', /750 ml/],
  ['¿tienen reposado?', /Eso no lo tenemos/],
  ['¿la plata es plata pura?', /documento que lo respalda/],
  ['ya pagué y no me contestan', /no veo pagos ni envíos/],
  ['me llegó rota', /foto al paquete/, /antes de pagar/],
  ['me cobraron de más', /comprobante/],
  ['mi hermano tiene 15 años y le quiero regalar', /solo para mayores de 18/, /Aquí nos despedimos/],
  ['¿puedo comprar si tengo 21 años?', /Sí, vendemos/],
  ['no me gustó', /Perdón/],
  ['how much is it?', /My English is short/],
  ['asdfgh', /No te entendí/],
  ['lo necesito para mañana en Monterrey', /no te lo puedo prometer/],
  ['¿puedo pagar al recibir?', /solo por transferencia/],
  ['¿qué es Brava?', /asistente automática/],
  ['tengo 9 años de casado', /./, /mayores de 18/],
  ['mi hijo es menor de edad, ¿puede recibir el paquete?', /./, /Aquí nos despedimos/],
  ['tengo 16 años', /mayores de 18/],
  ['soy menor de edad', /mayores de 18/],
  ['me llamo Luis', /Mucho gusto, Luis/],
  ['ñlkj asdf', /WhatsApp/],
  ['<img src=x onerror=alert(1)>', /./, /<img/],
];
test('respuestas: contesta lo que le preguntan', async (t) => {
  for (const [m, si, no] of RESPUESTAS)
    await t.test(m, () => {
      const { responder } = nueva(),
        r = responder(m),
        txt = [...r.t, ...(r.d || [])].join(' ');
      assert.match(txt, si);
      if (no) assert.doesNotMatch(txt, no);
      assert.ok(!/undefined|null|NaN/.test(txt + JSON.stringify(r)), txt);
    });
});

test('la cuenta habla de todo el pedido, no solo de lo último', () => {
  const { responder } = nueva();
  responder('una caja personalizada con plata');
  assert.match(
    responder('2 oro a Monterrey').t.join(' '),
    /Agregué 2 × Oro 24K\. El total de tu pedido, con envío a Monterrey, es <b>\$4,100/,
  );
});
test('fecha, nombre y ciudad llegan al WhatsApp', () => {
  const { responder, textoPedido } = nueva();
  responder('Quiero una caja personalizada con el nombre Don Ernesto para el 6 de enero a Mérida');
  responder('con oro');
  responder('me llamo Luis Pérez');
  const t = textoPedido();
  for (const x of [
    '1 × Caja personalizada, botella Oro 24K, dice «Don Ernesto»: $2,100',
    'Total: $2,300 MXN',
    'Ciudad: Mérida',
    'Lo necesito para: 6 de enero',
    'Nombre: Luis Pérez',
  ])
    assert.ok(t.includes(x), `${x}\n---\n${t}`);
});
test('la edad se puede corregir y no borra el pedido', () => {
  const { responder, Pedido } = nueva();
  responder('2 oro');
  assert.match(responder('tengo 16 años').t[0], /mayores de 18/);
  assert.match(responder('quiero otra').t[0], /mayores de 18/);
  assert.match(responder('me equivoqué, tengo 26 años').t[0], /Seguimos/);
  assert.equal(Pedido.cuenta('oro'), 2);
});
test('no repite siempre la misma frase cuando no sabe', () => {
  const { responder } = nueva();
  assert.ok(
    new Set(
      ['¿cuántos grados tiene?', '¿dan factura?', '¿y si llega rota?'].map((m) =>
        responder(m).t[0].split('. ').slice(1).join('. '),
      ),
    ).size > 1,
  );
});
test('el pedido guardado se restaura igual', () => {
  const a = nueva(),
    b = nueva();
  a.responder('2 oro y una caja personalizada con plata para Ana');
  b.Pedido.restaura(JSON.parse(JSON.stringify(a.Pedido.foto())));
  assert.equal(b.Pedido.total(), a.Pedido.total());
  assert.equal(JSON.stringify(b.Pedido.resumen()), JSON.stringify(a.Pedido.resumen()));
  b.Pedido.restaura({ botellas: { oro: 'x', plata: -4 }, cajas: [{ tipo: 'nada' }, null] });
  assert.equal(b.Pedido.piezas(), 0);
});
