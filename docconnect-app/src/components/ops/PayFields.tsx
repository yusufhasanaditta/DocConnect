import { useState } from 'react';
import { useLang } from '../../hooks/usePrefs';
import { PAY } from '../../lib/clinicText';
import type { PayBy } from '../../lib/clinicTypes';

/** Named `by` and `trx`, so any form can read them back. */
const PayFields = () => {
  const { t, p } = useLang();
  const [by, setBy] = useState<PayBy>('cash');
  return (
    <>
      <fieldset><legend>{t('Paid by', 'পরিশোধ')}</legend><div className="pick-grid">{(Object.keys(PAY) as PayBy[]).map((x) => <label key={x} className="pick"><input type="radio" name="by" value={x} className="sr-only" checked={by === x} onChange={() => setBy(x)} />{p(PAY[x])}</label>)}</div></fieldset>
      {by === 'bkash' ? <label className="c-field"><span>{t('bKash transaction ID', 'বিকাশ ট্রানজেকশন আইডি')}</span><input className="form-input" name="trx" required pattern="[A-Za-z0-9]{6,20}" autoComplete="off" /></label> : null}
    </>
  );
};

export default PayFields;
