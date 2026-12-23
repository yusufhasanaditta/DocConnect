/** One key for "whose is this": a family member, or the account holder. */
export const personKey = (v: { patientId: string; personId: string }) => v.personId || `self:${v.patientId}`;

const CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
/** The number people read out to each other. Worked out from the account, so
 *  it is the same everywhere and never needs handing out. */
export const uidOf = (id: string) => {
  let [a, b] = [0x811c9dc5, 0x9e3779b9];
  for (const ch of id) {
    a = Math.imul(a ^ ch.codePointAt(0)!, 0x01000193) >>> 0;
    b = Math.imul(b ^ a, 0x85ebca6b) >>> 0;
  }
  let n = (BigInt(a) << 32n) | BigInt(b);
  let out = '';
  for (let i = 0; i < 8; i++) { out += CHARS[Number(n % 31n)]; n /= 31n; }
  return `ID-${out.slice(0, 4)}-${out.slice(4)}`;
};
