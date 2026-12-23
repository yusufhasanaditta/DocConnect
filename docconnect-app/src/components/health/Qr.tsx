import { useMemo } from 'react';
import qrcode from 'qrcode-generator';

/** Always dark on white, because scanners need that in a dark theme too. */
const Qr = ({ text, size = 128, label }: { text: string; size?: number; label: string }) => {
  const { path, cells } = useMemo(() => {
    const qr = qrcode(0, 'M');
    // The library reads one byte per character, so Bangla goes in as UTF-8.
    qr.addData(String.fromCharCode(...new TextEncoder().encode(text)), 'Byte');
    qr.make();
    const count = qr.getModuleCount();
    let d = '';
    for (let y = 0; y < count; y++) for (let x = 0; x < count; x++) if (qr.isDark(y, x)) d += `M${x + 2} ${y + 2}h1v1h-1z`;
    return { path: d, cells: count + 4 };
  }, [text]);
  return (
    <svg className="qr" width={size} height={size} viewBox={`0 0 ${cells} ${cells}`} role="img" aria-label={label} shapeRendering="crispEdges">
      <rect width={cells} height={cells} fill="#fff" rx="1" /><path d={path} fill="#101418" />
    </svg>
  );
};

export default Qr;
