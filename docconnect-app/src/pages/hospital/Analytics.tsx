import { BarChart2, Download } from 'lucide-react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { EmptyState, TopBar } from '../../components/doctor/Primitives';
import { BarChart, Donut, RankBars } from '../../components/charts/Charts';
import InsightBoard from '../../components/social/InsightBoard';
import { useHiring } from '../../hooks/useJobs';
import { useNow } from '../../hooks/useNow';
import { usePostStats } from '../../hooks/usePostStats';
import { useLang } from '../../hooks/usePrefs';
import { useToast } from '../../hooks/useToast';
import { dhakaDate, plusDays } from '../../lib/careSlots';
import { JOB_STAGE } from '../../lib/careStatus';
import { downloadText, toCsv } from '../../lib/download';
import type { JobApply, JobStage } from '../../lib/clinicTypes';

const STEPS: JobStage[] = ['Shortlisted', 'Interview', 'Offered', 'Hired'];
const reached = (list: JobApply[], stage: JobStage) => list.filter((a) => a.log.some((x) => x.stage === stage)).length;

/** Hiring, counted from the real applications, and the hospital's posts. */
const Analytics = () => {
  const { id } = useParams();
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const { t, p, n, dateOf } = useLang();
  const toast = useToast();
  const { jobs, applies } = useHiring();
  const stats = usePostStats('hospital');
  const now = useNow();
  const onPosts = Boolean(id) || params.get('show') === 'posts';
  const posts = id ? stats.filter((x) => x.id === id) : stats;
  const weeks = Array.from({ length: 8 }, (_, i) => plusDays(dhakaDate(now), (i - 7) * 7));
  const inWeek = (a: JobApply, end: string) => { const d = dhakaDate(a.at); return d <= end && d > plusDays(end, -7); };
  const hired = applies.flatMap((a) => { const end = a.log.findLast((x) => x.stage === 'Hired'); return end ? [(end.at - a.at) / 86_400_000] : []; });
  const save = () => {
    downloadText('docconnect-hiring.csv', toCsv([['Job', 'Applications', ...STEPS], ...jobs.map((j) => { const list = applies.filter((a) => a.jobId === j.id); return [j.title, list.length, ...STEPS.map((s) => reached(list, s))]; })]), 'text/csv');
    toast(t('Report downloaded', 'রিপোর্ট নামানো হয়েছে'));
  };
  const none = <EmptyState icon={<BarChart2 size={26} />} title={t('Nothing to count yet', 'গোনার মতো কিছু নেই')} note={onPosts ? t('Publish a post and its figures appear here.', 'পোস্ট দিলে হিসাব এখানে আসবে।') : t('Figures appear after the first application.', 'প্রথম আবেদন এলে হিসাব আসবে।')} />;
  return (
    <div className="screen screen--wide">
      <TopBar title={id ? t('Post insights', 'পোস্টের হিসাব') : t('Insights', 'হিসাব')} right={onPosts ? undefined : <button type="button" className="icon-btn" aria-label={t('Download as CSV', 'CSV নামান')} onClick={save}><Download size={19} /></button>} />
      <div className="screen-pad work-page">
        {id ? null : <div className="seg insight-tabs" role="group" aria-label={t('Show', 'দেখান')}><button type="button" aria-pressed={!onPosts} onClick={() => setParams({}, { replace: true })}>{t('Hiring', 'নিয়োগ')}</button><button type="button" aria-pressed={onPosts} onClick={() => setParams({ show: 'posts' }, { replace: true })}>{t('Posts', 'পোস্ট')}</button></div>}
        {onPosts ? (posts.length ? <>{id ? <p className="c-card">{posts[0].title}</p> : null}<InsightBoard posts={posts} side="hospital" one={Boolean(id)} /></> : none) : applies.length ? (
          <div className="c-form">
            <div className="kpis">
              <div className="kpi"><span>{t('Applications', 'আবেদন')}</span><b>{n(applies.length)}</b><small>{t(`for ${jobs.length} jobs`, `${n(jobs.length)}টি চাকরিতে`)}</small></div>
              {STEPS.map((s) => <div key={s} className="kpi"><span>{p(JOB_STAGE[s].label)}</span><b>{n(reached(applies, s))}</b><small>{t(`${Math.round((reached(applies, s) / applies.length) * 100)}% of applications`, `আবেদনের ${n(Math.round((reached(applies, s) / applies.length) * 100))}%`)}</small></div>)}
              {hired.length ? <div className="kpi"><span>{t('Days to hire', 'নিয়োগে দিন')}</span><b>{n(Math.round(hired.reduce((s, x) => s + x, 0) / hired.length))}</b><small>{t('on average', 'গড়ে')}</small></div> : null}
            </div>
            <div className="trend-grid">
              <BarChart title={t('Applications each week', 'প্রতি সপ্তাহে আবেদন')} note={t('By the last day of the week', 'সপ্তাহের শেষ দিন অনুযায়ী')} labels={weeks.map((d) => dateOf(d, { day: 'numeric', month: 'short' }))} series={[{ name: t('Applications', 'আবেদন'), values: weeks.map((d) => applies.filter((a) => inWeek(a, d)).length) }]} />
              <Donut title={t('Where they stand now', 'এখন কে কোন ধাপে')} parts={(Object.keys(JOB_STAGE) as JobStage[]).map((s) => ({ name: p(JOB_STAGE[s].label), value: applies.filter((a) => a.stage === s).length }))} />
              <RankBars title={t('Applications by job', 'কোন চাকরিতে কত')} rows={jobs.map((j) => ({ name: j.title, value: applies.filter((a) => a.jobId === j.id).length })).filter((x) => x.value).sort((a, b) => b.value - a.value)} />
            </div>
            <button type="button" className="c-btn c-btn--quiet" onClick={() => navigate('/hospital/pipeline')}>{t('Open the applicants', 'আবেদনকারীদের দেখুন')}</button>
          </div>
        ) : none}
      </div>
    </div>
  );
};

export default Analytics;
