import { useState } from 'react';
import {
  BadgeCheck, Briefcase, ChevronDown, LifeBuoy, Mail, MessageCircle,
  Phone, SearchX, ShieldCheck, UserCog,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { EmptyState, SearchField, SectionHeader, TopBar } from '../../components/doctor/Primitives';

const TOPICS = [
  { id: 'verify', label: 'BMDC Verification', Icon: BadgeCheck, tint: 'orange', query: 'BMDC verification' },
  { id: 'jobs', label: 'Jobs & Applying', Icon: Briefcase, tint: 'blue', query: 'application' },
  { id: 'privacy', label: 'Privacy & Visibility', Icon: ShieldCheck, tint: 'green', query: 'availability status' },
  { id: 'account', label: 'Account & Profile', Icon: UserCog, tint: 'violet', query: 'affiliation' },
];

const FAQS = [
  {
    q: 'How long does BMDC verification take?',
    a: 'Most registrations are confirmed within 24-48 hours. If our automatic check cannot match your number, an administrator reviews your uploaded certificate manually and you will be notified either way.',
  },
  {
    q: 'Who can see my availability status?',
    a: 'Only hospitals with a verified institution account. Individual doctors never see your status, and you can hide it entirely from Availability & Privacy in Settings.',
  },
  {
    q: 'Can I withdraw a job application?',
    a: 'Yes. Open the application from My Applications and choose Withdraw. The hospital is notified and your documents are removed from their pipeline.',
  },
  {
    q: 'How do I add a new affiliation?',
    a: 'Go to your profile, open Experience and choose Add. Affiliations at verified hospitals show a Current badge once the hospital confirms them.',
  },
  {
    q: 'What counts towards CME credits?',
    a: 'Accredited courses, workshops and conferences logged in the CME Tracker. Upload the certificate and the credits are added once verified.',
  },
  {
    q: 'How do I report a post or a profile?',
    a: 'Use the options menu on any post, or the menu on a profile, and choose Report. Our moderators review every report within one working day.',
  },
];

const CONTACTS = [
  { label: 'Live chat', note: 'Typically replies in a few minutes', Icon: MessageCircle, tint: 'orange', action: 'chat' as const },
  { label: 'support@docconnect.com', note: 'Replies within one working day', Icon: Mail, tint: 'blue', action: 'mailto:support@docconnect.com' },
  { label: '+880 9600 123456', note: 'Sun-Thu, 9 AM - 6 PM', Icon: Phone, tint: 'green', action: 'tel:+8809600123456' },
];

const HelpCenter = () => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<string | null>(FAQS[0].q);

  const q = query.trim().toLowerCase();
  const results = q ? FAQS.filter((f) => `${f.q} ${f.a}`.toLowerCase().includes(q)) : FAQS;

  const runContact = (action: string) => {
    if (action === 'chat') {
      navigate('/app/chat/support', {
        state: { name: 'DocConnect Support', role: 'Typically replies in a few minutes' },
      });
    } else {
      window.location.assign(action);
    }
  };

  return (
    <div className="screen">
      <TopBar title="Help Center" subtitle="Answers and support" />

      <div className="screen-pad" style={{ paddingTop: 14 }}>
        <div className="help-hero">
          <span className="help-hero-icon">
            <LifeBuoy size={24} aria-hidden="true" />
          </span>
          <div>
            <p className="help-hero-title">How can we help?</p>
            <p className="help-hero-note">Search our guides or talk to the support team.</p>
          </div>
        </div>

        <div style={{ marginTop: 14 }}>
          <SearchField placeholder="Search help articles..." value={query} onChange={setQuery} />
        </div>

        {!q && (
          <>
            <SectionHeader title="Browse topics" />
            <div className="topic-grid">
              {TOPICS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className={`topic-cell tint-${t.tint}`}
                  onClick={() => setQuery(t.query)}
                >
                  <span className="topic-icon"><t.Icon size={19} aria-hidden="true" /></span>
                  <span className="topic-label">{t.label}</span>
                </button>
              ))}
            </div>
          </>
        )}

        <SectionHeader title={q ? `${results.length} result${results.length === 1 ? '' : 's'}` : 'Common questions'} />

        {results.length ? (
          <div className="faq-list">
            {results.map((f) => {
              const isOpen = open === f.q;
              return (
                <div key={f.q} className={`faq${isOpen ? ' is-open' : ''}`}>
                  <button
                    type="button"
                    className="faq-q"
                    onClick={() => setOpen(isOpen ? null : f.q)}
                    aria-expanded={isOpen}
                  >
                    <span>{f.q}</span>
                    <ChevronDown size={17} className="faq-chevron" aria-hidden="true" />
                  </button>
                  {isOpen ? <p className="faq-a">{f.a}</p> : null}
                </div>
              );
            })}
          </div>
        ) : (
          <EmptyState
            icon={<SearchX size={26} />}
            title={`No articles for "${query}"`}
            note="Try a different word, or contact support below."
          />
        )}

        <SectionHeader title="Still need help?" />
        <div className="card-list">
          {CONTACTS.map((c) => (
            <button key={c.label} type="button" className="contact-row" onClick={() => runContact(c.action)}>
              <span className={`contact-icon tint-${c.tint}`}>
                <c.Icon size={19} aria-hidden="true" />
              </span>
              <span className="contact-body">
                <span className="contact-label">{c.label}</span>
                <span className="contact-note">{c.note}</span>
              </span>
            </button>
          ))}
        </div>

        <button
          type="button"
          className="btn-outline-gray"
          style={{ marginTop: 14 }}
          onClick={() => navigate('/app/settings')}
        >
          Back to Settings
        </button>
      </div>
    </div>
  );
};

export default HelpCenter;
