import qrcode from 'qrcode-generator';

export interface BadgeDetails {
  name: string;
  specialty: string;
  bmdc: string;
  /** Address the QR code opens. */
  url: string;
}

export interface BadgeFace {
  canvas: HTMLCanvasElement;
  src: string;
}

/** ID-1 card proportions, the size of a bank card. */
export const CARD = { width: 1012, height: 638, radius: 44 };
const INK = '#1c0f06';
const ORANGE = '#ff6a13';
const FONT = 'Inter, system-ui, sans-serif';

const face = (paint: (c: CanvasRenderingContext2D) => void): BadgeFace => {
  const canvas = document.createElement('canvas');
  canvas.width = CARD.width;
  canvas.height = CARD.height;
  const c = canvas.getContext('2d');
  if (c) {
    c.roundRect(0, 0, CARD.width, CARD.height, CARD.radius);
    c.clip();
    paint(c);
  }
  return { canvas, src: canvas.toDataURL() };
};

/** Writes one line, stepping the size down until it fits. */
const line = (
  c: CanvasRenderingContext2D, text: string, x: number, y: number,
  { size, weight, color, max }: { size: number; weight: number; color: string; max: number },
) => {
  let px = size;
  do c.font = `${weight} ${px}px ${FONT}`;
  while (c.measureText(text).width > max && (px -= 2) > 16);
  c.fillStyle = color;
  c.fillText(text, x, y);
};

const pulse = (c: CanvasRenderingContext2D) => {
  c.beginPath();
  c.moveTo(0, 250);
  for (const [x, y] of [[520, 250], [560, 210], [600, 250], [640, 250], [676, 110], [724, 340], [760, 250], [1012, 250]]) c.lineTo(x, y);
  c.strokeStyle = 'rgba(255, 106, 19, 0.55)';
  c.lineWidth = 5;
  c.lineJoin = 'round';
  c.stroke();
};

const seal = (c: CanvasRenderingContext2D, x: number, y: number) => {
  c.beginPath();
  for (let i = 0; i <= 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    const r = i % 2 ? 60 : 66;
    c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
  }
  c.fillStyle = ORANGE;
  c.fill();
  c.beginPath();
  c.moveTo(x - 27, y + 2);
  c.lineTo(x - 7, y + 22);
  c.lineTo(x + 29, y - 20);
  c.strokeStyle = INK;
  c.lineWidth = 13;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.stroke();
};

const paintFront = (d: BadgeDetails) => (c: CanvasRenderingContext2D) => {
  const ground = c.createLinearGradient(0, 0, CARD.width, CARD.height);
  ground.addColorStop(0, '#2a1a10');
  ground.addColorStop(1, '#120a05');
  c.fillStyle = ground;
  c.fillRect(0, 0, CARD.width, CARD.height);
  pulse(c);
  line(c, 'DocConnect', 60, 108, { size: 46, weight: 800, color: '#fff', max: 500 });
  line(c, 'Verified doctor', 60, 154, { size: 28, weight: 500, color: '#ffb184', max: 500 });
  line(c, d.name, 60, 404, { size: 64, weight: 800, color: '#fff', max: 890 });
  line(c, d.specialty, 60, 454, { size: 34, weight: 500, color: '#e9d9cd', max: 890 });
  line(c, 'BMDC registration', 60, 532, { size: 26, weight: 500, color: '#ffb184', max: 600 });
  line(c, d.bmdc, 60, 580, { size: 42, weight: 700, color: '#fff', max: 600 });
  seal(c, 900, 530);
};

const paintBack = (d: BadgeDetails) => (c: CanvasRenderingContext2D) => {
  c.fillStyle = '#fff1e8';
  c.fillRect(0, 0, CARD.width, CARD.height);
  const qr = qrcode(0, 'M');
  qr.addData(d.url);
  qr.make();
  const count = qr.getModuleCount();
  // Whole pixels per module keep the edges sharp enough to scan.
  const cell = Math.floor(510 / count);
  const top = Math.round((CARD.height - cell * count) / 2);
  c.fillStyle = INK;
  for (let row = 0; row < count; row++) {
    for (let col = 0; col < count; col++) {
      if (qr.isDark(row, col)) c.fillRect(top + col * cell, top + row * cell, cell, cell);
    }
  }
  const x = top + cell * count + 48;
  const max = CARD.width - x - 44;
  line(c, 'Scan to verify', x, 150, { size: 46, weight: 800, color: INK, max });
  line(c, 'Opens the public profile', x, 200, { size: 28, weight: 500, color: '#5e6670', max });
  line(c, d.name, x, 480, { size: 34, weight: 700, color: INK, max });
  line(c, `BMDC ${d.bmdc}`, x, 526, { size: 30, weight: 600, color: '#b83c0a', max });
};

/** Both sides of the card. The 3D card and its flat fallback use this one
 *  drawing, so they always show the same thing. */
export const drawBadge = async (details: BadgeDetails) => {
  await Promise.all([500, 700, 800].map((w) => document.fonts.load(`${w} 40px Inter`))).catch(() => undefined);
  return { front: face(paintFront(details)), back: face(paintBack(details)) };
};
