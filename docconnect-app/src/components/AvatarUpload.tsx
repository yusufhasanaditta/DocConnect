import { Plus } from 'lucide-react';

/** Circular photo/logo picker placeholder shown at the top of both wizards. */
const AvatarUpload = ({ label }: { label: string }) => (
  <div className="avatar-upload">
    <button type="button" className="avatar-upload-inner" aria-label={`Upload ${label}`}>
      <span>{label}</span>
      <span className="avatar-upload-badge" aria-hidden="true">
        <Plus size={14} strokeWidth={3} />
      </span>
    </button>
  </div>
);

export default AvatarUpload;
