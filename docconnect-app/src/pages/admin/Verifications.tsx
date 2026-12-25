import CheckQueue from '../../components/admin/CheckQueue';
import { PageHead, Panel } from '../../components/admin/ui';
import { useLang } from '../../hooks/usePrefs';

const Verifications = () => {
  const { t } = useLang();
  return (
    <div className="ad-page">
      <PageHead title={t('Verifications', 'যাচাই')} subtitle={t('Doctors and hospitals that asked to join.', 'যোগ দিতে চাওয়া ডাক্তার ও হাসপাতাল।')} />
      <Panel><CheckQueue /></Panel>
    </div>
  );
};

export default Verifications;
