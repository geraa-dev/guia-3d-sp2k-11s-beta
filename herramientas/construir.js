/*
  Junta todo el proyecto en un solo archivo: dist/index.html

  Ese archivo se abre con doble clic y se puede mandar por WhatsApp o correo.
  Se usa así, desde la carpeta sp2k-11s:

      npm install          (solo la primera vez)
      npm run construir    (cada vez que cambies algo)
*/

import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const raiz = new URL('../', import.meta.url);
const leer = ruta => readFile(new URL(ruta, raiz), 'utf8');

// Dentro de un <script>, el texto "</script" cerraría la etiqueta antes de tiempo.
const proteger = codigo => codigo.replace(/<\/script/gi, '<\\/script');

// 1. Une todos los archivos de js/ en uno solo.
const resultado = await build({
  entryPoints: [fileURLToPath(new URL('js/principal.js', raiz))],
  bundle: true,
  format: 'iife',
  minify: true,
  charset: 'utf8',
  legalComments: 'none',
  write: false
});
const codigo = resultado.outputFiles[0].text;

let html = await leer('index.html');

// 2. Mete el CSS. Se unen los archivos en el mismo orden en que los pide index.html.
const enlaces = [...html.matchAll(/<link rel="stylesheet" href="(css\/[^"]+)">\n/g)];
const estilos = await Promise.all(enlaces.map(enlace => leer(enlace[1])));
html = html.replace(enlaces[0][0], () => `<style>\n${estilos.join('\n')}</style>\n`);
for (const enlace of enlaces.slice(1)) {
  html = html.replace(enlace[0], '');
}

// 3. Mete three.js y el código del proyecto.
for (const libreria of ['lib/three.min.js', 'lib/OrbitControls.js']) {
  const contenido = proteger(await leer(libreria));
  html = html.replace(`<script src="${libreria}"></script>`, () => `<script>${contenido}</script>`);
}
html = html.replace(
  '<script type="module" src="js/principal.js"></script>',
  () => `<script>${proteger(codigo)}</script>`
);

// 4. Quita los comentarios y el aviso de "ábrelo con Live Server", que aquí no hacen falta.
html = html
  .replace(/<!-- Los navegadores[\s\S]*?<\/script>\n/, '')
  .replace(/^\s*<!--(?!\[)[^\n]*-->\n/gm, '')
  .replace('<head>', '<head>\n<!-- Archivo generado por herramientas/construir.js. Los cambios se hacen en js/ y css/. -->');

await mkdir(new URL('dist/', raiz), { recursive: true });
await writeFile(new URL('dist/index.html', raiz), html);
console.log(`Listo: dist/index.html (${Math.round(Buffer.byteLength(html) / 1024)} KB)`);
