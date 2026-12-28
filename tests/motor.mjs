/* Carga a Brava sin navegador, en el mismo orden en que la carga la página. */
import { readFileSync } from 'node:fs';

export const JS = new URL(process.env.SITIO || '../public/js/', import.meta.url);
const SIN_PANTALLA = [
  'datos',
  'texto',
  'grabado',
  'sentido',
  'pedido',
  'interprete',
  'marco',
  'partes',
  'cambios',
  'cajas',
  'directos',
  'temas',
  'charla',
  'cuentas',
  'reparto',
  'hilo',
  'llano',
  'corrige',
  'cuidado',
  'adivina',
  'brava',
  'mensaje',
];
export const codigo = SIN_PANTALLA.map((f) => readFileSync(new URL(`${f}.js`, JS), 'utf8')).join('\n');

/* los scripts de la página comparten un mismo espacio de nombres: ninguno puede repetirse entre archivos */
export const globales = (archivos) =>
  archivos.flatMap((f) =>
    [
      ...readFileSync(new URL(`${f}.js`, JS), 'utf8').matchAll(
        /^(?:const|let|function|class)\s+([\p{L}_$][\p{L}\d_$]*)/gmu,
      ),
    ].map((m) => m[1]),
  );
