import { useCare } from '../../context/careContext';
import { useLang } from '../../hooks/usePrefs';

/** Whose it is: the account holder, or somebody they look after. */
const PersonPick = ({ value }: { value?: string }) => {
  const { t } = useLang();
  const { view } = useCare();
  const others = view.persons.filter((x) => x.relation !== 'self');
  if (!others.length) return <input type="hidden" name="personId" value={value ?? ''} />;
  return <label className="c-field"><span>{t('For', 'কার জন্য')}</span><select className="form-input" name="personId" defaultValue={value ?? ''}><option value="">{t('Me', 'আমি')}</option>{others.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label>;
};

export default PersonPick;
