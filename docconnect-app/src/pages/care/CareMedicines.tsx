import CareTop from '../../components/care/CareTop';
import MedicineBook from '../../components/practice/MedicineBook';
import { useLang } from '../../hooks/usePrefs';

const CareMedicines = () => {
  const { t } = useLang();
  return <div className="screen care-screen"><CareTop title={t('Medicines', 'ওষুধ')} /><div className="care-pad care-narrow"><MedicineBook /></div></div>;
};
export default CareMedicines;
