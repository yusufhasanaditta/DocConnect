import { useEffect } from 'react';
import { Printer } from 'lucide-react';
import { useParams } from 'react-router-dom';
import { TopBar } from '../../components/doctor/Primitives';
import Printable from '../../components/health/Printable';
import ReportPaper from '../../components/health/ReportPaper';
import RxPaper from '../../components/health/RxPaper';
import { useCare } from '../../context/careContext';
import { useLang } from '../../hooks/usePrefs';
import NotFound from '../NotFound';

/** One prescription or lab report, full size. Opening a report marks it read. */
const RecordPaper = () => {
  const { kind, id } = useParams();
  const { t } = useLang();
  const { view, act } = useCare();
  const rx = kind === 'rx' ? view.rxs.find((r) => r.id === id) : undefined;
  const job = kind === 'report' ? view.labs.find((l) => l.id === id && l.status === 'ready') : undefined;
  const unread = Boolean(job && !job.seen && job.doctorId === view.me.id);
  useEffect(() => { if (unread && id) act({ type: 'lab.seen', id }); }, [unread, id, act]);
  if (!rx && !job) return <NotFound home="/app/labs" />;
  return (
    <div className="screen">
      <TopBar title={rx ? t('Prescription', 'প্রেসক্রিপশন') : t('Lab report', 'ল্যাব রিপোর্ট')} right={<button type="button" className="icon-btn" onClick={() => window.print()} aria-label={t('Print', 'প্রিন্ট')}><Printer size={20} /></button>} />
      <div className="screen-pad work-page"><Printable>{rx ? <RxPaper rx={rx} /> : <ReportPaper job={job!} />}</Printable></div>
    </div>
  );
};

export default RecordPaper;
