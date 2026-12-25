import type { DatabaseSync } from 'node:sqlite';

/** Everything the site itself keeps: the directory, claims, subscriptions,
 *  counters and page texts. It is separate from the care records, and every
 *  table has a primary key so changes can travel between servers. */
export const siteTables = (sql: DatabaseSync) => sql.exec(`
  CREATE TABLE IF NOT EXISTS listings (
    id TEXT PRIMARY KEY, slug TEXT NOT NULL, name TEXT NOT NULL, nameBn TEXT NOT NULL, type TEXT NOT NULL, kind TEXT NOT NULL, focus TEXT NOT NULL, district TEXT NOT NULL, upazila TEXT NOT NULL, address TEXT NOT NULL,
    lat REAL NOT NULL, lng REAL NOT NULL, phones TEXT NOT NULL, phoneSource TEXT NOT NULL, website TEXT NOT NULL, hours TEXT NOT NULL, isPublic INTEGER NOT NULL, hasEmergency INTEGER NOT NULL,
    source TEXT NOT NULL, sourceUrl TEXT NOT NULL, collected TEXT NOT NULL, status TEXT NOT NULL, claimedBy TEXT NOT NULL, isHidden INTEGER NOT NULL, updated INTEGER NOT NULL, edited TEXT NOT NULL);
  CREATE INDEX IF NOT EXISTS listings_slug ON listings (slug);
  CREATE INDEX IF NOT EXISTS listings_district ON listings (district, type);
  CREATE TABLE IF NOT EXISTS directory_doctors (
    id TEXT PRIMARY KEY, slug TEXT NOT NULL, name TEXT NOT NULL, nameBn TEXT NOT NULL, specialty TEXT NOT NULL, department TEXT NOT NULL, post TEXT NOT NULL, degrees TEXT NOT NULL, bmdc TEXT NOT NULL, places TEXT NOT NULL,
    source TEXT NOT NULL, sourceUrl TEXT NOT NULL, collected TEXT NOT NULL, status TEXT NOT NULL, claimedBy TEXT NOT NULL, isHidden INTEGER NOT NULL, updated INTEGER NOT NULL, edited TEXT NOT NULL);
  CREATE INDEX IF NOT EXISTS doctors_slug ON directory_doctors (slug);
  CREATE TABLE IF NOT EXISTS gone (id TEXT PRIMARY KEY, slug TEXT NOT NULL, intoId TEXT NOT NULL, at INTEGER NOT NULL);
  CREATE TABLE IF NOT EXISTS imports (id TEXT PRIMARY KEY, at INTEGER NOT NULL, json TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS claims (id TEXT PRIMARY KEY, at INTEGER NOT NULL, status TEXT NOT NULL, targetId TEXT NOT NULL, json TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS decisions (id TEXT PRIMARY KEY, status TEXT NOT NULL, reason TEXT NOT NULL, who TEXT NOT NULL, at INTEGER NOT NULL);
  CREATE TABLE IF NOT EXISTS subs (orgId TEXT PRIMARY KEY, starts TEXT NOT NULL, ends TEXT NOT NULL, state TEXT NOT NULL, pausedOn TEXT NOT NULL, autoRenew INTEGER NOT NULL, note TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS sub_payments (id TEXT PRIMARY KEY, orgId TEXT NOT NULL, amount INTEGER NOT NULL, method TEXT NOT NULL, txn TEXT NOT NULL, paidOn TEXT NOT NULL, months INTEGER NOT NULL, plan TEXT NOT NULL, modules TEXT NOT NULL, who TEXT NOT NULL, at INTEGER NOT NULL, isSample INTEGER NOT NULL);
  CREATE TABLE IF NOT EXISTS hits (day TEXT NOT NULL, kind TEXT NOT NULL, key TEXT NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (day, kind, key));
  CREATE TABLE IF NOT EXISTS live (tab TEXT PRIMARY KEY, at INTEGER NOT NULL);
  CREATE TABLE IF NOT EXISTS seo_pages (path TEXT PRIMARY KEY, json TEXT NOT NULL, at INTEGER NOT NULL);
  CREATE TABLE IF NOT EXISTS site_texts (key TEXT PRIMARY KEY, text TEXT NOT NULL, at INTEGER NOT NULL);
  CREATE TABLE IF NOT EXISTS versions (key TEXT PRIMARY KEY, n INTEGER NOT NULL);
`);

/** Goes up with every change, so a kept copy knows when it is old. */
export const versionOf = (sql: DatabaseSync, key: string) => (sql.prepare('SELECT n FROM versions WHERE key = ?').get(key) as { n: number } | undefined)?.n ?? 0;
export const bump = (sql: DatabaseSync, key: string) => { sql.prepare('INSERT INTO versions (key, n) VALUES (?, 1) ON CONFLICT (key) DO UPDATE SET n = n + 1').run(key); };

/** All of it or none of it. */
export const together = <T>(sql: DatabaseSync, work: () => T): T => {
  sql.exec('BEGIN');
  try { const out = work(); sql.exec('COMMIT'); return out; } catch (e) { sql.exec('ROLLBACK'); throw e; }
};
