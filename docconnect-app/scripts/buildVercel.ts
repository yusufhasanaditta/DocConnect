import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { build } from 'vite';

/** Lays the built app out the way Vercel wants it (Build Output API, version
 *  3): the files, one function for every other address, and the rules between
 *  them. Run after `npm run build`. Nothing is sent anywhere. */
const OUT = '.vercel/output';
const FN = `${OUT}/functions/app.func`;
if (!existsSync('dist/index.html')) throw new Error('Run npm run build first');
rmSync(OUT, { recursive: true, force: true });
mkdirSync(`${FN}/dist`, { recursive: true });

// The first page is written by the function, so its own copy must not win.
cpSync('dist', `${OUT}/static`, { recursive: true, filter: (from) => !/[\\/](index|404)\.html$/.test(from) });
cpSync('dist/index.html', `${FN}/dist/index.html`);
for (const name of ['directory', 'medicines']) { mkdirSync(`${FN}/public/data`, { recursive: true }); cpSync(`public/data/${name}.json`, `${FN}/public/data/${name}.json`); }
await build({
  configFile: false, logLevel: 'warn', publicDir: false, ssr: { noExternal: true, target: 'node' },
  build: { ssr: 'server/vercel.ts', outDir: `${FN}/server`, target: 'node24', minify: false, emptyOutDir: true, rolldownOptions: { output: { entryFileNames: 'vercel.mjs' } } },
});
writeFileSync(`${FN}/package.json`, '{ "type": "module" }\n');
writeFileSync(`${FN}/.vc-config.json`, JSON.stringify({ runtime: 'nodejs24.x', handler: 'server/vercel.mjs', launcherType: 'Nodejs', shouldAddHelpers: false, supportsResponseStreaming: true, maxDuration: 60 }, null, 2));

interface Rule { source: string; headers: { key: string; value: string }[] }
const rules = (JSON.parse(readFileSync('vercel.json', 'utf8')) as { headers: Rule[] }).headers;
writeFileSync(`${OUT}/config.json`, JSON.stringify({
  version: 3,
  routes: [
    ...rules.map((r) => ({ src: `^${r.source}$`, headers: Object.fromEntries(r.headers.map((h) => [h.key, h.value])), continue: true })),
    { handle: 'filesystem' },
    // A page left open over an update asks for files that are gone.
    { src: '^/assets/.*$', status: 404, headers: { 'Cache-Control': 'no-store' } },
    { src: '^/.*$', dest: '/app' },
  ],
}, null, 2));
console.log(`Ready in ${OUT}`);
