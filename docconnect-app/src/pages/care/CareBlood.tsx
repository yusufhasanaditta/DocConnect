import { useState, type FormEvent } from 'react';
import { Droplet, HandHeart, PhoneCall } from 'lucide-react';
import { Chip } from '../../components/care/CareBits';
import MaskedCall from '../../components/care/MaskedCall';
import CareTop from '../../components/care/CareTop';
import Sheet from '../../components/doctor/Sheet';
import { AREAS, AREA_IDS, type AreaId } from '../../data/careData';
import { BLOOD_GROUPS } from '../../data/plans';
import { useCare } from '../../context/careContext';
import { useHere } from '../../hooks/useHere';
import { useNow } from '../../hooks/useNow';
import { useLang } from '../../hooks/usePrefs';
import { dhakaDate, plusDays } from '../../lib/careSlots';
import type { Donor } from '../../lib/clinicTypes';
import { kmLabel, roadKm } from '../../lib/geo';

/** Common gap between two whole-blood donations. */
const REST_DAYS = 120;

const CareBlood = () => {
  const { t, p, n } = useLang();
  const { view, act, signedIn } = useCare();
  const here = useHere();
  const today = dhakaDate(useNow());
  const [group, setGroup] = useState('');
  const [ask, setAsk] = useState<Donor>();
  const [joining, setJoining] = useState(false);
  const [calling, setCalling] = useState<{ name: string; group: string }>();
  const mine = view.donors.find((d) => d.userId && d.userId === view.me.id);
  const rested = (d: Donor) => !d.lastGave || d.lastGave <= plusDays(today, -REST_DAYS);
  const donors = view.donors.filter((d) => d !== mine && (!group || d.group === group)).sort((a, b) => Number(rested(b)) - Number(rested(a)) || roadKm(here, AREAS[a.area]) - roadKm(here, AREAS[b.area]));
  const agreed = mine ? view.bloodAsks.filter((b) => b.donorId === mine.id && b.status === 'yes') : [];
  const toMe = mine ? view.bloodAsks.filter((b) => b.donorId === mine.id && b.status === 'asked') : [];

  const send = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (ask && await act({ type: 'blood.ask', donorId: ask.id, place: String(new FormData(e.currentTarget).get('place')) })) setAsk(undefined);
  };
  const join = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    if (await act({ type: 'donor.set', group: String(f.get('group')), area: String(f.get('area')) as AreaId, phone: String(f.get('phone')), lastGave: String(f.get('lastGave') ?? ''), on: f.has('on') })) setJoining(false);
  };

  return (
    <div className="screen care-screen">
      <CareTop title={t('Blood donors', 'রক্তদাতা')} right={<button type="button" className="c-btn c-btn--soft" disabled={!signedIn} onClick={() => setJoining(true)}><HandHeart size={17} aria-hidden="true" /> {mine ? t('My listing', 'আমার তালিকা') : t('Donate', 'রক্ত দিন')}</button>} />
      <div className="care-pad care-narrow health-page">
        {toMe.map((b) => (
          <section key={b.id} className="ecard" role="status">
            <h2>{t('Someone needs your blood', 'কারও আপনার রক্ত দরকার')}</h2>
            <p>{b.fromName}, {b.place}</p>
            <div className="two-col"><button type="button" className="c-btn c-btn--soft" onClick={() => act({ type: 'blood.answer', id: b.id, yes: false })}>{t('Not now', 'এখন নয়')}</button><button type="button" className="c-btn c-btn--primary" onClick={() => act({ type: 'blood.answer', id: b.id, yes: true })}>{t('Yes, I can', 'হ্যাঁ, পারব')}</button></div>
          </section>
        ))}
        {agreed.map((b) => <section key={b.id} className="c-card c-head"><span><strong>{b.fromName}</strong><br /><small className="c-sub">{b.place}</small></span><button type="button" className="c-btn c-btn--primary" onClick={() => setCalling({ name: b.fromName, group: mine!.group })}><PhoneCall size={17} aria-hidden="true" /> {t('Call', 'কল')}</button></section>)}
        <fieldset style={{ border: 0 }}>
          <legend className="c-h2">{t('Which group?', 'কোন গ্রুপ?')}</legend>
          <div className="pick-grid">{BLOOD_GROUPS.map((g) => <button key={g} type="button" className="pick" aria-pressed={group === g} onClick={() => setGroup(group === g ? '' : g)}>{g}</button>)}</div>
        </fieldset>
        <div className="c-list">
          {donors.map((d) => {
            const sent = view.bloodAsks.find((b) => b.donorId === d.id && b.fromId === view.me.id);
            return (
              <article key={d.id} className="c-card c-row line-item">
                <span className="line-icon"><b>{d.group}</b></span>
                <div className="c-row-main"><h3>{d.name}</h3><p>{p(AREAS[d.area].name)}, {n(kmLabel(roadKm(here, AREAS[d.area])))} {t('km', 'কিমি')}</p>
                  <div className="c-chips">{rested(d) ? <Chip tone="now" label={t('Can give now', 'এখন দিতে পারবেন')} /> : <Chip tone="off" label={t('Resting after donating', 'রক্ত দিয়ে বিশ্রামে')} />}</div></div>
                {sent?.status === 'yes' ? <button type="button" className="c-btn c-btn--primary" onClick={() => setCalling(d)}><PhoneCall size={17} aria-hidden="true" /> {t('Call', 'কল')}</button>
                  : sent?.status === 'asked' ? <Chip tone="busy" label={t('Asked', 'অনুরোধ গেছে')} />
                    : <button type="button" className="c-btn c-btn--soft" disabled={!signedIn || !rested(d)} onClick={() => setAsk(d)}><Droplet size={17} aria-hidden="true" /> {t('Ask', 'অনুরোধ')}</button>}
              </article>
            );
          })}
          {donors.length ? null : <p className="c-sub">{t('No donor with this group is listed yet.', 'এই গ্রুপের কোনো দাতা এখনো নেই।')}</p>}
        </div>
        <p className="c-hint">{t('Numbers are never shown: once a donor agrees, you talk through DocConnect. In danger to life, go to a hospital blood bank first. Donors here are invented.', 'নম্বর কখনো দেখানো হয় না: দাতা রাজি হলে ডককানেক্টের মাধ্যমে কথা হয়। প্রাণের ঝুঁকি থাকলে আগে হাসপাতালের ব্লাড ব্যাংকে যান। এখানকার দাতারা কাল্পনিক।')}</p>
      </div>
      {calling ? <MaskedCall name={calling.name} group={calling.group} onClose={() => setCalling(undefined)} /> : null}
      {ask ? (
        <Sheet title={t(`Ask ${ask.name}`, `${ask.name}-কে অনুরোধ`)} onClose={() => setAsk(undefined)} footer={<button type="submit" form="ask" className="c-btn c-btn--primary c-btn--block">{t('Send request', 'অনুরোধ পাঠান')}</button>}>
          <form id="ask" className="c-form" onSubmit={send}><label className="c-field"><span>{t('Which hospital, and when?', 'কোন হাসপাতাল, কখন?')}</span><input className="form-input" name="place" required maxLength={120} /></label></form>
        </Sheet>
      ) : null}
      {joining ? (
        <Sheet title={t('Give blood', 'রক্ত দিন')} onClose={() => setJoining(false)} footer={<button type="submit" form="join" className="c-btn c-btn--primary c-btn--block">{t('Save', 'রাখুন')}</button>}>
          <form id="join" className="c-form" onSubmit={join}>
            <div className="two-col">
              <label className="c-field"><span>{t('My group', 'আমার গ্রুপ')}</span><select className="form-input" name="group" defaultValue={mine?.group ?? view.persons.find((x) => x.relation === 'self')?.blood}>{BLOOD_GROUPS.map((g) => <option key={g}>{g}</option>)}</select></label>
              <label className="c-field"><span>{t('Area', 'এলাকা')}</span><select className="form-input" name="area" defaultValue={mine?.area ?? here.area}>{AREA_IDS.map((a) => <option key={a} value={a}>{p(AREAS[a].name)}</option>)}</select></label>
              <label className="c-field"><span>{t('Mobile number', 'মোবাইল নম্বর')}</span><input className="form-input" name="phone" type="tel" inputMode="numeric" required pattern="01[3-9][0-9]{8}" defaultValue={mine?.phone} placeholder="01XXXXXXXXX" /></label>
              <label className="c-field"><span>{t('Last gave on', 'শেষ কবে দিয়েছেন')}</span><input className="form-input" name="lastGave" type="date" max={today} defaultValue={mine?.lastGave} /></label>
            </div>
            <label className="c-switch"><span>{t('Show me to people who need blood', 'যাঁদের রক্ত দরকার তাঁরা আমাকে দেখুন')}</span><input type="checkbox" name="on" defaultChecked={mine?.on ?? true} /></label>
          </form>
        </Sheet>
      ) : null}
    </div>
  );
};

export default CareBlood;
