import { DEMO_IDS, careDoctor } from '../../data/careData';
import { useCare } from '../../context/careContext';
import { useDemoDoctor } from '../../hooks/useDemoDoctor';
import { useLang } from '../../hooks/usePrefs';

/** Says whose desk this is while trying another sample doctor. */
const DemoDoctor = () => {
  const { view } = useCare();
  const { t, p } = useLang();
  const become = useDemoDoctor();
  const now = careDoctor(view.me.id);
  const usual = careDoctor(DEMO_IDS.doctor);
  if (!now || !usual || now === usual) return null;
  return <p className="ops-note demo-doctor"><span className="grow">{t(`Demo: patients and referrals here are ${p(now.name)}'s.`, `ডেমো: এখানকার রোগী ও রেফারেল ${p(now.name)}-এর।`)}</span><button type="button" className="c-btn c-btn--soft" onClick={() => become(DEMO_IDS.doctor)}>{t(`Back to ${p(usual.name)}`, `${p(usual.name)}-এ ফিরুন`)}</button></p>;
};

export default DemoDoctor;
