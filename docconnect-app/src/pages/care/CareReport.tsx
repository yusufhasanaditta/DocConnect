import { MessageCircle, Printer } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import CareTop from '../../components/care/CareTop';
import Printable from '../../components/health/Printable';
import ReportPaper from '../../components/health/ReportPaper';
import { useCare } from '../../context/careContext';
import { useLang } from '../../hooks/usePrefs';
import NotFound from '../NotFound';

const CareReport = () => {
  const { id } = useParams();
  const { t } = useLang();
  const { view } = useCare();
  const job = view.labs.find((l) => l.id === id && l.status === 'ready');
  if (!job) return <NotFound home="/care/health?tab=reports" />;
  return (
    <div className="screen care-screen">
      <CareTop title={t('Lab report', 'ল্যাব রিপোর্ট')} />
      <div className="care-pad care-narrow health-page">
        <Printable><ReportPaper job={job} /></Printable>
        <div className="doc-actions">
          {job.doctorId ? <Link to={`/care/chat/${job.doctorId}`} className="c-btn c-btn--primary"><MessageCircle size={18} aria-hidden="true" /> {t('Ask your doctor', 'ডাক্তারকে জিজ্ঞাসা করুন')}</Link> : null}
          <button type="button" className="c-btn c-btn--soft" onClick={() => window.print()}><Printer size={18} aria-hidden="true" /> {t('Print or PDF', 'প্রিন্ট বা পিডিএফ')}</button>
        </div>
        <p className="c-hint">{t('A result outside the range is not a diagnosis. Your doctor has this report too.', 'সীমার বাইরে মানেই রোগ নয়। আপনার ডাক্তারও এই রিপোর্ট পেয়েছেন।')}</p>
      </div>
    </div>
  );
};

export default CareReport;
