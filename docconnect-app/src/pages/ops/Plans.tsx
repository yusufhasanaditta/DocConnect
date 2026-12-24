import OpsPage from '../../components/ops/OpsPage';
import PlanPicker from '../../components/ops/PlanPicker';
import { useLang } from '../../hooks/usePrefs';
import { useToast } from '../../hooks/useToast';

/** The only place that shows parts this clinic has not bought. */
const Plans = () => {
  const { t } = useLang();
  const toast = useToast();
  return <OpsPage title={t('Plan and parts', 'প্ল্যান ও অংশ')} note={t('Only the main owner sees this page. A part you turn on shows up for your team at once.', 'এই পাতা শুধু প্রধান মালিক দেখেন। কোনো অংশ চালু করলে দলের সবাই সঙ্গে সঙ্গে পান।')}><PlanPicker onSaved={() => toast(t('Saved', 'সংরক্ষিত'))} /></OpsPage>;
};

export default Plans;
