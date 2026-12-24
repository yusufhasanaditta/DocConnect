import SmsBox from '../../components/account/SmsBox';
import OpsPage from '../../components/ops/OpsPage';
import { useLang } from '../../hooks/usePrefs';

const SmsPage = () => {
  const { t } = useLang();
  return <OpsPage title={t('Messages sent', 'পাঠানো বার্তা')}><SmsBox /></OpsPage>;
};

export default SmsPage;
