import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { serveStatic } from './static.ts';

test('module files go out as scripts, or the PDF reader cannot start', async () => {
  const root = mkdtempSync(join(tmpdir(), 'dc-static-'));
  mkdirSync(join(root, 'assets'));
  writeFileSync(join(root, 'index.html'), '<p>app</p>');
  writeFileSync(join(root, 'assets', 'pdf.worker.mjs'), 'export {}');
  const server = createServer((req, res) => serveStatic(root, req.url ?? '/', res));
  await new Promise<void>((done) => { server.listen(0, '127.0.0.1', done); });
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  try {
    const worker = await fetch(`${base}/assets/pdf.worker.mjs`);
    assert.equal(worker.headers.get('content-type'), 'text/javascript');
    await worker.text();
    const gone = await fetch(`${base}/assets/gone.mjs`);
    assert.equal(gone.status, 404);
    await gone.text();
  } finally {
    await new Promise((done) => { server.close(done); });
    rmSync(root, { recursive: true, force: true });
  }
});
