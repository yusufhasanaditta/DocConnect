import { useState } from 'react';
import { Ellipsis } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import { useLang } from '../../hooks/usePrefs';
import Sheet from '../doctor/Sheet';
import type { OpsPage } from './opsNav';
import RolePick from './RolePick';

/** Up to four places under the thumb; the rest open in a sheet. */
const DeskTabBar = ({ pages }: { pages: OpsPage[] }) => {
  const { t, p } = useLang();
  const [more, setMore] = useState(false);
  const shown = pages.slice(0, 4);
  return (
    <>
      <nav className="tabbar desk-tabs" style={{ gridTemplateColumns: `repeat(${shown.length + 1}, 1fr)` }} aria-label={t('Main', 'প্রধান')}>
        {shown.map(({ path, label, Icon }) => (
          <NavLink key={path} to={path ? `/desk/${path}` : '/desk'} end className="tab"><span className="tab-icon"><Icon size={22} aria-hidden="true" /></span><span className="tab-label">{p(label)}</span></NavLink>
        ))}
        <button type="button" className="tab" aria-haspopup="dialog" onClick={() => setMore(true)}><span className="tab-icon"><Ellipsis size={22} aria-hidden="true" /></span><span className="tab-label">{t('More', 'আরও')}</span></button>
      </nav>
      {more ? (
        <Sheet title={t('More', 'আরও')} onClose={() => setMore(false)}>
          <div className="more-list">{pages.slice(4).map(({ path, label, Icon }) => <Link key={path} to={`/desk/${path}`} onClick={() => setMore(false)}><Icon size={22} aria-hidden="true" />{p(label)}</Link>)}</div>
          <br />
          <RolePick />
        </Sheet>
      ) : null}
    </>
  );
};

export default DeskTabBar;
