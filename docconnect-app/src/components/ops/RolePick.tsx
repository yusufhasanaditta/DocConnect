import { LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { JOBS } from '../../data/plans';
import { useCare } from '../../context/careContext';
import { useLang } from '../../hooks/usePrefs';
import { useToast } from '../../hooks/useToast';
import { errorText } from '../../lib/careErrors';
import { DEMO_STAFF } from '../../lib/clinicSeed';
import { PasswordForm } from '../account/PasswordGate';
import { homeOf, jobsFor } from './opsNav';
import { LangToggle, ThemeToggle } from '../care/PrefToggles';

/** Language, colours, and who you are. Sample staff can swap jobs to see what
 *  each one is allowed to open; real staff only sign out. */
const RolePick = () => {
  const { t, p } = useLang();
  const { view, auth } = useCare();
  const toast = useToast();
  const navigate = useNavigate();
  const mine = view.orgs.find((o) => o.id === view.post?.orgId);
  const isSample = DEMO_STAFF.some((x) => x.id === view.me.id);
  const swap = async (id: string) => {
    try { const next = await auth('demo', { as: id }); navigate(homeOf(next?.post?.job)); } catch (e) { toast(p(errorText(e))); }
  };
  const leave = () => auth('logout').then(() => navigate('/desk/start')).catch(() => toast(t('Could not sign out. Try again', 'সাইন আউট হয়নি। আবার চেষ্টা করুন')));
  return (
    <div className="role-pick">
      {isSample ? (
        <label className="c-field"><span>{t('Sample staff: work as', 'নমুনা কর্মী: যাঁর কাজ দেখবেন')}</span>
          <select className="form-input" value={view.me.id} onChange={(e) => swap(e.target.value)}>
            {DEMO_STAFF.filter((x) => mine && x.orgId === mine.id && jobsFor(mine, true).includes(x.job)).map((x) => <option key={x.id} value={x.id}>{x.id === 'seed-s-aditya' || x.id === 'seed-s-parvin' || x.id === 'seed-s-moushumi' ? t('Main owner', 'প্রধান মালিক') : p(JOBS[x.job].name)}, {x.name}</option>)}
          </select>
        </label>
      ) : <><details><summary>{t('Change my password', 'পাসওয়ার্ড বদলান')}</summary><PasswordForm /></details><button type="button" className="c-btn c-btn--soft" onClick={leave}><LogOut size={17} aria-hidden="true" /> {t('Sign out', 'সাইন আউট')}</button></>}
      <div className="side-prefs"><LangToggle /><ThemeToggle /></div>
    </div>
  );
};

export default RolePick;
