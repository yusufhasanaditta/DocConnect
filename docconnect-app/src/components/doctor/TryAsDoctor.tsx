import { Repeat2 } from 'lucide-react';
import { careDoctor } from '../../data/careData';
import { useDemoDoctor } from '../../hooks/useDemoDoctor';
import { useLang } from '../../hooks/usePrefs';

const TryAsDoctor = ({ id }: { id: string }) => {
  const { t, p } = useLang();
  const become = useDemoDoctor();
  const doctor = careDoctor(id);
  return doctor ? <button type="button" className="c-btn c-btn--quiet" onClick={() => become(id)}><Repeat2 size={17} aria-hidden="true" /> {t(`Demo: open this as ${p(doctor.name)}`, `ডেমো: ${p(doctor.name)} হয়ে দেখুন`)}</button> : null;
};

export default TryAsDoctor;
