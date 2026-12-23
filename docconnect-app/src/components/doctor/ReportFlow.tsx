import { createPortal } from 'react-dom';
import { useState } from 'react';
import {
  Ban, Banknote, ChevronLeft, ChevronRight, CheckCircle2, CircleHelp, Lock, Megaphone, ShieldAlert, TriangleAlert, UserX, VenetianMask, X,
  type LucideIcon,
} from 'lucide-react';
import { useDialog } from '../../hooks/useDialog';

/* ─── Data ─────────────────────────────────────────────────────────────── */

interface Category {
  id: string;
  Icon: LucideIcon;
  label: string;
  sub: string[];
  subNote?: string;
}

const CATEGORIES: Category[] = [
  {
    id: 'fake', Icon: VenetianMask, label: 'Fake account',
    sub: ["Pretending to be a real doctor", "Using someone else's identity", "Bot or automated account"],
    subNote: 'Which best describes the problem?'
  },
  {
    id: 'spam', Icon: Megaphone, label: 'Spam',
    sub: ['Unwanted commercial content', 'Posting the same thing repeatedly', 'Misleading links or advertisements'],
    subNote: 'Select the type of spam:'
  },
  {
    id: 'false_info', Icon: TriangleAlert, label: 'False medical information',
    sub: ['Inaccurate treatment advice', 'Dangerous or unproven health claims', 'Misinformation about drugs or vaccines'],
    subNote: 'What kind of misinformation?'
  },
  {
    id: 'harassment', Icon: UserX, label: 'Bullying or harassment',
    sub: ['Targeting me or someone I know', 'Threatening or abusive language', 'Sharing private information'],
    subNote: 'What is happening?'
  },
  {
    id: 'hate', Icon: Ban, label: 'Hate speech or discrimination',
    sub: ['Based on race or religion', 'Based on gender or sexuality', 'Inciting violence or hatred'],
    subNote: 'What is the basis of the hate speech?'
  },
  {
    id: 'fraud', Icon: Banknote, label: 'Fraud or financial scam',
    sub: ['Requesting money or advance fees', 'Advertising fake services or credentials', 'Financial exploitation of patients'],
    subNote: 'What type of fraud?'
  },
  {
    id: 'other', Icon: CircleHelp, label: 'Something else',
    sub: ['Intellectual property violation', 'Privacy concern', 'Other community guideline violation'],
    subNote: 'Which best applies?'
  },
];

/* ─── Component ─────────────────────────────────────────────────────────── */

type Phase = 'category' | 'detail' | 'done';

interface Props {
  doctorName: string;
  onClose: () => void;
}

const PROGRESS: Record<Phase, number> = { category: 1 / 3, detail: 2 / 3, done: 1 };

const ReportFlow = ({ doctorName, onClose }: Props) => {
  const [phase, setPhase] = useState<Phase>('category');
  const [category, setCategory] = useState<Category | null>(null);
  const [detail, setDetail] = useState('');
  const ref = useDialog<HTMLDivElement>(onClose);

  const handleCategory = (cat: Category) => {
    setCategory(cat);
    setPhase('detail');
  };

  const handleDetail = (d: string) => {
    setDetail(d);
    setPhase('done');
  };

  const back = () => {
    if (phase === 'detail') { setCategory(null); setPhase('category'); }
    else if (phase === 'done') { setPhase('detail'); }
    else onClose();
  };

  const headTitle = phase === 'category' ? 'Report Profile'
    : phase === 'detail' ? category?.label ?? ''
    : 'Report Submitted';

  return createPortal(
    /* Backdrop — click outside to dismiss */
    <div
      className="report-overlay"
      role="presentation"
      onClick={onClose}
    >
      {/* Panel — stop click from bubbling to backdrop */}
      <div
        ref={ref}
        tabIndex={-1}
        className="report-panel"
        role="dialog"
        aria-modal="true"
        aria-label={headTitle}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag handle */}
        <div className="report-drag-handle" />

        {/* Header */}
        <header className="report-head">
          <button
            type="button"
            className="report-head-back"
            onClick={back}
            aria-label={phase === 'category' ? 'Close' : 'Back'}
          >
            {phase === 'category' ? <X size={18} /> : <ChevronLeft size={18} />}
          </button>
          <span className="report-head-title">{headTitle}</span>
          <span style={{ width: 34 }} />
        </header>

        {/* Animated progress bar */}
        <div className="report-progress-bar">
          <div className="report-progress-fill" style={{ transform: `scaleX(${PROGRESS[phase]})` }} />
        </div>

        {/* ── Phase 1: Category ─────────────────────────────────────── */}
        {phase === 'category' && (
          <div className="report-body">
            <div className="report-intro">
              <div className="report-intro-badge">
                <ShieldAlert size={13} />
                Report
              </div>
              <h2 className="report-intro-title">
                Why are you reporting this profile?
              </h2>
              <p className="report-intro-note">
                Your report is confidential. DocConnect never shares who filed a report.
              </p>
              <span className="report-anon-pill">
                <Lock size={11} /> Anonymous &amp; confidential
              </span>
            </div>

            <ul className="report-list">
              {CATEGORIES.map((cat) => (
                <li key={cat.id}>
                  <button
                    type="button"
                    className="report-row"
                    onClick={() => handleCategory(cat)}
                  >
                    <span className="report-row-icon-wrap" aria-hidden="true">
                      <cat.Icon size={18} />
                    </span>
                    <span className="report-row-body">
                      <span className="report-row-label">{cat.label}</span>
                    </span>
                    <ChevronRight size={16} className="report-row-chevron" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* ── Phase 2: Detail ───────────────────────────────────────── */}
        {phase === 'detail' && category && (
          <div className="report-body">
            <div className="report-detail-header">
              <div className="report-detail-cat-tag">
                <category.Icon size={14} aria-hidden="true" />
                {category.label}
              </div>
              <h2 className="report-detail-title">
                What's the specific issue with{' '}
                <span style={{ color: 'var(--primary-color)' }}>{doctorName}</span>?
              </h2>
              <p className="report-detail-sub">{category.subNote}</p>
            </div>

            <ul className="report-list">
              {category.sub.map((s) => (
                <li key={s}>
                  <button
                    type="button"
                    className="report-row"
                    onClick={() => handleDetail(s)}
                  >
                    <span className="report-row-body">
                      <span className="report-row-label">{s}</span>
                    </span>
                    <ChevronRight size={16} className="report-row-chevron" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* ── Phase 3: Done ─────────────────────────────────────────── */}
        {phase === 'done' && (
          <div className="report-body">
            <div className="report-done">
              <div className="report-done-lottie" aria-hidden="true">
                <CheckCircle2 size={40} />
              </div>

              <h2 className="report-done-title">Thank you for reporting</h2>
              <p className="report-done-note">
                We've received your report about <strong>{doctorName}</strong> for{' '}
                <em style={{ fontStyle: 'normal', color: 'var(--primary-color)', fontWeight: 600 }}>{detail}</em>.
                Our team will review it shortly.
              </p>

              <div className="report-done-steps-card">
                {[
                  'Our moderators review your report, usually within 24 hours.',
                  'If a violation is found, we take action on the account.',
                  'Your identity stays anonymous throughout the entire process.',
                ].map((text, i) => (
                  <div key={i} className="report-done-step-row">
                    <div className="report-done-step-num">{i + 1}</div>
                    <p className="report-done-step-text">{text}</p>
                  </div>
                ))}
              </div>

              <button
                type="button"
                className="btn-primary"
                style={{ width: '100%' }}
                onClick={onClose}
              >
                Done
              </button>
            </div>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
};

export default ReportFlow;
