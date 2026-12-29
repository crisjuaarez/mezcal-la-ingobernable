/* Los archivos de public/js son scripts clásicos que comparten nombres en orden de carga.
   Aquí se leen esos nombres para que «no-undef» encuentre los que de verdad no existen. */
import { readdirSync, readFileSync } from 'node:fs';
import js from '@eslint/js';
import globals from 'globals';

const DIR = new URL('public/js/', import.meta.url);
const nombres = {};
for (const f of readdirSync(DIR)) {
  const texto = readFileSync(new URL(f, DIR), 'utf8');
  for (const [, n] of texto.matchAll(/^(?:const|let|function)\s+([\w$]+)/gm)) nombres[n] = 'writable';
  /* «const LQ={…},\nANC={…}» y «const CTA = …,\n  AV = …» */
  for (const [, n] of texto.matchAll(/^(?: {2})?([A-Z][\w$]*)\s*=\s*[^=]/gm)) nombres[n] = 'writable';
}

export default [
  { ignores: ['node_modules/', 'dist/', 'blender/', 'public/js/datos3d.js'] },
  js.configs.recommended,
  {
    files: ['public/js/*.js'],
    languageOptions: { sourceType: 'script', globals: { ...globals.browser, ...nombres } },
    rules: { 'no-unused-vars': 'off', 'no-redeclare': 'off', 'no-empty': ['error', { allowEmptyCatch: true }] },
  },
  {
    files: ['tests/*.mjs', 'herramientas/*.mjs', '*.mjs'],
    languageOptions: {
      globals: { ...globals.node, ...globals.browser, __escena: 'readonly', textoPedido: 'readonly' },
    },
  },
];
