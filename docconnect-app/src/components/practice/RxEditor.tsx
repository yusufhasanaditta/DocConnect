import { Fragment, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { BookmarkPlus, LayoutList, OctagonAlert, Pin as PinIcon, Settings2, Trash2, TriangleAlert } from 'lucide-react';
import Sheet from '../doctor/Sheet';
import DrugSearch from './DrugSearch';
import PinSheet from './PinSheet';
import ProblemHelp from './ProblemHelp';
import RxItemCard from './RxItemCard';
import RxSuggest from './RxSuggest';
import SectionSheet from './SectionSheet';
import VitalsFields from './VitalsFields';
import { checkRx, drugName, drugOf, registerDrugs, type Drug } from '../../data/drugs';
import { FOOD_ADVICE, type RxTemplate } from '../../data/rxTemplates';
import { useCare } from '../../context/careContext';
import { useNow } from '../../hooks/useNow';
import { useLang } from '../../hooks/usePrefs';
import { useStamp } from '../../hooks/useStamp';
import { useToast } from '../../hooks/useToast';
import { dhakaDate } from '../../lib/careSlots';
import type { Visit } from '../../lib/careTypes';
import type { RxItem, RxKit } from '../../lib/clinicTypes';
import { menuOf } from '../../lib/labRules';
import { activeItems } from '../../lib/medicine';
import { personKey } from '../../lib/person';
import { BASE, fromPin, readDraft, sectionsOf, type RxDraft } from '../../lib/rxForm';

const SAVE_AFTER_MS = 1500;
const MAX: Record<string, number> = { complaints: 600, history: 600, findings: 600, diagnosis: 200, advice: 1000 };
const toggle = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

/** Writing a prescription. It saves itself as it is typed, keeps the order and
 *  sections this doctor chose, and adds a medicine only when asked. */
const RxEditor = ({ visit, onSaved }: { visit: Visit; onSaved: () => void }) => {
  const { t, p, n } = useLang();
  const { view, act } = useCare();
  const toast = useToast();
  const stamp = useStamp();
  const now = useNow();
  const old = view.rxs.find((r) => r.visitId === visit.id);
  const draft = view.drafts.find((x) => x.id === visit.id);
  const blank: RxDraft = {
    vitals: { ...(old?.vitals ?? visit.vitals) }, words: { complaints: old?.complaints ?? '', history: old?.history ?? '', findings: old?.findings ?? '', diagnosis: old?.diagnosis ?? '', advice: old?.advice ?? '' },
    items: old?.items ?? [], tests: old?.tests ?? [], followUp: old?.followUp ?? 0, more: {},
  };
  const sections = sectionsOf(view.rxForms[0]?.sections);
  for (const m of old?.more ?? []) { const s = sections.find((x) => x.title === m.title); if (s) blank.more[s.id] = m.text; }
  const [data, setData] = useState<RxDraft>(() => {
    const kept = draft ? readDraft(draft.data) : undefined;
    registerDrugs([...view.pins.map((x) => x.med), ...view.rxKits.flatMap((k) => k.items.map((i) => i.med)), ...(kept?.items.map((i) => i.med) ?? [])]);
    return kept ?? blank;
  });
  const [restored, setRestored] = useState(Boolean(draft));
  const [accepted, setAccepted] = useState('');
  const [busy, setBusy] = useState(false);
  const [sheet, setSheet] = useState<'pins' | 'sections' | 'kits'>();
  const [group, setGroup] = useState('');
  const set = (patch: Partial<RxDraft>) => setData((d) => ({ ...d, ...patch }));

  const text = JSON.stringify(data);
  const lastSaved = useRef(text);
  const send = useRef(act);
  useEffect(() => { send.current = act; });
  useEffect(() => {
    if (text === lastSaved.current || busy) return;
    const timer = window.setTimeout(() => { lastSaved.current = text; void send.current({ type: 'draft.save', visitId: visit.id, data: text }); }, SAVE_AFTER_MS);
    return () => window.clearTimeout(timer);
  }, [text, busy, visit.id]);

  const itemFor = (d: Drug): RxItem => {
    const pin = view.pins.find((x) => x.drugId === d.id);
    if (pin) return fromPin(pin);
    const food = FOOD_ADVICE[d.cls];
    return { drugId: d.id, med: d, dose: d.dose, days: d.days, food: d.food, note: '', eat: food?.eat ? p(food.eat) : '', avoid: food?.avoid ? p(food.avoid) : '' };
  };
  const person = view.persons.find((x) => x.id === personKey(visit));
  const allergies = person?.allergies ?? [];
  const today = dhakaDate(now);
  // Medicines still running from someone else's prescription count too.
  const running = useMemo(() => {
    const live = activeItems(view.rxs.filter((r) => personKey(r) === personKey(visit) && r.visitId !== visit.id), today).map((x) => x.item);
    registerDrugs(live.map((x) => x.med));
    return live.map((x) => x.drugId);
  }, [view.rxs, visit, today]);
  const written = data.items.map((i) => i.drugId);
  const warnings = checkRx([...written, ...running], allergies).filter((w) => w.drugs.some((brand) => written.some((id) => drugOf(id)?.brand === brand)));
  const stops = warnings.filter((w) => w.level === 'stop').map((w) => w.drugs.join('+') + w.why[0]).join('|');
  const flag = (d: Drug) => { registerDrugs([d]); const w = checkRx([d.id, ...written, ...running], allergies).find((y) => y.level === 'stop' && y.drugs.includes(d.brand)); return w ? p(w.why) : ''; };

  const lab = view.orgs.find((o) => o.id === visit.orgId && o.modules.includes('lab'));
  const menu = menuOf(view, lab?.id ?? '');
  const addItem = (item: RxItem) => { registerDrugs([item.med]); setData((d) => (d.items.some((i) => i.drugId === item.drugId) ? d : { ...d, items: [...d.items, item] })); };
  const mergeWords = (d: RxDraft, x: Partial<RxDraft['words']>) => ({ ...d.words, ...Object.fromEntries(Object.entries(x).filter(([k, v]) => v && !d.words[k as keyof RxDraft['words']])) });
  const addIdea = (x: RxTemplate) => {
    x.drugs.forEach((id) => { const d = drugOf(id); if (d) addItem(itemFor(d)); });
    setData((d) => ({ ...d, tests: [...new Set([...d.tests, ...x.tests.filter((id) => menu.some((m) => m.id === id))])], words: mergeWords(d, { diagnosis: x.diagnosis, advice: x.advice }), followUp: d.followUp || x.followUp }));
  };
  const addKit = (k: RxKit) => {
    k.items.forEach(addItem);
    setData((d) => ({ ...d, tests: [...new Set([...d.tests, ...k.tests])], words: mergeWords(d, { complaints: k.complaints, findings: k.findings, diagnosis: k.diagnosis, advice: k.advice }), followUp: d.followUp || k.followUp }));
    setSheet(undefined);
  };
  // The server puts its own copy of the medicine on every line.
  const strip = (items: RxItem[]) => items.map((i) => ({ ...i, med: undefined }));
  const saveKit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const { complaints, findings, diagnosis, advice } = data.words;
    if (await act({ type: 'kit.save', kit: { name: String(new FormData(e.currentTarget).get('name')), complaints, findings, diagnosis, advice, items: strip(data.items), tests: data.tests, followUp: data.followUp } })) { setSheet(undefined); toast(t('Template saved', 'টেমপ্লেট রাখা হলো')); }
  };
  const pin = async (i: RxItem) => {
    if (view.pins.some((x) => x.drugId === i.drugId)) { await act({ type: 'pin.drop', drugId: i.drugId }); return; }
    if (await act({ type: 'pin.set', pin: { ...i, eat: i.eat ?? '', avoid: i.avoid ?? '', why: i.why ?? '', group: '' } })) toast(t('Pinned with this dose', 'এই ডোজসহ পিন হলো'));
  };
  const save = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const more = sections.flatMap((x) => (x.on && data.more[x.id]?.trim() ? [{ title: x.title, text: data.more[x.id].trim() }] : []));
    const done = await act({ type: 'rx.save', visitId: visit.id, vitals: data.vitals, ...data.words, items: strip(data.items), tests: data.tests, followUp: data.followUp, more });
    if (done) { lastSaved.current = text; toast(t('Saved. The patient has it now', 'সংরক্ষিত। রোগী পেয়ে গেছেন')); onSaved(); }
    setBusy(false);
  };

  const groups = [...new Set(view.pins.map((x) => x.group).filter(Boolean))];
  const area = (key: keyof RxDraft['words'], rows = 2) => {
    const label = p(BASE.find((x) => x.id === key)!.name);
    const props = { className: 'form-input', maxLength: MAX[key], value: data.words[key], onChange: (e: { target: { value: string } }) => set({ words: { ...data.words, [key]: e.target.value } }) };
    return <label className="c-field"><span>{label}</span>{key === 'diagnosis' ? <input {...props} /> : <textarea rows={rows} {...props} />}</label>;
  };
  const parts: Record<string, React.ReactNode> = {
    vitals: <section><h2 className="c-h2">{t('Vitals', 'ভাইটাল')}</h2><VitalsFields value={data.vitals} onChange={(vitals) => set({ vitals: { ...vitals } })} /></section>,
    complaints: area('complaints'), history: area('history'), findings: area('findings'), diagnosis: area('diagnosis'), advice: area('advice', 3),
    tests: <section><h2 className="c-h2">{t('Tests', 'পরীক্ষা')}{data.tests.length ? <small className="c-sub"> {n(data.tests.length)}</small> : null}</h2><div className="pick-grid">{menu.map((x) => <button key={x.id} type="button" className="pick" aria-pressed={data.tests.includes(x.id)} onClick={() => set({ tests: toggle(data.tests, x.id) })}>{p(x.name)}</button>)}</div></section>,
    followUp: <label className="c-field"><span>{t('Come back after (days, 0 for none)', 'কত দিন পর আসবেন (০ মানে দরকার নেই)')}</span><input className="form-input" type="number" inputMode="numeric" min={0} max={365} value={data.followUp} onChange={(e) => set({ followUp: Number(e.target.value) })} /></label>,
    medicines: (
      <section className="c-form rx-meds">
        <div className="c-head"><h2>{t('Medicines', 'ওষুধ')}</h2><button type="button" className="c-btn c-btn--quiet" onClick={() => setSheet('pins')}><PinIcon size={17} aria-hidden="true" /> {t('My medicines', 'আমার ওষুধ')}</button></div>
        {view.pins.length ? (
          <div className="pin-bar">
            {groups.length > 1 ? <div className="c-scroller" role="group" aria-label={t('Group', 'গ্রুপ')}><button type="button" className={`c-pill${group ? '' : ' is-on'}`} aria-pressed={!group} onClick={() => setGroup('')}>{t('All', 'সব')}</button>{groups.map((g) => <button key={g} type="button" className={`c-pill${group === g ? ' is-on' : ''}`} aria-pressed={group === g} onClick={() => setGroup(g)}>{g}</button>)}</div> : null}
            <div className="pin-row">{view.pins.filter((x) => !group || x.group === group).map((x) => { const bad = flag(x.med); const isIn = written.includes(x.drugId); return <button key={x.id} type="button" className={`rx-pin${bad && !isIn ? ' is-bad' : ''}`} aria-pressed={isIn} title={bad || x.med.generic} onClick={() => (isIn ? set({ items: data.items.filter((i) => i.drugId !== x.drugId) }) : addItem(fromPin(x)))}><PinIcon size={14} aria-hidden="true" />{drugName(x.med)}{bad && !isIn ? <small>{bad}</small> : null}</button>; })}</div>
          </div>
        ) : null}
        <DrugSearch label={t('Add a medicine', 'ওষুধ যোগ করুন')} onPick={(d) => addItem(itemFor(d))} filters flag={flag} />
        <ProblemHelp typed={`${data.words.diagnosis} ${data.words.complaints}`} allergies={allergies} running={running} written={written} onAdd={addItem} itemFor={itemFor} />
        {warnings.length ? (
          <ul className="warn" role="alert">
            {warnings.map((w) => <li key={w.drugs.join() + w.why[0]} className={w.level === 'stop' ? 'is-stop' : ''}>{w.level === 'stop' ? <OctagonAlert size={19} aria-hidden="true" /> : <TriangleAlert size={19} aria-hidden="true" />}<span><strong>{w.level === 'stop' ? t('Do not combine', 'একসঙ্গে নয়') : t('Take care', 'সতর্ক থাকুন')}: {w.drugs.join(', ')}</strong>{p(w.why)}</span></li>)}
          </ul>
        ) : null}
        {data.items.length ? <ul className="c-list" style={{ listStyle: 'none' }}>{data.items.map((x) => <RxItemCard key={x.drugId} item={x} pinned={view.pins.some((y) => y.drugId === x.drugId)} onPin={() => pin(x)} onChange={(next) => set({ items: data.items.map((i) => (i === x ? next : i)) })} onRemove={() => set({ items: data.items.filter((i) => i !== x) })} />)}</ul> : null}
      </section>
    ),
  };

  return (
    <form className="c-form" onSubmit={save}>
      <div className="rx-tools">
        <button type="button" className="c-btn c-btn--soft" onClick={() => setSheet('kits')}><LayoutList size={17} aria-hidden="true" /> {t('Templates', 'টেমপ্লেট')}</button>
        <button type="button" className="c-btn c-btn--soft" onClick={() => setSheet('sections')}><Settings2 size={17} aria-hidden="true" /> {t('Arrange', 'সাজান')}</button>
        <span className="c-sub" role="status">{draft ? t(`Draft saved ${stamp(draft.at)}`, `খসড়া রাখা হয়েছে ${stamp(draft.at)}`) : t('Saves itself as you write', 'লেখার সাথে নিজেই জমা হয়')}</span>
      </div>
      {restored ? <p className="ops-note"><span className="grow">{t('This is the draft you left.', 'আপনার রেখে যাওয়া খসড়া এটি।')}</span><button type="button" className="c-btn c-btn--quiet" onClick={() => { setData(blank); setRestored(false); }}>{t('Start again', 'নতুন করে শুরু')}</button></p> : null}
      {sections.filter((x) => x.on).map((x) => <Fragment key={x.id}>{parts[x.id] ?? <label className="c-field"><span>{x.title}</span><textarea className="form-input" rows={2} maxLength={600} value={data.more[x.id] ?? ''} onChange={(e) => set({ more: { ...data.more, [x.id]: e.target.value } })} /></label>}</Fragment>)}
      {stops ? <label className="c-switch"><span>{t('I have seen the red warnings and still want this', 'লাল সতর্কতা দেখেছি, তবুও এটিই দিতে চাই')}</span><input type="checkbox" checked={accepted === stops} onChange={(e) => setAccepted(e.target.checked ? stops : '')} /></label> : null}
      <button type="submit" className="c-btn c-btn--primary c-btn--block" disabled={busy || (Boolean(stops) && accepted !== stops) || !(data.items.length || data.tests.length || data.words.advice.trim())}>{t('Save and send to the patient', 'সংরক্ষণ করে রোগীকে পাঠান')}</button>
      <p className="c-hint">{t('Warnings come from a short sample list. They do not replace your own check.', 'সতর্কতা একটি ছোট নমুনা তালিকা থেকে আসে। নিজের যাচাইয়ের বিকল্প নয়।')}</p>
      {sheet === 'pins' ? <PinSheet itemFor={itemFor} onClose={() => setSheet(undefined)} /> : null}
      {sheet === 'sections' ? <SectionSheet sections={sections} onClose={() => setSheet(undefined)} /> : null}
      {sheet === 'kits' ? (
        <Sheet title={t('Templates', 'টেমপ্লেট')} onClose={() => setSheet(undefined)}>
          <div className="c-form">
            {data.items.length || data.words.diagnosis ? <form className="claim" onSubmit={saveKit}><label className="c-field"><span>{t('Keep what is written now as', 'এখনকার লেখাটি এই নামে রাখুন')}</span><input className="form-input" name="name" required maxLength={60} defaultValue={data.words.diagnosis} /></label><button type="submit" className="c-btn c-btn--soft"><BookmarkPlus size={17} aria-hidden="true" /> {t('Keep', 'রাখুন')}</button></form> : null}
            {view.rxKits.length ? <ul className="queue-list">{view.rxKits.map((k) => <li key={k.id}><span className="grow"><strong>{k.name}</strong><small>{k.items.map((i) => (i.med ? drugName(i.med) : '')).join(', ')}</small></span><button type="button" className="icon-btn" aria-label={t(`Delete ${k.name}`, `${k.name} মুছুন`)} onClick={() => act({ type: 'kit.drop', id: k.id })}><Trash2 size={18} /></button><button type="button" className="c-btn c-btn--soft" onClick={() => addKit(k)}>{t('Use', 'ব্যবহার')}</button></li>)}</ul> : null}
            <RxSuggest typed={`${data.words.complaints} ${data.words.diagnosis}`} allergies={allergies} running={running} onUse={(x) => { addIdea(x); setSheet(undefined); }} />
          </div>
        </Sheet>
      ) : null}
    </form>
  );
};

export default RxEditor;
