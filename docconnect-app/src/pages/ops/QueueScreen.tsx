import { useEffect, useRef, useState } from 'react';
import { Maximize, Volume2, VolumeX } from 'lucide-react';
import { Link } from 'react-router-dom';
import { careDoctor } from '../../data/careData';
import { useNow } from '../../hooks/useNow';
import { useLang } from '../../hooks/usePrefs';
import { useOps } from '../../hooks/useOps';
import { dhakaClock } from '../../lib/careSlots';

/** For the television in the waiting room. Numbers only, never a name. */
const QueueScreen = () => {
  const { t, p, n, time, lang } = useLang();
  const { org, chambers, visits, base } = useOps();
  const clock = dhakaClock(useNow());
  const [voice, setVoice] = useState(false);
  const rooms = chambers.filter((c) => visits.some((v) => v.chamberId === c.id)).map((c) => {
    const list = visits.filter((v) => v.chamberId === c.id);
    return { c, now: list.find((v) => v.status === 'serving'), next: list.filter((v) => v.status === 'booked').slice(0, 5), left: list.filter((v) => v.status === 'booked').length };
  });
  const calls = rooms.flatMap(({ c, now }) => (now ? [`${c.id}|${t(`Serial ${now.serial}, ${careDoctor(c.doctorId)!.name[0]}`, `সিরিয়াল ${n(now.serial)}, ${careDoctor(c.doctorId)!.name[1]}`)}`] : [])).join('\n');
  const said = useRef(calls);
  useEffect(() => {
    const before = said.current.split('\n');
    said.current = calls;
    if (!voice || !('speechSynthesis' in window)) return;
    for (const line of calls.split('\n')) {
      if (!line || before.includes(line)) continue;
      const words = new SpeechSynthesisUtterance(line.split('|')[1]);
      words.lang = lang === 'bn' ? 'bn-BD' : 'en-US';
      window.speechSynthesis.speak(words);
    }
  }, [calls, voice, lang]);
  return (
    <div className="board">
      <header><h1>{org.name}</h1><time>{time(clock)}</time>
        <div className="c-inline">
          <button type="button" className="c-btn" aria-pressed={voice} onClick={() => setVoice(!voice)}>{voice ? <Volume2 size={18} aria-hidden="true" /> : <VolumeX size={18} aria-hidden="true" />} {voice ? t('Voice on', 'কণ্ঠ চালু') : t('Voice off', 'কণ্ঠ বন্ধ')}</button>
          <button type="button" className="c-btn" onClick={(e) => e.currentTarget.closest('.board')?.requestFullscreen?.().catch(() => { /* Refused by the browser; the page still works. */ })}><Maximize size={18} aria-hidden="true" /> {t('Full screen', 'পুরো স্ক্রিন')}</button>
          <Link to={`${base}/front`} className="c-btn">{t('Back to the desk', 'ডেস্কে ফিরুন')}</Link>
        </div>
      </header>
      <div className="board-grid" aria-live="polite">
        {rooms.map(({ c, now, next, left }) => (
          <section key={c.id} className="board-card">
            <h2>{p(careDoctor(c.doctorId)!.name)}</h2>
            <p>{t('Now', 'এখন')}</p>
            <b key={now?.serial ?? 0} className="is-new">{now ? n(now.serial) : '-'}</b>
            {next.length ? <><p>{t('Next', 'এরপর')}, {t(`${left} waiting`, `${n(left)} জন অপেক্ষায়`)}</p><ol className="board-next">{next.map((v) => <li key={v.id}>{n(v.serial)}</li>)}</ol></> : <p>{t('Nobody waiting', 'অপেক্ষায় কেউ নেই')}</p>}
          </section>
        ))}
        {rooms.length ? null : <p>{t('No serials given today.', 'আজ কোনো সিরিয়াল দেওয়া হয়নি।')}</p>}
      </div>
    </div>
  );
};

export default QueueScreen;
