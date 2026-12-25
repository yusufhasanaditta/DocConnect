import { fileURLToPath } from 'node:url';
import { createRemote } from './hrana.ts';
import { createReadOnly, createShared } from './live.ts';
import { providerFrom } from './sms.ts';

/** What Vercel runs for every address that is not a file. */
const { TURSO_DATABASE_URL: url, TURSO_AUTH_TOKEN: token = '', DEMO, SITE_URL, VERCEL_PROJECT_PRODUCTION_URL: host, SMS_LANG } = process.env;
const options = {
  demo: DEMO === '1', dist: fileURLToPath(new URL('../dist', import.meta.url)), secureCookies: true,
  sms: providerFrom(process.env), smsLang: SMS_LANG === 'en' ? 'en' as const : 'bn' as const, smsPause: 500,
  siteUrl: (SITE_URL || (host ? `https://${host}` : 'http://localhost')).replace(/\/+$/, ''),
};
export default url ? createShared(createRemote(url, token), options) : createReadOnly(options);
