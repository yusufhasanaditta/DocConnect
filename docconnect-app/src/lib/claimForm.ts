import { CareError } from './careEngine';
import type { CareErrorCode } from './careTypes';

export interface ClaimAsk { about: 'listing' | 'doctor' | 'join' | 'remove'; slug?: string; kind?: 'doctor'; name: string; phone: string; role: string; regNo: string; note: string; specialty?: string }

/** Asks without an account. An admin reads it before anything changes. */
export const sendClaim = async (ask: ClaimAsk): Promise<void> => {
  const res = await fetch('/api/public/claim', { method: 'POST', body: JSON.stringify(ask) }).catch(() => undefined);
  if (!res?.headers.get('content-type')?.includes('application/json')) throw new CareError('offline');
  const data = (await res.json()) as { error?: CareErrorCode };
  if (!res.ok || data.error) throw new CareError(data.error ?? 'offline');
};
