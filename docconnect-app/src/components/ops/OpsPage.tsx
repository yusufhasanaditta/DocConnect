import type { ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import { useHasSidebar } from '../../hooks/useMediaQuery';
import { useLang } from '../../hooks/usePrefs';
import { useOps } from '../../hooks/useOps';
import { ORG_TONES } from '../../data/plans';
import { ORG_STATE } from '../../lib/clinicText';
import BellButton from '../shared/BellButton';
import { pagesFor } from './opsNav';

/** On a phone the row is wider than the screen, so start at the open tab. */
const showCurrent = (row: HTMLElement | null) => {
  const tab = row?.querySelector<HTMLElement>('[aria-current]');
  if (row && tab) row.scrollLeft = tab.offsetLeft - row.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2;
};

/** Frame of every clinic screen. Inside the hospital and doctor apps it adds
 *  its own row of tabs; the staff app has them in its sidebar already. */
const OpsPage = ({ title, note, action, children }: { title: string; note?: string; action?: ReactNode; children: ReactNode }) => {
  const { t, p } = useLang();
  const { org, post, base } = useOps();
  const hasSidebar = useHasSidebar();
  const inDesk = base === '/desk';
  return (
    <div className="screen ops">
      {inDesk ? null : (
        <nav ref={showCurrent} className="tabs-row ops-nav" aria-label={org.name}>
          {pagesFor(post, org).map((x) => <NavLink key={x.path} to={x.path ? `${base}/${x.path}` : base} end>{p(x.label)}</NavLink>)}
        </nav>
      )}
      <div className="ops-body">
        <header className="ops-top">
          <div className="ops-org">
            {inDesk && hasSidebar ? null : <span className="ops-mark" style={{ background: ORG_TONES[org.tone] }} aria-hidden="true">{org.name[0]}</span>}
            <div><h1>{title}</h1><p>{note ?? org.name}</p></div>
          </div>
          <div className="ops-top-acts">{action}{inDesk ? <BellButton side="staff" /> : null}</div>
        </header>
        {org.state === 'active' ? null : <p className="ops-note"><strong>{p(ORG_STATE[org.state].label)}.</strong> {org.state === 'checking' ? t('Everything works for your team. Patients can book here once DocConnect has checked the clinic.', 'আপনার দলের জন্য সব চালু। ডককানেক্ট যাচাই করলে রোগীরা বুক করতে পারবেন।') : t('Contact DocConnect to open the clinic again.', 'আবার চালু করতে ডককানেক্টে যোগাযোগ করুন।')}</p>}
        {children}
      </div>
    </div>
  );
};

export default OpsPage;
