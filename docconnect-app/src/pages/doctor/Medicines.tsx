import { useNavigate } from 'react-router-dom';
import { TopBar } from '../../components/doctor/Primitives';
import MedicineBook from '../../components/practice/MedicineBook';
import { useLang } from '../../hooks/usePrefs';

const Medicines = () => {
  const { t } = useLang();
  const navigate = useNavigate();
  return <div className="screen screen--wide"><TopBar title={t('Medicines', 'ওষুধ')} onBack={() => navigate(-1)} /><div className="screen-pad work-page"><MedicineBook /></div></div>;
};
export default Medicines;
