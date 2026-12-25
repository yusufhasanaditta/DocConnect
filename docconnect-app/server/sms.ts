import { randomUUID } from 'node:crypto';
import type { Sms, SmsKind } from '../src/lib/clinicTypes.ts';
import { hideSecret, putSms, smsRow, type SmsLang } from '../src/lib/smsText.ts';
import type { Db } from './db.ts';

/** Sends text messages through whichever service the settings name. With none,
 *  every message is marked "simulated" and nothing leaves this computer. */

export interface SmsProvider { id: string; name: string; perDay: number; perMonth: number; send: (to: string, text: string) => Promise<void> }
type Env = Record<string, string | undefined>;
const WAIT = 12_000;
const post = async (url: string, headers: Record<string, string>, body: string) => {
  const res = await fetch(url, { method: 'POST', headers, body, signal: AbortSignal.timeout(WAIT) });
  const answer = (await res.text()).slice(0, 2000);
  if (!res.ok) throw new Error(`answered ${res.status}`);
  return answer;
};

/** textbee.dev: open source, sends through the owner's own Android phone and
 *  SIM. The free plan is one phone, 50 messages a day and 300 a month. */
const textbee = (env: Env): SmsProvider | undefined => {
  const { TEXTBEE_API_KEY: key, TEXTBEE_DEVICE_ID: device, TEXTBEE_URL: url = 'https://api.textbee.dev/api/v1' } = env;
  if (!key || !device) return undefined;
  return {
    id: 'textbee', name: 'textbee, own phone and SIM', perDay: Number(env.TEXTBEE_PER_DAY ?? 50), perMonth: Number(env.TEXTBEE_PER_MONTH ?? 300),
    send: async (to, text) => { await post(`${url}/gateway/devices/${encodeURIComponent(device)}/send-sms`, { 'Content-Type': 'application/json', 'x-api-key': key }, JSON.stringify({ recipients: [`+88${to}`], message: text })); },
  };
};
/** A Bangladesh bulk service, ready for the day one is bought. Field names can
 *  be changed in the settings, since each company names them its own way. */
const bulk = (env: Env): SmsProvider | undefined => {
  const { BULK_SMS_URL: url, BULK_SMS_KEY: key, BULK_SMS_SENDER: sender } = env;
  if (!url || !key || !sender) return undefined;
  const name = (k: string, usual: string) => env[`BULK_SMS_FIELD_${k}`] || usual;
  return {
    id: 'bulk', name: 'Bulk SMS service', perDay: Number(env.BULK_SMS_PER_DAY ?? 1000), perMonth: Number(env.BULK_SMS_PER_MONTH ?? 20_000),
    send: async (to, text) => {
      const isUnicode = /[^\u0020-\u007e\n]/.test(text);
      const answer = await post(url, { 'Content-Type': 'application/x-www-form-urlencoded' }, new URLSearchParams({ [name('KEY', 'api_key')]: key, [name('SENDER', 'senderid')]: sender, [name('TO', 'number')]: `88${to}`, [name('TEXT', 'message')]: text, [name('TYPE', 'type')]: isUnicode ? 'unicode' : 'text' }).toString());
      const good = env.BULK_SMS_OK;
      if (good && !answer.includes(good)) throw new Error('refused by the service');
    },
  };
};
export const providerFrom = (env: Env): SmsProvider | undefined => (env.SMS_PROVIDER === 'bulk' ? bulk(env) : env.SMS_PROVIDER === 'textbee' ? textbee(env) : undefined);

const TRIES = 3;
const DAY = 86_400_000;
/** How long an unsent text with a secret in it is held in memory for a retry. */
const HOLD = 30 * 60_000;

export const createSms = (db: Db, { provider, lang, notify, pause = 3000, isHeld = false }: { provider?: SmsProvider; lang: SmsLang; notify: () => void; pause?: number; /** Nothing leaves until flush() is called. */ isHeld?: boolean }) => {
  /** Full texts live here only, never in the database. */
  const texts = new Map<string, { text: string; until: number }>();
  let working = Promise.resolve();
  let waiting: string[] = [];
  const save = (row: Sms) => { const s = db.getState(); db.save({ ...s, sms: putSms(s.sms, row) }); notify(); };
  const rowOf = (id: string) => db.getState().sms.find((x) => x.id === id);
  const sentSince = (ms: number) => db.getState().sms.filter((x) => x.status === 'sent' && x.via === provider?.id && Date.now() - x.at < ms).length;

  const deliver = async (id: string) => {
    const row = rowOf(id);
    const held = texts.get(id);
    if (!row || !held) return;
    if (!provider) { save({ ...row, status: 'simulated', via: 'none', tries: 1 }); return; }
    if (sentSince(DAY) >= provider.perDay || sentSince(30 * DAY) >= provider.perMonth) { save({ ...row, status: 'failed', via: provider.id, error: 'limit' }); return; }
    for (let n = row.tries + 1; ; n++) {
      try {
        await provider.send(row.to, held.text);
        texts.delete(id);
        save({ ...row, status: 'sent', via: provider.id, tries: n, error: '' });
        return;
      } catch (e) {
        const error = e instanceof Error ? e.message.slice(0, 80) : 'failed';
        if ((n - row.tries) >= TRIES) { save({ ...row, status: 'failed', via: provider.id, tries: n, error }); return; }
        save({ ...row, tries: n, error });
        await new Promise((r) => setTimeout(r, pause * (n - row.tries)));
      }
    }
  };
  const start = (id: string) => { working = working.then(() => deliver(id)).catch(() => { /* The row already says why. */ }); };
  const queue = (id: string) => { if (isHeld) waiting = [...waiting, id]; else start(id); };
  const tidy = () => { for (const [id, x] of texts) if (x.until < Date.now()) texts.delete(id); };

  return {
    lang,
    provider,
    send: (x: { orgId: string; to: string; kind: SmsKind; text: string; secret: string; by: string }) => {
      tidy();
      const id = randomUUID();
      texts.set(id, { text: x.text, until: Date.now() + HOLD });
      save(smsRow(id, Date.now(), { orgId: x.orgId, to: x.to, kind: x.kind, text: hideSecret(x.text, x.secret), by: x.by }));
      queue(id);
      return id;
    },
    /** False when the text is no longer held, so a new one must be made. */
    retry: (id: string) => { tidy(); const row = rowOf(id); if (!row || !texts.has(id)) return false; save({ ...row, status: 'queued', error: '' }); queue(id); return true; },
    /** The whole text of a message that was only simulated. */
    reveal: (id: string) => { tidy(); return rowOf(id)?.status === 'simulated' ? texts.get(id)?.text : undefined; },
    used: () => ({ day: sentSince(DAY), month: sentSince(30 * DAY) }),
    idle: () => working,
    hasWaiting: () => waiting.length > 0,
    /** Sends what was held, once the work it belongs to is safely saved. */
    flush: () => { const ids = waiting; waiting = []; ids.forEach(start); return working; },
  };
};
export type SmsDesk = ReturnType<typeof createSms>;
