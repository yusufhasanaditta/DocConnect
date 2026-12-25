import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import type { DatabaseSync } from 'node:sqlite';
import ALT from '../../src/data/altReport.json' with { type: 'json' };
import { CareError } from '../../src/lib/careEngine.ts';
import { DISTRICTS, SOURCES } from '../../src/lib/directory.ts';
import { NO_SEO, type SeoFields, type SeoPage, type SeoReport } from '../../src/lib/siteTypes.ts';
import type { Directory } from './directory.ts';
import type { Block, Item, Pages, PublicPage } from './pages.ts';
import { bump, versionOf } from './tables.ts';

/** Titles, sitemap, robots.txt, llms.txt and the readable copies of every
 *  public page. All of it is made from the same facts the page itself shows. */

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const DESK = /^\/(admin|app|auth|care|desk|drive|hospital|s|verify)(\/|$)/;
export const twinOf = (path: string) => (path === '/' ? '/index.md' : `${path}.md`);
const isoDay = (at: number) => new Date(at).toISOString().slice(0, 10);
const isHidden = (f: SeoFields) => /noindex/i.test(f.robots);
const TEXT_MAX = 20_000;
const ISSUES_MAX = 200;
const PER_PAGE = 50;

const itemHtml = (x: Item) => (x.href ? `<a href="${esc(x.href)}">${esc(x.text)}</a>` : esc(x.text));
const blockHtml = (b: Block) => `${b.h ? `<h2>${esc(b.h)}</h2>` : ''}${b.p ? `<p>${esc(b.p)}</p>` : ''}${b.facts ? `<dl>${b.facts.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${itemHtml(v)}</dd>`).join('')}</dl>` : ''}${b.list ? `<ul>${b.list.map((x) => `<li>${itemHtml(x)}</li>`).join('')}</ul>` : ''}`;
const bodyHtml = (p: PublicPage) => `<main class="plain-page"><p><a href="/">DocConnect</a></p><h1>${esc(p.name === 'Home' ? 'DocConnect' : p.name)}</h1>${p.blocks.map(blockHtml).join('')}${p.sources.length ? `<p>Source: ${p.sources.map(itemHtml).join(', ')}</p>` : ''}</main>`;

/** Names come from outside, so nothing in them may turn into markup. */
const mdText = (s: string) => s.replace(/[\\[\]<>*_`|]/g, (c) => `\\${c}`);
const twinMd = (p: PublicPage, f: SeoFields, site: string) => {
  const item = (x: Item) => (x.href ? `[${mdText(x.text)}](${x.href.startsWith('/') ? site + x.href : x.href})` : mdText(x.text));
  const block = (b: Block) => [b.h && `## ${mdText(b.h)}`, b.p && mdText(b.p), b.facts?.map(([k, v]) => `- ${mdText(k)}: ${item(v)}`).join('\n'), b.list?.map((x) => `- ${item(x)}`).join('\n')].filter(Boolean).join('\n\n');
  return [`# ${mdText(p.name === 'Home' ? 'DocConnect' : p.name)}`, `> ${mdText(f.description)}`, ...p.blocks.map(block), p.sources.length ? `Source: ${p.sources.map(item).join(', ')}` : '', `Page: ${f.canonical}`].filter(Boolean).join('\n\n').concat('\n');
};

const line = (v: unknown, max: number): string => { const s = typeof v === 'string' ? v.trim().replace(/\s+/g, ' ') : ''; if (s.length > max) throw new CareError('invalid'); return s; };
const link = (v: unknown, site: string): string => { const s = line(v, 300); if (!s) return ''; if (/^\/[^/]/.test(s)) return site + s; if (URL.canParse(s) && new URL(s).protocol === 'https:') return s; throw new CareError('invalid'); };

export const createSeo = (sql: DatabaseSync, directory: Directory, pages: Pages, site: string, root: string) => {
  const own = (path: string): SeoFields => { const row = sql.prepare('SELECT json FROM seo_pages WHERE path = ?').get(path) as { json: string } | undefined; return row ? { ...NO_SEO, ...(JSON.parse(row.json) as Partial<SeoFields>) } : NO_SEO; };
  const textOf = (key: string) => sql.prepare('SELECT text, at FROM site_texts WHERE key = ?').get(key) as { text: string; at: number } | undefined;
  const setText = (key: string, text: string, now: number) => { if (text) sql.prepare('INSERT INTO site_texts (key, text, at) VALUES (?, ?, ?) ON CONFLICT (key) DO UPDATE SET text = excluded.text, at = excluded.at').run(key, text, now); else sql.prepare('DELETE FROM site_texts WHERE key = ?').run(key); };
  const used = (p: PublicPage, o: SeoFields): SeoFields => ({
    title: o.title ? (o.titleBn ? `${o.title} | ${o.titleBn}` : o.title) : o.titleBn ? `${p.title} | ${o.titleBn}` : p.title, titleBn: o.titleBn, description: o.description || p.description, keywords: o.keywords || p.keywords,
    canonical: o.canonical || `${site}${p.path}`, robots: o.robots || 'index, follow', image: o.image || `${site}/icons/icon-512.png`,
  });

  let shellCopy: { at: number; text: string } | undefined;
  /** The built page, with the parts that are written per page taken out. */
  const shell = () => {
    const file = join(root, 'index.html');
    if (!existsSync(file)) return undefined;
    const at = statSync(file).mtimeMs;
    if (shellCopy?.at !== at) shellCopy = { at, text: readFileSync(file, 'utf8') };
    return shellCopy.text;
  };
  const withHead = (html: string, title: string, head: string, body: string) => html
    .replace(/<title>[\s\S]*?<\/title>/, () => `<title>${esc(title)}</title>`).replace(/\s*<meta name="description"[^>]*>/, '')
    .replace('</head>', () => `${head}\n  </head>`).replace('<div id="root"></div>', () => `<div id="root">${body}</div>`);
  const headOf = (p: PublicPage, f: SeoFields) => [
    `<meta name="description" content="${esc(f.description)}" />`, `<meta name="keywords" content="${esc(f.keywords)}" />`, `<meta name="robots" content="${esc(f.robots)}" />`, `<link rel="canonical" href="${esc(f.canonical)}" />`,
    `<link rel="alternate" type="text/markdown" href="${esc(site + twinOf(p.path))}" />`,
    `<meta property="og:type" content="website" />`, `<meta property="og:site_name" content="DocConnect" />`, `<meta property="og:title" content="${esc(f.title)}" />`, `<meta property="og:description" content="${esc(f.description)}" />`, `<meta property="og:url" content="${esc(f.canonical)}" />`, `<meta property="og:image" content="${esc(f.image)}" />`,
    `<meta property="og:locale" content="en_GB" />`, `<meta property="og:locale:alternate" content="bn_BD" />`, `<meta name="twitter:card" content="summary" />`, `<meta name="twitter:title" content="${esc(f.title)}" />`, `<meta name="twitter:description" content="${esc(f.description)}" />`, `<meta name="twitter:image" content="${esc(f.image)}" />`,
    ...p.jsonLd.map((x) => `<script type="application/ld+json">${JSON.stringify(x).replaceAll('<', '\\u003c')}</script>`),
  ].map((x) => `    ${x}`).join('\n');

  /** An answer for a browser or a crawler that opened an address. */
  const page = (path: string): { status: number; html: string; isPrivate: boolean } | { goTo: string } | undefined => {
    const html = shell();
    if (!html) return undefined;
    const clean = path.length > 1 ? path.replace(/\/+$/, '') || '/' : path;
    const found = pages.find(clean);
    if (found && found.path !== path) return { goTo: found.path };
    if (!found) return { status: DESK.test(path) ? 200 : 404, isPrivate: true, html: html.replace('</head>', '    <meta name="robots" content="noindex" />\n  </head>') };
    const f = used(found, own(found.path));
    return { status: 200, isPrivate: isHidden(f), html: withHead(html, f.title, headOf(found, f), bodyHtml(found)) };
  };

  /* Everything that has to look at all pages is made once per change. */
  type Whole = { key: string; at: number; pages: SeoPage[]; updated: Map<string, number>; links: { from: string; to: string }[] };
  let whole: Whole | undefined;
  const keyNow = () => `${versionOf(sql, 'directory')}.${versionOf(sql, 'seo')}`;
  const build = (): Whole => {
    const mine = new Map((sql.prepare('SELECT path, json FROM seo_pages').all() as { path: string; json: string }[]).map((r) => [r.path, { ...NO_SEO, ...(JSON.parse(r.json) as Partial<SeoFields>) }]));
    const paths = pages.paths();
    const known = new Set(paths);
    const list: SeoPage[] = [];
    const updated = new Map<string, number>();
    const links: Whole['links'] = [];
    for (const path of paths) {
      const p = pages.find(path);
      if (!p) { links.push({ from: '/sitemap.xml', to: path }); continue; }
      const o = mine.get(path) ?? NO_SEO;
      const f = used(p, o);
      const issues = [
        ...(f.title.length > 110 ? ['long-title'] : f.title.length < 15 ? ['short-title'] : []), ...(!f.description ? ['no-description'] : f.description.length < 50 ? ['short-description'] : f.description.length > 170 ? ['long-description'] : []),
        ...(p.jsonLd.length ? [] : ['no-schema']), ...(isHidden(f) ? ['hidden'] : []), ...(f.canonical === `${site}${path}` ? [] : ['other-canonical']),
      ];
      list.push({ path, name: p.name, group: p.group, own: o, used: f, types: p.types, issues, twin: 'exists' });
      updated.set(path, p.updated);
      for (const b of p.blocks) for (const x of [...(b.list ?? []), ...(b.facts ?? []).map(([, v]) => v)]) if (x.href?.startsWith('/')) { const to = x.href.split(/[?#]/)[0]; if (!known.has(to)) links.push({ from: path, to }); }
    }
    const times = new Map<string, number>();
    for (const x of list) times.set(x.used.title, (times.get(x.used.title) ?? 0) + 1);
    for (const x of list) if (times.get(x.used.title)! > 1) x.issues.push('same-title');
    return { key: keyNow(), at: Date.now(), pages: list, updated, links };
  };
  const all = (isAgain = false) => { if (isAgain || whole?.key !== keyNow()) whole = build(); return whole!; };

  const sitemap = () => {
    const w = all();
    const rows = w.pages.filter((x) => !isHidden(x.used) && x.used.canonical === `${site}${x.path}`).map((x) => `  <url><loc>${esc(site + encodeURI(x.path))}</loc>${w.updated.get(x.path) ? `<lastmod>${isoDay(w.updated.get(x.path)!)}</lastmod>` : ''}</url>`);
    return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows.join('\n')}\n</urlset>\n`;
  };
  const baseRobots = () => ['User-agent: *', 'Allow: /', ...['/admin', '/api/', '/app', '/auth', '/care', '/desk', '/drive', '/hospital', '/s$', '/s?', '/verify'].map((x) => `Disallow: ${x}`)].join('\n');
  const robots = () => { const text = textOf('robots')?.text ?? baseRobots(); return `${text.trim()}${/^sitemap:/im.test(text) ? '' : `\n\nSitemap: ${site}/sitemap.xml`}\n`; };
  const baseLlms = () => {
    const [list, doctors] = [directory.visible(), directory.visibleDoctors()];
    const main = ['/', '/nearby', '/places', '/download', '/faq', '/claim'].flatMap((x) => { const p = pages.find(x); return p ? [`- [${p.name}](${site}${twinOf(x)}): ${used(p, own(x)).description}`] : []; });
    return `# DocConnect\n\n> One system for patients, doctors, clinics, labs, pharmacies and ambulances in Bangladesh, in Bangla and English, with a public directory of health facilities in all ${DISTRICTS.length} districts.\n\nThe directory holds ${list.length} places and ${doctors.length} doctors from open public sources. It is not complete. An entry marked unverified was not checked by phone, and an entry marked unclaimed is not run by its owner on DocConnect. In an emergency in Bangladesh, call 999.\n\nEvery public page has a Markdown copy at the same address with .md at the end. The copy holds the same facts as the page.\n\n## Pages\n\n${main.join('\n')}\n\n## Places by district\n\n${DISTRICTS.map((d) => { const p = pages.find(`/places/${pages.slugOf(d)}`)!; return `- [${d}](${site}${twinOf(p.path)}): ${p.description}`; }).join('\n')}\n\n## Sources\n\n${Object.entries(SOURCES).filter(([, x]) => x.url).map(([, x]) => `- [${x.name}](${x.url}): ${x.note}`).join('\n')}\n\n## Optional\n\n- [Sitemap](${site}/sitemap.xml): every public page, places and doctors included\n`;
  };
  const llms = () => textOf('llms')?.text ?? baseLlms();

  /** The plain files a crawler asks for by name, and the Markdown copies. */
  const file = (path: string): { type: string; text: string } | undefined => {
    if (path === '/robots.txt') return { type: 'text/plain; charset=utf-8', text: robots() };
    if (path === '/sitemap.xml') return { type: 'application/xml; charset=utf-8', text: sitemap() };
    if (path === '/llms.txt') return { type: 'text/plain; charset=utf-8', text: llms() };
    if (!path.endsWith('.md')) return undefined;
    const p = pages.find(path === '/index.md' ? '/' : path.slice(0, -3));
    if (!p) return undefined;
    const f = used(p, own(p.path));
    return isHidden(f) ? undefined : { type: 'text/markdown; charset=utf-8', text: twinMd(p, f, site) };
  };

  const report = (ask: { group?: unknown; q?: unknown; page?: unknown; only?: unknown }): SeoReport => {
    const w = all();
    const q = line(ask.q, 80).toLowerCase();
    const found = w.pages.filter((x) => (!ask.group || x.group === ask.group) && (ask.only !== 'issues' || x.issues.length) && (ask.only !== 'own' || x.own !== NO_SEO) && (!q || `${x.name} ${x.path} ${x.used.title}`.toLowerCase().includes(q)));
    const at = Math.max(0, Math.min(Math.floor(Number(ask.page) || 0), Math.floor(Math.max(0, found.length - 1) / PER_PAGE)));
    const schema = new Map<string, number>();
    for (const x of w.pages) for (const t of x.types) schema.set(t, (schema.get(t) ?? 0) + 1);
    const count = (g: SeoPage['group']) => w.pages.filter((x) => x.group === g).length;
    const problems = w.pages.flatMap((x) => x.issues.map((issue) => ({ path: x.path, issue })));
    const kinds = Map.groupBy(problems, (x) => x.issue);
    return {
      siteUrl: site, pages: found.slice(at * PER_PAGE, (at + 1) * PER_PAGE), found: found.length, counts: { page: count('page'), district: count('district'), place: count('place'), doctor: count('doctor') }, indexed: w.pages.filter((x) => !isHidden(x.used)).length,
      sitemap: { urls: w.pages.filter((x) => !isHidden(x.used) && x.used.canonical === `${site}${x.path}`).length, at: w.at, isStale: false }, robots: { text: robots(), isOwn: Boolean(textOf('robots')) }, llms: { text: llms(), isOwn: Boolean(textOf('llms')) },
      schema: [...schema].map(([type, n]) => ({ type, pages: n })).sort((a, b) => b.pages - a.pages), broken: w.links.slice(0, ISSUES_MAX), missing: problems.slice(0, ISSUES_MAX), issueCounts: [...kinds].map(([issue, l]) => ({ issue, n: l.length })), images: ALT, search: { connected: false },
    };
  };
  const save = (path: unknown, f: Record<string, unknown>, now: number) => {
    const p = pages.find(String(path));
    if (!p) throw new CareError('not_found');
    const robotsText = line(f.robots, 80).toLowerCase();
    if (robotsText && !/^(index|noindex|follow|nofollow|noarchive|nosnippet|max-[a-z-]+:-?\w+)(\s*,\s*(index|noindex|follow|nofollow|noarchive|nosnippet|max-[a-z-]+:-?\w+))*$/.test(robotsText)) throw new CareError('invalid');
    const next: SeoFields = { title: line(f.title, 120), titleBn: line(f.titleBn, 120), description: line(f.description, 320), keywords: line(f.keywords, 300), canonical: link(f.canonical, site), robots: robotsText, image: link(f.image, site) };
    if (Object.values(next).some(Boolean)) sql.prepare('INSERT INTO seo_pages (path, json, at) VALUES (?, ?, ?) ON CONFLICT (path) DO UPDATE SET json = excluded.json, at = excluded.at').run(p.path, JSON.stringify(next), now);
    else sql.prepare('DELETE FROM seo_pages WHERE path = ?').run(p.path);
    bump(sql, 'seo');
    return p.path;
  };
  const saveText = (key: unknown, text: unknown, now: number) => {
    if ((key !== 'robots' && key !== 'llms') || typeof text !== 'string' || text.length > TEXT_MAX) throw new CareError('invalid');
    const clean = text.replaceAll('\r\n', '\n').trim();
    // A line robots do not know is skipped by them without a word.
    if (key === 'robots' && clean && clean.split('\n').some((x) => x.trim() && !/^\s*(#|(user-agent|allow|disallow|sitemap|crawl-delay)\s*:)/i.test(x))) throw new CareError('invalid');
    setText(key, clean && `${clean}\n`, now);
    return key;
  };
  return { page, file, report, save, saveText, rebuild: () => { all(true); } };
};
export type Seo = ReturnType<typeof createSeo>;
