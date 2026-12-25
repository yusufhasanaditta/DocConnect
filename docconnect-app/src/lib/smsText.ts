import type { Sms, SmsKind } from './clinicTypes.ts';

/** The words of every message, in one place. A secret goes only into the text
 *  that is sent; the record keeps the same text with the secret hidden. */
export type SmsLang = 'bn' | 'en';
export interface LoginNote { place: string; name: string; user: string; phone: string; password: string; url: string; job?: string }

export const loginText = (x: LoginNote, lang: SmsLang) => (lang === 'bn'
  ? `${x.place}: আপনার ডককানেক্ট অ্যাকাউন্ট তৈরি${x.job ? ` (${x.job})` : ''}। নাম: ${x.user}, পাসওয়ার্ড: ${x.password}। লগইন: ${x.url} প্রথমবার পাসওয়ার্ড বদলাবেন।`
  : `${x.place}: your DocConnect account is ready${x.job ? ` (${x.job})` : ''}. Sign-in name: ${x.user}, password: ${x.password}. Open ${x.url} You will choose a new password first.`);
export const resetText = (x: Pick<LoginNote, 'place' | 'user' | 'password' | 'url'>, lang: SmsLang) => (lang === 'bn'
  ? `${x.place}: ডককানেক্টের নতুন অস্থায়ী পাসওয়ার্ড: ${x.password}। নাম: ${x.user}। লগইন: ${x.url} ঢুকে পাসওয়ার্ড বদলাবেন।`
  : `${x.place}: your new temporary DocConnect password is ${x.password}. Sign-in name: ${x.user}. Open ${x.url} and choose your own.`);
export const otpText = (code: string, lang: SmsLang) => (lang === 'bn'
  ? `ডককানেক্ট পাসওয়ার্ড বদলানোর কোড: ${code}। ৫ মিনিট চলবে। কাউকে বলবেন না।`
  : `DocConnect password code: ${code}. It lasts 5 minutes. Never tell it to anyone.`);
/** The answer to a claim or an application. */
export const answerText = (x: { title: string; isYes: boolean; reason: string }, lang: SmsLang) => (lang === 'bn'
  ? `ডককানেক্ট: ${x.title} নিয়ে আপনার আবেদন ${x.isYes ? 'গৃহীত হয়েছে।' : `গৃহীত হয়নি। কারণ: ${x.reason}`}`
  : `DocConnect: your request about ${x.title} was ${x.isYes ? 'accepted.' : `not accepted. Reason: ${x.reason}`}`);
export const hideSecret = (text: string, secret: string) => (secret ? text.replaceAll(secret, '••••••') : text);

/** Opens the phone's own app with the words filled in. The person still has to press send. */
export const smsHref = (phone: string, text: string) => `sms:+88${phone}?body=${encodeURIComponent(text)}`;
export const whatsappHref = (phone: string, text: string) => `https://wa.me/88${phone}?text=${encodeURIComponent(text)}`;

export const smsRow = (id: string, at: number, x: { orgId: string; to: string; kind: SmsKind; text: string; by: string }): Sms => ({ id, at, ...x, status: 'queued', via: '', tries: 0, error: '' });
const KEEP = 2000;
export const putSms = (list: Sms[], row: Sms) => (list.some((x) => x.id === row.id) ? list.map((x) => (x.id === row.id ? row : x)) : [row, ...list].slice(0, KEEP));
