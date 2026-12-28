/* ───────── 1. Datos del negocio ─────────
   null = falta. Se muestra entre corchetes y Brava dice que no lo sabe.
   Al llenarlo aquí, el corchete desaparece en toda la página. */
const METAL = ['plata', 'oro', 'rosa']; // ediciones, en el orden en que se muestran
const N = {
  wa: '527471419114',
  waTxt: '+52 747 141 9114',
  instagram: 'mezcallaingobernable',
  envio: 200,
  prod: [
    { id: 'plata', n: 'Plata', $: 800, d: '750 ml, con hojuelas de plata' },
    { id: 'oro', n: 'Oro 24K', $: 900, d: '750 ml, con hojuelas de oro de 24K' },
    { id: 'rosa', n: 'Oro Rosa', $: 900, d: '750 ml, con hojuelas de oro rosa de 24K' },
    {
      id: 'caja',
      n: 'Caja de regalo',
      $: 1800,
      d: 'Botella a tu elección, llavero y caballitos exclusivos de la marca, más botana sorpresa.',
    },
    {
      id: 'pers',
      n: 'Caja personalizada',
      $: 2100,
      d: 'Con nombre o letras especiales. Botella a tu elección, llavero y caballitos exclusivos de la marca, más botana sorpresa.',
    },
  ],
  entrega: '2 a 3 días',
  paqueteria: null,
  garantia: null,
  factura: null,
  certificado: null,
  maestro: null,
  fundacion: null,
  horno: null,
  molienda: null,
  cata: null,
  mayoreo: null,
  tiempoPers: null,
  maxLetras: null,
  grados: null,
  fichaMetal: null,
  caballitos: null,
  alergenos: null,
  purezaPlata: null,
  puntoVenta: null,
  noLlega: null,
  cancelacion: null, // política de cancelación después de pagar
  existencia: null, // piezas disponibles
  medidas: null, // peso y medidas de botella y caja
  titular: null, // nombre del titular y banco
  clase: null, // joven, reposado o añejo
  edadMaguey: null, // años del maguey al cortarlo
  destilacion: null, // cobre o barro, y cuántas veces
  gusano: null, // si alguna edición lleva
  cajaDoble: null, // caja para dos o más botellas
  materialCaja: null,
  empaque: null, // cómo se protege la botella en el envío
  origenNombre: null, // por qué se llama La Ingobernable
  cajaSola: null, // caja sin botella
  logo: null, // logo de empresa en la caja
  grabarBotella: null,
  anticipo: null, // pago en partes
  variosEnvios: null, // costo con varios destinos
  extranjero: null,
  horario: null,
};
