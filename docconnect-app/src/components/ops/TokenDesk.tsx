import { useState, type FormEvent } from 'react';
import { BellRing, Pause, Play, SkipForward, Ticket } from 'lucide-react';
import { useLang } from '../../hooks/usePrefs';
import { useOps } from '../../hooks/useOps';
import { DESK_NAME } from '../../lib/clinicText';
import type { TokenDesk as Desk } from '../../lib/clinicTypes';
import { byTurn } from '../../lib/lineRules';

/** The numbered line at a counter that has no doctor behind it. */
const TokenDesk = ({ desk }: { desk: Desk }) => {
  const { t, p, n } = useLang();
  const { view, act, org, can } = useOps();
  const [counter, setCounter] = useState('1');
  const line = view.tokens.filter((x) => x.orgId === org.id && x.desk === desk);
  const waiting = line.filter((x) => x.status === 'waiting').sort(byTurn);
  const now = line.find((x) => x.status === 'serving' && x.counter === counter);
  const aside = line.filter((x) => x.status === 'hold' || x.status === 'skipped');
  const others = (Object.keys(DESK_NAME) as Desk[]).filter((d) => d !== desk && (d === 'reception' || org.modules.includes(d)));
  const canCall = can(desk === 'reception' ? 'desk' : desk);
  const take = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    if (await act({ type: 'token.take', desk, name: String(f.get('name')), urgent: f.get('urgent') === 'on' })) form.reset();
  };
  return (
    <section className="c-card c-form token-desk">
      <div className="c-head"><h2>{p(DESK_NAME[desk])}, {t('tokens', 'টোকেন')}</h2><label className="c-inline c-sub">{t('Counter', 'কাউন্টার')} <input className="form-input" value={counter} maxLength={6} onChange={(e) => setCounter(e.target.value || '1')} /></label></div>
      <div className="token-now" aria-live="polite"><b>{now ? n(now.no) : '-'}</b><span>{now?.name || (now ? t('Now here', 'এখন এখানে') : t('Nobody at this counter', 'এই কাউন্টারে কেউ নেই'))}</span></div>
      {canCall ? <button type="button" className="c-btn c-btn--primary" disabled={!waiting.length && !now} onClick={() => act({ type: 'token.call', desk, counter })}><BellRing size={18} aria-hidden="true" /> {waiting.length ? t(`Call ${waiting[0].no}`, `${n(waiting[0].no)} ডাকুন`) : t('Finish', 'শেষ করুন')}</button> : null}
      {now ? <div className="pick-grid"><button type="button" className="pick" onClick={() => act({ type: 'token.set', id: now.id, to: 'recall' })}>{t('Call again', 'আবার ডাকুন')}</button><button type="button" className="pick" onClick={() => act({ type: 'token.set', id: now.id, to: 'skip' })}>{t('Did not come', 'আসেননি')}</button>{others.map((d) => <button key={d} type="button" className="pick" onClick={() => act({ type: 'token.set', id: now.id, to: 'back', desk: d })}>{t(`Send to ${DESK_NAME[d][0].toLowerCase()}`, `${DESK_NAME[d][1]}তে পাঠান`)}</button>)}</div> : null}
      {waiting.length ? <ul className="queue-list">{waiting.slice(0, 12).map((x) => <li key={x.id}><b>{n(x.no)}</b><span><strong>{x.name || t('No name', 'নাম নেই')}</strong>{x.urgent ? <small className="c-danger">{t('Urgent', 'জরুরি')}</small> : null}</span><button type="button" className="icon-btn" aria-label={t(`Hold ${x.no}`, `${n(x.no)} অপেক্ষায়`)} onClick={() => act({ type: 'token.set', id: x.id, to: 'hold' })}><Pause size={17} /></button><button type="button" className="icon-btn" aria-label={t(`${x.no} is not here`, `${n(x.no)} নেই`)} onClick={() => act({ type: 'token.set', id: x.id, to: 'skip' })}><SkipForward size={17} /></button></li>)}</ul> : null}
      {aside.length ? <div className="pick-grid">{aside.map((x) => <button key={x.id} type="button" className="pick" onClick={() => act({ type: 'token.set', id: x.id, to: 'back' })}><Play size={14} aria-hidden="true" /> {n(x.no)} {t('back in line', 'লাইনে ফেরান')}</button>)}</div> : null}
      <form className="c-form" onSubmit={take}>
        <div className="claim"><label className="c-field"><span>{t('Name, if they give one', 'নাম, দিলে')}</span><input className="form-input" name="name" maxLength={60} autoComplete="off" /></label><button type="submit" className="c-btn c-btn--soft"><Ticket size={17} aria-hidden="true" /> {t('Give a token', 'টোকেন দিন')}</button></div>
        <label className="c-switch"><span>{t('Urgent', 'জরুরি')}</span><input type="checkbox" name="urgent" /></label>
      </form>
    </section>
  );
};

export default TokenDesk;
