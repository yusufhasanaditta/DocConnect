import { useState, type FormEvent } from 'react';
import { FileCode2, Files, Link2Off, RefreshCw, SearchCheck, TriangleAlert } from 'lucide-react';
import { Choice } from '../../components/admin/Bits';
import { BarsH } from '../../components/admin/Charts';
import KpiCard from '../../components/admin/KpiCard';
import SeoEditor from '../../components/admin/SeoEditor';
import { Waiting } from '../../components/admin/SiteBits';
import { ISSUE_NAME } from '../../components/admin/siteNames';
import { KeyVal, PageHead, Panel, Pill, Segmented } from '../../components/admin/ui';
import { useAdmin } from '../../components/admin/useAdmin';
import { useSite } from '../../components/admin/useSite';
import type { SeoPage, SeoReport } from '../../lib/siteTypes';

const VIEWS = ['pages', 'files', 'health', 'google'] as const;
const PER_PAGE = 50;
/** The four kinds of page that must carry structured data. */
const NEEDED = ['Hospital', 'Physician', 'MedicalClinic', 'FAQPage'];

const TextFile = ({ name, text, isOwn, note, onSave }: { name: string; text: string; isOwn: boolean; note: string; onSave: (text: string) => Promise<unknown> }) => {
  const { t } = useAdmin();
  const [draft, setDraft] = useState(text);
  const [busy, setBusy] = useState(false);
  const save = async (value: string) => { setBusy(true); await onSave(value); setBusy(false); };
  return (
    <Panel title={name}>
      <p className="ad-note">{note} <a href={`/${name}`} target="_blank" rel="noreferrer">{t('Open the live file', 'লাইভ ফাইল খুলুন')}</a></p>
      <label className="ad-field"><span className="sr-only">{name}</span><textarea className="ad-input seo-file" rows={14} spellCheck={false} value={draft} onChange={(e) => setDraft(e.target.value)} /></label>
      <div className="ad-form-actions">
        {isOwn ? <button type="button" className="ad-btn ad-btn--ghost" disabled={busy} onClick={() => void save('')}>{t('Back to the automatic one', 'স্বয়ংক্রিয় লেখায় ফিরুন')}</button> : null}
        <button type="button" className="ad-btn ad-btn--primary" disabled={busy || draft === text || !draft.trim()} onClick={() => void save(draft)}>{t('Save', 'সেভ করুন')}</button>
      </div>
    </Panel>
  );
};

const Seo = () => {
  const { t, p, n, dateOf, ago, now } = useAdmin();
  const [view, setView] = useState<(typeof VIEWS)[number]>('pages');
  const [ask, setAsk] = useState({ group: '', q: '', page: 0, only: '' });
  const [open, setOpen] = useState<SeoPage>();
  const { data: x, error, send, retry, isOld } = useSite<SeoReport>({ type: 'seo', ...ask });
  const title = t('SEO and AI search', 'এসইও ও এআই সার্চ');
  if (!x) return <Waiting title={title} error={error} retry={retry} />;
  const count = (v: number) => n(v.toLocaleString('en-IN'));
  const total = Object.values(x.counts).reduce((a, b) => a + b, 0);
  const problems = x.issueCounts.filter((i) => i.issue !== 'hidden').reduce((a, i) => a + i.n, 0);
  const pages = Math.max(1, Math.ceil(x.found / PER_PAGE));
  const groups = { page: t('Main pages', 'মূল পাতা'), district: t('Districts', 'জেলা'), place: t('Hospitals and clinics', 'হাসপাতাল ও ক্লিনিক'), doctor: t('Doctors', 'ডাক্তার') };
  const search = (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); setAsk({ ...ask, page: 0, q: String(new FormData(e.currentTarget).get('q') ?? '') }); };
  return (
    <div className="ad-page" aria-busy={isOld}>
      <PageHead title={title} subtitle={t('How search engines and AI readers see the public pages. Sign-in, patient and admin pages are never listed.', 'সার্চ ইঞ্জিন ও এআই পাবলিক পাতা যেভাবে দেখে। সাইন ইন, রোগী ও অ্যাডমিন পাতা কখনো তালিকায় থাকে না।')} />
      <div className="ad-kpis">
        <KpiCard label={t('Public pages', 'পাবলিক পাতা')} value={total} Icon={Files} note={t(`${count(x.indexed)} open to search`, `সার্চে খোলা ${count(x.indexed)}`)} />
        <KpiCard label={t('In the sitemap', 'সাইটম্যাপে')} value={x.sitemap.urls} Icon={SearchCheck} note={ago(x.sitemap.at, now)} />
        <KpiCard label={t('Things to improve', 'ঠিক করার বিষয়')} value={problems} Icon={TriangleAlert} tone={problems ? 'hot' : 'plain'} />
        <KpiCard label={t('Broken links', 'ভাঙা লিংক')} value={x.broken.length} Icon={Link2Off} tone={x.broken.length ? 'hot' : 'plain'} />
      </div>
      <div className="ad-toolbar"><Segmented options={VIEWS} value={view} onChange={setView} nameOf={(v) => ({ pages: t('Pages', 'পাতা'), files: t('Files', 'ফাইল'), health: t('Checks', 'পরীক্ষা'), google: 'Search Console' })[v]} /></div>
      {view === 'pages' ? (
        <Panel>
          <form className="ad-toolbar" onSubmit={search}>
            <label><span className="sr-only">{t('Search pages', 'পাতা খুঁজুন')}</span><input className="ad-input" name="q" type="search" defaultValue={ask.q} placeholder={t('Name or address', 'নাম বা ঠিকানা')} /></label>
            <button type="submit" className="ad-btn ad-btn--ghost">{t('Search', 'খুঁজুন')}</button>
            <Choice label={t('Kind of page', 'পাতার ধরন')} value={ask.group} onChange={(group) => setAsk({ ...ask, group, page: 0 })} options={[['', t('Every page', 'সব পাতা')], ...Object.entries(groups)]} />
            <Choice label={t('Show', 'দেখান')} value={ask.only} onChange={(only) => setAsk({ ...ask, only, page: 0 })} options={[['', t('All', 'সব')], ['issues', t('With something to improve', 'ঠিক করার মতো')], ['own', t('Edited by you', 'আপনার বদলানো')]]} />
          </form>
          <ul className="seo-list">{x.pages.map((s) => (
            <li key={s.path}><button type="button" onClick={() => setOpen(s)}><b>{s.used.title}</b><small>{s.path}</small><span>{s.used.description}</span></button><span className="ad-acts">{s.issues.map((i) => <Pill key={i} tone="amber">{p(ISSUE_NAME[i] ?? [i, i])}</Pill>)}{s.twin === 'exists' ? <a href={s.path === '/' ? '/index.md' : `${s.path}.md`} target="_blank" rel="noreferrer">Markdown</a> : null}</span></li>
          ))}</ul>
          {x.pages.length ? null : <p className="ad-muted">{t('No page matches.', 'কোনো পাতা মেলেনি।')}</p>}
          <div className="ad-form-actions seo-pager"><span>{t(`${count(x.found)} pages, sheet ${ask.page + 1} of ${pages}`, `${count(x.found)}টি পাতা, ${n(pages)} এর মধ্যে ${n(ask.page + 1)}`)}</span><button type="button" className="ad-btn ad-btn--ghost" disabled={!ask.page} onClick={() => setAsk({ ...ask, page: ask.page - 1 })}>{t('Back', 'আগের')}</button><button type="button" className="ad-btn ad-btn--ghost" disabled={ask.page + 1 >= pages} onClick={() => setAsk({ ...ask, page: ask.page + 1 })}>{t('Next', 'পরের')}</button></div>
        </Panel>
      ) : view === 'files' ? (
        <>
          <Panel title="sitemap.xml">
            <KeyVal rows={[[t('Addresses', 'ঠিকানা'), count(x.sitemap.urls)], [t('Made', 'তৈরি'), dateOf(new Date(x.sitemap.at).toISOString().slice(0, 10), { day: 'numeric', month: 'long', year: 'numeric' })]]} />
            <p className="ad-note">{t('It is made again by itself when a place, doctor or title changes.', 'জায়গা, ডাক্তার বা শিরোনাম বদলালে নিজেই আবার তৈরি হয়।')} <a href="/sitemap.xml" target="_blank" rel="noreferrer">{t('Open the live file', 'লাইভ ফাইল খুলুন')}</a></p>
            <button type="button" className="ad-btn ad-btn--ghost" onClick={() => void send({ type: 'seo.sitemap', ...ask }, t('Made again', 'আবার তৈরি হয়েছে'))}><RefreshCw size={16} aria-hidden="true" /> {t('Make it again now', 'এখনই আবার তৈরি করুন')}</button>
          </Panel>
          <div className="ad-cols ad-cols--1-1">
            <TextFile key={x.robots.text} name="robots.txt" text={x.robots.text} isOwn={x.robots.isOwn} note={t('Tells crawlers where they may go.', 'ক্রলার কোথায় যেতে পারবে তা বলে।')} onSave={(text) => send({ ...ask, type: 'seo.text', key: 'robots', text }, t('Saved', 'সেভ হয়েছে'))} />
            <TextFile key={x.llms.text} name="llms.txt" text={x.llms.text} isOwn={x.llms.isOwn} note={t('A short guide for AI readers. It must say the same as the pages.', 'এআই পাঠকের জন্য ছোট নির্দেশিকা। পাতায় যা আছে তাই বলতে হবে।')} onSave={(text) => send({ ...ask, type: 'seo.text', key: 'llms', text }, t('Saved', 'সেভ হয়েছে'))} />
          </div>
        </>
      ) : view === 'health' ? (
        <>
          <div className="ad-cols ad-cols--1-1">
            <Panel title={t('Structured data on pages', 'পাতায় স্ট্রাকচার্ড ডেটা')}>
              <p className="ad-acts">{NEEDED.map((k) => { const has = x.schema.some((s) => s.type === k); return <Pill key={k} tone={has ? 'green' : 'red'}>{k} {has ? t('present', 'আছে') : t('missing', 'নেই')}</Pill>; })}</p>
              <BarsH tone="green" format={count} items={x.schema.map((s) => ({ name: s.type, value: s.pages }))} />
            </Panel>
            <Panel title={t('Titles and descriptions', 'শিরোনাম ও বিবরণ')}>{x.issueCounts.length ? <BarsH tone="amber" format={count} items={x.issueCounts.map((i) => ({ name: p(ISSUE_NAME[i.issue] ?? [i.issue, i.issue]), value: i.n }))} /> : <p className="ad-muted">{t('Nothing to improve.', 'ঠিক করার কিছু নেই।')}</p>}
              {problems ? <button type="button" className="ad-btn ad-btn--ghost" onClick={() => { setAsk({ group: '', q: '', page: 0, only: 'issues' }); setView('pages'); }}>{t('Show those pages', 'পাতাগুলো দেখান')}</button> : null}</Panel>
          </div>
          <div className="ad-cols ad-cols--1-1">
            <Panel title={t('Broken links', 'ভাঙা লিংক')}>{x.broken.length ? <ul className="ad-lines">{x.broken.map((b) => <li key={`${b.from}${b.to}`}><b>{b.to}</b><span>{t('linked from', 'লিংক আছে')} {b.from}</span></li>)}</ul> : <p className="ad-muted">{t('Every link between public pages works.', 'পাবলিক পাতার সব লিংক ঠিক আছে।')}</p>}</Panel>
            <Panel title={t('Pictures without a description', 'বর্ণনা ছাড়া ছবি')}>{x.images.problems.length ? <ul className="ad-lines">{x.images.problems.map((i) => <li key={`${i.file}${i.line}`}><b>{i.file}</b><span>{t(`line ${i.line}`, `লাইন ${n(i.line)}`)}</span></li>)}</ul> : <p className="ad-muted">{t(`${x.images.checked} pictures checked, all are fine.`, `${n(x.images.checked)}টি ছবি দেখা হয়েছে, সব ঠিক আছে।`)}</p>}</Panel>
          </div>
          <Panel title={t('Copies for AI readers', 'এআই পাঠকের কপি')}><p className="ad-note"><FileCode2 size={16} aria-hidden="true" /> {t(`All ${count(total)} public pages have a Markdown copy at the same address with .md at the end. Page, copy and structured data are made from the same facts, so they cannot say different things.`, `${count(total)}টি পাবলিক পাতার প্রতিটির Markdown কপি আছে, ঠিকানার শেষে .md দিলেই খোলে। পাতা, কপি ও স্ট্রাকচার্ড ডেটা একই তথ্য থেকে তৈরি, তাই আলাদা কথা বলতে পারে না।`)}</p></Panel>
        </>
      ) : (
        <Panel title="Google Search Console">
          <p><Pill tone="slate">{t('Not connected', 'যুক্ত নয়')}</Pill></p>
          <p className="ad-note">{t('Clicks, positions and search words come from Google, and only after the live site is added there. Nothing is shown here until then, because we would have to invent it.', 'ক্লিক, অবস্থান ও সার্চের শব্দ গুগল থেকে আসে, লাইভ সাইট সেখানে যোগ করার পরে। তার আগে এখানে কিছু দেখানো হয় না, কারণ তা বানিয়ে লিখতে হতো।')}</p>
          <ol className="ad-steps"><li>{t('Open search.google.com/search-console with your Google account. It is free.', 'নিজের গুগল অ্যাকাউন্টে search.google.com/search-console খুলুন। এটি ফ্রি।')}</li><li>{t('Add the address of the live site and prove it is yours.', 'লাইভ সাইটের ঠিকানা যোগ করে নিজের বলে প্রমাণ দিন।')}</li><li>{t(`Under Sitemaps, send ${x.siteUrl}/sitemap.xml.`, `Sitemaps এ ${x.siteUrl}/sitemap.xml দিন।`)}</li></ol>
        </Panel>
      )}
      {open ? <SeoEditor key={open.path} page={open} siteUrl={x.siteUrl} onSave={(fields) => send({ ...ask, type: 'seo.save', path: open.path, fields }, t('Saved', 'সেভ হয়েছে'))} onClose={() => setOpen(undefined)} /> : null}
    </div>
  );
};

export default Seo;
