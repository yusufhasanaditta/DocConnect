import { useState } from 'react';
import {
  Briefcase, Copy, MoreVertical, Pencil, Plus, Power, Share2, Trash2, Users,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { EmptyState, FilterChips, SearchField, TopBar } from '../../components/doctor/Primitives';
import { DeadlineChip, DepartmentMark, FillBar } from '../../components/hospital/HospitalBits';
import Sheet from '../../components/doctor/Sheet';
import { useAppState } from '../../context/AppStateContext';
import { useHospitalJobs } from '../../context/selectors';
import { useToast } from '../../hooks/useToast';
import { shareLink } from '../../lib/share';
import type { HospitalJob, JobState } from '../../data/hospitalData';

const STATES: readonly JobState[] = ['Active', 'Draft', 'Closed'];

const STATE_TONE: Record<JobState, string> = { Active: 'success', Draft: 'muted', Closed: 'danger' };

const Jobs = () => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [state, setState] = useState<JobState | null>(null);
  const { update } = useAppState();
  const jobs = useHospitalJobs();
  const setJobs = (change: (list: HospitalJob[]) => HospitalJob[]) => update((s) => ({ hospitalJobs: change(s.hospitalJobs) }));
  const [menuId, setMenuId] = useState<string | null>(null);
  const flash = useToast();

  const menuJob = jobs.find((j) => j.id === menuId) ?? null;

  const results = jobs.filter((j) => {
    const match = `${j.title} ${j.department}`.toLowerCase().includes(query.toLowerCase());
    return match && (state === null || j.state === state);
  });

  const setJobState = (id: string, next: JobState) => {
    setJobs((list) => list.map((j) => (j.id === id ? { ...j, state: next } : j)));
    setMenuId(null);
    flash(`Job moved to ${next}`);
  };

  const duplicateJob = (job: HospitalJob) => {
    const copy: HospitalJob = {
      ...job,
      id: crypto.randomUUID(),
      title: `${job.title} (copy)`,
      state: 'Draft',
      posted: 'Created just now',
      applications: 0, shortlisted: 0, interview: 0, hired: 0,
    };
    setJobs((list) => [copy, ...list]);
    setMenuId(null);
    flash('Draft copy created');
  };

  const deleteJob = (id: string) => {
    setJobs((list) => list.filter((j) => j.id !== id));
    setMenuId(null);
    flash('Job deleted');
  };

  const shareJob = async (job: HospitalJob) => {
    setMenuId(null);
    const message = await shareLink(job.title, `/hospital/jobs/${job.id}`);
    if (message) flash(message);
  };

  return (
    <>
      <div className="screen screen--wide">
        <TopBar title="My Jobs" subtitle={`${jobs.length} posted`} />

        <div className="screen-pad" style={{ paddingTop: 14 }}>
          <SearchField placeholder="Search your job posts..." value={query} onChange={setQuery} />

          <div style={{ margin: '12px 0 16px' }}>
            <FilterChips options={STATES} active={state} onChange={setState} allLabel={`All (${jobs.length})`} />
          </div>

          {results.length ? (
            <div className="card-list">
              {results.map((j) => (
                <article key={j.id} className="hjob-card">
                  <button type="button" className="hjob-main" onClick={() => navigate(`/hospital/jobs/${j.id}`)}>
                    <DepartmentMark department={j.department} />
                    <span className="hjob-body">
                      <span className="hjob-title">{j.title}</span>
                      <span className="hjob-meta">{j.department} &middot; {j.type}</span>
                      <span className="hjob-meta">{j.location} &middot; {j.vacancies} {j.vacancies === 1 ? 'vacancy' : 'vacancies'}</span>
                    </span>
                    <span className="hjob-flags">
                      <span className={`tag tone-${STATE_TONE[j.state]}`}>{j.state}</span>
                      <DeadlineChip job={j} />
                    </span>
                  </button>

                  <div className="hjob-stats">
                    {[
                      { v: j.applications, l: 'Applications' },
                      { v: j.shortlisted, l: 'Shortlisted' },
                      { v: j.interview, l: 'Interview' },
                    ].map((s) => (
                      <button
                        key={s.l}
                        type="button"
                        className="hjob-stat"
                        onClick={() => navigate(`/hospital/jobs/${j.id}/pipeline`)}
                      >
                        <span className="hjob-stat-value">{s.v}</span>
                        <span className="hjob-stat-label">{s.l}</span>
                      </button>
                    ))}
                  </div>

                  <div className="hjob-fill">
                    <FillBar job={j} />
                  </div>

                  <footer className="hjob-foot">
                    <span className="hjob-posted">
                      {j.state === 'Draft' ? j.posted : `Posted ${j.posted}`}
                    </span>
                    <button
                      type="button"
                      className="icon-btn"
                      aria-label={`Options for ${j.title}`}
                      onClick={() => setMenuId(j.id)}
                    >
                      <MoreVertical size={17} />
                    </button>
                  </footer>
                </article>
              ))}
            </div>
          ) : (
            <EmptyState icon={<Briefcase size={26} />} title="No job posts" note="Post a role to start receiving applications." />
          )}
        </div>
      </div>

      <div className="sticky-actions">
        <button type="button" className="btn-primary" onClick={() => navigate('/hospital/jobs/new')}>
          <Plus size={18} aria-hidden="true" /> Post New Job
        </button>
      </div>

      {menuJob && (
        <Sheet title={menuJob.title} onClose={() => setMenuId(null)}>
          <button type="button" className="settings-row" onClick={() => navigate(`/hospital/jobs/${menuJob.id}/edit`)}>
            <Pencil size={18} aria-hidden="true" />
            <span>Edit job</span>
          </button>
          <button type="button" className="settings-row" onClick={() => navigate(`/hospital/jobs/${menuJob.id}/pipeline`)}>
            <Users size={18} aria-hidden="true" />
            <span>View applicants</span>
          </button>
          <button type="button" className="settings-row" onClick={() => shareJob(menuJob)}>
            <Share2 size={18} aria-hidden="true" />
            <span>Share job</span>
          </button>
          <button type="button" className="settings-row" onClick={() => duplicateJob(menuJob)}>
            <Copy size={18} aria-hidden="true" />
            <span>Duplicate as draft</span>
          </button>
          {menuJob.state === 'Active' ? (
            <button type="button" className="settings-row" onClick={() => setJobState(menuJob.id, 'Closed')}>
              <Power size={18} aria-hidden="true" />
              <span>Close this job</span>
            </button>
          ) : (
            <button type="button" className="settings-row" onClick={() => setJobState(menuJob.id, 'Active')}>
              <Power size={18} aria-hidden="true" />
              <span>Reopen this job</span>
            </button>
          )}
          <button type="button" className="settings-row settings-row--danger" onClick={() => deleteJob(menuJob.id)}>
            <Trash2 size={18} aria-hidden="true" />
            <span>Delete job</span>
          </button>
        </Sheet>
      )}
    </>
  );
};

export default Jobs;
