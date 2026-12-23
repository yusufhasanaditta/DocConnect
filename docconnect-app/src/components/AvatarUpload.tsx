import { useState } from 'react';
import { Plus } from 'lucide-react';
import ImagePicker from './shared/ImagePicker';

/** Circular photo/logo picker shown at the top of both wizards. */
const AvatarUpload = ({ label }: { label: string }) => {
  const [photo, setPhoto] = useState('');
  return (
    <div className="avatar-upload">
      <ImagePicker label={photo ? `Change ${label}` : `Upload ${label}`} width={240} onPick={setPhoto} className="avatar-upload-inner">
        {photo ? <img className="avatar-upload-img" src={photo} alt="" /> : <span>{label}</span>}
        <span className="avatar-upload-badge" aria-hidden="true">
          <Plus size={14} strokeWidth={3} />
        </span>
      </ImagePicker>
    </div>
  );
};

export default AvatarUpload;
