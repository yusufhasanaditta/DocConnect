import type { CareErrorCode } from './careTypes.ts';

/** The small checks every action uses on what people send. */
export class CareError extends Error {
  code: CareErrorCode;
  constructor(code: CareErrorCode) {
    super(code);
    this.code = code;
  }
}
export const fail = (code: CareErrorCode): never => { throw new CareError(code); };
export interface Clock { now: number; id: () => string }

const CODE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const newCode = (prefix: string, length = 6) => {
  const bytes = crypto.getRandomValues(new Uint8Array(length));
  return `${prefix}-${[...bytes].map((b) => CODE_CHARS[b % CODE_CHARS.length]).join('')}`;
};

export const text = (value: unknown, max: number): string => {
  if (typeof value !== 'string') return fail('invalid');
  const clean = value.trim();
  return clean && clean.length <= max ? clean : fail('invalid');
};
/** Same, but an empty answer is fine. */
export const maybe = (value: unknown, max: number): string => (value === undefined || value === '' || (typeof value === 'string' && !value.trim()) ? '' : text(value, max));
export const count = (value: unknown, max: number): number =>
  Number.isInteger(value) && (value as number) >= 0 && (value as number) <= max ? (value as number) : fail('invalid');
export const amount = (value: unknown, max: number, min = 0): number =>
  typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max ? value : fail('invalid');
export const oneOf = <T extends string>(value: unknown, allowed: readonly T[]): T =>
  allowed.includes(value as T) ? (value as T) : fail('invalid');
export const some = <T>(value: unknown, max: number, each: (x: unknown) => T): T[] =>
  Array.isArray(value) && value.length <= max ? value.map(each) : fail('invalid');

export const PHONE = /^01[3-9]\d{8}$/;
export const phoneOf = (value: unknown): string => (typeof value === 'string' && PHONE.test(value) ? value : fail('invalid'));
export const dateOf = (value: unknown): string =>
  typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value)) ? value : fail('invalid');
export const clockOf = (value: unknown): string => (typeof value === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(value) ? value : fail('invalid'));
