import { useEffect, useState, type ReactNode } from 'react';
import { FOOD_TEXT, FORM_UNIT, drugName, type Drug } from '../../data/drugs';
import { careDoctor } from '../../data/careData';
import { useCare } from '../../context/careContext';
import { useNow } from '../../hooks/useNow';
import { useLang } from '../../hooks/usePrefs';
import type { Rx, RxItem } from '../../lib/clinicTypes';
import { dhakaDate, plusDays } from '../../lib/careSlots';
import { doseText } from '../../lib/medicine';
import { askGeneric } from '../../lib/medicineClient';
import type { GenericInfo } from '../../lib/medicineList';
import { FORM_NAME } from '../../lib/clinicText';
import { Chip } from '../care/CareBits';
import Sheet from '../doctor/Sheet';

const Row = ({ name, children }: { name: string; children: ReactNode }) => <div><dt>{name}</dt><dd>{children}</dd></div>;

/** United States label text, asked for only when somebody opens it. */
const UsLabel = ({ generic }: { generic: string }) => {
  const { t, dateOf } = useLang();
  const { view, mode } = useCare();
  const [info, setInfo] = useState<GenericInfo | 'busy' | 'off'>(mode === 'server' ? 'busy' : 'off');
  useEffect(() => {
    if (mode !== 'server') return;
    const stop = new AbortController();
    askGeneric(view.me.role, generic, stop.signal).then(setInfo).catch(() => { if (!stop.signal.aborted) setInfo('off'); });
    return () => stop.abort();
  }, [generic, mode, view.me.role]);
  if (info === 'busy') return <p className="c-sub" role="status">{t('Looking it up…', 'খোঁজা হচ্ছে…')}</p>;
  if (info === 'off') return <p className="c-sub">{t('This reference needs the DocConnect server and internet.', 'এই তথ্যের জন্য ডককানেক্ট সার্ভার ও ইন্টারনেট লাগে।')}</p>;
  if (!info.found) return <p className="c-sub">{info.stale ? t('The US service did not answer. Try again later.', 'মার্কিন সেবা সাড়া দেয়নি। পরে চেষ্টা করুন।') : t('No US label was found for this generic.', 'এই জেনেরিকের মার্কিন লেবেল পাওয়া যায়নি।')}</p>;
  const day = dateOf(dhakaDate(info.at), { day: 'numeric', month: 'short', year: 'numeric' });
  return (
    <div className="med-us" lang="en">
      {info.usName !== info.name ? <p><b>US name:</b> {info.usName}</p> : null}
      {info.uses ? <><h4>Uses</h4><p>{info.uses}</p></> : null}
      {info.stop ? <><h4>Contraindications</h4><p>{info.stop}</p></> : null}
      {info.warnings ? <><h4>Warnings</h4><p>{info.warnings}</p></> : null}
      <p className="c-hint" lang="">{info.stale ? t(`Saved copy from ${day}. The service did not answer now.`, `${day} তারিখের রাখা কপি। এখন সেবা সাড়া দেয়নি।`) : t(`openFDA label and RxNorm, read ${day}.`, `openFDA লেবেল ও RxNorm, ${day}।`)} {t('A United States reference, not advice for Bangladesh.', 'মার্কিন তথ্য, বাংলাদেশের চিকিৎসা পরামর্শ নয়।')}</p>
    </div>
  );
};

/** Everything known about one medicine. With a prescription line it also says
 *  how this person takes it. What it is for comes from the doctor or from the
 *  list, never from a guess. */
const MedicineInfo = ({ drug, item, rx, onClose, footer }: { drug: Drug; item?: RxItem; rx?: Rx; onClose: () => void; footer?: ReactNode }) => {
  const { t, p, n, day, money } = useLang();
  const [isOpen, setIsOpen] = useState(false);
  const doctor = rx && careDoctor(rx.doctorId);
  const last = item && rx ? plusDays(dhakaDate(rx.at), item.days - 1) : '';
  const isActive = last >= dhakaDate(useNow());
  return (
    <Sheet title={drugName(drug)} onClose={onClose} footer={footer}>
      <div className="c-form med-info">
        {item && rx ? <p className="c-inline"><Chip tone={isActive ? 'open' : 'off'} label={isActive ? t('Taking now', 'এখন চলছে') : t('Finished', 'শেষ হয়েছে')} /></p> : null}
        <dl className="med-facts">
          <Row name={t('What it is for', 'কীসের জন্য')}>{item?.why ? <>{item.why}<small>{t('Your doctor wrote this', 'আপনার ডাক্তার লিখেছেন')}</small></> : drug.use ? <><span lang="en">{drug.use}</span><small>{t('One use from the medicine list. Your doctor may have another reason.', 'তালিকার একটি ব্যবহার। আপনার ডাক্তারের অন্য কারণও থাকতে পারে।')}</small></> : t('Ask your doctor', 'ডাক্তারকে জিজ্ঞাসা করুন')}</Row>
          {item ? <Row name={t('Dose', 'ডোজ')}>{item.dose.some(Boolean) ? <>{n(doseText(item.dose))} {p(FORM_UNIT[drug.form])}<small>{t('Morning, noon, night', 'সকাল, দুপুর, রাত')}</small></> : item.note}</Row> : null}
          {item ? <Row name={t('Food', 'খাবার')}>{p(FOOD_TEXT[item.food])}{item.eat ? <small>{t('With', 'সাথে')}: {item.eat}</small> : null}{item.avoid ? <small>{t('Avoid', 'এড়াবেন')}: {item.avoid}</small> : null}</Row> : null}
          {item && rx ? <Row name={t('For how long', 'কত দিন')}>{t(`${item.days} days, until ${day(last)}`, `${n(item.days)} দিন, ${day(last)} পর্যন্ত`)}</Row> : null}
          {doctor ? <Row name={t('Written by', 'লিখেছেন')}>{p(doctor.name)}<small>{day(rx!.date)}</small></Row> : null}
          <Row name={t('Generic', 'জেনেরিক')}><span lang="en">{drug.generic}</span></Row>
          <Row name={t('Form', 'ধরন')}>{p(FORM_NAME[drug.form])}{drug.strength ? <small>{drug.strength}</small> : null}</Row>
          {drug.maker ? <Row name={t('Made by', 'প্রস্তুতকারক')}><span lang="en">{drug.maker}</span></Row> : null}
          <Row name={t('Price', 'দাম')}>{drug.price ? <>{money(drug.price)}{drug.pack ? <small lang="en">{drug.pack}</small> : null}<small>{t(`Listed ${drug.priceDate ?? ''}. It may have changed.`, `${n(drug.priceDate ?? '')} সালের তালিকা। এখন বদলে থাকতে পারে।`)}</small></> : t('Not in the list', 'তালিকায় নেই')}</Row>
          {drug.source ? <Row name={t('Source', 'তথ্যসূত্র')}><span lang="en">{drug.source}, {drug.sourceDate}</span></Row> : null}
        </dl>
        <details className="med-more" onToggle={(e) => setIsOpen((e.target as HTMLDetailsElement).open)}><summary>{t('US reference on this generic', 'এই জেনেরিকের মার্কিন তথ্য')}</summary>{isOpen ? <UsLabel generic={drug.generic} /> : null}</details>
      </div>
    </Sheet>
  );
};

export default MedicineInfo;
