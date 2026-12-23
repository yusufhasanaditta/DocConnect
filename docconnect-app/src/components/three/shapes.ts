import { Curve, Shape, Vector3 } from 'three';

export const roundedRect = (w: number, h: number, r: number) => {
  const [x, y] = [w / 2, h / 2];
  const s = new Shape();
  s.moveTo(-x + r, -y);
  s.lineTo(x - r, -y);
  s.absarc(x - r, -y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x, y - r);
  s.absarc(x - r, y - r, r, 0, Math.PI / 2, false);
  s.lineTo(-x + r, y);
  s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(-x, -y + r);
  s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
};

/** Medical cross: `reach` from the centre to each tip, `half` arm half-width. */
export const cross = (reach: number, half: number) => {
  const s = new Shape();
  s.moveTo(-half, reach);
  for (const [x, y] of [
    [half, reach], [half, half], [reach, half], [reach, -half], [half, -half], [half, -reach],
    [-half, -reach], [-half, -half], [-reach, -half], [-reach, half], [-half, half],
  ]) s.lineTo(x, y);
  s.closePath();
  return s;
};

/** Full circle that starts at the top and runs clockwise, like a clock. */
export class DialCurve extends Curve<Vector3> {
  readonly radius: number;
  constructor(radius: number) {
    super();
    this.radius = radius;
  }
  override getPoint(t: number, target = new Vector3()) {
    const a = Math.PI / 2 - t * Math.PI * 2;
    return target.set(Math.cos(a) * this.radius, Math.sin(a) * this.radius, 0);
  }
}
