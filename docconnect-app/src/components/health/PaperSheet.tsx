import { useLang } from '../../hooks/usePrefs';
import type { Paper } from '../../lib/clinicTypes';

/** What was typed in from a paper record, and who typed it. */
const PaperSheet = ({ paper, who }: { paper: Paper; who: string }) => {
  const { t, n, day } = useLang();
  return (
    <article className="paper">
      <header className="paper-head" style={{ borderColor: '#8a959d' }}><div><strong>{paper.place || paper.title}</strong><small>{paper.title}</small></div>{paper.doctor ? <div className="paper-doc"><strong>{paper.doctor}</strong></div> : null}</header>
      <div className="paper-who"><b>{who}</b><span>{day(paper.date)}</span></div>
      {paper.items.length ? <><p className="paper-rx" aria-label={t('Medicines', 'ওষুধ')}>Rx</p><ol className="paper-items">{paper.items.map((i, k) => <li key={k}><strong>{i.name}</strong><span>{[n(i.dose), i.days ? t(`${i.days} days`, `${n(i.days)} দিন`) : '', i.note].filter(Boolean).join(', ')}</span></li>)}</ol></> : null}
      {paper.results.length ? <table className="paper-table"><thead><tr><th scope="col">{t('Test', 'পরীক্ষা')}</th><th scope="col">{t('Result', 'ফল')}</th></tr></thead><tbody>{paper.results.map((r, k) => <tr key={k}><th scope="row">{r.name}</th><td>{n(r.value)} {r.unit}</td></tr>)}</tbody></table> : null}
      {paper.text ? <div className="paper-block"><h3>{t('Text on the paper', 'কাগজের লেখা')}</h3><p>{paper.text}</p></div> : null}
      <footer className="paper-foot"><small>{t(`Copied from paper by ${paper.by}. Not signed by a doctor on DocConnect, so follow the original.`, `${paper.by} কাগজ থেকে তুলেছেন। ডককানেক্টের কোনো ডাক্তারের স্বাক্ষর নেই, মূল কাগজ মেনে চলুন।`)}</small></footer>
    </article>
  );
};

export default PaperSheet;
