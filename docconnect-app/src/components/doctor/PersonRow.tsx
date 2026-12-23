import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { Doctor } from '../../data/doctorData';
import { Avatar, Verified } from './Primitives';

const PersonRow = ({ doctor: d, note, children }: { doctor: Doctor; note?: string; children?: ReactNode }) => (
  <li className="person-row">
    <Link to={`/app/doctor/${d.id}`}><Avatar src={d.avatar} name={d.name} size={48} /><span><strong>{d.name}<Verified size={13} /></strong><small>{d.specialty}</small><small>{note ?? d.location}</small></span></Link>
    {children ? <div>{children}</div> : null}
  </li>
);

export default PersonRow;
