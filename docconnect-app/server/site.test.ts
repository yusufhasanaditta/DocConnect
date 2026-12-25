import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { plusDays } from '../src/lib/careSlots.ts';
import type { Role } from '../src/lib/careTypes.ts';
import { DISTRICTS, cleanPhone, pack, unpack, type DirectoryFile, type ListingSeed } from '../src/lib/directory.ts';
import { cleanHit, seenIn } from '../src/lib/hits.ts';
import type { AppsReport, ClaimDone, DirectoryAdmin, SeoReport, SubRow, TrafficReport } from '../src/lib/siteTypes.ts';
import { NO_TERM, paidUntil, plusMonths, statusOf, subTotals } from '../src/lib/subRules.ts';
import { createApp } from './app.ts';
import { openDb } from './db.ts';
import { collectedFile } from './site/directory.ts';
import { today } from './testKit.ts';

const SITE = 'https://docconnect.example';
const root = mkdtempSync(join(tmpdir(), 'dc-site-'));
writeFileSync(join(root, 'index.html'), '<!doctype html><html lang="en"><head><title>App</title><meta name="description" content="x" /></head><body><div id="root"></div></body></html>');
const seed = (id: string, name: string, more: Partial<ListingSeed> = {}): ListingSeed => ({ id, slug: id, name, nameBn: '', type: 'hospital', kind: 'general', focus: [], district: 'Sylhet', upazila: 'Sylhet Sadar', address: 'Zindabazar', lat: 24.9, lng: 91.87, phones: [], phoneSource: 'none', website: '', hours: '', isPublic: false, hasEmergency: false, source: 'osm', sourceUrl: `https://www.openstreetmap.org/node/${id.slice(1)}`, collected: '2026-12-25', ...more });
const doctor = (id: string, name: string, places: string[]) => ({ id, slug: id, name, nameBn: '', specialty: 'heart', department: 'Cardiology', post: 'Professor', degrees: '', bmdc: '', places, source: 'bmu', sourceUrl: 'https://www.bmu.ac.bd', collected: '2026-12-25' });
const FILE = (): DirectoryFile => pack([
  seed('n1', 'Surma General Hospital', { phones: ['01711000001'], phoneSource: 'map', nameBn: 'সুরমা জেনারেল হাসপাতাল' }), seed('n2', 'Tooth <b>Care</b>', { type: 'dental', kind: 'clinic' }), seed('n3', 'Kushiyara Clinic', { type: 'clinic', kind: 'clinic', district: 'Dhaka', lat: 23.75, lng: 90.38 }),
  seed('n4', 'Twin Health Centre', { lat: 24.91 }), seed('n5', 'Twin Health Centre', { lat: 24.93, phones: ['01711000005'], phoneSource: 'map' }), seed('n6', 'Doctor Home', { type: 'clinic', kind: 'clinic' }),
], [doctor('d1', 'Dr. Test Heart', ['n1']), doctor('d2', 'Dr. Second Heart', ['n1'])], '2026-12-25');

const db = openDb(':memory:', true);
const server = createApp(db, { demo: true, dist: root, secureCookies: false, siteUrl: SITE, trustProxy: true });
let base = '';
before(async () => { server.site.directory.load(FILE(), 'test', Date.now()); await new Promise<void>((done) => { server.listen(0, '127.0.0.1', done); }); base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`; });
after(() => { server.closeAllConnections(); server.close(); db.close(); rmSync(root, { recursive: true, force: true }); });

let visitor = 0;
const send = async (path: string, body?: unknown, headers: Record<string, string> = {}) => {
  const res = await fetch(`${base}${path}`, { method: body === undefined ? 'GET' : 'POST', redirect: 'manual', headers: { 'user-agent': 'Mozilla/5.0 (Linux; Android 15) Chrome/140 Mobile', 'x-forwarded-for': `10.0.0.${++visitor % 250}`, ...headers }, body: body === undefined ? undefined : JSON.stringify(body) });
  const text = await res.text();
  return { status: res.status, headers: res.headers, text, body: res.headers.get('content-type')?.includes('json') ? JSON.parse(text) : undefined };
};
const enter = async (side: Role, as?: string) => {
  const cookie = (await send('/api/demo', { as }, { 'x-side': side })).headers.get('set-cookie')!.split(';')[0];
  return (path: string, body?: unknown) => send(`/api/${path}`, body, { 'x-side': side, cookie });
};
const boss = async () => { const ask = await enter('super'); return async <T>(body: object, status = 200) => { const r = await ask('site', body); assert.equal(r.status, status, `${JSON.stringify(body)}: ${r.text.slice(0, 120)}`); return r.body as T; }; };
const tab = 'abcdef123456';

test('the collected file is sound and holds no invented fields', () => {
  const { places, doctors } = unpack(collectedFile());
  assert.ok(places.length > 3000 && doctors.length > 500);
  assert.equal(new Set(places.map((x) => x.id)).size, places.length);
  assert.equal(new Set(places.map((x) => x.slug)).size, places.length);
  assert.equal(new Set(places.map((x) => x.district)).size, DISTRICTS.length);
  const ids = new Set(places.map((x) => x.id));
  for (const x of places) {
    assert.ok(x.sourceUrl && x.name && x.phones.every((p) => cleanPhone(p) === p), x.id);
    assert.equal(x.phoneSource === 'none', !x.phones.length, x.id);
    assert.ok(!x.isVerified && !x.isClaimed);
  }
  // The register refuses robots, so no number or degree can have come from it.
  for (const d of doctors) assert.ok(d.sourceUrl && !d.bmdc && !d.degrees && d.places.every((p) => ids.has(p)), d.id);
});

test('an import can be run again without doubling or undoing anything', () => {
  const d = server.site.directory;
  assert.deepEqual(d.load(FILE(), 'again', Date.now()).places, { added: 0, changed: 0, same: 6, skipped: 0 });
  d.edit('n3', { address: '12 New Road' }, Date.now(), 'admin');
  d.load(FILE(), 'third', Date.now());
  assert.equal(d.listing('n3').address, '12 New Road');
  const fresh = FILE();
  fresh.places.push(...pack([seed('n99', 'Surma General Hospital Ltd.', { phones: ['01711000001'], phoneSource: 'map' })], [], '').places);
  assert.equal(d.load(fresh, 'same place, other id', Date.now()).places.skipped, 1);
});

test('subscription dates, money and totals follow the calendar', () => {
  assert.equal(plusMonths('2026-01-31', 1), '2026-02-28');
  assert.deepEqual(paidUntil(NO_TERM('x'), '2026-01-31', 1), { starts: '2026-01-31', ends: '2026-02-27' });
  assert.deepEqual(paidUntil({ ...NO_TERM('x'), starts: '2026-01-01', ends: '2026-01-31' }, '2026-01-20', 1), { starts: '2026-01-01', ends: '2026-02-28' });
  assert.equal(statusOf(NO_TERM('x'), 0, '2026-01-01'), 'free');
  assert.equal(statusOf(NO_TERM('x'), 500, '2026-01-01'), 'unpaid');
  assert.equal(statusOf({ ...NO_TERM('x'), ends: '2026-01-01' }, 500, '2026-01-02'), 'expired');
});

test('payments, pauses and cancelling are kept and written down', async () => {
  const ask = await boss();
  const row = async () => (await ask<{ rows: SubRow[] }>({ type: 'subs' })).rows.find((x) => x.orgId === 'greenlife')!;
  assert.equal((await row()).status, 'unpaid');
  const pay = { type: 'sub.pay', orgId: 'greenlife', amount: 6000, months: 2, method: 'bkash', txn: 'TX12345', paidOn: today };
  await ask(pay);
  const paid = await row();
  assert.equal(paid.status, 'active');
  assert.equal(paid.monthly, 3000);
  assert.equal(paid.ends, plusDays(plusMonths(today, 2), -1));
  await ask(pay, 409);
  await ask({ ...pay, txn: '' }, 400);
  await ask({ ...pay, txn: 'TX999', paidOn: plusDays(today, 1) }, 400);
  await ask({ type: 'sub.pause', orgId: 'greenlife', reason: '' }, 400);
  await ask({ type: 'sub.pause', orgId: 'greenlife', reason: 'Building work' });
  assert.equal((await row()).status, 'paused');
  await ask({ type: 'sub.resume', orgId: 'greenlife' });
  await ask({ type: 'sub.extend', orgId: 'greenlife', days: 10, reason: 'A gift' });
  assert.equal((await row()).ends, plusDays(paid.ends, 10));
  const { rows } = await ask<{ rows: SubRow[] }>({ type: 'subs' });
  const sum = subTotals(rows, today);
  assert.deepEqual([sum.bought, sum.active, sum.today, sum.total, sum.mrr], [1, 1, 6000, 6000, 3000]);
  await ask({ type: 'sub.plan', orgId: 'greenlife', plan: 'clinic', modules: ['lab'] });
  assert.deepEqual((await row()).modules, ['lab']);
  await ask({ type: 'sub.cancel', orgId: 'greenlife', reason: 'Closed' });
  assert.equal((await row()).status, 'cancelled');
  const said = db.getState().audit.map((x) => x.what);
  for (const what of ['sub.pay', 'sub.pause', 'sub.resume', 'sub.extend', 'sub.plan', 'sub.cancel']) assert.ok(said.includes(what), what);
});

test('only the site admin reaches the site console', async () => {
  for (const [side, as] of [['patient'], ['doctor'], ['hospital'], ['staff', 'seed-s-rina']] as [Role, string?][]) for (const type of ['subs', 'apps', 'directory', 'seo', 'site.traffic', 'directory.import', 'sub.pay']) assert.equal((await (await enter(side, as))('site', { type })).status, 403, `${side} ${type}`);
  assert.equal((await send('/api/site', { type: 'subs' }, { 'x-side': 'super' })).status, 401);
});

test('visits are counted without knowing anybody', async () => {
  const ask = await boss();
  const view = { e: 'view', tab, page: '/place/surma', ref: 'www.google.com', isStart: true, gap: -1 };
  const before = (await ask<TrafficReport>({ type: 'site.traffic' })).today;
  assert.equal((await send('/api/public/hit', view, { 'x-vercel-ip-city': 'Cox%27s%20Bazar' })).status, 204);
  await send('/api/public/hit', { ...view, isStart: true, gap: 3 });
  await send('/api/public/hit', { e: 'get', tab, key: 'android', page: '/download', version: '1.0.0' });
  await send('/api/public/hit', { e: 'doctor', tab, key: 'd1' });
  for (const h of [{ dnt: '1' }, { 'sec-gpc': '1' }, { 'user-agent': 'Googlebot/2.1' }]) await send('/api/public/hit', view, h);
  assert.equal((await send('/api/public/hit', view, { 'sec-fetch-site': 'cross-site' })).status, 404);
  const r = await ask<TrafficReport>({ type: 'site.traffic' });
  assert.deepEqual(r.today, { visits: before.visits + 2, visitors: before.visitors + 2, fresh: before.fresh + 1 });
  assert.equal(r.live, 1);
  assert.deepEqual(r.sources, [{ key: 'google.com', name: 'google.com', n: 2 }]);
  assert.deepEqual(r.cities.map((x) => x.name), ["Cox's Bazar"]);
  assert.equal(r.days.at(-1)!.android, 1);
  assert.equal(r.doctors[0].name, 'Dr. Test Heart');
  const stored = JSON.stringify(db.sql.prepare('SELECT * FROM hits').all());
  for (const secret of [tab, '10.0.0.', 'Mozilla', 'surma']) assert.ok(!stored.includes(secret), secret);
});

test('a page address with an id in it is never stored', () => {
  assert.equal(cleanHit({ e: 'view', tab, page: '/admin/patients' }), undefined);
  assert.equal(cleanHit({ e: 'view', tab, page: '/s' }), undefined);
  const hit = cleanHit({ e: 'view', tab, page: '/care/doctor/abc', gap: 0 });
  assert.ok(hit?.e === 'view' && hit.page === '/care/search' && hit.gap === undefined);
  assert.equal(seenIn('2026-12-10', 3, '2026-12-08'), false);
  assert.equal(seenIn('2026-12-10', 2, '2026-12-08'), true);
});

test('a claim waits for a yes, then opens a real account that can edit its page', async () => {
  const ask = await boss();
  const form = { about: 'listing', slug: 'n1', name: 'Karim Owner', phone: '01811000001', role: 'Director', regNo: 'HSM-4455', note: '' };
  assert.equal((await send('/api/public/claim', { ...form, regNo: '' })).status, 400);
  assert.equal((await send('/api/public/claim', { ...form, slug: 'nothing' })).status, 404);
  assert.equal((await send('/api/public/claim', form)).status, 200);
  assert.equal((await send('/api/public/claim', form)).status, 409);
  assert.equal(server.site.directory.listing('n1').claimedBy, '');
  const row = (await ask<AppsReport>({ type: 'apps' })).list.find((x) => x.phone === form.phone)!;
  assert.deepEqual([row.status, row.kind, row.regNo], ['pending', 'hospital', 'HSM-4455']);
  await ask({ type: 'app.decide', id: row.id, yes: false }, 400);
  const done = (await ask<AppsReport & { done: ClaimDone }>({ type: 'app.decide', id: row.id, yes: true })).done;
  assert.ok(done.password && done.username.startsWith('admin@'));
  assert.equal(server.site.directory.listing('n1').status, 'verified');
  await ask({ type: 'app.decide', id: row.id, yes: true }, 409);
  const org = db.getState().orgs.find((o) => o.id === server.site.directory.listing('n1').claimedBy)!;
  assert.deepEqual([org.state, org.lat, org.lng], ['active', 24.9, 91.87]);
  const text = db.getState().sms.find((x) => x.to === form.phone && x.kind === 'login')!.text;
  assert.ok(!text.includes(done.password));

  const signIn = await send('/api/login', { user: done.username, password: done.password }, { 'x-side': 'staff' });
  const cookie = signIn.headers.get('set-cookie')!.split(';')[0];
  const own = { 'x-side': 'staff', cookie };
  assert.equal((await send('/api/listing', undefined, own)).status, 403);
  const changed = await send('/api/password', { password: 'an own long password' }, own);
  const mine = { 'x-side': 'staff', cookie: changed.headers.get('set-cookie')!.split(';')[0] };
  assert.equal((await send('/api/listing', undefined, mine)).body.listings.length, 1);
  assert.equal((await send('/api/listing', { id: 'n1', fields: { hours: '24 hours', phones: ['01711000009'], name: 'Best Hospital', district: 'Dhaka' } }, mine)).status, 200);
  const after = server.site.directory.listing('n1');
  assert.deepEqual([after.hours, after.phones, after.name, after.district], ['24 hours', ['01711000009'], 'Surma General Hospital', 'Sylhet']);
  assert.equal((await send('/api/listing', { id: 'n3', fields: { hours: 'x' } }, mine)).status, 403);
  assert.equal((await send('/api/public/claim', { ...form, phone: '01811000002' })).status, 409);
});

test('a refused claim changes nothing and says why; a removal hides the page', async () => {
  const ask = await boss();
  await send('/api/public/claim', { about: 'listing', slug: 'n3', name: 'Not Owner', phone: '01811000003', role: '', regNo: '0000', note: '' });
  const find = async (phone: string) => (await ask<AppsReport>({ type: 'apps' })).list.find((x) => x.phone === phone)!;
  await ask({ type: 'app.decide', id: (await find('01811000003')).id, yes: false, reason: 'The licence number is not real' });
  assert.equal((await find('01811000003')).reason, 'The licence number is not real');
  assert.equal(server.site.directory.listing('n3').claimedBy, '');
  assert.ok(db.getState().sms.some((x) => x.to === '01811000003' && x.kind === 'notice' && x.text.includes('licence number')));
  assert.equal((await send('/api/public/claim', { about: 'remove', kind: 'doctor', slug: 'd2', name: 'Second Heart', phone: '01811000004', note: 'Please take my page down' })).status, 200);
  await ask({ type: 'app.decide', id: (await find('01811000004')).id, yes: true });
  assert.equal((await send('/doctor/d2')).status, 404);
  const funnel = (await ask<AppsReport>({ type: 'apps' })).funnel.at(-1)!;
  assert.equal(funnel.month, today.slice(0, 7));
  assert.ok(funnel.applications >= 3 && funnel.paid >= 1);
});

test('a new clinic is approved or refused from the same queue', async () => {
  const ask = await boss();
  await send('/api/org', { name: 'Queue Clinic', kind: 'clinic', area: 'mirpur', regNo: 'C-778', owner: 'Queue Owner', phone: '01811000010', password: 'a long password' }, { 'x-side': 'staff' });
  const row = (await ask<AppsReport>({ type: 'apps' })).list.find((x) => x.title === 'Queue Clinic')!;
  assert.deepEqual([row.status, row.isSample], ['pending', false]);
  await ask({ type: 'app.decide', id: row.id, yes: false, reason: 'No such licence' });
  assert.equal((await ask<AppsReport>({ type: 'apps' })).list.find((x) => x.id === row.id)!.status, 'rejected');
  assert.equal(db.getState().orgs.find((o) => o.name === 'Queue Clinic')!.state, 'suspended');
  await ask({ type: 'app.decide', id: row.id, yes: true });
  assert.equal((await ask<AppsReport>({ type: 'apps' })).list.find((x) => x.id === row.id)!.status, 'approved');
  assert.equal((await send('/api/site', { type: 'apps.count' }, { 'x-side': 'super' })).status, 401);
});

test('the admin can add, join, hide and remove entries, and it stays that way', async () => {
  const ask = await boss();
  const all = await ask<DirectoryAdmin>({ type: 'directory' });
  assert.deepEqual(all.twins.map((x) => [...x].sort()), [['n4', 'n5']]);
  await ask({ type: 'listing.merge', keep: 'n4', drop: 'n5' });
  assert.deepEqual(server.site.directory.listing('n4').phones, ['01711000005']);
  const moved = await send('/place/n5');
  assert.deepEqual([moved.status, moved.headers.get('location')], [301, '/place/n4']);
  await ask({ type: 'listing.remove', ids: ['n6'], reason: 'Closed for good' });
  server.site.directory.load(FILE(), 'later', Date.now());
  assert.throws(() => server.site.directory.listing('n6'));
  assert.throws(() => server.site.directory.listing('n5'));
  await ask({ type: 'listing.save', fields: { name: 'New Hill Hospital', type: 'hospital', district: 'Rangamati', lat: 22.65, lng: 92.17, phones: '' } });
  await ask({ type: 'listing.save', fields: { name: 'Bad Phone', type: 'hospital', district: 'Rangamati', lat: 22.65, lng: 92.17, phones: '12345' } }, 400);
  await ask({ type: 'listing.save', id: 'n3', fields: { website: 'javascript:alert(1)' } }, 400);
  await ask({ type: 'listing.hide', ids: ['n4'] });
  assert.equal((await send('/place/n4')).status, 404);
  await ask({ type: 'listing.show', ids: ['n4'] });
  await ask({ type: 'listing.remove', ids: ['n1'], reason: 'Has an owner' }, 403);
});

test('a public page says the same to people, search engines and AI readers', async () => {
  const html = await send('/place/n1');
  assert.equal(html.status, 200);
  assert.match(html.text, /<title>Surma General Hospital \(সুরমা জেনারেল হাসপাতাল\), Sylhet Sadar, Sylhet \| DocConnect<\/title>/);
  assert.equal(html.text.match(/<meta name="description"/g)!.length, 1);
  assert.match(html.text, /rel="canonical" href="https:\/\/docconnect\.example\/place\/n1"/);
  const data = [...html.text.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
  assert.equal(data[0]['@type'], 'Hospital');
  assert.equal(data[0].telephone, '+8801711000009');
  const md = await send('/place/n1.md');
  assert.match(md.headers.get('content-type')!, /text\/markdown/);
  for (const fact of ['01711000009', '24 hours', 'Zindabazar', 'Dr. Test Heart', 'Verified.']) { assert.ok(html.text.includes(fact), fact); assert.ok(md.text.includes(fact), fact); }
  assert.ok(!html.text.includes('aggregateRating') && !html.text.includes('Karim Owner'));
  const odd = await send('/place/n2');
  assert.ok(odd.text.includes('Tooth &lt;b&gt;Care') && !odd.text.includes('<b>Care'));
  assert.equal(JSON.parse((await send('/doctor/d1')).text.match(/ld\+json">(.*?)<\/script>/)![1])['@type'], 'Physician');
  assert.equal(JSON.parse((await send('/faq')).text.match(/ld\+json">(.*?)<\/script>/)![1])['@type'], 'FAQPage');
});

test('private pages stay out of search, the sitemap and the copies', async () => {
  for (const path of ['/admin', '/care', '/app', '/desk/start', '/auth/identify']) {
    const r = await send(path);
    assert.equal(r.status, 200, path);
    assert.equal(r.headers.get('x-robots-tag'), 'noindex', path);
    assert.match(r.text, /name="robots" content="noindex"/);
  }
  assert.equal((await send('/place/none')).status, 404);
  const map = (await send('/sitemap.xml')).text;
  assert.ok(map.includes(`${SITE}/place/n1<`) && map.includes(`${SITE}/places/sylhet<`) && map.includes(`${SITE}/doctor/d1<`));
  assert.ok(!/\/(admin|care|app|desk)</.test(map) && !map.includes('/doctor/d2'));
  const robots = (await send('/robots.txt')).text;
  assert.ok(robots.includes('Disallow: /admin') && robots.includes(`Sitemap: ${SITE}/sitemap.xml`));
  const llms = (await send('/llms.txt')).text;
  assert.ok(llms.startsWith('# DocConnect') && llms.includes(`${SITE}/places/sylhet.md`) && !llms.includes('/admin'));
  assert.equal((await send('/places/sylhet.md')).status, 200);
  assert.notEqual((await send('/admin.md')).headers.get('content-type')?.includes('markdown'), true);
});

test('the admin can rewrite titles, robots.txt and llms.txt', async () => {
  const ask = await boss();
  const fields = { title: 'Best care in Sylhet town', titleBn: 'সিলেটের সেবা', description: 'A short text about one place in the north east of the country.', keywords: '', canonical: '', robots: '', image: '' };
  const r = await ask<SeoReport>({ type: 'seo.save', path: '/place/n1', fields, q: 'n1' });
  assert.equal(r.pages.find((x) => x.path === '/place/n1')!.own.title, fields.title);
  assert.ok((await send('/place/n1')).text.includes('<title>Best care in Sylhet town | সিলেটের সেবা</title>'));
  await ask({ type: 'seo.save', path: '/admin', fields }, 404);
  await ask({ type: 'seo.save', path: '/place/n2', fields: { ...fields, title: '', robots: 'noindex' } });
  assert.ok(!(await send('/sitemap.xml')).text.includes('/place/n2<'));
  assert.notEqual((await send('/place/n2.md')).headers.get('content-type')?.includes('markdown'), true);
  await ask({ type: 'seo.text', key: 'robots', text: 'hello robots' }, 400);
  await ask({ type: 'seo.text', key: 'robots', text: 'User-agent: *\nDisallow: /admin' });
  assert.ok((await send('/robots.txt')).text.includes(`Sitemap: ${SITE}/sitemap.xml`));
  await ask({ type: 'seo.text', key: 'llms', text: '# Mine' });
  assert.equal((await send('/llms.txt')).text, '# Mine\n');
  const back = await ask<SeoReport>({ type: 'seo.text', key: 'llms', text: '' });
  assert.equal(back.llms.isOwn, false);
  assert.deepEqual([back.broken, back.images.problems, back.search], [[], [], { connected: false }]);
});

test('the public list is packed, cached and holds nothing hidden', async () => {
  const r = await send('/api/public/places');
  const { places, doctors } = unpack(r.body as DirectoryFile);
  assert.ok(places.some((x) => x.id === 'n1' && x.isVerified && x.isClaimed) && !doctors.some((x) => x.id === 'd2'));
  assert.equal((await send('/api/public/places', undefined, { 'if-none-match': r.headers.get('etag')! })).status, 304);
  const one = unpack((await send('/api/public/one?path=/doctor/d1')).body as DirectoryFile);
  assert.deepEqual([one.doctors.length, one.places.map((x) => x.id)], [1, ['n1']]);
  assert.equal((await send('/api/public/one?path=/place/none')).status, 404);
});
