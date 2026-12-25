import { randomUUID } from 'node:crypto';
import { DatabaseSync, constants, type Session } from 'node:sqlite';
import { gunzipSync, gzipSync } from 'node:zlib';
import { openDb } from './db.ts';
import { RemoteError, type Remote, type Step } from './hrana.ts';

/** One database shared by servers that come and go. Each works on its own copy
 *  in memory. What a request changed is written to the shared database as one
 *  numbered entry, and an entry only goes in when nobody else took its number.
 *  Uploaded files are too big to copy around, so they stay in a table of their
 *  own and are fetched one at a time. */

const TABLES = `
CREATE TABLE IF NOT EXISTS dc_head (one INTEGER PRIMARY KEY CHECK (one = 1), seq INTEGER NOT NULL)
CREATE TABLE IF NOT EXISTS dc_snapshots (seq INTEGER NOT NULL, part INTEGER NOT NULL, data BLOB NOT NULL, PRIMARY KEY (seq, part))
CREATE TABLE IF NOT EXISTS dc_changes (seq INTEGER NOT NULL, part INTEGER NOT NULL, id TEXT NOT NULL, data BLOB NOT NULL, PRIMARY KEY (seq, part))
CREATE TABLE IF NOT EXISTS dc_files (id TEXT PRIMARY KEY, data BLOB NOT NULL)
INSERT OR IGNORE INTO dc_head (one, seq) VALUES (1, 0)`.trim().split('\n').map((sql) => ({ sql }));

const PART = 512 * 1024;
const parts = (b: Uint8Array) => Array.from({ length: Math.max(1, Math.ceil(b.length / PART)) }, (_, i) => b.subarray(i * PART, (i + 1) * PART));
/** Rows of (seq, part, data) back into whole entries. */
const joined = (rows: unknown[][]) => [...Map.groupBy(rows, (r) => Number(r[0]))].sort((a, b) => a[0] - b[0]).map(([seq, list]) => ({ seq, data: gunzipSync(Buffer.concat(list.sort((a, b) => Number(a[1]) - Number(b[1])).map((r) => r[2] as Buffer))) }));

/** After this much, a new whole copy is written and old entries are let go. */
const LIMITS = { entries: 200, bytes: 4 * 1024 * 1024, kept: 50 };

/** The copy can no longer follow the shared database and must be made again. */
export class Outrun extends Error {}

export const openCopy = async (remote: Remote, demo: boolean, limits = LIMITS) => {
  await remote.run(TABLES);
  const [head, snap, later] = await remote.run([
    { sql: 'SELECT seq FROM dc_head' },
    { sql: 'SELECT seq, part, data FROM dc_snapshots WHERE seq = (SELECT MAX(seq) FROM dc_snapshots)' },
    { sql: 'SELECT seq, part, data FROM dc_changes WHERE seq > (SELECT MAX(seq) FROM dc_snapshots)' },
  ], false);
  const [start] = joined(snap.rows);
  let seq = start?.seq ?? 0;
  if (!start && Number(head.rows[0][0]) > 0) throw new RemoteError('the shared database has lost its first copy');
  const db = openDb(':memory:', demo, start?.data);
  let since = { entries: 0, bytes: 0 };
  let sessions: Session[] = [];

  const apply = (rows: unknown[][]) => {
    const list = joined(rows);
    for (const x of list) {
      if (x.seq !== seq + 1) throw new Outrun();
      db.sql.applyChangeset(x.data, { onConflict: (kind) => (kind === constants.SQLITE_CHANGESET_DATA || kind === constants.SQLITE_CHANGESET_CONFLICT ? constants.SQLITE_CHANGESET_REPLACE : constants.SQLITE_CHANGESET_OMIT) });
      seq = x.seq;
      since = { entries: since.entries + 1, bytes: since.bytes + x.data.length };
    }
    if (list.length) db.reload();
  };
  apply(later.rows);

  const snapshotSteps = (at: number): Step[] => {
    // Made from a tidied copy, so nothing deleted lingers in the empty pages.
    const tidy = new DatabaseSync(':memory:');
    tidy.deserialize(db.sql.serialize());
    tidy.exec('VACUUM');
    const bytes = gzipSync(tidy.serialize());
    tidy.close();
    return parts(bytes).map((data, part) => ({ sql: 'INSERT OR REPLACE INTO dc_snapshots (seq, part, data) VALUES (?, ?, ?)', args: [at, part, data] }));
  };

  /** False when another server was first; then this copy must be thrown away. */
  const begin = async () => {
    const steps = snapshotSteps(1).map((s) => ({ sql: 'INSERT INTO dc_snapshots (seq, part, data) SELECT ?, ?, ? WHERE (SELECT seq FROM dc_head) = 0', args: s.args }));
    const done = await remote.run([...steps, { sql: 'UPDATE dc_head SET seq = 1 WHERE seq = 0' }]);
    if (!done.at(-1)!.changed) return false;
    seq = 1;
    return true;
  };

  const tables = () => (db.sql.prepare("SELECT name FROM sqlite_schema WHERE type = 'table' AND name NOT LIKE 'sqlite_%' AND name <> 'files'").all() as { name: string }[]).map((x) => x.name);
  /** From here on, what changes is written down. */
  const record = () => { drop(); sessions = tables().map((table) => db.sql.createSession({ table })); };
  const drop = () => { for (const s of sessions) s.close(); sessions = []; };

  const compact = async () => {
    // Losing this race costs nothing: the entries are all still there.
    await remote.run([...snapshotSteps(seq), { sql: 'DELETE FROM dc_snapshots WHERE seq < ?', args: [seq] }, { sql: 'DELETE FROM dc_changes WHERE seq <= ?', args: [seq - limits.kept] }]);
    since = { entries: 0, bytes: 0 };
  };

  /** Hands over what was recorded. False when somebody else was quicker: none
   *  of it was saved, and this copy must be thrown away. */
  const commit = async (): Promise<boolean> => {
    const change = Buffer.concat(sessions.map((s) => s.changeset()));
    drop();
    const files = db.sql.prepare('SELECT id, bytes FROM files').all() as { id: string; bytes: Uint8Array }[];
    db.sql.exec('DELETE FROM files');
    if (!change.length) return true;
    const id = randomUUID();
    try {
      const done = await remote.run([
        ...files.map((f) => ({ sql: 'INSERT OR IGNORE INTO dc_files (id, data) SELECT ?, ? WHERE (SELECT seq FROM dc_head) = ?', args: [f.id, f.bytes, seq] })),
        ...parts(gzipSync(change)).map((data, part) => ({ sql: 'INSERT INTO dc_changes (seq, part, id, data) SELECT ?, ?, ?, ? WHERE (SELECT seq FROM dc_head) = ?', args: [seq + 1, part, id, data, seq] })),
        { sql: 'UPDATE dc_head SET seq = ? WHERE seq = ?', args: [seq + 1, seq] },
      ]);
      if (!done.at(-1)!.changed) return false;
    } catch (e) {
      // The line may have broken after the work was done, so look before saying no.
      const [found] = await remote.run([{ sql: 'SELECT 1 FROM dc_changes WHERE seq = ? AND id = ?', args: [seq + 1, id] }], false);
      if (!found.rows.length) throw e;
    }
    seq++;
    since = { entries: since.entries + 1, bytes: since.bytes + change.length };
    if (since.entries >= limits.entries || since.bytes >= limits.bytes) await compact().catch((e: Error) => { console.error('Shared database not tidied:', e.message); });
    return true;
  };

  return {
    db, record, commit, begin,
    isNew: !start,
    seq: () => seq,
    /** Takes over what other servers saved. */
    pull: async () => {
      const [first, rows] = await remote.run([{ sql: 'SELECT seq FROM dc_head' }, { sql: 'SELECT seq, part, data FROM dc_changes WHERE seq > ?', args: [seq] }], false);
      apply(rows.rows);
      if (seq !== Number(first.rows[0][0])) throw new Outrun();
    },
    /** Brings one uploaded file near, for the request that asks for it. */
    fetchFile: async (id: string) => {
      const [found] = await remote.run([{ sql: 'SELECT data FROM dc_files WHERE id = ?', args: [id] }], false);
      if (found.rows.length) db.putFile(id, found.rows[0][0] as Uint8Array);
    },
    close: () => { drop(); db.close(); },
  };
};
export type Copy = Awaited<ReturnType<typeof openCopy>>;

/** Opens the shared database, and starts it when it is empty. */
export const openShared = async (remote: Remote, demo: boolean, limits?: typeof LIMITS): Promise<Copy> => {
  for (let n = 0; n < 5; n++) {
    const copy = await openCopy(remote, demo, limits);
    if (!copy.isNew || (await copy.begin())) return copy;
    copy.close();
  }
  throw new RemoteError('the shared database could not be started');
};
