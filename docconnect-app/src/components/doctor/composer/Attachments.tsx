import type { ReactNode } from 'react';
import { BarChart3, FileText, MapPin, Video, X } from 'lucide-react';
import type { ComposerDraft } from '../../../context/appState';

const Chip = ({ icon, text, noun, onRemove }: { icon: ReactNode; text: string; noun: string; onRemove: () => void }) => (
  <div className="cp-tag">
    {icon}
    <span className="cp-tag-text">{text}</span>
    <button type="button" className="cp-tag-remove" onClick={onRemove} aria-label={`Remove ${noun}`}>
      <X size={13} />
    </button>
  </div>
);

/** Everything attached to the draft, each with its own way out. */
const Attachments = ({ draft, onChange }: { draft: ComposerDraft; onChange: (patch: Partial<ComposerDraft>) => void }) => (
  <>
    {draft.images.length > 0 && (
      <div className={`attach-grid count-${Math.min(draft.images.length, 3)}`}>
        {draft.images.map((src, i) => (
          <div key={src} className="attach-cell">
            <img src={src} alt={`Attached photo ${i + 1}`} loading="lazy" />
            <button type="button" className="attach-remove" aria-label={`Remove photo ${i + 1}`} onClick={() => onChange({ images: draft.images.filter((x) => x !== src) })}>
              <X size={14} strokeWidth={3} />
            </button>
          </div>
        ))}
      </div>
    )}
    <div className="cp-tags">
      {draft.location ? <Chip icon={<MapPin size={13} aria-hidden="true" />} text={draft.location} noun="location" onRemove={() => onChange({ location: '' })} /> : null}
      {draft.video ? <Chip icon={<Video size={13} aria-hidden="true" />} text={draft.video} noun="video" onRemove={() => onChange({ video: '' })} /> : null}
      {draft.document ? <Chip icon={<FileText size={13} aria-hidden="true" />} text={draft.document} noun="document" onRemove={() => onChange({ document: '' })} /> : null}
      {draft.poll.length ? <Chip icon={<BarChart3 size={13} aria-hidden="true" />} text={`Poll: ${draft.poll.join(', ')}`} noun="poll" onRemove={() => onChange({ poll: [] })} /> : null}
    </div>
  </>
);

export default Attachments;
