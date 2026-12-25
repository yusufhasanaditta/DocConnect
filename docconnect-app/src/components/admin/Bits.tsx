import { Suspense, type ReactNode } from 'react';
import { Database } from 'lucide-react';
import { useLang } from '../../hooks/usePrefs';
import { lazyPage } from '../../lib/lazyPage';
import type { MapPoint } from './LiveMap';

const Map = lazyPage(() => import('./LiveMap'));

/** Grey shapes where the page will be, while it is still on its way. */
export const Skeleton = ({ height }: { height?: number }) => {
  const { t } = useLang();
  return height ? <div className="sk" style={{ height }} role="status" aria-label={t('Loading', 'লোড হচ্ছে')} /> : (
    <div className="ad-page" role="status" aria-label={t('Loading', 'লোড হচ্ছে')}>
      <div className="sk sk-title" />
      <div className="ad-kpis">{[1, 2, 3, 4].map((i) => <div key={i} className="sk" style={{ height: 118 }} />)}</div>
      <div className="sk" style={{ height: 300 }} />
    </div>
  );
};

/** The map and its library load only on the pages that show one. */
export const MapPanel = (props: { points: MapPoint[]; onOpen?: (to: string) => void; height?: number; withCountry?: boolean }) => (
  <Suspense fallback={<Skeleton height={(props.height ?? 420) + 90} />}><Map {...props} /></Suspense>
);

export const Choice = ({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: [string, string][] }) => (
  <label className="ad-choice"><span className="sr-only">{label}</span><select className="ad-select" value={value} onChange={(e) => onChange(e.target.value)}>{options.map(([v, name]) => <option key={v} value={v}>{name}</option>)}</select></label>
);

/** The doctors and first hospitals are written in careData.ts, on a real server
 *  too, so they are named as invented until that list is replaced. */
export const BuiltInNote = () => {
  const { t } = useLang();
  return <SampleNote>{t('The doctors and hospitals that came with DocConnect are invented, and so are their bed counts and ratings. Hospitals you add are real.', 'ডককানেক্টের সঙ্গে আসা ডাক্তার ও হাসপাতাল বানানো, তাদের বেড ও রেটিংও। আপনি যে হাসপাতাল যোগ করবেন সেগুলো আসল।')}</SampleNote>;
};

export const SampleNote = ({ children }: { children?: ReactNode }) => {
  const { t } = useLang();
  return <p className="ad-sample"><Database size={15} aria-hidden="true" /><span><b>{t('Sample data.', 'নমুনা তথ্য।')}</b> {children ?? t('These people and numbers are invented. Real records take their place by themselves on a live server.', 'এই মানুষ ও সংখ্যাগুলো বানানো। আসল সার্ভারে আসল তথ্য নিজে থেকেই এর জায়গা নেবে।')}</span></p>;
};
