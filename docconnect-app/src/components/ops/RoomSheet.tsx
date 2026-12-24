import { useState, type FormEvent } from 'react';
import { careDoctor } from '../../data/careData';
import { useLang } from '../../hooks/usePrefs';
import { useOps } from '../../hooks/useOps';
import type { Chamber } from '../../lib/clinicTypes';
import Sheet from '../doctor/Sheet';
import DayPicks from '../practice/DayPicks';

const mixes = (a: Chamber, b: { days: number[]; start: string; end: string }) => a.days.some((d) => b.days.includes(d)) && a.start < b.end && b.start < a.end;

/** Which door a doctor sits behind, when, and what each kind of visit costs.
 *  A room somebody else has at that hour is named before saving. */
const RoomSheet = ({ chamber: c, onClose }: { chamber: Chamber; onClose: () => void }) => {
  const { t, p, time } = useLang();
  const { act, org, chambers } = useOps();
  const [days, setDays] = useState(c.days);
  const [room, setRoom] = useState(c.room ?? '');
  const [hours, setHours] = useState({ start: c.start, end: c.end });
  const clash = room ? chambers.find((x) => x.id !== c.id && x.open && x.room === room && mixes(x, { days, ...hours })) : undefined;
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const fee = (k: string) => Number(f.get(k));
    if (await act({ type: 'room.assign', chamberId: c.id, room, days, ...hours, fee: fee('fee'), followFee: fee('followFee'), reportFee: fee('reportFee') })) onClose();
  };
  return (
    <Sheet title={p(careDoctor(c.doctorId)!.name)} onClose={onClose} footer={<button type="submit" form="room" className="c-btn c-btn--primary c-btn--block" disabled={!days.length || Boolean(clash)}>{t('Save', 'রাখুন')}</button>}>
      <form id="room" className="c-form" onSubmit={submit}>
        <label className="c-field"><span>{t('Room', 'রুম')}</span><select className="form-input" value={room} onChange={(e) => setRoom(e.target.value)}><option value="">{t('No room yet', 'এখনো রুম নেই')}</option>{org.rooms.map((r) => <option key={r} value={r}>{r}</option>)}</select></label>
        {org.rooms.length ? null : <p className="c-hint">{t('Add rooms in Setup first.', 'আগে সেটআপে রুম যোগ করুন।')}</p>}
        <DayPicks days={days} onChange={setDays} />
        <div className="two-col">
          <label className="c-field"><span>{t('From', 'শুরু')}</span><input className="form-input" type="time" required value={hours.start} onChange={(e) => setHours({ ...hours, start: e.target.value })} /></label>
          <label className="c-field"><span>{t('Until', 'শেষ')}</span><input className="form-input" type="time" required value={hours.end} onChange={(e) => setHours({ ...hours, end: e.target.value })} /></label>
        </div>
        {clash ? <p className="ops-note" role="alert">{t(`${careDoctor(clash.doctorId)?.name[0]} has ${room} from ${time(clash.start)} to ${time(clash.end)} on one of these days.`, `এই দিনগুলোর কোনোটিতে ${time(clash.start)} থেকে ${time(clash.end)} ${room}-এ ${careDoctor(clash.doctorId)?.name[1]} বসেন।`)}</p> : null}
        <div className="two-col">
          <label className="c-field"><span>{t('First visit', 'প্রথম ভিজিট')} (৳)</span><input className="form-input" type="number" inputMode="numeric" name="fee" min={0} max={50000} required defaultValue={c.fee} /></label>
          <label className="c-field"><span>{t('Follow-up', 'ফলো-আপ')} (৳)</span><input className="form-input" type="number" inputMode="numeric" name="followFee" min={0} max={50000} required defaultValue={c.followFee ?? c.fee} /></label>
          <label className="c-field"><span>{t('Showing a report', 'রিপোর্ট দেখানো')} (৳)</span><input className="form-input" type="number" inputMode="numeric" name="reportFee" min={0} max={50000} required defaultValue={c.reportFee ?? 0} /></label>
        </div>
        <p className="c-hint">{t('The doctor and patients see the room and hours at once.', 'ডাক্তার ও রোগী সঙ্গে সঙ্গে রুম ও সময় দেখবেন।')}</p>
      </form>
    </Sheet>
  );
};

export default RoomSheet;
