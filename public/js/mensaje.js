/* ───────── 9. Mensaje: el texto que sale por WhatsApp ─────────
   `textoPedido()` es el pedido ya cerrado; `textoDuda()` es lo que lleva cuando todavía pregunta. */

const grabados = () => [
  ...new Set(Pedido.cajas.filter((c) => c.tipo == 'pers' && c.texto.trim()).map((c) => c.texto.trim())),
];
/* el cliente ya marcó que así va escrito; si después cambia una letra, deja de valer */
/* con algo grabado, o con más de una cosa en el pedido, se lee completo antes de mandarlo; si cambia, se vuelve a revisar */
const porRevisar = () => {
  const { botellas, cajas } = Pedido.foto(),
    cosas = METAL.filter((k) => botellas[k]).length + cajas.length;
  return grabados().length || cosas > 1 ? describe(cosasDe({ botellas, cajas })) : '';
};
const revisado = () => !!datos.revisado && datos.revisado == porRevisar();
const renglonesPedido = () =>
  Pedido.resumen().map((r) => `• ${r.n} × ${r.nombre}${r.detalle ? `, ${r.detalle}` : ''}: ${$(r.importe)}`);
/* pregunta algo antes de terminar: va lo que lleva, sin decir que ya es un pedido */
const textoDuda = () =>
  [
    'Hola, La Ingobernable. Tengo una duda. Esto es lo que estoy armando, todavía sin confirmar:',
    '',
    ...renglonesPedido(),
    ...(datos.ciudad || datos.exterior ? ['', `Va para: ${datos.ciudad || datos.exterior}`] : []),
  ].join('\n');
function textoPedido() {
  return [
    'Hola, La Ingobernable. Quiero hacer este pedido:',
    '',
    ...renglonesPedido(),
    '',
    `Productos: ${$(Pedido.subtotal())}`,
    ...(datos.exterior
      ? [`Envío a ${datos.exterior} (fuera de México): por confirmar`, `Total sin envío: ${$(Pedido.subtotal())} MXN`]
      : [
          `Envío${datos.ciudad && !/ y /.test(datos.ciudad) ? ' a ' + datos.ciudad : ''}: ${$(N.envio)}`,
          `Total: ${$(Pedido.total())} MXN`,
        ]),
    '',
    `Nombre: ${datos.nombre || '(lo confirmo aquí)'}`,
    `Ciudad: ${datos.ciudad || datos.exterior || '(la confirmo aquí)'}`,
    `Dirección: ${datos.direccion || '(la confirmo aquí)'}`,
    ...(datos.grabado && Pedido.cuenta('pers') ? [`Indicación del grabado: ${datos.grabado}`] : []),
    ...(datos.fecha ? [`Lo necesito para: ${datos.fecha}`] : []),
    ...(datos.indica ? [`Para la entrega: ${datos.indica}`] : []),
    'Pago: transferencia',
    ...(revisado() ? [`Ya revisé mi pedido${grabados().length ? ' y cómo va escrito el grabado' : ''}.`] : []),
    ...(datos.mayor ? ['Soy mayor de 18 años.'] : []),
  ].join('\n');
}
