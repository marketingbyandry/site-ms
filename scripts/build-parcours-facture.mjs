// Construit assets/parcours-facture.js : src/parcours-facture.js + GSAP (coeur seul), auto-hébergé.
// Usage : npm run build:parcours
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';

const root = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url));

export async function buildParcours(outfile = root('assets/parcours-facture.js')) {
  await build({
    entryPoints: [root('src/parcours-facture.js')],
    outfile,
    bundle: true,
    minify: true,
    format: 'iife',
    target: 'es2017',
    legalComments: 'inline',
    banner: { js: '/* GENERE par scripts/build-parcours-facture.mjs - ne pas editer, modifier src/parcours-facture.js */' },
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await buildParcours();
