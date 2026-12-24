import workerUrl from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?url';

const MAX_PAGES = 30;
/** Every page of a PDF as a picture, so it zooms and turns like any scan. The
 *  reader is only loaded when somebody opens a PDF. */
export const pdfPages = async (url: string): Promise<string[]> => {
  const pdf = await import('pdfjs-dist/legacy/build/pdf.mjs');
  pdf.GlobalWorkerOptions.workerSrc = workerUrl;
  const data = await (await fetch(url)).arrayBuffer();
  const task = pdf.getDocument({ data });
  const doc = await task.promise;
  const out: string[] = [];
  for (let i = 1; i <= Math.min(doc.numPages, MAX_PAGES); i++) {
    const page = await doc.getPage(i);
    const size = page.getViewport({ scale: 1 });
    const viewport = page.getViewport({ scale: Math.min(3, 1600 / size.width) });
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(viewport.width);
    canvas.height = Math.round(viewport.height);
    await page.render({ canvas, viewport }).promise;
    const blob = await new Promise<Blob | null>((done) => { canvas.toBlob(done, 'image/jpeg', 0.9); });
    if (blob) out.push(URL.createObjectURL(blob));
  }
  await task.destroy();
  return out;
};
