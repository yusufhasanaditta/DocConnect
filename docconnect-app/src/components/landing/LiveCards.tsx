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
