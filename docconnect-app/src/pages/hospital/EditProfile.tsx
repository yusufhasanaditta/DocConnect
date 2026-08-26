import { useState } from 'react';
import { Camera } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { SectionHeader, TopBar } from '../../components/doctor/Primitives';
import { HOSPITAL } from '../../data/hospitalData';

const TYPES = ['General Hospital', 'Specialised Clinic', 'Diagnostic Centre', 'Maternity Home'];

const EditProfile = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: HOSPITAL.name,
    type: TYPES[0],
    registration: 'DGHS-2004-1187',
    hospitalId: HOSPITAL.id,
    phone: '+880 9600 123456',
    email: 'careers@greenlife.com',
    website: 'greenlifehospital.com',
    address: 'House 32, Road 8, Dhanmondi, Dhaka 1205',
    city: 'Dhaka',
    about: HOSPITAL.about,
    beds: '500',
    doctors: '250',
  });

  const set = <K extends keyof typeof form>(k: K, v: string) => setForm({ ...form, [k]: v });

  return (
    <>
      <div className="screen">
        <TopBar title="Edit Hospital Profile" />

        <div className="screen-pad" style={{ paddingTop: 16 }}>
          <div className="avatar-upload">
            <button type="button" className="avatar-upload-inner" style={{ borderRadius: 20, overflow: 'visible' }} aria-label="Change hospital logo">
              <img
                src={HOSPITAL.logo}
                alt=""
                aria-hidden="true"
                style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 20 }}
              />
              <span className="avatar-upload-badge" aria-hidden="true">
                <Camera size={13} />
              </span>
            </button>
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
            <input id="hp-reg" className="form-input" value={form.registration} readOnly />
            <p className="field-hint">Verified licence numbers cannot be edited.</p>
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="hp-id">Hospital ID</label>
            <input id="hp-id" className="form-input" value={form.hospitalId} readOnly />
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
        <button type="button" className="btn-outline-gray" style={{ flex: 1 }} onClick={() => navigate(-1)}>
          Cancel
        </button>
        <button type="button" className="btn-primary" style={{ flex: 2 }} onClick={() => navigate('/hospital/profile')}>
          Save Changes
        </button>
      </div>
    </>
  );
};

export default EditProfile;
