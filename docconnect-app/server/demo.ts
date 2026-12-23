/** `npm start` runs this: the real server with the sample accounts switched on. */
process.env.DEMO ??= '1';
await import('./index.ts');
