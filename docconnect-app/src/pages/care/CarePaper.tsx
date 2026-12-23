import { useState } from 'react';
import { Pencil, Printer, Trash2 } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import CareTop from '../../components/care/CareTop';
import FileView from '../../components/health/FileView';
import PaperForm from '../../components/health/PaperForm';
import PaperSheet from '../../components/health/PaperSheet';
import Printable from '../../components/health/Printable';
import { useCare } from '../../context/careContext';
import { useLang } from '../../hooks/usePrefs';
import NotFound from '../NotFound';

/** A paper record after it was typed in. Marked as such everywhere: nobody on
 *  DocConnect signed it. */
const CarePaper = () => {
  const { id } = useParams();
  const { t } = useLang();
  const { view, act } = useCare();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const paper = view.papers.find((x) => x.id === id);
  if (!paper) return <NotFound home="/care/health" />;
  const who = view.persons.find((x) => x.id === paper.personId)?.name ?? view.me.name;
  const remove = async () => { if (window.confirm(t('Remove this record and its photo?', 'এই রেকর্ড ও ছবি মুছবেন?')) && await act({ type: 'paper.remove', id: paper.id })) navigate('/care/health', { replace: true }); };
  return (
    <div className="screen care-screen">
      <CareTop title={paper.kind === 'rx' ? t('Paper prescription', 'কাগজের প্রেসক্রিপশন') : t('Paper report', 'কাগজের রিপোর্ট')} right={<button type="button" className="icon-btn" onClick={() => window.print()} aria-label={t('Print or save as PDF', 'প্রিন্ট বা পিডিএফ')}><Printer size={20} /></button>} />
      <div className="care-pad care-narrow health-page">
        <div className="doc-actions">
          <button type="button" className="c-btn c-btn--primary" onClick={() => setEditing(true)}><Pencil size={17} aria-hidden="true" /> {t('Edit', 'বদলান')}</button>
          <button type="button" className="c-btn c-btn--quiet c-danger" onClick={remove}><Trash2 size={17} aria-hidden="true" /> {t('Remove', 'মুছুন')}</button>
        </div>
        <Printable>
          <PaperSheet paper={paper} who={who} />
        </Printable>
        {paper.fileId ? <section><h2 className="c-h2">{t('Original', 'মূল কাগজ')}</h2><FileView id={paper.fileId} /></section> : null}
      </div>
      {editing ? <PaperForm paper={paper} kind={paper.kind} onClose={() => setEditing(false)} /> : null}
    </div>
  );
};

export default CarePaper;
