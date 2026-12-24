import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Languages, Maximize, Pause, Play, Settings2, Volume2, VolumeX, WifiOff } from 'lucide-react';
import { Link } from 'react-router-dom';
import Sheet from '../../components/doctor/Sheet';
import { careDoctor, type Pair } from '../../data/careData';
import { ORG_TONES } from '../../data/plans';
import { useNow } from '../../hooks/useNow';
import { useOnline } from '../../hooks/useOnline';
import { useLang } from '../../hooks/usePrefs';
import { useOps } from '../../hooks/useOps';
import { dhakaClock, inLine } from '../../lib/careSlots';
import { DESK_NAME } from '../../lib/clinicText';
import type { TokenDesk } from '../../lib/clinicTypes';
import { byTurn } from '../../lib/lineRules';
import { setPrefs } from '../../lib/prefs';

interface Row { id: string; name: Pair; room: string; now: number[]; next: number[]; left: number; delay: number; calledAt: number }
const bnNumber = (x: number) => String(x).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);

/** For the television in the waiting room. Numbers and rooms only, never a
 *  name or a reason. */
const QueueScreen = () => {
  const { t, p, n, time, lang } = useLang();
  const { view, act, org, chambers, visits, base, can } = useOps();
  const clock = dhakaClock(useNow());
  const online = useOnline();
  const [voice, setVoice] = useState(false);
  const [setting, setSetting] = useState(false);
  const [only, setOnly] = useState('');
  const doctors: Row[] = chambers.filter((c) => visits.some((v) => v.chamberId === c.id)).map((c) => {
    const list = visits.filter((v) => v.chamberId === c.id);
    const waiting = list.filter((v) => v.status === 'booked' && !v.hold).sort(inLine);
    const inside = list.find((v) => v.status === 'serving');
    return { id: c.id, name: careDoctor(c.doctorId)!.name, room: c.room ?? '', now: inside ? [inside.serial] : [], next: waiting.slice(0, 4).map((v) => v.serial), left: waiting.length, delay: view.presence[c.doctorId]?.delay ?? 0, calledAt: inside?.calledAt ?? 0 };
  });
  const desks: Row[] = (Object.keys(DESK_NAME) as TokenDesk[]).flatMap((desk) => {
    const list = view.tokens.filter((x) => x.orgId === org.id && x.desk === desk);
    if (!list.length || (desk !== 'reception' && !org.modules.includes(desk))) return [];
    const waiting = list.filter((x) => x.status === 'waiting').sort(byTurn);
    const now = list.filter((x) => x.status === 'serving').sort((a, b) => b.calledAt - a.calledAt);
    return [{ id: desk, name: DESK_NAME[desk], room: now[0]?.counter ? `${t('counter', 'কাউন্টার')} ${now[0].counter}` : '', now: now.slice(0, 1).map((x) => x.no), next: waiting.slice(0, 4).map((x) => x.no), left: waiting.length, delay: 0, calledAt: now[0]?.calledAt ?? 0 }];
  });
  const all = [...doctors, ...desks];
  const rows = only ? all.filter((r) => r.id === only) : all;
  const paused = org.board?.paused === true;

  // Said once for every call, and again when the desk presses "call again".
  const calls = rows.flatMap((r) => r.now.map((no) => `${r.id}|${no}|${r.calledAt}|${lang === 'bn' ? `সিরিয়াল ${bnNumber(no)}, ${r.name[1]}${r.room ? `, ${r.room}` : ''}` : `Number ${no}, ${r.name[0]}${r.room ? `, ${r.room}` : ''}`}`)).join('\n');
  const said = useRef(calls);
  useEffect(() => {
    const before = said.current.split('\n');
    said.current = calls;
    if (!voice || paused || !('speechSynthesis' in window)) return;
    for (const line of calls.split('\n')) {
      if (!line || before.includes(line)) continue;
      const words = new SpeechSynthesisUtterance(line.split('|')[3]);
      words.lang = lang === 'bn' ? 'bn-BD' : 'en-US';
      words.voice = window.speechSynthesis.getVoices().find((v) => v.lang.startsWith(lang)) ?? null;
      words.rate = 0.9;
      window.speechSynthesis.speak(words);
    }
  }, [calls, voice, paused, lang]);
  const hasVoice = !('speechSynthesis' in window) || window.speechSynthesis.getVoices().some((v) => v.lang.startsWith(lang));

  return (
    <div className="board" style={{ '--board-tone': ORG_TONES[org.tone] } as React.CSSProperties}>
      <header>
        <div className="board-brand"><span aria-hidden="true">{org.name[0]}</span><div><h1>{org.name}</h1>{org.tagline ? <p>{org.tagline}</p> : null}</div></div>
        <time>{time(clock)}</time>
      </header>
      {online ? null : <p className="board-note"><WifiOff size={24} aria-hidden="true" /> {t('No connection. The numbers may be old. Please ask the desk.', 'সংযোগ নেই। নম্বর পুরোনো হতে পারে। ডেস্কে জিজ্ঞেস করুন।')}</p>}
      {paused || org.board?.note ? <p className="board-note">{paused ? <Pause size={24} aria-hidden="true" /> : null} {org.board?.note || t('Short break. The line starts again soon.', 'সাময়িক বিরতি। লাইন শিগগির শুরু হবে।')}</p> : null}
      <div className={`board-grid${rows.length === 1 ? ' is-one' : ''}`} aria-live="polite">
        {rows.map((r) => (
          <section key={r.id} className="board-card">
            <h2>{p(r.name)}</h2>
            <p className="board-room">{r.room || (r.id in DESK_NAME ? t('At the counter', 'কাউন্টারে') : t('Ask the desk for the room', 'রুম জানতে ডেস্কে বলুন'))}</p>
            <p>{t('Now', 'এখন')}</p>
            <b key={`${r.now[0] ?? 0}${r.calledAt}`} className="is-new">{r.now[0] ? n(r.now[0]) : '-'}</b>
            {r.delay ? <p className="board-late">{t(`About ${r.delay} minutes late`, `প্রায় ${n(r.delay)} মিনিট দেরি`)}</p> : null}
            {r.next.length ? <><p>{t('Next', 'এরপর')}, {t(`${r.left} waiting`, `${n(r.left)} জন অপেক্ষায়`)}</p><ol className="board-next">{r.next.map((x) => <li key={x}>{n(x)}</li>)}</ol></> : <p>{t('Nobody waiting', 'অপেক্ষায় কেউ নেই')}</p>}
          </section>
        ))}
        {rows.length ? null : <p className="board-empty">{t('No numbers given yet today.', 'আজ এখনো কোনো নম্বর দেওয়া হয়নি।')}</p>}
      </div>
      <footer className="board-tools">
        <button type="button" className="c-btn" aria-pressed={voice} onClick={() => setVoice(!voice)}>{voice ? <Volume2 size={18} aria-hidden="true" /> : <VolumeX size={18} aria-hidden="true" />} {voice ? t('Voice on', 'কণ্ঠ চালু') : t('Voice off', 'কণ্ঠ বন্ধ')}</button>
        <button type="button" className="c-btn" onClick={() => setPrefs({ lang: lang === 'bn' ? 'en' : 'bn' })}><Languages size={18} aria-hidden="true" /> {lang === 'bn' ? 'English' : 'বাংলা'}</button>
        <button type="button" className="c-btn" onClick={(e) => e.currentTarget.closest('.board')?.requestFullscreen?.().catch(() => { /* Refused by the browser; the page still works. */ })}><Maximize size={18} aria-hidden="true" /> {t('Full screen', 'পুরো স্ক্রিন')}</button>
        <button type="button" className="c-btn" onClick={() => setSetting(true)}><Settings2 size={18} aria-hidden="true" /> {t('Set up', 'সেটিং')}</button>
        <Link to={base} className="c-btn"><ArrowLeft size={18} aria-hidden="true" /> {t('Leave', 'বের হোন')}</Link>
        {voice && !hasVoice ? <small>{t('This device has no English voice, so it may stay silent.', 'এই যন্ত্রে বাংলা কণ্ঠ নেই, তাই শব্দ না-ও হতে পারে।')}</small> : null}
      </footer>
      {setting ? (
        <Sheet title={t('This screen', 'এই স্ক্রিন')} onClose={() => setSetting(false)}>
          <div className="c-form">
            <label className="c-field"><span>{t('Show', 'দেখান')}</span><select className="form-input" value={only} onChange={(e) => setOnly(e.target.value)}><option value="">{t('Every line', 'সব লাইন')}</option>{all.map((r) => <option key={r.id} value={r.id}>{p(r.name)}</option>)}</select></label>
            {can('desk', 'setup') ? (
              <form className="c-form" onSubmit={async (e) => { e.preventDefault(); if (await act({ type: 'board.set', paused: !paused, note: String(new FormData(e.currentTarget).get('note')) })) setSetting(false); }}>
                <label className="c-field"><span>{t('Message on the screen', 'স্ক্রিনের বার্তা')}</span><input className="form-input" name="note" maxLength={120} defaultValue={org.board?.note} placeholder={t('Prayer break until 1:45', 'নামাজের বিরতি ১:৪৫ পর্যন্ত')} /></label>
                <button type="submit" className="c-btn c-btn--primary">{paused ? <><Play size={18} aria-hidden="true" /> {t('Start the line again', 'লাইন আবার শুরু')}</> : <><Pause size={18} aria-hidden="true" /> {t('Show a break', 'বিরতি দেখান')}</>}</button>
              </form>
            ) : null}
          </div>
        </Sheet>
      ) : null}
    </div>
  );
};

export default QueueScreen;
