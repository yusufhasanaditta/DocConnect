import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

/** Finds pictures in the source without a description, for the SEO page of the
 *  admin console. An empty alt is right for a picture that only decorates. */
const src = fileURLToPath(new URL('../src/', import.meta.url));
const files = readdirSync(src, { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.tsx')).sort();
const problems: { file: string; line: number }[] = [];
let checked = 0;
for (const name of files) {
  const text = readFileSync(src + name, 'utf8');
  for (const m of text.matchAll(/<img\b(?:[^>{]|\{(?:[^{}]|\{[^{}]*\})*\})*>/g)) {
    checked++;
    if (!/\balt=/.test(m[0]) && !/\{\s*\.\.\./.test(m[0])) problems.push({ file: `src/${name.replaceAll('\\', '/')}`, line: text.slice(0, m.index).split('\n').length });
  }
}
writeFileSync(`${src}data/altReport.json`, `${JSON.stringify({ checked, problems }, null, 1)}\n`);
console.log(`${checked} pictures checked, ${problems.length} without a description`);
