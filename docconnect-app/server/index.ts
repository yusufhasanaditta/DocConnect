import { fileURLToPath } from 'node:url';
import { createApp } from './app.ts';
import { openDb } from './db.ts';
import { providerFrom } from './sms.ts';

const here = (path: string) => fileURLToPath(new URL(path, import.meta.url));
const { PORT = '5300', HOST = '127.0.0.1', DATABASE = here('./data/docconnect.db'), DEMO, SECURE_COOKIES, SITE_URL, SMS_LANG } = process.env;

// DEMO=1 lets anyone in as the sample doctor or hospital. Never set it on a
// server that holds real people.
const demo = DEMO === '1';
const db = openDb(DATABASE, demo);
const server = createApp(db, { demo, dist: here('../dist'), secureCookies: SECURE_COOKIES === '1', sms: providerFrom(process.env), smsLang: SMS_LANG === 'en' ? 'en' : 'bn', siteUrl: SITE_URL ?? `http://${HOST}:${PORT}` });

server.listen(Number(PORT), HOST, () => {
  console.log(`DocConnect is running at http://${HOST}:${PORT}${demo ? '  (demo accounts on)' : ''}`);
});
const stop = () => { server.closeAllConnections(); server.close(() => { db.close(); process.exit(0); }); };
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
