import { useMemo, useState } from 'react';
import { BadgeCheck, Building2, Download, PhoneOff, Plus, Stethoscope } from 'lucide-react';
import { Choice } from '../../components/admin/Bits';
import { BarsH } from '../../components/admin/Charts';
import ConfirmDialog, { type Ask } from '../../components/admin/ConfirmDialog';
import { DataTable, type Column } from '../../components/admin/DataTable';
import KpiCard from '../../components/admin/KpiCard';
import { ListingForm, PersonForm } from '../../components/admin/ListingForm';
import { Waiting } from '../../components/admin/SiteBits';
import { KeyVal, PageHead, Panel, Pill, Segmented } from '../../components/admin/ui';
import { useAdmin } from '../../components/admin/useAdmin';
import { useSite } from '../../components/admin/useSite';
import { DISTRICTS, LISTING_TYPES, SOURCES, TYPE_NAME, TYPE_PLURAL, districtName, fieldName, type DirectoryDoctor, type Listing } from '../../lib/directory';
import type { DirectoryAdmin } from '../../lib/siteTypes';

const VIEWS = ['places', 'doctors', 'quality', 'imports'] as const;

const Directory = () => {
  const { t, p, n, day, dateOf } = useAdmin();
  const { data, error, send, retry } = useSite<DirectoryAdmin>({ type: 'directory' });
  const [view, setView] = useState<(typeof VIEWS)[number]>('places');
  const [type, setType] = useState('');
  const [district, setDistrict] = useState('');
  const [state, setState] = useState('');
  const [form, setForm] = useState<Listing | 'new' | null>(null);
  const [person, setPerson] = useState<DirectoryDoctor | null>(null);
  const [ask, setAsk] = useState<Ask | null>(null);
  const [busy, setBusy] = useState(false);
  const title = t('Public directory', 'পাবলিক তালিকা');
  const list = useMemo(() => data?.listings ?? [], [data]);
  const byId = useMemo(() => new Map(list.map((x) => [x.id, x])), [list]);
  const rows = useMemo(() => list.filter((x) => (!type || x.type === type) && (!district || x.district === district) && (!state || (state === 'hidden' ? x.isHidden : state === 'claimed' ? Boolean(x.claimedBy) : state === 'verified' ? x.status === 'verified' : state === 'phone' ? !x.phones.length : !x.address))), [list, type, district, state]);
  if (!data) return <Waiting title={title} error={error} retry={retry} />;
  const count = (v: number) => n(v.toLocaleString('en-IN'));
  const lacks = (test: (x: Listing) => boolean) => list.filter(test).length;
  const said = t('Saved', 'সেভ হয়েছে');
  const askWhy = (heading: string, body: string, yes: string, onYes: Ask['onYes']) => setAsk({ title: heading, body, yes, danger: true, reason: t('Reason', 'কারণ'), onYes });
  const runImport = () => setAsk({
    title: t('Load the collected list?', 'সংগ্রহ করা তালিকা লোড করবেন?'), yes: t('Load', 'লোড করুন'),
    body: t(`The file holds ${data.collected.places} places and ${data.collected.doctors} doctors, collected on ${data.collected.asOf}. Fields a person changed stay as they are, and nobody gets an account.`, `ফাইলে ${n(data.collected.places)}টি জায়গা ও ${n(data.collected.doctors)} জন ডাক্তার আছে। মানুষের বদলানো তথ্য একই থাকবে, কারও অ্যাকাউন্ট তৈরি হবে না।`),
    onYes: async () => { setBusy(true); await send({ type: 'directory.import' }, t('Loaded', 'লোড হয়েছে')); setBusy(false); },
  });
  const columns: Column<Listing>[] = [
    { key: 'name', header: t('Place', 'জায়গা'), grow: true, sortValue: (x) => x.name, csv: (x) => x.name, render: (x) => <span className="dt-user"><span><b>{x.name}</b><em>{p(TYPE_NAME[x.type])}</em></span></span> },
    { key: 'district', header: t('District', 'জেলা'), sortValue: (x) => x.district, csv: (x) => x.district, render: (x) => p(districtName(x.district)) },
    { key: 'phone', header: t('Phone', 'ফোন'), sortValue: (x) => x.phones.length, csv: (x) => x.phones.join(' '), render: (x) => (x.phones[0] ? n(x.phones[0]) : <span className="dt-muted">{t('None', 'নেই')}</span>) },
    { key: 'state', header: t('Status', 'অবস্থা'), sortValue: (x) => `${x.isHidden}${x.status}`, csv: (x) => [x.status, x.claimedBy && 'claimed', x.isHidden && 'hidden'].filter(Boolean).join(' '), render: (x) => <span className="ad-acts">{x.isHidden ? <Pill>{t('Hidden', 'লুকানো')}</Pill> : null}{x.claimedBy ? <Pill tone="blue">{t('Claimed', 'মালিক আছেন')}</Pill> : null}<Pill tone={x.status === 'verified' ? 'green' : 'amber'}>{x.status === 'verified' ? t('Verified', 'যাচাই করা') : t('Not verified', 'যাচাই হয়নি')}</Pill></span> },
    { key: 'source', header: t('Source', 'সূত্র'), sortValue: (x) => x.source, csv: (x) => x.sourceUrl || x.source, render: (x) => (x.sourceUrl ? <a href={x.sourceUrl} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()}>{SOURCES[x.source]?.name.split(' ')[0] ?? x.source}</a> : SOURCES[x.source]?.name ?? x.source) },
    { key: 'act', header: t('Action', 'কাজ'), isAction: true, align: 'right', render: (x) => <span className="ad-acts"><button type="button" className="ad-btn ad-btn--ghost" onClick={() => setForm(x)}>{t('Edit', 'বদলান')}<span className="sr-only"> {x.name}</span></button>{x.claimedBy ? <button type="button" className="ad-btn ad-btn--ghost" onClick={() => askWhy(t(`Take ${x.name} back from its owner?`, `${x.name} মালিকের কাছ থেকে ফেরত নেবেন?`), t('The owner can no longer edit it. Their account stays.', 'মালিক আর বদলাতে পারবেন না। অ্যাকাউন্ট থাকবে।'), t('Take back', 'ফেরত নিন'), (reason) => send({ type: 'listing.release', id: x.id, reason }, said))}>{t('Take back', 'ফেরত')}</button> : null}</span> },
  ];
  const people: Column<DirectoryDoctor>[] = [
    { key: 'name', header: t('Doctor', 'ডাক্তার'), grow: true, sortValue: (x) => x.name, csv: (x) => x.name, render: (x) => <span className="dt-user"><span><b>{x.name}</b><em>{x.post}</em></span></span> },
    { key: 'field', header: t('Field', 'বিষয়'), sortValue: (x) => x.specialty, csv: (x) => fieldName(x.specialty)[0], render: (x) => p(fieldName(x.specialty)) },
    { key: 'place', header: t('Works at', 'যেখানে কাজ করেন'), csv: (x) => x.places.map((id) => byId.get(id)?.name).join('; '), render: (x) => byId.get(x.places[0])?.name ?? '' },
    { key: 'state', header: t('Status', 'অবস্থা'), csv: (x) => [x.status, x.isHidden && 'hidden'].filter(Boolean).join(' '), render: (x) => <span className="ad-acts">{x.isHidden ? <Pill>{t('Hidden', 'লুকানো')}</Pill> : null}<Pill tone={x.claimedBy ? 'green' : 'amber'}>{x.claimedBy ? t('Claimed', 'দাবি করা') : t('Not claimed', 'দাবিহীন')}</Pill></span> },
    { key: 'act', header: t('Action', 'কাজ'), isAction: true, align: 'right', render: (x) => <span className="ad-acts"><button type="button" className="ad-btn ad-btn--ghost" onClick={() => setPerson(x)}>{t('Edit', 'বদলান')}</button><button type="button" className="ad-btn ad-btn--ghost" onClick={() => void send({ type: x.isHidden ? 'person.show' : 'person.hide', id: x.id }, said)}>{x.isHidden ? t('Show', 'দেখান') : t('Hide', 'লুকান')}</button>{x.claimedBy ? null : <button type="button" className="ad-btn ad-btn--danger" onClick={() => askWhy(t(`Delete ${x.name}?`, `${x.name} মুছবেন?`), t('The page goes away and does not come back with the next load.', 'পাতা চলে যাবে, পরের লোডেও ফিরবে না।'), t('Delete', 'মুছুন'), (reason) => send({ type: 'person.remove', id: x.id, reason }, t('Deleted', 'মোছা হয়েছে')))}>{t('Delete', 'মুছুন')}</button>}</span> },
  ];
  const bulk = (ids: string[], clear: () => void) => {
    const go = (kind: string) => async () => { if (await send({ type: kind, ids }, said)) clear(); };
    return (
      <>
        <button type="button" className="ad-btn ad-btn--ghost" onClick={go('listing.verify')}>{t('Mark verified', 'যাচাই করা দিন')}</button><button type="button" className="ad-btn ad-btn--ghost" onClick={go('listing.unverify')}>{t('Not verified', 'যাচাই হয়নি')}</button>
        <button type="button" className="ad-btn ad-btn--ghost" onClick={go('listing.hide')}>{t('Hide', 'লুকান')}</button><button type="button" className="ad-btn ad-btn--ghost" onClick={go('listing.show')}>{t('Show', 'দেখান')}</button>
        <button type="button" className="ad-btn ad-btn--danger" onClick={() => askWhy(t(`Delete ${ids.length} places?`, `${n(ids.length)}টি জায়গা মুছবেন?`), t('Claimed places cannot be deleted. Deleted ones do not come back with the next load.', 'মালিক আছেন এমন জায়গা মোছা যায় না। মোছা জায়গা পরের লোডে ফেরে না।'), t('Delete', 'মুছুন'), async (reason) => { if (await send({ type: 'listing.remove', ids, reason }, t('Deleted', 'মোছা হয়েছে'))) clear(); })}>{t('Delete', 'মুছুন')}</button>
      </>
    );
  };
  return (
    <div className="ad-page">
      <PageHead title={title} subtitle={t('Real hospitals, clinics and doctors from open public sources. A listing is not an account.', 'উন্মুক্ত সূত্রের আসল হাসপাতাল, ক্লিনিক ও ডাক্তার। তালিকায় থাকা মানে অ্যাকাউন্ট নয়।')} actions={<><button type="button" className="ad-btn ad-btn--ghost" disabled={busy} onClick={runImport}><Download size={16} aria-hidden="true" /> {t('Load the list', 'তালিকা লোড')}</button><button type="button" className="ad-btn ad-btn--primary" onClick={() => setForm('new')}><Plus size={16} aria-hidden="true" /> {t('Add a place', 'জায়গা যোগ')}</button></>} />
      <div className="ad-kpis">
        <KpiCard label={t('Places', 'জায়গা')} value={list.length} Icon={Building2} note={t(`${lacks((x) => x.isHidden)} hidden`, `লুকানো ${n(lacks((x) => x.isHidden))}`)} />
        <KpiCard label={t('Doctors', 'ডাক্তার')} value={data.doctors.length} Icon={Stethoscope} note={t('Names and posts from official pages', 'সরকারি পাতার নাম ও পদ')} />
        <KpiCard label={t('Claimed by owners', 'মালিক দাবি করেছেন')} value={lacks((x) => Boolean(x.claimedBy))} Icon={BadgeCheck} note={t(`${lacks((x) => x.status === 'verified')} verified`, `যাচাই করা ${n(lacks((x) => x.status === 'verified'))}`)} />
        <KpiCard label={t('Without a phone', 'ফোন নেই')} value={lacks((x) => !x.phones.length)} Icon={PhoneOff} note={t('Left empty, not guessed', 'ফাঁকা রাখা, বানানো নয়')} />
      </div>
      <div className="ad-toolbar"><Segmented options={VIEWS} value={view} onChange={setView} nameOf={(v) => ({ places: t('Places', 'জায়গা'), doctors: t('Doctors', 'ডাক্তার'), quality: t('Quality', 'তথ্যের মান'), imports: t('Loads', 'লোডের ইতিহাস') })[v]} /></div>
      {view === 'places' ? (
        <Panel><DataTable key={`${type}${district}${state}`} rows={rows} columns={columns} getId={(x) => x.id} csvName="directory-places" searchKeys={(x) => `${x.name} ${x.nameBn} ${x.district} ${x.upazila} ${x.phones.join(' ')}`} bulkActions={bulk} pageSize={20}
          toolbarExtra={<><Choice label={t('Type', 'ধরন')} value={type} onChange={setType} options={[['', t('Every type', 'সব ধরন')], ...LISTING_TYPES.map((x): [string, string] => [x, p(TYPE_PLURAL[x])])]} /><Choice label={t('District', 'জেলা')} value={district} onChange={setDistrict} options={[['', t('Every district', 'সব জেলা')], ...DISTRICTS.map((d): [string, string] => [d, p(districtName(d))])]} />
            <Choice label={t('Status', 'অবস্থা')} value={state} onChange={setState} options={[['', t('Any status', 'যেকোনো অবস্থা')], ['verified', t('Verified', 'যাচাই করা')], ['claimed', t('Claimed', 'মালিক আছেন')], ['hidden', t('Hidden', 'লুকানো')], ['phone', t('No phone', 'ফোন নেই')], ['address', t('No address', 'ঠিকানা নেই')]]} /></>} /></Panel>
      ) : view === 'doctors' ? (
        <Panel><DataTable rows={data.doctors} columns={people} getId={(x) => x.id} csvName="directory-doctors" searchKeys={(x) => `${x.name} ${x.department} ${x.post} ${byId.get(x.places[0])?.name ?? ''}`} pageSize={20} /></Panel>
      ) : view === 'quality' ? (
        <>
          <div className="ad-cols ad-cols--1-1">
            <Panel title={t('What is missing', 'যা নেই')}><KeyVal rows={[[t('No phone', 'ফোন নেই'), count(lacks((x) => !x.phones.length))], [t('No address', 'ঠিকানা নেই'), count(lacks((x) => !x.address))], [t('No Bangla name', 'বাংলা নাম নেই'), count(lacks((x) => !x.nameBn))], [t('No website', 'ওয়েবসাইট নেই'), count(lacks((x) => !x.website))], [t('Not verified', 'যাচাই হয়নি'), count(lacks((x) => x.status !== 'verified'))], [t('Doctors without a BMDC number', 'বিএমডিসি নম্বর ছাড়া ডাক্তার'), count(data.doctors.filter((x) => !x.bmdc).length)]]} /></Panel>
            <Panel title={t('By type', 'ধরন অনুযায়ী')}><BarsH tone="green" format={count} items={LISTING_TYPES.map((x) => ({ name: p(TYPE_PLURAL[x]), value: lacks((y) => y.type === x) }))} /></Panel>
          </div>
          <Panel title={t('Perhaps the same place twice', 'হয়তো একই জায়গা দুইবার')}>
            {data.twins.length ? <ul className="ad-lines">{data.twins.map(([a, b]) => { const [x, y] = [byId.get(a), byId.get(b)]; return x && y ? <li key={`${a}${b}`}><b>{x.name}</b><span>{y.name}, {p(districtName(y.district))}</span><button type="button" className="ad-btn ad-btn--ghost" onClick={() => setAsk({ title: t('Join these two?', 'দুটি এক করবেন?'), body: t(`${x.name} stays. ${y.name} is joined into it, and its old address leads there.`, `${x.name} থাকবে। ${y.name} এর সঙ্গে মিলবে, পুরোনো ঠিকানা এখানে আসবে।`), yes: t('Join', 'এক করুন'), onYes: () => send({ type: 'listing.merge', keep: a, drop: b }, t('Joined', 'এক হয়েছে')) })}>{t('Join', 'এক করুন')}</button></li> : null; })}</ul> : <p className="ad-muted">{t('None found.', 'পাওয়া যায়নি।')}</p>}
          </Panel>
          <Panel title={t('By district', 'জেলা অনুযায়ী')}><BarsH tone="green" format={count} items={DISTRICTS.map((d) => ({ name: p(districtName(d)), value: lacks((x) => x.district === d) })).sort((a, b) => b.value - a.value)} /></Panel>
        </>
      ) : (
        <Panel title={t('Every load', 'প্রতিটি লোড')}>
          {data.runs.length ? <ul className="ad-lines">{data.runs.map((r) => <li key={r.id}><b>{day(new Date(r.at).toISOString().slice(0, 10))}</b><span>{t(`Places: ${r.places.added} new, ${r.places.changed} changed, ${r.places.same} the same, ${r.places.skipped} left out. Doctors: ${r.doctors.added} new, ${r.doctors.changed} changed, ${r.doctors.same} the same, ${r.doctors.skipped} left out.`, `জায়গা: নতুন ${n(r.places.added)}, বদল ${n(r.places.changed)}, একই ${n(r.places.same)}, বাদ ${n(r.places.skipped)}। ডাক্তার: নতুন ${n(r.doctors.added)}, বদল ${n(r.doctors.changed)}, একই ${n(r.doctors.same)}, বাদ ${n(r.doctors.skipped)}।`)}</span><span>{r.by}, {t('list of', 'তালিকার তারিখ')} {dateOf(r.asOf, { day: 'numeric', month: 'short', year: 'numeric' })}</span></li>)}</ul> : <p className="ad-muted">{t('Nothing loaded yet.', 'এখনো কিছু লোড হয়নি।')}</p>}
          <p className="ad-note">{t('Sources: ', 'সূত্র: ')}{Object.values(SOURCES).filter((s) => s.url).map((s, i) => <span key={s.url}>{i ? ', ' : ''}<a href={s.url} target="_blank" rel="noreferrer">{s.name}</a> ({s.note})</span>)}. {t('Many small private clinics are still missing.', 'অনেক ছোট বেসরকারি ক্লিনিক এখনো বাকি।')}</p>
        </Panel>
      )}
      {form ? <ListingForm key={form === 'new' ? 'new' : form.id} row={form === 'new' ? undefined : form} onClose={() => setForm(null)} onSave={(fields) => send({ type: 'listing.save', id: form === 'new' ? undefined : form.id, fields }, said)} /> : null}
      {person ? <PersonForm key={person.id} row={person} onClose={() => setPerson(null)} onSave={(fields) => send({ type: 'person.save', id: person.id, fields }, said)} /> : null}
      {ask ? <ConfirmDialog ask={ask} onClose={() => setAsk(null)} /> : null}
    </div>
  );
};

export default Directory;
