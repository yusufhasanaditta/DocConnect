import { useState } from 'react';
import { BarChart3, FileText, Image as ImageIcon, MapPin, Video } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Avatar, TopBar, Verified } from '../../components/doctor/Primitives';
import Tabs from '../../components/doctor/Tabs';
import AudiencePicker from '../../components/doctor/composer/AudiencePicker';
import Attachments from '../../components/doctor/composer/Attachments';
import CaseFields from '../../components/doctor/composer/CaseFields';
import ComposerSheet, { type Attachment } from '../../components/doctor/composer/ComposerSheets';
import { EMPTY_DRAFT, type ComposerDraft } from '../../context/appState';
import { useAppState } from '../../context/AppStateContext';
import { useMe } from '../../context/selectors';
import { POST_KIND_FILTERS, type Post } from '../../data/doctorData';
import { useToast } from '../../hooks/useToast';
import { findIdentifiers } from '../../lib/anonymize';

const MAX = 500;
const KINDS = (['General Update', ...POST_KIND_FILTERS] as const).map((id) => ({ id, label: id }));
const ATTACH = [
  { id: 'photo', label: 'Photo', Icon: ImageIcon },
  { id: 'video', label: 'Video', Icon: Video },
  { id: 'document', label: 'Document', Icon: FileText },
  { id: 'poll', label: 'Poll', Icon: BarChart3 },
  { id: 'location', label: 'Location', Icon: MapPin },
] as const;

const toPost = (d: ComposerDraft, me: ReturnType<typeof useMe>): Post => {
  const isCase = d.kind === 'Case Discussion';
  return {
    id: crypto.randomUUID(),
    authorId: me.id, author: me.name, avatar: me.avatar, specialty: me.title,
    createdAt: new Date().toISOString(), time: 'Just now',
    kind: d.kind, title: d.title.trim(),
    body: isCase ? d.question.trim() : d.text.trim(),
    likes: 0, comments: 0, audience: d.audience,
    images: d.images.length ? d.images : undefined,
    location: d.location || undefined,
    video: d.video || undefined,
    document: d.document || undefined,
    poll: d.poll.length ? d.poll : undefined,
    caseNotes: isCase
      ? { findings: d.findings.trim(), differential: d.differential.trim(), question: d.question.trim(), region: d.region || undefined }
      : undefined,
  };
};

const CreatePost = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const me = useMe();
  const { state, update } = useAppState();
  const [draft, setDraft] = useState(state.postDraft);
  const [confirmed, setConfirmed] = useState(false);
  const [sheet, setSheet] = useState<Attachment | null>(null);
  const edit = (patch: Partial<ComposerDraft>) => {
    setDraft((d) => ({ ...d, ...patch }));
    setConfirmed((c) => c && Object.keys(patch).every((k) => k === 'audience'));
  };

  const isCase = draft.kind === 'Case Discussion';
  const written = [draft.title, draft.findings, draft.differential, draft.question, draft.document, draft.location].join('\n');
  const identifiers = isCase ? findIdentifiers(written) : [];
  const caseReady = [draft.title, draft.findings, draft.differential, draft.question].every((v) => v.trim())
    && identifiers.length === 0 && confirmed;
  const postReady = Boolean(draft.text.trim() || draft.images.length || draft.video || draft.document)
    && (!draft.poll.length || Boolean(draft.text.trim()));
  const canPost = isCase ? caseReady : postReady;
  const left = MAX - draft.text.length;

  const publish = () => {
    update((s) => ({ myPosts: [toPost(draft, me), ...s.myPosts], postDraft: EMPTY_DRAFT }));
    toast('Posted');
    navigate('/app');
  };
  const saveDraft = () => {
    // Keep only the visible fields: hidden case notes are never checked.
    const kept = isCase ? { ...draft, text: '' } : { ...draft, findings: '', differential: '', question: '', region: '' as const };
    update(() => ({ postDraft: kept }));
    toast('Draft saved on this device');
    navigate(-1);
  };

  return (
    <>
      <div className="screen">
        <TopBar
          title="Create Post"
          onBack={() => navigate(-1)}
          right={<button type="button" className="composer-post" disabled={!canPost} onClick={publish}>Post</button>}
        />

        <div className="screen-pad composer-form">
          <div className="composer-identity">
            <Avatar src={me.avatar} name={me.name} size={46} />
            <div className="composer-who">
              <p className="composer-name">{me.name}<Verified size={14} /></p>
              <AudiencePicker value={draft.audience} onChange={(audience) => edit({ audience })} />
            </div>
          </div>

          <Tabs label="Post type" look="chips" options={KINDS} value={draft.kind} onChange={(kind) => edit({ kind })} />

          <div className="form-group">
            <label className="form-label" htmlFor="post-title">{isCase ? 'Case title' : 'Title (optional)'}</label>
            <input id="post-title" className="form-input" maxLength={90} value={draft.title} onChange={(e) => edit({ title: e.target.value })} />
          </div>

          {isCase ? (
            <CaseFields draft={draft} onChange={edit} identifiers={identifiers} confirmed={confirmed} onConfirm={setConfirmed} />
          ) : (
            <>
              <textarea
                className="composer-area"
                placeholder="Share an article, a result or an update with your colleagues"
                value={draft.text}
                maxLength={MAX}
                onChange={(e) => edit({ text: e.target.value })}
                aria-label="Post text"
              />
              {left < 80 ? <p className="composer-count" aria-live="polite">{left} characters left</p> : null}
            </>
          )}

          <Attachments draft={draft} onChange={edit} />
        </div>
      </div>

      <div className="composer-dock">
        <div className="composer-bar">
          {ATTACH.map(({ id, label, Icon }) => (
            <button key={id} type="button" className="composer-chip" onClick={() => setSheet(id)}>
              <Icon size={18} aria-hidden="true" /> {label}
            </button>
          ))}
        </div>
        <div className="composer-actions">
          <button type="button" className="btn-outline-gray" disabled={identifiers.length > 0} onClick={saveDraft}>Save draft</button>
          <button type="button" className="btn-primary" disabled={!canPost} onClick={publish}>Post now</button>
        </div>
      </div>

      {sheet && <ComposerSheet kind={sheet} draft={draft} onChange={edit} onClose={() => setSheet(null)} />}
    </>
  );
};

export default CreatePost;
