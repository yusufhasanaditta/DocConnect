import { useState } from 'react';
import { Camera } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { SectionHeader, TopBar } from '../../components/doctor/Primitives';
import ImagePicker from '../../components/shared/ImagePicker';
import { useAppState } from '../../context/AppStateContext';
import { useHospital } from '../../context/selectors';
import { useToast } from '../../hooks/useToast';

const REGISTRATION = 'DGHS-2004-1187';
const TYPES = ['General Hospital', 'Specialised Clinic', 'Diagnostic Centre', 'Maternity Home'];

const EditProfile = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const { update } = useAppState();
  const hospital = useHospital();
  const [form, setForm] = useState({
    logo: hospital.logo, name: hospital.name, type: hospital.type, phone: hospital.phone, email: hospital.email,
    website: hospital.website, address: hospital.address, city: hospital.city, about: hospital.about,
    beds: hospital.beds, doctors: hospital.doctors,
  });
  const save = () => {
    update((s) => ({ hospitalProfile: { ...s.hospitalProfile, ...form, name: form.name.trim() } }));
    toast('Profile saved');
    navigate('/hospital/profile');
  };

  const set = <K extends keyof typeof form>(k: K, v: string) => setForm({ ...form, [k]: v });

  return (
    <>
      <div className="screen">
        <TopBar title="Edit Hospital Profile" />

        <div className="screen-pad" style={{ paddingTop: 16 }}>
          <div className="avatar-upload">
            <ImagePicker label="Change hospital logo" className="avatar-upload-inner avatar-upload-inner--square" width={240} onPick={(logo) => set('logo', logo)}>
              <img className="avatar-upload-img" src={form.logo} alt="" />
              <span className="avatar-upload-badge" aria-hidden="true">
                <Camera size={13} />
              </span>
            </ImagePicker>
          </div>

          <SectionHeader title="Hospital information" />
          <div className="form-group">
            <label className="form-label" htmlFor="hp-name">Hospital Name</label>
            <input id="hp-name" className="form-input" value={form.name} onChange={(e) => set('name', e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="hp-type">Type of Institution</label>
            <select id="hp-type" className="form-input" value={form.type} onChange={(e) => set('type', e.target.value)}>
              {TYPES.map((t) => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="hp-reg">Registration / Licence Number</label>
            <input id="hp-reg" className="form-input" value={REGISTRATION} readOnly />
            <p className="field-hint">Verified licence numbers cannot be edited.</p>
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="hp-id">Hospital ID</label>
            <input id="hp-id" className="form-input" value={hospital.id} readOnly />
          </div>

          <SectionHeader title="Contact" />
          <div className="form-group">
            <label className="form-label" htmlFor="hp-phone">Official Contact Number</label>
            <input id="hp-phone" type="tel" className="form-input" value={form.phone} onChange={(e) => set('phone', e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="hp-email">Careers Email</label>
            <input id="hp-email" type="email" className="form-input" value={form.email} onChange={(e) => set('email', e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="hp-web">Website</label>
            <input id="hp-web" className="form-input" value={form.website} onChange={(e) => set('website', e.target.value)} />
          </div>

          <SectionHeader title="Location" />
          <div className="form-group">
            <label className="form-label" htmlFor="hp-city">City / District</label>
            <select id="hp-city" className="form-input" value={form.city} onChange={(e) => set('city', e.target.value)}>
              <option>Dhaka</option>
              <option>Chattogram</option>
              <option>Sylhet</option>
              <option>Rajshahi</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="hp-addr">Complete Address</label>
            <textarea id="hp-addr" className="form-input" style={{ minHeight: 90 }} value={form.address} onChange={(e) => set('address', e.target.value)} />
          </div>

          <SectionHeader title="Facilities" />
          <div className="two-col">
            <div className="form-group">
              <label className="form-label" htmlFor="hp-beds">Beds</label>
              <input id="hp-beds" type="number" className="form-input" value={form.beds} onChange={(e) => set('beds', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="hp-docs">Doctors</label>
              <input id="hp-docs" type="number" className="form-input" value={form.doctors} onChange={(e) => set('doctors', e.target.value)} />
            </div>
          </div>

          <SectionHeader title="About" />
          <div className="form-group">
            <textarea
              className="form-input"
              style={{ minHeight: 130 }}
              value={form.about}
              onChange={(e) => set('about', e.target.value)}
              aria-label="About the hospital"
            />
          </div>
        </div>
      </div>

      <div className="sticky-actions">
        <button type="button" className="btn-outline-gray" onClick={() => navigate(-1)}>
          Cancel
        </button>
        <button type="button" className="btn-primary" disabled={!form.name.trim()} onClick={save}>
          Save Changes
        </button>
      </div>
    </>
  );
};

export default EditProfile;
