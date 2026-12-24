import { TopBar } from '../../components/doctor/Primitives';
import WorkNotices from '../../components/shared/WorkNotices';
import { useLang } from '../../hooks/usePrefs';

const Notifications = () => {
  const { t } = useLang();
  return <div className="screen"><TopBar title={t('Notifications', 'নোটিফিকেশন')} /><div className="screen-pad screen-top"><WorkNotices side="hospital" /></div></div>;
};

export default Notifications;
