import { useEffect, useState } from 'react';
import { Check, Clock3 } from 'lucide-react';
import { useInView } from '../../hooks/useInView';
import { useReducedMotion } from '../../hooks/useMediaQuery';
import { useLang } from '../../hooks/usePrefs';
import { Chip } from '../care/CareBits';

const MINE = 24;
const FIRST = 19;

/** A queue that moves while it is watched. */
export const QueueCard = () => {
  const { t, n, time } = useLang();
  const still = useReducedMotion();
  const [ref, inView] = useInView<HTMLDivElement>();
  const [now, setNow] = useState(FIRST);
  useEffect(() => {
    if (!inView || still) return;
    const id = window.setInterval(() => setNow((x) => (x >= MINE ? FIRST : x + 1)), 2600);
    return () => window.clearInterval(id);
  }, [inView, still]);
  const ahead = MINE - now;
  return (
    <div ref={ref} className="live-card live-queue">
      <div className="live-nums"><span>{t('Now inside', 'এখন ভেতরে')}<b key={now}>{n(now)}</b></span><span>{t('You', 'আপনি')}<b>{n(MINE)}</b></span></div>
      <div className="live-dots" aria-hidden="true">{Array.from({ length: MINE - FIRST + 1 }, (_, i) => <i key={i} className={FIRST + i <= now ? 'is-past' : ''} />)}</div>
      <p><Clock3 size={17} aria-hidden="true" /> {ahead > 2 ? t(`${ahead} ahead of you. Leave home at ${time('18:40')}`, `আপনার আগে ${n(ahead)} জন। ${time('18:40')}-এ বের হোন`) : ahead ? t('Almost your turn. Be at the chamber', 'প্রায় আপনার পালা। চেম্বারে থাকুন') : t('Your turn. Please go in', 'আপনার পালা। ভেতরে যান')}</p>
    </div>
  );
};

/** Doses that can be ticked, as in the app. */
export const DoseCard = () => {
  const { t, n, time } = useLang();
  const [taken, setTaken] = useState([true, false, false]);
  const doses: [string, string][] = [['08:00', t('Paracetamol 500 mg, after food', 'প্যারাসিটামল ৫০০ মিগ্রা, খাবারের পরে')], ['14:00', t('Paracetamol 500 mg, after food', 'প্যারাসিটামল ৫০০ মিগ্রা, খাবারের পরে')], ['21:00', t('Omeprazole 20 mg, before food', 'ওমিপ্রাজল ২০ মিগ্রা, খাবারের আগে')]];
  return (
    <div className="live-card">
      <p className="live-sum">{t(`${taken.filter(Boolean).length} of 3 taken today`, `আজ ৩টির মধ্যে ${n(taken.filter(Boolean).length)}টি খেয়েছেন`)}</p>
      {doses.map(([at, name], i) => (
        <button key={at} type="button" className="live-dose" aria-pressed={taken[i]} onClick={() => setTaken(taken.map((x, k) => (k === i ? !x : x)))}>
          <i><Check size={16} aria-hidden="true" /></i><span><strong>{time(at)}</strong><small>{name}</small></span>
        </button>
      ))}
    </div>
  );
};

export const FreeCard = () => {
  const { t, money, time } = useLang();
  const rows = [
    { name: t('Dr. Farhana Islam', 'ডা. ফারহানা ইসলাম'), note: `${t('Medicine', 'মেডিসিন')}, ${money(800)}`, tone: 'now', label: t('In chamber', 'চেম্বারে') },
    { name: t('Dr. Tania Rahman', 'ডা. তানিয়া রহমান'), note: `${t('Heart', 'হৃদরোগ')}, ${money(950)}`, tone: 'busy', label: t(`From ${time('17:00')}`, `${time('17:00')} থেকে`) },
    { name: t('Dr. Nusrat Jahan', 'ডা. নুসরাত জাহান'), note: `${t('Child health', 'শিশু')}, ${money(700)}`, tone: 'off', label: t('On leave', 'ছুটিতে') },
  ];
  return <div className="live-card"><ul className="live-docs">{rows.map((r) => <li key={r.name}><span><strong>{r.name}</strong><small>{r.note}</small></span><Chip tone={r.tone} label={r.label} /></li>)}</ul></div>;
};

/** A crumpled paper on the left, the same lines in type on the right. */
export const ScanCard = () => {
  const { t } = useLang();
  const [ref, inView] = useInView<HTMLDivElement>();
  const lines = ['Napa 500 mg', 'Seclo 20 mg', 'ORS'];
  const typed = [t('Napa 500 mg, 1 + 1 + 1', 'নাপা ৫০০ মিগ্রা, ১ + ১ + ১'), t('Seclo 20 mg, 1 + 0 + 1', 'সেকলো ২০ মিগ্রা, ১ + ০ + ১'), t('Oral saline, when needed', 'ওরস্যালাইন, প্রয়োজনে')];
  return (
    <div ref={ref} className={`live-card live-scan${inView ? ' is-on' : ''}`}>
      <div className="scan-paper" aria-hidden="true">{lines.map((l) => <span key={l}>{l}</span>)}<i /></div>
      <ul>{typed.map((l, i) => <li key={l} style={{ '--i': i } as React.CSSProperties}><Check size={16} aria-hidden="true" /> {l}</li>)}</ul>
    </div>
  );
};

export const RideCard = () => {
  const { t, n, money } = useLang();
  const [ref, inView] = useInView<HTMLDivElement>();
  return (
    <div ref={ref} className={`live-card live-ride${inView ? ' is-on' : ''}`}>
      <svg viewBox="0 0 280 120" aria-hidden="true">
        <path className="ride-streets" d="M0 28h280M0 92h280M52 0v120M140 0v120M226 0v120" />
        <path className="ride-way" pathLength="1" d="M22 92H140V28h112" />
        <circle className="ride-home" cx="252" cy="28" r="7" />
        <g className="ride-van"><rect x="-13" y="-8" width="26" height="16" rx="5" /><path d="M-3 -4h6M0 -7v6" transform="translate(0 4)" /></g>
      </svg>
      <p><strong>{t('Ambulance, 4 min away', `অ্যাম্বুলেন্স, ${n(4)} মিনিট দূরে`)}</strong><span>{money(740)}</span></p>
      <small>{t('Fare shown before you ask. Driver on the map until the door.', 'চাওয়ার আগেই ভাড়া। দরজা পর্যন্ত ম্যাপে চালক।')}</small>
    </div>
  );
};
