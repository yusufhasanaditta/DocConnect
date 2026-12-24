import { createHash, randomBytes, randomUUID, scrypt, timingSafeEqual } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { promisify } from 'node:util';
import { freshen, seedState, upgrade, withoutSamples } from '../src/lib/careDemo.ts';
import type { Actor, CareState, Role } from '../src/lib/careTypes.ts';

const SESSION_MS = 30 * 86_400_000;
const derive = promisify(scrypt) as (password: string, salt: string, length: number) => Promise<Buffer>;
const digest = (token: string) => createHash('sha256').update(token).digest('hex');

interface UserRow { id: string; role: Role; name: string; salt: string; hash: string }

export const openDb = (file: string, demo: boolean) => {
  if (file !== ':memory:') mkdirSync(dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, phone TEXT UNIQUE, role TEXT NOT NULL, name TEXT NOT NULL, salt TEXT NOT NULL, hash TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY, user_id TEXT NOT NULL, role TEXT NOT NULL, name TEXT NOT NULL, expires INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS files (id TEXT PRIMARY KEY, bytes BLOB NOT NULL);
    CREATE TABLE IF NOT EXISTS aliases (name TEXT PRIMARY KEY, user_id TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS lookups (key TEXT PRIMARY KEY, json TEXT NOT NULL, at INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS care (key TEXT PRIMARY KEY, json TEXT NOT NULL);
  `);
  db.prepare('DELETE FROM sessions WHERE expires < ?').run(Date.now());

  const putCare = db.prepare('INSERT INTO care (key, json) VALUES (?, ?) ON CONFLICT (key) DO UPDATE SET json = excluded.json');
  const rows = db.prepare('SELECT key, json FROM care').all() as { key: string; json: string }[];
  const stored = Object.fromEntries(rows.map((r) => [r.key, JSON.parse(r.json)])) as Partial<CareState>;
  const start = upgrade({ ...seedState(Date.now()), ...stored });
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
    getState: () => state,
    save,
    /** A second name the same person can sign in with. */
    addAlias: async (userId: string, name: string) => { db.prepare('INSERT OR IGNORE INTO aliases (name, user_id) VALUES (?, ?)').run(name, userId); },
    idByPhone: (phone: string) => (db.prepare("SELECT id FROM users WHERE phone = ? AND role = 'patient'").get(phone) as { id: string } | undefined)?.id,
    /** Public facts fetched from elsewhere, kept so they are not asked for twice. */
    getLookup: (key: string) => db.prepare('SELECT json, at FROM lookups WHERE key = ?').get(key) as { json: string; at: number } | undefined,
    putLookup: (key: string, value: unknown) => { db.prepare('INSERT INTO lookups (key, json, at) VALUES (?, ?, ?) ON CONFLICT (key) DO UPDATE SET json = excluded.json, at = excluded.at').run(key, JSON.stringify(value), Date.now()); },
    putFile: (id: string, bytes: Uint8Array) => { db.prepare('INSERT INTO files (id, bytes) VALUES (?, ?)').run(id, bytes); },
    getFile: (id: string) => (db.prepare('SELECT bytes FROM files WHERE id = ?').get(id) as { bytes: Uint8Array } | undefined)?.bytes,
    /** Undefined when the phone number already has an account. */
    addUser: async (phone: string, password: string, name: string, role: Role, id: string = randomUUID()): Promise<Actor | undefined> => {
      const { salt, hash } = await hashPassword(password);
      const added = db.prepare('INSERT OR IGNORE INTO users (id, phone, role, name, salt, hash) VALUES (?, ?, ?, ?, ?, ?)').run(id, phone, role, name, salt, hash);
      return added.changes ? { id, role, name } : undefined;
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
