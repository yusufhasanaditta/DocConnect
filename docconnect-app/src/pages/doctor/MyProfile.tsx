import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Award, Briefcase, Camera, ChevronLeft, Eye, FileBadge, GraduationCap,
  MoreHorizontal, Pencil, Users,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Avatar, SectionHeader, StatusDot, Verified } from '../../components/doctor/Primitives';
import PostCard from '../../components/doctor/PostCard';
import {
  AVAILABILITY, CERTIFICATES, DOCTORS, EDUCATION, ENDORSEMENTS, EXPERIENCE,
  HIGHLIGHTS, LANGUAGES, ME, POSTS,
} from '../../data/doctorData';
import { IMG } from '../../data/spotlightData';

const SECTIONS = [
  { id: 'overview', label: 'Overview' },
  { id: 'experience', label: 'Experience' },
  { id: 'education', label: 'Education' },
  { id: 'certificates', label: 'Certificates' },
  { id: 'posts', label: 'Posts' },
] as const;

const STATS = [
  { value: ME.yearsExp, label: 'Years Exp.' },
  { value: String(ME.affiliations), label: 'Affiliations' },
  { value: String(ME.connections), label: 'Connections' },
  { value: String(ME.endorsements), label: 'Endorsements' },
];

/** One continuous page. The rail is a jump-list, not a set of panels: tapping
 *  scrolls to the section and scrolling back updates which pill is lit. */
const MyProfile = () => {
  const navigate = useNavigate();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<string>('overview');
  const status = AVAILABILITY[ME.availability];

  const [experiences, setExperiences] = useState(EXPERIENCE);
  const [educations, setEducations] = useState(EDUCATION);
  const [isAddingExperience, setIsAddingExperience] = useState(false);
  const [isAddingEducation, setIsAddingEducation] = useState(false);

  const [newExperience, setNewExperience] = useState({ role: '', org: '', startDate: '', endDate: '', current: false, note: '', span: '' });
  const [newEducation, setNewEducation] = useState({ degree: '', org: '', startDate: '', endDate: '' });

  const [editingExperienceIndex, setEditingExperienceIndex] = useState<number | null>(null);
  const [editingEducationIndex, setEditingEducationIndex] = useState<number | null>(null);

  const [specializations, setSpecializations] = useState(ME.specializations);
  const [isAddingSpecialization, setIsAddingSpecialization] = useState(false);
  const [editingSpecializationIndex, setEditingSpecializationIndex] = useState<number | null>(null);
  const [newSpecialization, setNewSpecialization] = useState('');

  const [endorsements, setEndorsements] = useState(ENDORSEMENTS);
  const [isAddingEndorsement, setIsAddingEndorsement] = useState(false);
  const [editingEndorsementIndex, setEditingEndorsementIndex] = useState<number | null>(null);
  const [newEndorsement, setNewEndorsement] = useState({ skill: '', count: 0 });

  const [languages, setLanguages] = useState(LANGUAGES);
  const [isAddingLanguage, setIsAddingLanguage] = useState(false);
  const [editingLanguageIndex, setEditingLanguageIndex] = useState<number | null>(null);
  const [newLanguage, setNewLanguage] = useState({ name: '', level: '' });

  const [highlights, setHighlights] = useState(HIGHLIGHTS);
  const [isAddingHighlight, setIsAddingHighlight] = useState(false);
  const [editingHighlightIndex, setEditingHighlightIndex] = useState<number | null>(null);
  const [newHighlight, setNewHighlight] = useState({ value: '', label: '' });

  const [certificates, setCertificates] = useState(CERTIFICATES);
  const [isAddingCertificate, setIsAddingCertificate] = useState(false);
  const [editingCertificateIndex, setEditingCertificateIndex] = useState<number | null>(null);
  const [newCertificate, setNewCertificate] = useState({ name: '', org: '', year: '' });

  const [myPosts, setMyPosts] = useState(POSTS.slice(0, 2));

  const [coverPhoto, setCoverPhoto] = useState(IMG.hospitalLobby);
  const [profilePhoto, setProfilePhoto] = useState(ME.avatar);
  const coverRef = useRef<HTMLInputElement>(null);
  const photoRef = useRef<HTMLInputElement>(null);

  const pickImage = (setter: (url: string) => void) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (file) setter(URL.createObjectURL(file));
  };

  const handleEditPost = (id: string, title: string, body: string) => {
    setMyPosts((posts) => posts.map((p) => (p.id === id ? { ...p, title, body } : p)));
  };

  const handleDeletePost = (id: string) => {
    setMyPosts((posts) => posts.filter((p) => p.id !== id));
  };

  const formatMonth = (val: string) => {
    if (!val) return '';
    const [year, month] = val.split('-');
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${months[parseInt(month, 10) - 1]} ${year}`;
  };

  const parseLegacyMonth = (str: string) => {
    if (!str) return '';
    const parts = str.trim().split(' ');
    if (parts.length !== 2) return '';
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthIndex = months.indexOf(parts[0]);
    if (monthIndex === -1) return '';
    const mo = String(monthIndex + 1).padStart(2, '0');
    return `${parts[1]}-${mo}`;
  };

  const handleEditExperienceOpen = (index: number) => {
    const item = experiences[index];
    const parts = item.period ? item.period.split('–').map(s => s.trim()) : [];
    
    const startDate = (item as any).startDate !== undefined ? (item as any).startDate : parseLegacyMonth(parts[0] || '');
    let endDate = (item as any).endDate !== undefined ? (item as any).endDate : '';
    let current = item.current || false;
    
    if (parts.length > 1) {
      if (parts[1].toLowerCase() === 'present') {
        current = true;
      } else if (!endDate) {
        endDate = parseLegacyMonth(parts[1]);
      }
    }

    setNewExperience({ role: item.role, org: item.org, startDate, endDate, current, note: item.note || '', span: item.span || '' });
    setEditingExperienceIndex(index);
    setIsAddingExperience(true);
  };

  const handleEditEducationOpen = (index: number) => {
    const item = educations[index];
    const parts = item.period ? item.period.split('–').map(s => s.trim()) : [];
    
    const startDate = (item as any).startDate !== undefined ? (item as any).startDate : parseLegacyMonth(parts[0] || '');
    let endDate = (item as any).endDate !== undefined ? (item as any).endDate : '';
    
    if (parts.length > 1 && !endDate) {
      endDate = parseLegacyMonth(parts[1]);
    }

    setNewEducation({ degree: item.degree, org: item.org, startDate, endDate });
    setEditingEducationIndex(index);
    setIsAddingEducation(true);
  };

  const handleAddExperience = () => {
    if (!newExperience.role || !newExperience.org) return;
    const startStr = formatMonth(newExperience.startDate);
    const endStr = newExperience.current ? 'Present' : formatMonth(newExperience.endDate);
    const period = startStr && endStr ? `${startStr} – ${endStr}` : startStr || endStr;

    if (editingExperienceIndex !== null) {
      const updated = [...experiences];
      updated[editingExperienceIndex] = { ...newExperience, period };
      setExperiences(updated);
    } else {
      setExperiences([{ ...newExperience, period }, ...experiences]);
    }
    
    setNewExperience({ role: '', org: '', startDate: '', endDate: '', current: false, note: '', span: '' });
    setIsAddingExperience(false);
    setEditingExperienceIndex(null);
  };

  const handleDeleteExperience = () => {
    if (editingExperienceIndex !== null) {
      const updated = [...experiences];
      updated.splice(editingExperienceIndex, 1);
      setExperiences(updated);
    }
    setNewExperience({ role: '', org: '', startDate: '', endDate: '', current: false, note: '', span: '' });
    setIsAddingExperience(false);
    setEditingExperienceIndex(null);
  };

  const handleAddEducation = () => {
    if (!newEducation.degree || !newEducation.org) return;
    const startStr = formatMonth(newEducation.startDate);
    const endStr = formatMonth(newEducation.endDate);
    const period = startStr && endStr ? `${startStr} – ${endStr}` : startStr || endStr;

    if (editingEducationIndex !== null) {
      const updated = [...educations];
      updated[editingEducationIndex] = { ...newEducation, period };
      setEducations(updated);
    } else {
      setEducations([{ ...newEducation, period }, ...educations]);
    }

    setNewEducation({ degree: '', org: '', startDate: '', endDate: '' });
    setIsAddingEducation(false);
    setEditingEducationIndex(null);
  };

  const handleDeleteEducation = () => {
    if (editingEducationIndex !== null) {
      const updated = [...educations];
      updated.splice(editingEducationIndex, 1);
      setEducations(updated);
    }
    setNewEducation({ degree: '', org: '', startDate: '', endDate: '' });
    setIsAddingEducation(false);
    setEditingEducationIndex(null);
  };

  const handleAddSpecialization = () => {
    if (!newSpecialization) return;
    if (editingSpecializationIndex !== null) {
      const updated = [...specializations];
      updated[editingSpecializationIndex] = newSpecialization;
      setSpecializations(updated);
    } else {
      setSpecializations([...specializations, newSpecialization]);
    }
    setNewSpecialization('');
    setIsAddingSpecialization(false);
    setEditingSpecializationIndex(null);
  };

  const handleDeleteSpecialization = () => {
    if (editingSpecializationIndex !== null) {
      const updated = [...specializations];
      updated.splice(editingSpecializationIndex, 1);
      setSpecializations(updated);
    }
    setNewSpecialization('');
    setIsAddingSpecialization(false);
    setEditingSpecializationIndex(null);
  };

  const handleAddEndorsement = () => {
    if (!newEndorsement.skill) return;
    if (editingEndorsementIndex !== null) {
      const updated = [...endorsements];
      updated[editingEndorsementIndex] = { ...newEndorsement, count: Number(newEndorsement.count) || 0 };
      setEndorsements(updated);
    } else {
      setEndorsements([{ ...newEndorsement, count: Number(newEndorsement.count) || 0 }, ...endorsements]);
    }
    setNewEndorsement({ skill: '', count: 0 });
    setIsAddingEndorsement(false);
    setEditingEndorsementIndex(null);
  };

  const handleDeleteEndorsement = () => {
    if (editingEndorsementIndex !== null) {
      const updated = [...endorsements];
      updated.splice(editingEndorsementIndex, 1);
      setEndorsements(updated);
    }
    setNewEndorsement({ skill: '', count: 0 });
    setIsAddingEndorsement(false);
    setEditingEndorsementIndex(null);
  };

  const handleAddLanguage = () => {
    if (!newLanguage.name) return;
    if (editingLanguageIndex !== null) {
      const updated = [...languages];
      updated[editingLanguageIndex] = newLanguage;
      setLanguages(updated);
    } else {
      setLanguages([...languages, newLanguage]);
    }
    setNewLanguage({ name: '', level: '' });
    setIsAddingLanguage(false);
    setEditingLanguageIndex(null);
  };

  const handleDeleteLanguage = () => {
    if (editingLanguageIndex !== null) {
      const updated = [...languages];
      updated.splice(editingLanguageIndex, 1);
      setLanguages(updated);
    }
    setNewLanguage({ name: '', level: '' });
    setIsAddingLanguage(false);
    setEditingLanguageIndex(null);
  };

  const handleAddHighlight = () => {
    if (!newHighlight.value) return;
    if (editingHighlightIndex !== null) {
      const updated = [...highlights];
      updated[editingHighlightIndex] = newHighlight;
      setHighlights(updated);
    } else {
      setHighlights([...highlights, newHighlight]);
    }
    setNewHighlight({ value: '', label: '' });
    setIsAddingHighlight(false);
    setEditingHighlightIndex(null);
  };

  const handleDeleteHighlight = () => {
    if (editingHighlightIndex !== null) {
      const updated = [...highlights];
      updated.splice(editingHighlightIndex, 1);
      setHighlights(updated);
    }
    setNewHighlight({ value: '', label: '' });
    setIsAddingHighlight(false);
    setEditingHighlightIndex(null);
  };

  const handleAddCertificate = () => {
    if (!newCertificate.name) return;
    if (editingCertificateIndex !== null) {
      const updated = [...certificates];
      updated[editingCertificateIndex] = newCertificate;
      setCertificates(updated);
    } else {
      setCertificates([newCertificate, ...certificates]);
    }
    setNewCertificate({ name: '', org: '', year: '' });
    setIsAddingCertificate(false);
    setEditingCertificateIndex(null);
  };

  const handleDeleteCertificate = () => {
    if (editingCertificateIndex !== null) {
      const updated = [...certificates];
      updated.splice(editingCertificateIndex, 1);
      setCertificates(updated);
    }
    setNewCertificate({ name: '', org: '', year: '' });
    setIsAddingCertificate(false);
    setEditingCertificateIndex(null);
  };


  const jump = useCallback((id: string) => {
    const root = scrollRef.current;
    const target = root?.querySelector<HTMLElement>(`#sec-${id}`);
    if (!root || !target) return;
    // Offset by the sticky rail so the heading is not hidden under it.
    root.scrollTo({ top: target.offsetTop - 56, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const root = scrollRef.current;
    if (!root) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (visible) setActive(visible.target.id.replace('sec-', ''));
      },
      { root, rootMargin: '-58px 0px -62% 0px', threshold: 0 }
    );
    SECTIONS.forEach((s) => {
      const el = root.querySelector(`#sec-${s.id}`);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  return (
    <div className="screen" ref={scrollRef}>
      <header className="profile-banner">
        <img className="profile-banner-img" src={coverPhoto} alt="" aria-hidden="true" />
        <span className="profile-banner-scrim" aria-hidden="true" />
        <input
          ref={coverRef}
          type="file"
          accept="image/*"
          style={{ display: 'none' }}
          onChange={pickImage(setCoverPhoto)}
        />
        <div className="profile-banner-bar">
          <button type="button" className="icon-btn" onClick={() => navigate(-1)} aria-label="Go back">
            <ChevronLeft size={22} />
          </button>
          <div style={{ display: 'flex' }}>
            <button type="button" className="icon-btn" aria-label="Change cover photo" onClick={() => coverRef.current?.click()}>
              <Camera size={19} />
            </button>
            <button type="button" className="icon-btn" onClick={() => navigate('/app/profile/edit')} aria-label="Edit profile">
              <MoreHorizontal size={22} />
            </button>
          </div>
        </div>
      </header>

      <div className="profile-identity">
        <span className="profile-photo-wrap">
          <img className="profile-photo" src={profilePhoto} alt={ME.name} width={104} height={104} />
          <span className="profile-photo-tick"><Verified size={21} /></span>
          <input
            ref={photoRef}
            type="file"
            accept="image/*"
            style={{ display: 'none' }}
            onChange={pickImage(setProfilePhoto)}
          />
          <button type="button" className="profile-photo-edit" aria-label="Change profile photo" onClick={() => photoRef.current?.click()}>
            <Camera size={13} />
          </button>
        </span>
        <h1 className="profile-name">{ME.name}</h1>
        <p className="profile-line">{ME.degrees} &middot; {ME.title}</p>
        <p className="profile-line profile-line--dim">BMDC Reg. No. {ME.bmdc}</p>
        <div className="profile-badges">
          <span className="tag tone-success">Verified by BMDC</span>
          <span className="tag tone-muted">Dhaka, Bangladesh</span>
        </div>

        <div className="stat-rail stat-rail--four">
          {STATS.map((s) => (
            <div key={s.label} className="stat-tile">
              <span className="stat-tile-value">{s.value}</span>
              <span className="stat-tile-label">{s.label}</span>
            </div>
          ))}
        </div>

        <button type="button" className="availability-banner" onClick={() => navigate('/app/availability')}>
          <StatusDot status={ME.availability} size={26} />
          <div className="availability-body">
            <p className="availability-label">Availability Status</p>
            <p className="availability-value">{status.label}</p>
            <p className="availability-note">
              <Eye size={13} aria-hidden="true" /> Visible to verified hospitals only
            </p>
          </div>
          <span className="btn-accent-sm">
            <Pencil size={13} aria-hidden="true" /> Edit
          </span>
        </button>
      </div>

      <nav className="tabstrip tabstrip--jump" aria-label="Jump to section">
        {SECTIONS.map((s) => (
          <button
            key={s.id}
            type="button"
            className={`tabstrip-btn${active === s.id ? ' is-active' : ''}`}
            onClick={() => jump(s.id)}
            aria-current={active === s.id}
          >
            {s.label}
          </button>
        ))}
      </nav>

      <div className="screen-pad">
        <section id="sec-overview">
          <SectionHeader title="About" />
          <p className="prose">{ME.about}</p>

          <SectionHeader title="Specializations" action="Add" onAction={() => { setIsAddingSpecialization(true); setEditingSpecializationIndex(null); setNewSpecialization(''); }} />
          {isAddingSpecialization && (
            <div className="card" style={{ padding: 16, marginBottom: 16 }}>
              <div className="form-group">
                <input className="form-input" placeholder="Specialization (e.g. Internal Medicine)" value={newSpecialization} onChange={(e) => setNewSpecialization(e.target.value)} />
              </div>
              <div style={{ display: 'flex', gap: 12 }}>
                <button className="btn-primary" onClick={handleAddSpecialization} style={{ flex: 1 }}>Save</button>
                {editingSpecializationIndex !== null && (
                  <button className="btn-outline-gray" style={{ color: 'var(--danger-color)', borderColor: 'var(--danger-color)', flex: 1 }} onClick={handleDeleteSpecialization}>Delete</button>
                )}
                <button className="btn-outline-gray" onClick={() => { setIsAddingSpecialization(false); setEditingSpecializationIndex(null); }} style={{ flex: 1 }}>Cancel</button>
              </div>
            </div>
          )}
          <div className="chip-row">
            {specializations.map((s, idx) => (
              <span key={idx} className="info-chip" style={{ cursor: 'pointer' }} onClick={() => { setIsAddingSpecialization(true); setEditingSpecializationIndex(idx); setNewSpecialization(s); }}>
                {s} <Pencil size={12} style={{ marginLeft: 6, opacity: 0.5 }} />
              </span>
            ))}
          </div>

          <SectionHeader title="Skills & Endorsements" action="Add" onAction={() => { setIsAddingEndorsement(true); setEditingEndorsementIndex(null); setNewEndorsement({ skill: '', count: 0 }); }} />
          {isAddingEndorsement && (
            <div className="card" style={{ padding: 16, marginBottom: 16 }}>
              <div className="form-group">
                <input className="form-input" placeholder="Skill" value={newEndorsement.skill} onChange={(e) => setNewEndorsement({...newEndorsement, skill: e.target.value})} />
              </div>
              <div className="form-group">
                <input type="number" className="form-input" placeholder="Endorsement Count" value={newEndorsement.count || ''} onChange={(e) => setNewEndorsement({...newEndorsement, count: parseInt(e.target.value, 10)})} />
              </div>
              <div style={{ display: 'flex', gap: 12 }}>
                <button className="btn-primary" onClick={handleAddEndorsement} style={{ flex: 1 }}>Save</button>
                {editingEndorsementIndex !== null && (
                  <button className="btn-outline-gray" style={{ color: 'var(--danger-color)', borderColor: 'var(--danger-color)', flex: 1 }} onClick={handleDeleteEndorsement}>Delete</button>
                )}
                <button className="btn-outline-gray" onClick={() => { setIsAddingEndorsement(false); setEditingEndorsementIndex(null); }} style={{ flex: 1 }}>Cancel</button>
              </div>
            </div>
          )}
          <div className="card" style={{ padding: '4px 14px' }}>
            {endorsements.map((e, idx) => (
              <div key={idx} className="endorse-row" style={{ cursor: 'pointer' }} onClick={() => { setIsAddingEndorsement(true); setEditingEndorsementIndex(idx); setNewEndorsement(e); }}>
                <span className="endorse-skill">
                  {e.skill}
                  <span className="endorse-count">{e.count}</span>
                  <Pencil size={12} style={{ marginLeft: 8, opacity: 0.5, color: 'var(--text-secondary)' }} />
                </span>
                <span className="stack-avatars">
                  {DOCTORS.slice(0, 3).map((d) => (
                    <Avatar key={d.id} src={d.avatar} name={d.name} size={22} />
                  ))}
                  <span className="stack-more">+{e.count > 3 ? e.count - 3 : 0}</span>
                </span>
              </div>
            ))}
          </div>

          <SectionHeader title="Languages" action="Add" onAction={() => { setIsAddingLanguage(true); setEditingLanguageIndex(null); setNewLanguage({ name: '', level: '' }); }} />
          {isAddingLanguage && (
            <div className="card" style={{ padding: 16, marginBottom: 16 }}>
              <div className="form-group">
                <input className="form-input" placeholder="Language" value={newLanguage.name} onChange={(e) => setNewLanguage({...newLanguage, name: e.target.value})} />
              </div>
              <div className="form-group">
                <input className="form-input" placeholder="Level (e.g. Native, Fluent)" value={newLanguage.level} onChange={(e) => setNewLanguage({...newLanguage, level: e.target.value})} />
              </div>
              <div style={{ display: 'flex', gap: 12 }}>
                <button className="btn-primary" onClick={handleAddLanguage} style={{ flex: 1 }}>Save</button>
                {editingLanguageIndex !== null && (
                  <button className="btn-outline-gray" style={{ color: 'var(--danger-color)', borderColor: 'var(--danger-color)', flex: 1 }} onClick={handleDeleteLanguage}>Delete</button>
                )}
                <button className="btn-outline-gray" onClick={() => { setIsAddingLanguage(false); setEditingLanguageIndex(null); }} style={{ flex: 1 }}>Cancel</button>
              </div>
            </div>
          )}
          <div className="benefit-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
            {languages.map((l, idx) => (
              <div key={idx} className="highlight-cell" style={{ cursor: 'pointer', position: 'relative' }} onClick={() => { setIsAddingLanguage(true); setEditingLanguageIndex(idx); setNewLanguage(l); }}>
                <p className="highlight-value" style={{ fontSize: 13, color: 'var(--text-primary)', paddingRight: 16 }}>{l.name}</p>
                <p className="highlight-label">{l.level}</p>
                <span style={{ position: 'absolute', right: 8, top: 8, color: 'var(--primary-color)' }}><Pencil size={12} /></span>
              </div>
            ))}
          </div>

          <SectionHeader title="Professional Highlights" action="Add" onAction={() => { setIsAddingHighlight(true); setEditingHighlightIndex(null); setNewHighlight({ value: '', label: '' }); }} />
          {isAddingHighlight && (
            <div className="card" style={{ padding: 16, marginBottom: 16 }}>
              <div className="form-group">
                <input className="form-input" placeholder="Value (e.g. 1000+)" value={newHighlight.value} onChange={(e) => setNewHighlight({...newHighlight, value: e.target.value})} />
              </div>
              <div className="form-group">
                <input className="form-input" placeholder="Label (e.g. Patients)" value={newHighlight.label} onChange={(e) => setNewHighlight({...newHighlight, label: e.target.value})} />
              </div>
              <div style={{ display: 'flex', gap: 12 }}>
                <button className="btn-primary" onClick={handleAddHighlight} style={{ flex: 1 }}>Save</button>
                {editingHighlightIndex !== null && (
                  <button className="btn-outline-gray" style={{ color: 'var(--danger-color)', borderColor: 'var(--danger-color)', flex: 1 }} onClick={handleDeleteHighlight}>Delete</button>
                )}
                <button className="btn-outline-gray" onClick={() => { setIsAddingHighlight(false); setEditingHighlightIndex(null); }} style={{ flex: 1 }}>Cancel</button>
              </div>
            </div>
          )}
          <div className="highlight-grid">
            {highlights.map((h, idx) => (
              <div key={idx} className="highlight-cell" style={{ cursor: 'pointer', position: 'relative' }} onClick={() => { setIsAddingHighlight(true); setEditingHighlightIndex(idx); setNewHighlight(h); }}>
                <p className="highlight-value" style={{ paddingRight: 16 }}>{h.value}</p>
                <p className="highlight-label">{h.label}</p>
                <span style={{ position: 'absolute', right: 8, top: 8, color: 'var(--primary-color)' }}><Pencil size={12} /></span>
              </div>
            ))}
          </div>
        </section>

        <section id="sec-experience">
          <SectionHeader title="Work Experience" action="Add" onAction={() => { setIsAddingExperience(true); setEditingExperienceIndex(null); setNewExperience({ role: '', org: '', startDate: '', endDate: '', current: false, note: '', span: '' }); }} />
          
          {isAddingExperience && (
            <div className="card" style={{ padding: 16, marginBottom: 16 }}>
              <div className="form-group">
                <input className="form-input" placeholder="Role / Title" value={newExperience.role} onChange={(e) => setNewExperience({...newExperience, role: e.target.value})} />
              </div>
              <div className="form-group">
                <input className="form-input" placeholder="Organization" value={newExperience.org} onChange={(e) => setNewExperience({...newExperience, org: e.target.value})} />
              </div>
              <div className="form-group" style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                <div style={{ flex: '1 1 120px' }}>
                  <label className="form-label" style={{ marginBottom: 4, fontSize: 13, color: 'var(--text-secondary)' }}>Start Date</label>
                  <input type="month" className="form-input" value={newExperience.startDate} onChange={(e) => setNewExperience({...newExperience, startDate: e.target.value})} />
                </div>
                {!newExperience.current && (
                  <div style={{ flex: '1 1 120px' }}>
                    <label className="form-label" style={{ marginBottom: 4, fontSize: 13, color: 'var(--text-secondary)' }}>End Date</label>
                    <input type="month" className="form-input" value={newExperience.endDate} onChange={(e) => setNewExperience({...newExperience, endDate: e.target.value})} />
                  </div>
                )}
              </div>
              <div className="form-group">
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, fontWeight: 500, color: 'var(--text-primary)', cursor: 'pointer' }}>
                  <input type="checkbox" checked={newExperience.current} onChange={(e) => setNewExperience({...newExperience, current: e.target.checked, endDate: ''})} style={{ width: 16, height: 16 }} />
                  I currently work here
                </label>
              </div>
              <div className="form-group">
                <textarea className="form-input" placeholder="Description / Notes" value={newExperience.note} onChange={(e) => setNewExperience({...newExperience, note: e.target.value})} />
              </div>
              <div style={{ display: 'flex', gap: 12 }}>
                <button className="btn-primary" onClick={handleAddExperience} style={{ flex: 1 }}>Save</button>
                {editingExperienceIndex !== null && (
                  <button className="btn-outline-gray" style={{ color: 'var(--danger-color)', borderColor: 'var(--danger-color)', flex: 1 }} onClick={handleDeleteExperience}>Delete</button>
                )}
                <button className="btn-outline-gray" onClick={() => { setIsAddingExperience(false); setEditingExperienceIndex(null); }} style={{ flex: 1 }}>Cancel</button>
              </div>
            </div>
          )}

          <div className="timeline">
            {experiences.map((e, idx) => (
              <div key={idx} className="timeline-item" style={{ cursor: 'pointer', position: 'relative' }} onClick={() => handleEditExperienceOpen(idx)}>
                <Avatar name={e.org} size={38} hospital />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="timeline-head">
                    <p className="timeline-role" style={{ paddingRight: 40 }}>{e.role}</p>
                    {e.current ? <span className="tag tone-success">Current</span> : null}
                  </div>
                  <span style={{ position: 'absolute', right: 0, top: 0, color: 'var(--primary-color)' }}><Pencil size={15} /></span>
                  <p className="timeline-org">{e.org}</p>
                  <p className="timeline-period">{e.period} &middot; {e.span}</p>
                  <p className="timeline-note">{e.note}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section id="sec-education">
          <SectionHeader title="Education" action="Add" onAction={() => { setIsAddingEducation(true); setEditingEducationIndex(null); setNewEducation({ degree: '', org: '', startDate: '', endDate: '' }); }} />
          
          {isAddingEducation && (
            <div className="card" style={{ padding: 16, marginBottom: 16 }}>
              <div className="form-group">
                <input className="form-input" placeholder="Degree / Qualification" value={newEducation.degree} onChange={(e) => setNewEducation({...newEducation, degree: e.target.value})} />
              </div>
              <div className="form-group">
                <input className="form-input" placeholder="Institution" value={newEducation.org} onChange={(e) => setNewEducation({...newEducation, org: e.target.value})} />
              </div>
              <div className="form-group" style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                <div style={{ flex: '1 1 120px' }}>
                  <label className="form-label" style={{ marginBottom: 4, fontSize: 13, color: 'var(--text-secondary)' }}>Start Date</label>
                  <input type="month" className="form-input" value={newEducation.startDate} onChange={(e) => setNewEducation({...newEducation, startDate: e.target.value})} />
                </div>
                <div style={{ flex: '1 1 120px' }}>
                  <label className="form-label" style={{ marginBottom: 4, fontSize: 13, color: 'var(--text-secondary)' }}>End Date</label>
                  <input type="month" className="form-input" value={newEducation.endDate} onChange={(e) => setNewEducation({...newEducation, endDate: e.target.value})} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: 12 }}>
                <button className="btn-primary" onClick={handleAddEducation} style={{ flex: 1 }}>Save</button>
                {editingEducationIndex !== null && (
                  <button className="btn-outline-gray" style={{ color: 'var(--danger-color)', borderColor: 'var(--danger-color)', flex: 1 }} onClick={handleDeleteEducation}>Delete</button>
                )}
                <button className="btn-outline-gray" onClick={() => { setIsAddingEducation(false); setEditingEducationIndex(null); }} style={{ flex: 1 }}>Cancel</button>
              </div>
            </div>
          )}

          <div className="timeline">
            {educations.map((e, idx) => (
              <div key={idx} className="timeline-item" style={{ cursor: 'pointer', position: 'relative' }} onClick={() => handleEditEducationOpen(idx)}>
                <span className="cert-thumb" style={{ borderRadius: '50%' }}>
                  <GraduationCap size={19} aria-hidden="true" />
                </span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p className="timeline-role" style={{ paddingRight: 40 }}>{e.degree}</p>
                  <p className="timeline-org">{e.org}</p>
                  <p className="timeline-period">{e.period}</p>
                  <span style={{ position: 'absolute', right: 0, top: 0, color: 'var(--primary-color)' }}><Pencil size={15} /></span>
                </div>
              </div>
            ))}
          </div>

          <SectionHeader title="Affiliations" />
          <div className="timeline">
            {experiences.slice(0, 2).map((e) => (
              <div key={e.org} className="timeline-item">
                <Avatar name={e.org} size={38} hospital />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="timeline-head">
                    <p className="timeline-role">{e.org}</p>
                    {e.current ? <span className="tag tone-success">Current</span> : null}
                  </div>
                  <p className="timeline-org">{e.role}</p>
                  <p className="timeline-period">{e.period}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section id="sec-certificates">
          <SectionHeader title="Certificates" action="Add" onAction={() => { setIsAddingCertificate(true); setEditingCertificateIndex(null); setNewCertificate({ name: '', org: '', year: '' }); }} />
          {isAddingCertificate && (
            <div className="card" style={{ padding: 16, marginBottom: 16 }}>
              <div className="form-group">
                <input className="form-input" placeholder="Certificate Name" value={newCertificate.name} onChange={(e) => setNewCertificate({...newCertificate, name: e.target.value})} />
              </div>
              <div className="form-group">
                <input className="form-input" placeholder="Organization" value={newCertificate.org} onChange={(e) => setNewCertificate({...newCertificate, org: e.target.value})} />
              </div>
              <div className="form-group">
                <input className="form-input" placeholder="Year" value={newCertificate.year} onChange={(e) => setNewCertificate({...newCertificate, year: e.target.value})} />
              </div>
              <div style={{ display: 'flex', gap: 12 }}>
                <button className="btn-primary" onClick={handleAddCertificate} style={{ flex: 1 }}>Save</button>
                {editingCertificateIndex !== null && (
                  <button className="btn-outline-gray" style={{ color: 'var(--danger-color)', borderColor: 'var(--danger-color)', flex: 1 }} onClick={handleDeleteCertificate}>Delete</button>
                )}
                <button className="btn-outline-gray" onClick={() => { setIsAddingCertificate(false); setEditingCertificateIndex(null); }} style={{ flex: 1 }}>Cancel</button>
              </div>
            </div>
          )}
          <div className="card-list">
            {certificates.map((c, idx) => (
              <div key={idx} className="cert-row" style={{ cursor: 'pointer', position: 'relative' }} onClick={() => { setIsAddingCertificate(true); setEditingCertificateIndex(idx); setNewCertificate(c); }}>
                <span className="cert-thumb"><FileBadge size={19} aria-hidden="true" /></span>
                <span className="cert-body">
                  <span className="cert-name" style={{ paddingRight: 24 }}>{c.name}</span>
                  <span className="cert-org">{c.org} &middot; {c.year}</span>
                </span>
                <span style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--primary-color)' }}><Pencil size={15} /></span>
              </div>
            ))}
          </div>

          <SectionHeader title="CME Progress" action="Open tracker" onAction={() => navigate('/app/cme')} />
          <div className="card" style={{ padding: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
              <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>This year</span>
              <span style={{ fontSize: 13, fontWeight: 700 }}>{ME.cmeCredits} / {ME.cmeTarget} credits</span>
            </div>
            <div className="meter">
              <div className="meter-fill" style={{ width: `${(ME.cmeCredits / ME.cmeTarget) * 100}%` }} />
            </div>
          </div>
        </section>

        <section id="sec-posts">
          <SectionHeader title="My Posts" action="New post" onAction={() => navigate('/app/create')} />
          <div className="card-list">
            {myPosts.map((p) => (
              <PostCard 
                key={p.id} 
                post={{ ...p, author: ME.name, avatar: ME.avatar, specialty: ME.title }} 
                onEdit={handleEditPost}
                onDelete={handleDeletePost}
              />
            ))}
          </div>
        </section>

        <SectionHeader title="Quick links" />
        <button type="button" className="settings-row" onClick={() => navigate('/app/applications')}>
          <Briefcase size={18} aria-hidden="true" /><span>My Applications</span>
        </button>
        <button type="button" className="settings-row" onClick={() => navigate('/app/cme')}>
          <Award size={18} aria-hidden="true" /><span>CME Tracker</span>
        </button>
        <button type="button" className="settings-row" onClick={() => navigate('/app/network')}>
          <Users size={18} aria-hidden="true" /><span>My Network</span>
        </button>
      </div>
    </div>
  );
};

export default MyProfile;
