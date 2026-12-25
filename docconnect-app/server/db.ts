import { createHash, randomBytes, randomUUID, scrypt, timingSafeEqual } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { promisify } from 'node:util';
import { freshen, seedState, upgrade, withoutSamples } from '../src/lib/careDemo.ts';
import type { Actor, CareState, Role } from '../src/lib/careTypes.ts';
import { siteTables } from './site/tables.ts';

const SESSION_MS = 30 * 86_400_000;
const derive = promisify(scrypt) as (password: string, salt: string, length: number) => Promise<Buffer>;
const digest = (token: string) => createHash('sha256').update(token).digest('hex');

interface UserRow { id: string; role: Role; name: string; salt: string; hash: string }

/** `bytes` is a whole database fetched from elsewhere, to go on from. */
export const openDb = (file: string, demo: boolean, bytes?: Uint8Array) => {
  if (file !== ':memory:') mkdirSync(dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  if (bytes) db.deserialize(bytes);
  db.exec(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, phone TEXT UNIQUE, role TEXT NOT NULL, name TEXT NOT NULL, salt TEXT NOT NULL, hash TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY, user_id TEXT NOT NULL, role TEXT NOT NULL, name TEXT NOT NULL, expires INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS files (id TEXT PRIMARY KEY, bytes BLOB NOT NULL);
    CREATE TABLE IF NOT EXISTS aliases (name TEXT PRIMARY KEY, user_id TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS lookups (key TEXT PRIMARY KEY, json TEXT NOT NULL, at INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS care (key TEXT PRIMARY KEY, json TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS otps (user_id TEXT PRIMARY KEY, hash TEXT NOT NULL, tries INTEGER NOT NULL, made INTEGER NOT NULL);
  `);
  siteTables(db);
  // Databases made before temporary passwords existed.
  if (!db.prepare("SELECT 1 FROM pragma_table_info('users') WHERE name = 'must_change'").get()) db.exec('ALTER TABLE users ADD COLUMN must_change INTEGER NOT NULL DEFAULT 0');
  db.prepare('DELETE FROM sessions WHERE expires < ?').run(Date.now());

  const putCare = db.prepare('INSERT INTO care (key, json) VALUES (?, ?) ON CONFLICT (key) DO UPDATE SET json = excluded.json');
  const stored = () => Object.fromEntries((db.prepare('SELECT key, json FROM care').all() as { key: string; json: string }[]).map((r) => [r.key, JSON.parse(r.json)])) as Partial<CareState>;
  const start = upgrade({ ...seedState(Date.now()), ...stored() });
  let state: CareState = demo ? freshen(start, Date.now()) : withoutSamples(start);

  /** Writes only the lists that changed, all together or not at all. */
  const save = (next: CareState, everything = false) => {
    db.exec('BEGIN');
    try {
      for (const key of Object.keys(next) as (keyof CareState)[]) {
        if (everything || next[key] !== state[key]) putCare.run(key, JSON.stringify(next[key]));
      }
      db.exec('COMMIT');
    } catch (e) {
      db.exec('ROLLBACK');
      throw e;
    }
    state = next;
  };
  save(state, true);

  const hashPassword = async (password: string, salt = randomBytes(16).toString('hex')) =>
    ({ salt, hash: (await derive(password, salt, 64)).toString('hex') });

  return {
    /** For the parts of the site that keep tables of their own. */
    sql: db,
    /** After rows were changed from outside, by another server's work. */
    reload: () => { state = { ...state, ...stored() }; },
    getState: () => state,
    save,
    /** A second name the same person can sign in with. */
    addAlias: async (userId: string, name: string) => db.prepare('INSERT OR IGNORE INTO aliases (name, user_id) VALUES (?, ?)').run(name, userId).changes > 0,
    idByPhone: (phone: string) => (db.prepare("SELECT id FROM users WHERE phone = ? AND role = 'patient'").get(phone) as { id: string } | undefined)?.id,
    /** Public facts fetched from elsewhere, kept so they are not asked for twice. */
    getLookup: (key: string) => db.prepare('SELECT json, at FROM lookups WHERE key = ?').get(key) as { json: string; at: number } | undefined,
    putLookup: (key: string, value: unknown) => { db.prepare('INSERT INTO lookups (key, json, at) VALUES (?, ?, ?) ON CONFLICT (key) DO UPDATE SET json = excluded.json, at = excluded.at').run(key, JSON.stringify(value), Date.now()); },
    putFile: (id: string, bytes: Uint8Array) => { db.prepare('INSERT INTO files (id, bytes) VALUES (?, ?)').run(id, bytes); },
    getFile: (id: string) => (db.prepare('SELECT bytes FROM files WHERE id = ?').get(id) as { bytes: Uint8Array } | undefined)?.bytes,
    /** Undefined when the phone number already has an account. */
    addUser: async (phone: string, password: string, name: string, role: Role, id: string = randomUUID(), isTemporary = false): Promise<Actor | undefined> => {
      const { salt, hash } = await hashPassword(password);
      const added = db.prepare('INSERT OR IGNORE INTO users (id, phone, role, name, salt, hash, must_change) VALUES (?, ?, ?, ?, ?, ?, ?)').run(id, phone, role, name, salt, hash, isTemporary ? 1 : 0);
      return added.changes ? { id, role, name } : undefined;
    },
    /** The account behind a number or a sign-in name, without its secrets. */
    findUser: (name: string) => db.prepare('SELECT id, role, name, phone FROM users WHERE phone = ?1 OR id = (SELECT user_id FROM aliases WHERE name = ?1)').get(name) as (Actor & { phone: string }) | undefined,
    userById: (id: string) => db.prepare('SELECT id, role, name, phone FROM users WHERE id = ?').get(id) as (Actor & { phone: string }) | undefined,
    mustChange: (id: string) => Boolean((db.prepare('SELECT must_change AS m FROM users WHERE id = ?').get(id) as { m: number } | undefined)?.m),
    /** Signs the person out everywhere, so an old password opens nothing. */
    setPassword: async (id: string, password: string, isTemporary: boolean) => {
      const { salt, hash } = await hashPassword(password);
      db.prepare('UPDATE users SET salt = ?, hash = ?, must_change = ? WHERE id = ?').run(salt, hash, isTemporary ? 1 : 0, id);
      db.prepare('DELETE FROM sessions WHERE user_id = ?').run(id);
      db.prepare('DELETE FROM otps WHERE user_id = ?').run(id);
    },
    isPassword: async (id: string, password: string) => {
      const user = db.prepare('SELECT salt, hash FROM users WHERE id = ?').get(id) as { salt: string; hash: string } | undefined;
      return Boolean(user) && timingSafeEqual(Buffer.from((await hashPassword(password, user!.salt)).hash), Buffer.from(user!.hash));
    },
    /** False while the last code is too fresh to ask for another. */
    putOtp: (userId: string, code: string, waitMs: number) => {
      const old = db.prepare('SELECT made FROM otps WHERE user_id = ?').get(userId) as { made: number } | undefined;
      if (old && Date.now() - old.made < waitMs) return false;
      db.prepare('INSERT INTO otps (user_id, hash, tries, made) VALUES (?1, ?2, 0, ?3) ON CONFLICT (user_id) DO UPDATE SET hash = ?2, tries = 0, made = ?3').run(userId, digest(`${userId}:${code}`), Date.now());
      return true;
    },
    /** Each wrong guess is counted; too many, or too late, and the code is dead. */
    takeOtp: (userId: string, code: string, maxTries: number, lifeMs: number) => {
      const row = db.prepare('SELECT hash, tries, made FROM otps WHERE user_id = ?').get(userId) as { hash: string; tries: number; made: number } | undefined;
      if (!row || row.tries >= maxTries || Date.now() - row.made > lifeMs) return false;
      if (timingSafeEqual(Buffer.from(row.hash), Buffer.from(digest(`${userId}:${code}`)))) { db.prepare('DELETE FROM otps WHERE user_id = ?').run(userId); return true; }
      db.prepare('UPDATE otps SET tries = tries + 1 WHERE user_id = ?').run(userId);
      return false;
    },
    checkUser: async (phone: string, password: string): Promise<Actor | undefined> => {
      const user = db.prepare('SELECT id, role, name, salt, hash FROM users WHERE phone = ?1 OR id = (SELECT user_id FROM aliases WHERE name = ?1)').get(phone) as UserRow | undefined;
      // Same work for an unknown number, so timing does not reveal who has an account.
      const { hash } = await hashPassword(password, user?.salt ?? 'no-such-user');
      return user && timingSafeEqual(Buffer.from(hash), Buffer.from(user.hash)) ? { id: user.id, role: user.role, name: user.name } : undefined;
    },
    openSession: (user: Actor) => {
      const token = randomBytes(32).toString('base64url');
      db.prepare('INSERT INTO sessions (token, user_id, role, name, expires) VALUES (?, ?, ?, ?, ?)')
        .run(digest(token), user.id, user.role, user.name, Date.now() + SESSION_MS);
      return { token, maxAge: SESSION_MS / 1000 };
    },
    findSession: (token: string): Actor | undefined => {
      const row = db.prepare('SELECT user_id AS id, role, name FROM sessions WHERE token = ? AND expires > ?').get(digest(token), Date.now()) as Actor | undefined;
      return row && { id: row.id, role: row.role, name: row.name };
    },
    closeSession: (token: string) => db.prepare('DELETE FROM sessions WHERE token = ?').run(digest(token)),
    close: () => db.close(),
  };
};
export type Db = ReturnType<typeof openDb>;
