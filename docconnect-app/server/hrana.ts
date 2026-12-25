/** Talks to a Turso (libSQL) database over plain HTTPS, with the "Hrana over
 *  HTTP" protocol it documents. No package is needed for the few calls here. */

export type Value = string | number | null | Uint8Array;
export interface Step { sql: string; args?: Value[] }
export interface StepResult { rows: Value[][]; changed: number }
export class RemoteError extends Error {}

interface Wire { type: string; value?: string | number; base64?: string }
interface Answer { results?: { type: string; error?: { message?: string }; response?: { result?: { step_results: ({ rows: Wire[][]; affected_row_count: number } | null)[]; step_errors: ({ message?: string } | null)[] } } }[] }

const WAIT_MS = 15_000;
const toWire = (v: Value): Wire => (v === null ? { type: 'null' } : typeof v === 'string' ? { type: 'text', value: v } : typeof v === 'number' ? { type: 'integer', value: String(v) } : { type: 'blob', base64: Buffer.from(v).toString('base64') });
const fromWire = (w: Wire): Value => (w.type === 'null' ? null : w.type === 'blob' ? Buffer.from(w.base64 ?? '', 'base64') : w.type === 'integer' || w.type === 'float' ? Number(w.value) : String(w.value));

/** `libsql://name.turso.io` is the same place as `https://name.turso.io`. */
export const httpUrl = (raw: string) => {
  const url = raw.trim().replace(/^libsql:/i, 'https:').replace(/\/+$/, '');
  if (!URL.canParse(url) || !(url.startsWith('https://') || /^http:\/\/(127\.0\.0\.1|localhost)(:|$)/.test(url))) throw new RemoteError('TURSO_DATABASE_URL must start with libsql:// or https://');
  return url;
};

export const createRemote = (rawUrl: string, token: string) => {
  const url = `${httpUrl(rawUrl)}/v2/pipeline`;
  /** Runs every step in one transaction: all of them, or none. */
  const run = async (steps: Step[], isWrite = true): Promise<StepResult[]> => {
    const all = [{ sql: isWrite ? 'BEGIN IMMEDIATE' : 'BEGIN' }, ...steps, { sql: 'COMMIT' }] as Step[];
    const batch = [
      ...all.map((s, i) => ({ stmt: { sql: s.sql, args: (s.args ?? []).map(toWire), want_rows: true }, ...(i ? { condition: { type: 'ok', step: i - 1 } } : {}) })),
      { stmt: { sql: 'ROLLBACK', args: [], want_rows: false }, condition: { type: 'not', cond: { type: 'ok', step: all.length - 1 } } },
    ];
    const res = await fetch(url, { method: 'POST', signal: AbortSignal.timeout(WAIT_MS), headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ requests: [{ type: 'batch', batch: { steps: batch } }, { type: 'close' }] }) });
    // The body may quote the request, so only the number is passed on.
    if (!res.ok) throw new RemoteError(`the database answered ${res.status}`);
    const first = ((await res.json()) as Answer).results?.[0];
    const result = first?.response?.result;
    if (!result) throw new RemoteError(`the database refused: ${String(first?.error?.message ?? 'no reason given').slice(0, 200)}`);
    const wrong = result.step_errors.slice(0, all.length).find(Boolean);
    if (wrong || !result.step_results[all.length - 1]) throw new RemoteError(`the database refused: ${String(wrong?.message ?? 'not saved').slice(0, 200)}`);
    return result.step_results.slice(1, 1 + steps.length).map((r) => ({ rows: (r?.rows ?? []).map((row) => row.map(fromWire)), changed: r?.affected_row_count ?? 0 }));
  };
  return { run };
};
export type Remote = ReturnType<typeof createRemote>;
