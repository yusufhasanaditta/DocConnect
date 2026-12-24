import { useState, type FormEvent } from 'react';
import { Plus, Syringe } from 'lucide-react';
import { Chip } from '../../components/care/CareBits';
import CareTop from '../../components/care/CareTop';
import PersonPick from '../../components/care/PersonPick';
import Sheet from '../../components/doctor/Sheet';
import { useCare } from '../../context/careContext';
import { useNow } from '../../hooks/useNow';
import { useLang } from '../../hooks/usePrefs';
import { dhakaDate, plusDays } from '../../lib/careSlots';
import type { Vaccine } from '../../lib/clinicTypes';

/** A vaccine card nobody loses. The next date is what the centre wrote; the
 *  app never works one out. */
const CareVaccines = () => {
  const { t, day } = useLang();
  const { view, act, signedIn } = useCare();
  const today = dhakaDate(useNow());
  const [form, setForm] = useState<Vaccine | 'new'>();
  const old = form === 'new' ? undefined : form;
  const nameOf = (id: string) => view.persons.find((x) => x.id === id)?.name ?? t('Me', 'আমি');
  const rows = [...view.vaccines].sort((a, b) => b.date.localeCompare(a.date));
  const next = rows.filter((x) => x.next).sort((a, b) => a.next.localeCompare(b.next));
  const save = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    if (await act({ type: 'vaccine.save', vaccine: { id: old?.id, personId: f.personId, name: f.name, dose: f.dose, date: f.date, next: f.next, place: f.place } })) setForm(undefined);
  };
  return (
    <div className="screen care-screen">
      <CareTop title={t('Vaccines', 'টিকা')} />
      <div className="care-pad care-narrow health-page">
        <button type="button" className="c-btn c-btn--primary" disabled={!signedIn} onClick={() => setForm('new')}><Plus size={18} aria-hidden="true" /> {t('Write down a vaccine', 'টিকা লিখে রাখুন')}</button>
        {next.length ? <section className="c-card"><h2 className="c-h2">{t('Next doses', 'পরের ডোজ')}</h2><ul className="queue-list">{next.map((x) => <li key={x.id}><span><strong>{x.name}</strong><small>{nameOf(x.personId)}</small></span><Chip tone={x.next < today ? 'full' : x.next <= plusDays(today, 14) ? 'busy' : 'off'} label={x.next < today ? t(`Was due ${day(x.next)}`, `${day(x.next)} পার হয়েছে`) : day(x.next)} /></li>)}</ul></section> : null}
        {rows.length ? <ul className="ops-list">{rows.map((x) => <li key={x.id}><Syringe size={20} aria-hidden="true" /><button type="button" className="ops-open grow" onClick={() => setForm(x)}><strong>{x.name}{x.dose ? `, ${x.dose}` : ''}</strong><small>{nameOf(x.personId)}, {day(x.date)}{x.place ? `, ${x.place}` : ''}</small></button></li>)}</ul>
          : <div className="c-empty"><Syringe size={28} aria-hidden="true" /><h2>{t('Keep the vaccine card here', 'টিকার কার্ড এখানে রাখুন')}</h2><p>{t('Write each dose once. We remind you before the next one.', 'প্রতিটি ডোজ একবার লিখুন। পরেরটার আগে মনে করিয়ে দেব।')}</p></div>}
      </div>
      {form ? (
        <Sheet title={old?.name ?? t('A vaccine', 'টিকা')} onClose={() => setForm(undefined)} footer={<button type="submit" form="vaccine" className="c-btn c-btn--primary c-btn--block">{t('Save', 'রাখুন')}</button>}>
          <form id="vaccine" className="c-form" onSubmit={save}>
            <PersonPick value={old?.personId} />
            <label className="c-field"><span>{t('Vaccine', 'টিকার নাম')}</span><input className="form-input" name="name" required maxLength={80} defaultValue={old?.name} /></label>
            <div className="two-col">
              <label className="c-field"><span>{t('Dose', 'ডোজ')}</span><input className="form-input" name="dose" maxLength={40} placeholder={t('1st, booster', '১ম, বুস্টার')} defaultValue={old?.dose} /></label>
              <label className="c-field"><span>{t('Given on', 'দেওয়ার তারিখ')}</span><input className="form-input" type="date" name="date" required max={today} defaultValue={old?.date ?? today} /></label>
              <label className="c-field"><span>{t('Next on the card', 'কার্ডে পরের তারিখ')}</span><input className="form-input" type="date" name="next" defaultValue={old?.next} /></label>
              <label className="c-field"><span>{t('Where', 'কোথায়')}</span><input className="form-input" name="place" maxLength={80} defaultValue={old?.place} /></label>
            </div>
            <p className="c-hint">{t('Copy the next date from the vaccine card, or ask the centre.', 'পরের তারিখ টিকার কার্ড দেখে লিখুন, না হলে কেন্দ্রে জিজ্ঞাসা করুন।')}</p>
            {old ? <button type="button" className="c-btn c-btn--quiet c-danger" onClick={() => { act({ type: 'vaccine.drop', id: old.id }); setForm(undefined); }}>{t('Delete', 'মুছুন')}</button> : null}
          </form>
        </Sheet>
      ) : null}
    </div>
  );
};

export default CareVaccines;
