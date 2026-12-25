import { Agent, request, type IncomingHttpHeaders, type IncomingMessage, type ServerResponse } from 'node:http';
import type { AddressInfo } from 'node:net';
import { createApp, type Options } from './app.ts';
import { openDb } from './db.ts';
import type { Remote } from './hrana.ts';
import { Outrun, openShared, type Copy } from './remoteDb.ts';

/** Runs the ordinary server inside a function that a host starts and stops at
 *  will. The server itself listens only on this machine; every request is
 *  passed to it, and what it changed is saved before the answer goes out. */

type Handler = (req: IncomingMessage, res: ServerResponse) => Promise<void>;
type AppOptions = Omit<Options, 'trustProxy' | 'noEvents' | 'holdSms'>;
interface Answer { status: number; headers: IncomingHttpHeaders; body: Buffer }
const MAX_BODY = 4 * 1024 * 1024;
const MAX_TRIES = 4;
/** Public pages may be this old; anything behind a sign-in is always fresh. */
const RELAXED_MS = 30_000;
const HOP = new Set(['connection', 'keep-alive', 'transfer-encoding', 'upgrade', 'content-length', 'proxy-connection']);
const kept = (h: IncomingHttpHeaders) => Object.fromEntries(Object.entries(h).filter(([k, v]) => !HOP.has(k) && v !== undefined));

const bodyOf = async (req: IncomingMessage) => {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const c of req as AsyncIterable<Buffer>) { size += c.length; if (size > MAX_BODY) return undefined; chunks.push(c); }
  return Buffer.concat(chunks);
};
const say = (res: ServerResponse, status: number, error: string) => { res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }).end(JSON.stringify({ error })); };

const run = async (app: ReturnType<typeof createApp>) => {
  await new Promise<void>((done) => { app.listen(0, '127.0.0.1', done); });
  const agent = new Agent({ keepAlive: true });
  const { port } = app.address() as AddressInfo;
  return {
    app,
    ask: (req: IncomingMessage, body: Buffer) => new Promise<Answer>((done, fail) => {
      const out = request({ host: '127.0.0.1', port, agent, method: req.method, path: req.url, headers: { ...kept(req.headers), 'content-length': body.length } }, (res) => {
        const chunks: Buffer[] = [];
        res.on('data', (c: Buffer) => chunks.push(c)).on('error', fail).on('end', () => done({ status: res.statusCode ?? 500, headers: kept(res.headers), body: Buffer.concat(chunks) }));
      });
      out.on('error', fail).end(body);
    }),
    close: () => { agent.destroy(); app.closeAllConnections(); app.close(); },
  };
};
const reply = (res: ServerResponse, a: Answer) => { res.writeHead(a.status, a.headers).end(a.body); };
const FIXED = { trustProxy: true, noEvents: true, holdSms: true };

/** No shared database is set: the public pages work, and nothing can be saved.
 *  The other addresses answer like a plain file host, so the app keeps to its
 *  sample data in the visitor's own browser. */
export const createReadOnly = (options: AppOptions): Handler => {
  let started: ReturnType<typeof run> | undefined;
  const start = () => {
    const app = createApp(openDb(':memory:', false), { ...options, demo: false, ...FIXED });
    app.site.importNow('First start');
    return run(app);
  };
  return async (req, res) => {
    const path = (req.url ?? '/').split('?')[0];
    if (path.startsWith('/api/') && !(req.method === 'GET' && /^\/api\/public\/(places|one)$/.test(path))) { res.writeHead(404, { 'Content-Type': 'text/plain' }).end('Not found'); return; }
    reply(res, await (await (started ??= start())).ask(req, Buffer.alloc(0)));
  };
};

export const createShared = (remote: Remote, options: AppOptions): Handler => {
  type Here = { copy: Copy; inner: Awaited<ReturnType<typeof run>>; at: number };
  let here: Here | undefined;
  const leave = () => { here?.inner.close(); here?.copy.close(); here = undefined; };
  const start = async (): Promise<Here> => {
    for (let n = 0; n < MAX_TRIES; n++) {
      const copy = await openShared(remote, options.demo);
      const app = createApp(copy.db, { ...options, ...FIXED });
      if (app.site.directory.isEmpty()) {
        copy.record();
        app.site.importNow('First start');
        if (!(await copy.commit())) { copy.close(); continue; }
      }
      return { copy, inner: await run(app), at: Date.now() };
    }
    throw new Error('the shared database is too busy to start');
  };
  const ready = async (isRelaxed: boolean): Promise<Here> => {
    if (here && isRelaxed && Date.now() - here.at < RELAXED_MS) return here;
    try {
      if (here) { await here.copy.pull(); here.at = Date.now(); }
    } catch (e) {
      leave();
      if (!(e instanceof Outrun)) throw e;
    }
    return (here ??= await start());
  };

  const work = async (req: IncomingMessage, body: Buffer): Promise<Answer> => {
    const url = new URL(URL.canParse(req.url ?? '/', 'http://localhost') ? req.url ?? '/' : '/', 'http://localhost');
    const isRead = req.method === 'GET' || req.method === 'HEAD';
    const isRelaxed = isRead && (!url.pathname.startsWith('/api/') || url.pathname.startsWith('/api/public/'));
    for (let n = 0; n < MAX_TRIES; n++) {
      const { copy, inner } = await ready(isRelaxed && n === 0);
      copy.record();
      const file = isRead && url.pathname === '/api/file' ? url.searchParams.get('id') : null;
      if (file) await copy.fetchFile(file.slice(0, 100));
      const answer = await inner.ask(req, body);
      const desk = inner.app.smsDesk;
      // Without a sender a message is only noted, so it can be saved right away.
      if (!desk.provider) await desk.flush();
      if (!(await copy.commit())) { leave(); continue; }
      if (desk.hasWaiting()) {
        copy.record();
        await desk.flush();
        // The message is out. Only its "sent" mark is lost if this fails.
        if (!(await copy.commit().catch(() => false))) leave();
      }
      return answer;
    }
    throw new Error('too many servers wrote at the same moment');
  };

  /* One at a time: a request may not see half of another one's work. */
  let line: Promise<unknown> = Promise.resolve();
  const inTurn = <T>(job: () => Promise<T>): Promise<T> => { const mine = line.then(job, job); line = mine.catch(() => undefined); return mine; };

  return async (req, res) => {
    const body = await bodyOf(req);
    if (!body) return say(res, 413, 'too_big');
    try {
      reply(res, await inTurn(() => work(req, body)));
    } catch (e) {
      // This copy may hold something that was never saved.
      leave();
      console.error('Request failed:', e instanceof Error ? e.message : 'unknown error');
      say(res, 503, 'busy');
    }
  };
};
