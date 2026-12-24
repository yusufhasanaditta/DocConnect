import { useEffect, useRef, useState } from 'react';
import { ScanLine } from 'lucide-react';
import { useLang } from '../../hooks/usePrefs';
import Sheet from '../doctor/Sheet';

const Camera = ({ onRead, onClose }: { onRead: (code: string) => void; onClose: () => void }) => {
  const { t } = useLang();
  const video = useRef<HTMLVideoElement>(null);
  const read = useRef(onRead);
  const [failed, setFailed] = useState(false);
  useEffect(() => { read.current = onRead; }, [onRead]);
  useEffect(() => {
    let stop: (() => void) | undefined;
    let live = true;
    (async () => {
      try {
        const { BrowserMultiFormatReader } = await import('@zxing/browser');
        if (!live || !video.current) return;
        const controls = await new BrowserMultiFormatReader().decodeFromConstraints({ video: { facingMode: 'environment' } }, video.current, (result, _, c) => {
          if (!result || !live) return;
          live = false;
          c.stop();
          navigator.vibrate?.(40);
          read.current(result.getText());
        });
        if (live) stop = () => controls.stop(); else controls.stop();
      } catch { if (live) setFailed(true); }
    })();
    return () => { live = false; stop?.(); };
  }, []);
  return (
    <Sheet title={t('Scan the code', 'কোড স্ক্যান করুন')} onClose={onClose}>
      {failed ? <p className="c-sub" role="alert">{t('The camera could not open. Allow it in the browser, or type the code.', 'ক্যামেরা খোলেনি। ব্রাউজারে অনুমতি দিন, অথবা কোড লিখুন।')}</p> : <div className="scan-window"><video ref={video} muted playsInline aria-label={t('Camera', 'ক্যামেরা')} /><i aria-hidden="true" /></div>}
      <p className="c-hint">{t('Hold the barcode or QR code inside the frame.', 'বারকোড বা কিউআর কোড ফ্রেমের ভেতরে ধরুন।')}</p>
    </Sheet>
  );
};

/** Reads a barcode or QR code with the camera. A USB scanner needs none of
 *  this: it types into the box beside it. */
const ScanButton = ({ onRead }: { onRead: (code: string) => void }) => {
  const { t } = useLang();
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="icon-btn" onClick={() => setOpen(true)} aria-label={t('Scan with the camera', 'ক্যামেরায় স্ক্যান')}><ScanLine size={20} /></button>
      {open ? <Camera onClose={() => setOpen(false)} onRead={(code) => { setOpen(false); onRead(code.trim()); }} /> : null}
    </>
  );
};

export default ScanButton;
