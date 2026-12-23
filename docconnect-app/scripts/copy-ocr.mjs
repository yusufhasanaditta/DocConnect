// Puts the text reader next to the app, so a photo of a prescription is read
// on the phone and never sent to somebody else's server.
import { copyFileSync, mkdirSync } from 'node:fs';

mkdirSync('public/ocr', { recursive: true });
copyFileSync('node_modules/tesseract.js/dist/worker.min.js', 'public/ocr/worker.min.js');
for (const kind of ['', '-simd', '-relaxedsimd']) {
  const name = `tesseract-core${kind}-lstm.wasm.js`;
  copyFileSync(`node_modules/tesseract.js-core/${name}`, `public/ocr/${name}`);
}
