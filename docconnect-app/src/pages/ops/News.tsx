import OpsPage from '../../components/ops/OpsPage';
import WorkNotices from '../../components/shared/WorkNotices';
import { useLang } from '../../hooks/usePrefs';
import { useOps } from '../../hooks/useOps';

const News = () => {
  const { t } = useLang();
  const { base } = useOps();
  return <OpsPage title={t('Notifications', 'নোটিফিকেশন')}><WorkNotices side={base === '/hospital/clinic' ? 'hospital' : 'staff'} /></OpsPage>;
};

export default News;
