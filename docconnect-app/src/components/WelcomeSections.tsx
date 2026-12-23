import { Banknote, BriefcaseBusiness, CalendarCheck, FileBadge, Search, Users, type LucideIcon } from 'lucide-react';

interface Point { Icon: LucideIcon; title: string; note: string }

const DOCTOR_POINTS: Point[] = [
  { Icon: CalendarCheck, title: 'Know if a shift fits', note: 'Locum cards check your duty and chamber hours before you say yes.' },
  { Icon: Banknote, title: 'See who still owes you', note: 'Record what each shift pays and copy a polite reminder when it is late.' },
  { Icon: FileBadge, title: 'Renew in good time', note: 'Keep expiry dates for your registration and certificates in one list.' },
];
const HOSPITAL_POINTS: Point[] = [
  { Icon: Search, title: 'Find doctors by department', note: 'Search the directory and see who is open to work.' },
  { Icon: BriefcaseBusiness, title: 'Post jobs and locum shifts', note: 'Applicants and responses arrive on one board.' },
  { Icon: Users, title: 'Hire as a team', note: 'Schedule interviews and choose who sits on the panel.' },
];

const Points = ({ title, points }: { title: string; points: Point[] }) => (
  <div className="value-points">
    <h2>{title}</h2>
    <ul>
      {points.map(({ Icon, title: name, note }) => (
        <li key={name}>
          <Icon size={22} aria-hidden="true" />
          <div><h3>{name}</h3><p>{note}</p></div>
        </li>
      ))}
    </ul>
  </div>
);

/** What each side gets, below the first screen. */
const WelcomeSections = ({ onStart }: { onStart: () => void }) => (
  <>
    <section className="value" id="for-doctors">
      <Points title="For doctors" points={DOCTOR_POINTS} />
      <figure className="value-demo">
        <div className="demo-card">
          <strong>Medical Officer (Night)</strong>
          <span>Fri, 8:00 PM to 8:00 AM</span>
          <p className="demo-pay">৳12,000 <span>৳1,000 an hour</span></p>
          <p className="demo-fit"><CalendarCheck size={16} aria-hidden="true" /> Fits your schedule</p>
        </div>
        <figcaption>Example of a locum card</figcaption>
      </figure>
    </section>
    <section className="value value--hospital">
      <Points title="For hospitals" points={HOSPITAL_POINTS} />
    </section>
    <section className="value-end">
      <h2>Bring your practice together</h2>
      <button type="button" className="btn-primary" onClick={onStart}>Get Started</button>
    </section>
  </>
);

export default WelcomeSections;
