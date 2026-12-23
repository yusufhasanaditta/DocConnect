import { useSearchParams } from 'react-router-dom';
import CareTop from '../../components/care/CareTop';
import { FINDER_TABS } from '../../components/places/placeLook';
import PlacesFinder from '../../components/places/PlacesFinder';
import { useLang } from '../../hooks/usePrefs';
import { FOCUS_NAME, type Focus } from '../../lib/places';

const CarePlaces = () => {
  const { t } = useLang();
  const [params, setParams] = useSearchParams();
  const focus = params.get('for') ?? '';
  return (
    <div className="chat-screen">
      <CareTop title={t('Find care near you', 'কাছেই চিকিৎসা খুঁজুন')} />
      <PlacesFinder tab={FINDER_TABS.find((x) => x === params.get('show')) ?? 'hospitals'} focus={focus in FOCUS_NAME ? (focus as Focus) : ''} onTab={(show) => setParams({ show }, { replace: true })} />
    </div>
  );
};

export default CarePlaces;
