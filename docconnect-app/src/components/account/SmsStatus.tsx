import { useLang } from '../../hooks/usePrefs';
import type { SmsStatus as Status } from '../../lib/clinicTypes';
import { Chip } from '../care/CareBits';

/** What is really known about a message, and no more than that. */
const SmsStatus = ({ status }: { status: Status }) => {
  const { t } = useLang();
  const all = {
    queued: ['busy', t('Waiting to go', 'যাওয়ার অপেক্ষায়')], sent: ['now', t('Sent', 'পাঠানো হয়েছে')], failed: ['off', t('Not sent', 'যায়নি')],
    opened: ['busy', t('Opened on a phone, not confirmed', 'ফোনে খোলা হয়েছে, নিশ্চিত নয়')], simulated: ['off', t('Demo, not sent', 'ডেমো, পাঠানো হয়নি')],
  } as const;
  return <Chip tone={all[status][0]} label={all[status][1]} />;
};

export default SmsStatus;
