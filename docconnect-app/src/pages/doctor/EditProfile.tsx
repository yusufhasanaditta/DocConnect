import { useState } from 'react';
import { Camera, Plus, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { SectionHeader, TopBar } from '../../components/doctor/Primitives';
import ImagePicker from '../../components/shared/ImagePicker';
import { useAppState } from '../../context/AppStateContext';
import { useMe } from '../../context/selectors';
import { useToast } from '../../hooks/useToast';

const SPECIALITY_POOL = [
  'Internal Medicine', 'Diabetes', 'Hypertension', 'Critical Care',
  'Cardiology', 'Endocrinology', 'Nephrology', 'Geriatrics',
];

const EditProfile = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const { update } = useAppState();
  const me = useMe();
  const [form, setForm] = useState({
    avatar: me.avatar,
    name: me.name,
    degrees: me.degrees,
    title: me.title,
    location: me.location,
    about: me.about,
    yearsExp: me.yearsExp,
  });
  const [specialities, setSpecialities] = useState<string[]>(me.specializations);

  const set = (k: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setForm({ ...form, [k]: e.target.value });

  const ready = form.name.trim() !== '' && form.title.trim() !== '';
  const save = () => {
    update((s) => ({ profile: { ...s.profile, ...form, name: form.name.trim(), title: form.title.trim(), specializations: specialities } }));
    toast('Profile saved');
    navigate('/app/profile');
  };

  const toggle = (s: string) =>
    setSpecialities(specialities.includes(s) ? specialities.filter((x) => x !== s) : [...specialities, s]);

  return (
    <>
      <div className="screen">
        <TopBar title="Edit Profile" />

        <div className="screen-pad" style={{ paddingTop: 16 }}>
          <div className="avatar-upload">
            <ImagePicker label="Change profile photo" className="avatar-upload-inner" width={240} onPick={(avatar) => setForm({ ...form, avatar })}>
              <img className="avatar-upload-img" src={form.avatar} alt="" />
              <span className="avatar-upload-badge" aria-hidden="true">
                <Camera size={13} />
              </span>
            </ImagePicker>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="ep-name">Full Name</label>
            <input id="ep-name" className="form-input" value={form.name} onChange={set('name')} />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="ep-deg">Degrees / Qualifications</label>
            <input id="ep-deg" className="form-input" value={form.degrees} onChange={set('degrees')} />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="ep-title">Current Title</label>
            <input id="ep-title" className="form-input" value={form.title} onChange={set('title')} />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="ep-bmdc">BMDC Registration No.</label>
            <input id="ep-bmdc" className="form-input" value={me.bmdc} readOnly />
            <p className="field-hint">Verified registration numbers cannot be edited.</p>
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="ep-loc">Location</label>
            <select id="ep-loc" className="form-input" value={form.location} onChange={set('location')}>
              <option>Dhaka, Bangladesh</option>
              <option>Chattogram, Bangladesh</option>
              <option>Sylhet, Bangladesh</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="ep-exp">Years of Experience</label>
            <select id="ep-exp" className="form-input" value={form.yearsExp} onChange={set('yearsExp')}>
              <option value="1-3">1-3 Years</option>
              <option value="4-6">4-6 Years</option>
              <option value="6+">6+ Years</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="ep-about">About</label>
            <textarea id="ep-about" className="form-input" style={{ minHeight: 110 }} value={form.about} onChange={set('about')} />
          </div>

          <SectionHeader title="Specializations" />
          <div className="chip-row">
            {[...new Set([...SPECIALITY_POOL, ...me.specializations])].map((s) => {
              const on = specialities.includes(s);
              return (
                <button
                  key={s}
                  type="button"
                  className={`chip${on ? ' is-selected' : ''}`}
                  onClick={() => toggle(s)}
                  aria-pressed={on}
                >
                  {s}
                  {on ? <X size={13} aria-hidden="true" /> : <Plus size={13} aria-hidden="true" />}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="sticky-actions">
        <button type="button" className="btn-outline-gray" style={{ flex: 1 }} onClick={() => navigate(-1)}>
          Cancel
        </button>
        <button type="button" className="btn-primary" style={{ flex: 2 }} disabled={!ready} onClick={save}>
          Save Changes
        </button>
      </div>
    </>
  );
};

export default EditProfile;
