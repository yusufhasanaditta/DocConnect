import { fileURLToPath } from 'node:url';
import { openDb, type Db } from './db.ts';
import { createRemote } from './hrana.ts';
import { openShared } from './remoteDb.ts';

/** For commands run by hand: works on the live database when its address is in
 *  the settings, and on the file on this computer otherwise. */
export const placeOfDb = () => {
  const { TURSO_DATABASE_URL: url, DATABASE } = process.env;
  return url ? `live database (${new URL(url.replace(/^libsql:/i, 'https:')).host})` : `file ${DATABASE ?? 'server/data/docconnect.db'}`;
};
export const withDb = async <T>(work: (db: Db) => T | Promise<T>): Promise<T> => {
  const { TURSO_DATABASE_URL: url, TURSO_AUTH_TOKEN: token = '', DATABASE, DEMO } = process.env;
  if (!url) {
    const db = openDb(DATABASE ?? fileURLToPath(new URL('./data/docconnect.db', import.meta.url)), DEMO === '1');
    try { return await work(db); } finally { db.close(); }
  }
  for (let n = 0; n < 4; n++) {
    const copy = await openShared(createRemote(url, token), DEMO === '1');
    try {
      copy.record();
      const out = await work(copy.db);
      if (await copy.commit()) return out;
    } finally { copy.close(); }
  }
  throw new Error('The live database was too busy. Nothing was changed. Try again.');
};
