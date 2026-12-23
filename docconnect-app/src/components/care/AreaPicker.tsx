import { useState } from 'react';
import { Check, ChevronDown, LocateFixed, MapPin } from 'lucide-react';
import { AREAS, AREA_IDS } from '../../data/careData';
import { forgetExact, locate, useHere } from '../../hooks/useHere';
import { useLang } from '../../hooks/usePrefs';
import { useToast } from '../../hooks/useToast';
import { setPrefs } from '../../lib/prefs';
import Sheet from '../doctor/Sheet';

/** "Where are you?" A neighbourhood is enough; exact position is optional. */
const AreaPicker = () => {
  const { t, p } = useLang();
  const here = useHere();
  const toast = useToast();
  const [open, setOpen] = useState(false);

  const useMyLocation = async () => {
    const result = await locate();
    if (result === 'ok') { setOpen(false); return; }
    toast(result === 'far'
      ? t('You are outside Dhaka, so pick an area instead', 'আপনি ঢাকার বাইরে, তাই একটি এলাকা বেছে নিন')
      : t('Location is off. Pick an area instead', 'লোকেশন বন্ধ। একটি এলাকা বেছে নিন'));
  };

  return (
    <>
      <button type="button" className="area-btn" onClick={() => setOpen(true)}>
        <MapPin size={16} aria-hidden="true" />
        <span>{here.isExact ? t('Near you', 'আপনার কাছে') : p(AREAS[here.area].name)}</span>
        <ChevronDown size={16} aria-hidden="true" />
      </button>
      {open && (
        <Sheet title={t('Where are you?', 'আপনি কোথায়?')} onClose={() => setOpen(false)}>
          <button type="button" className="c-btn c-btn--primary c-btn--block" onClick={useMyLocation}>
            <LocateFixed size={18} aria-hidden="true" /> {t('Use my location', 'আমার লোকেশন ব্যবহার করুন')}
          </button>
          <p className="c-hint">{t('Your position is used on this screen only. It is never saved.', 'আপনার অবস্থান শুধু এই স্ক্রিনে ব্যবহার হয়, সংরক্ষণ করা হয় না।')}</p>
          <ul className="area-list">
            {AREA_IDS.map((id) => (
              <li key={id}>
                <button type="button" onClick={() => { forgetExact(); setPrefs({ area: id }); setOpen(false); }}>
                  {p(AREAS[id].name)}{!here.isExact && here.area === id ? <Check size={18} aria-label={t('Selected', 'নির্বাচিত')} /> : null}
                </button>
              </li>
            ))}
          </ul>
        </Sheet>
      )}
    </>
  );
};

export default AreaPicker;
