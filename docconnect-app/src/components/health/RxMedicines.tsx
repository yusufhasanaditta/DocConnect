import { useState } from 'react';
import { ChevronRight, Pill } from 'lucide-react';
import { drugName } from '../../data/drugs';
import { useNow } from '../../hooks/useNow';
import { useLang } from '../../hooks/usePrefs';
import { dhakaDate, plusDays } from '../../lib/careSlots';
import type { Rx, RxItem } from '../../lib/clinicTypes';
import { doseText, itemDrug } from '../../lib/medicine';
import { Chip } from '../care/CareBits';
import MedicineInfo from '../practice/MedicineInfo';

/** Each medicine on a prescription in plain words: what for, how, how long. */
const RxMedicines = ({ rx }: { rx: Rx }) => {
  const { t, n } = useLang();
  const [open, setOpen] = useState<RxItem>();
  const today = dhakaDate(useNow());
  const drug = open && itemDrug(open);
  if (!rx.items.length) return null;
  return (
    <section className="no-print">
      <h2 className="c-h2">{t('Your medicines', 'আপনার ওষুধ')}</h2>
      <ul className="med-list">
        {rx.items.map((i, at) => {
          const d = itemDrug(i);
          if (!d) return null;
          const isActive = plusDays(dhakaDate(rx.at), i.days - 1) >= today;
          return (
            <li key={`${i.drugId}-${at}`}><button type="button" onClick={() => setOpen(i)}><Pill size={18} aria-hidden="true" />
              <span><strong lang="en">{drugName(d)}</strong><small>{i.why || (d.use ? <>{t('Listed use', 'তালিকার ব্যবহার')}: <span lang="en">{d.use.length > 70 ? `${d.use.slice(0, d.use.lastIndexOf(' ', 70))}…` : d.use}</span></> : t('What for? Ask your doctor', 'কীসের জন্য? ডাক্তারকে জিজ্ঞাসা করুন'))}</small><small>{i.dose.some(Boolean) ? n(doseText(i.dose)) : i.note}, {t(`${i.days} days`, `${n(i.days)} দিন`)}</small></span>
              <Chip tone={isActive ? 'open' : 'off'} label={isActive ? t('Now', 'চলছে') : t('Finished', 'শেষ')} /><ChevronRight size={18} aria-hidden="true" /></button></li>
          );
        })}
      </ul>
      {open && drug ? <MedicineInfo drug={drug} item={open} rx={rx} onClose={() => setOpen(undefined)} /> : null}
    </section>
  );
};

export default RxMedicines;
