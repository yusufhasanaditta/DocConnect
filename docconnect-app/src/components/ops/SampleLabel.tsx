import { Printer } from 'lucide-react';
import { useLang } from '../../hooks/usePrefs';
import { useOps } from '../../hooks/useOps';
import { useStamp } from '../../hooks/useStamp';
import type { LabJob } from '../../lib/clinicTypes';
import { testOf } from '../../lib/labRules';
import Sheet from '../doctor/Sheet';
import Printable from '../health/Printable';
import Qr from '../health/Qr';

/** The sticker for the tube. Scanning it finds the sample in the list. */
const SampleLabel = ({ job, onClose }: { job: LabJob; onClose: () => void }) => {
  const { t, p } = useLang();
  const { org } = useOps();
  const stamp = useStamp();
  const test = testOf(job);
  return (
    <Sheet title={t('Sample label', 'নমুনার লেবেল')} onClose={onClose} footer={<button type="button" className="c-btn c-btn--primary c-btn--block" onClick={() => window.print()}><Printer size={18} aria-hidden="true" /> {t('Print', 'প্রিন্ট')}</button>}>
      <Printable><div className="tube-label"><Qr text={job.code} size={92} label={job.code} /><div><strong>{job.patientName}</strong><b>{job.code}</b><span>{p(test.name)}, {p(test.sample)}</span><small>{stamp(job.log?.findLast((x) => x.what === 'collected')?.at ?? job.at)}</small><small>{org.name}</small></div></div></Printable>
      <p className="c-hint">{t('Stick it on the tube before it leaves the patient.', 'রোগীর সামনে থাকতেই টিউবে লাগান।')}</p>
    </Sheet>
  );
};

export default SampleLabel;
