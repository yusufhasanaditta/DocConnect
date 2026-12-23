import { useState } from 'react';
import { Star } from 'lucide-react';
import { useCare } from '../../context/careContext';
import { useLang } from '../../hooks/usePrefs';
import { useToast } from '../../hooks/useToast';
import Sheet from '../doctor/Sheet';

const ReviewSheet = ({ visitId, onClose }: { visitId: string; onClose: () => void }) => {
  const { t, n } = useLang();
  const { act } = useCare();
  const toast = useToast();
  const [stars, setStars] = useState(0);
  const [text, setText] = useState('');
  const save = async () => {
    if (await act({ type: 'review.add', visitId, stars, text: text.trim() })) {
      toast(t('Thank you. Your review is up', 'ধন্যবাদ। আপনার রিভিউ প্রকাশ হয়েছে'));
      onClose();
    }
  };
  return (
    <Sheet
      title={t('How was the visit?', 'ভিজিট কেমন ছিল?')} onClose={onClose}
      footer={<button type="button" className="c-btn c-btn--primary c-btn--block" disabled={!stars} onClick={save}>{t('Post review', 'রিভিউ দিন')}</button>}
    >
      <div className="c-form">
        <div className="star-pick" role="group" aria-label={t('Stars', 'তারকা')}>
          {[1, 2, 3, 4, 5].map((s) => (
            <button key={s} type="button" aria-pressed={stars === s} aria-label={t(`${s} of 5`, `৫-এ ${n(s)}`)} className={s <= stars ? 'is-on' : ''} onClick={() => setStars(s)}>
              <Star size={32} fill={s <= stars ? 'currentColor' : 'none'} aria-hidden="true" />
            </button>
          ))}
        </div>
        <label className="c-field">
          <span>{t('Anything to add? (optional)', 'আর কিছু বলবেন? (ঐচ্ছিক)')}</span>
          <textarea className="form-input" rows={4} maxLength={500} value={text} onChange={(e) => setText(e.target.value)} />
        </label>
        <p className="c-hint">{t('Reviews are public and show no name. Leave out health details.', 'রিভিউ সবাই দেখতে পাবেন, আপনার নাম থাকবে না। স্বাস্থ্যের তথ্য লিখবেন না।')}</p>
      </div>
    </Sheet>
  );
};

export default ReviewSheet;
