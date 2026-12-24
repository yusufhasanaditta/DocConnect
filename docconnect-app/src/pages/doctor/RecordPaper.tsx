import { useEffect } from 'react';
import { Printer } from 'lucide-react';
import { useParams } from 'react-router-dom';
import { TopBar } from '../../components/doctor/Primitives';
import FileView from '../../components/health/FileView';
import PaperSheet from '../../components/health/PaperSheet';
import Printable from '../../components/health/Printable';
import ReportMore from '../../components/health/ReportMore';
import ReportPaper from '../../components/health/ReportPaper';
import RxPaper from '../../components/health/RxPaper';
import PrivateNote from '../../components/practice/PrivateNote';
import { useCare } from '../../context/careContext';
import { useLang } from '../../hooks/usePrefs';
import { personKey } from '../../lib/person';
import NotFound from '../NotFound';

/** One prescription or lab report, full size. Opening a report marks it read. */
const RecordPaper = () => {
  const { kind, id } = useParams();
  const { t } = useLang();
  const { view, act } = useCare();
  const rx = kind === 'rx' ? view.rxs.find((r) => r.id === id) : undefined;
  const job = kind === 'report' ? view.labs.find((l) => l.id === id && l.status === 'ready') : undefined;
  const paper = kind === 'paper' ? view.papers.find((x) => x.id === id) : undefined;
  const unread = Boolean(job && !job.seen && job.doctorId === view.me.id);
  useEffect(() => { if (unread && id) act({ type: 'lab.seen', id }); }, [unread, id, act]);
  if (!rx && !job && !paper) return <NotFound home="/app/labs" />;
  const about = rx?.doctorId === view.me.id ? rx.id : job?.doctorId === view.me.id ? job.id : '';
  return (
    <div className="screen">
      <TopBar title={rx || paper?.kind === 'rx' ? t('Prescription', 'প্রেসক্রিপশন') : t('Lab report', 'ল্যাব রিপোর্ট')} right={<button type="button" className="icon-btn" onClick={() => window.print()} aria-label={t('Print', 'প্রিন্ট')}><Printer size={20} /></button>} />
      <div className="screen-pad work-page"><Printable>{rx ? <RxPaper rx={rx} /> : paper ? <PaperSheet paper={paper} who={view.persons.find((x) => x.id === personKey(paper))?.name ?? view.visits.find((v) => personKey(v) === personKey(paper))?.patientName ?? ''} /> : <ReportPaper job={job!} />}</Printable>
        {paper?.fileId ? <FileView id={paper.fileId} /> : null}
        {job ? <ReportMore job={job} /> : null}
        {about ? <PrivateNote key={about} about={about} /> : null}
      </div>
    </div>
  );
};

export default RecordPaper;
