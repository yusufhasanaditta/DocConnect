import { fileURLToPath } from 'node:url';
import { createApp } from './app.ts';
import { openDb } from './db.ts';
import { dhakaDate } from '../src/lib/careSlots.ts';
import { providerFrom } from './sms.ts';

const here = (path: string) => fileURLToPath(new URL(path, import.meta.url));
const { PORT = '5300', HOST = '127.0.0.1', DATABASE = here('./data/docconnect.db'), DEMO, SECURE_COOKIES, SITE_URL, SMS_LANG } = process.env;

// DEMO=1 lets anyone in as the sample doctor or hospital. Never set it on a
// server that holds real people.
const demo = DEMO === '1';
const db = openDb(DATABASE, demo);
const server = createApp(db, { demo, dist: here('../dist'), secureCookies: SECURE_COOKIES === '1', sms: providerFrom(process.env), smsLang: SMS_LANG === 'en' ? 'en' : 'bn', siteUrl: SITE_URL ?? `http://${HOST}:${PORT}` });

// The first start fills the public directory. Later runs are the admin's choice.
if (server.site.directory.isEmpty()) {
  const run = server.site.importNow('First start');
  console.log(`Public directory: ${run.places.added} places and ${run.doctors.added} doctors added.`);
}
if (demo) server.site.subs.seedSamples(dhakaDate(Date.now()), Date.now());

server.listen(Number(PORT), HOST, () => {
  console.log(`DocConnect is running at http://${HOST}:${PORT}${demo ? '  (demo accounts on)' : ''}`);
});
const stop = () => { server.closeAllConnections(); server.close(() => { db.close(); process.exit(0); }); };
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
