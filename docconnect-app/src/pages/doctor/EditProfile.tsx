import { useState } from 'react';
import { Camera, Plus, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { SectionHeader, TopBar } from '../../components/doctor/Primitives';
import { ME } from '../../data/doctorData';

const SPECIALITY_POOL = [
  'Internal Medicine', 'Diabetes', 'Hypertension', 'Critical Care',
  'Cardiology', 'Endocrinology', 'Nephrology', 'Geriatrics',
];

const EditProfile = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: ME.name,
    degrees: ME.degrees,
    title: ME.title,
    bmdc: ME.bmdc,
    location: 'Dhaka, Bangladesh',
    about: ME.about,
    experience: '6+ Years',
  });
  const [specialities, setSpecialities] = useState<string[]>(ME.specializations);

  const set = (k: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setForm({ ...form, [k]: e.target.value });

  const toggle = (s: string) =>
    setSpecialities(specialities.includes(s) ? specialities.filter((x) => x !== s) : [...specialities, s]);

  return (
    <>
      <div className="screen">
        <TopBar title="Edit Profile" />

        <div className="screen-pad" style={{ paddingTop: 16 }}>
          <div className="avatar-upload">
            <button type="button" className="avatar-upload-inner" style={{ overflow: 'visible' }} aria-label="Change profile photo">
              <img
                src={ME.avatar}
                alt=""
                aria-hidden="true"
                style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }}
              />
              <span className="avatar-upload-badge" aria-hidden="true">
                <Camera size={13} />
              </span>
            </button>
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
            <input id="ep-bmdc" className="form-input" value={form.bmdc} onChange={set('bmdc')} readOnly />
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
            <select id="ep-exp" className="form-input" value={form.experience} onChange={set('experience')}>
              <option>1-3 Years</option>
              <option>4-6 Years</option>
              <option>6+ Years</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="ep-about">About</label>
            <textarea id="ep-about" className="form-input" style={{ minHeight: 110 }} value={form.about} onChange={set('about')} />
          </div>

          <SectionHeader title="Specializations" />
          <div className="chip-row">
            {SPECIALITY_POOL.map((s) => {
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
        <button type="button" className="btn-primary" style={{ flex: 2 }} onClick={() => navigate('/app/profile')}>
          Save Changes
        </button>
      </div>
    </>
  );
};

export default EditProfile;
