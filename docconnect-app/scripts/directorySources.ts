/** Where the public directory comes from and how each source is read. Only
 *  facts printed on the page are taken. Personal mobile numbers and e-mail
 *  addresses of doctors are left out even where a page prints them. */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import type { DoctorSeed } from '../src/lib/directory.ts';

export const RAW = new URL('../data/directory/', import.meta.url);
const AGENT = 'directory-import/1.0';
const FRESH = process.argv.includes('--fresh');

/** One download, kept on disk so that a second run asks nobody again. */
export const fetchOnce = async (name: string, url: string, body?: string): Promise<string> => {
  const file = new URL(name, RAW);
  if (!FRESH && existsSync(file)) return readFileSync(file, 'utf8');
  const res = await fetch(url, { method: body ? 'POST' : 'GET', body, headers: { 'User-Agent': AGENT, ...(body ? { 'Content-Type': 'application/x-www-form-urlencoded' } : {}) }, signal: AbortSignal.timeout(body ? 100_000 : 25_000) });
  if (!res.ok) throw new Error(`${url} answered ${res.status}`);
  const text = await res.text();
  writeFileSync(file, text);
  return text;
};

export const OVERPASS = 'https://overpass-api.de/api/interpreter';
export const QUERY = `[out:json][timeout:100];area["ISO3166-1"="BD"][admin_level=2]->.bd;(nwr["amenity"~"^(hospital|clinic|doctors|dentist)$"](area.bd);nwr["healthcare"](area.bd););out center meta;`;
const GEO = 'https://www.geoboundaries.org/data/snapshots/1c423398df24ddf6e730b116567d2181c9782778d0459c3f3b76ca2f9f12b6bc/gbOpen/BGD';
export const outline = (level: 'ADM2' | 'ADM3') => fetchOnce(`${level}.geojson`, `${GEO}/${level}/geoBoundaries-BGD-${level}_simplified.geojson`);

const decode = (s: string) => s.replace(/&amp;/g, '&').replace(/&#0?38;/g, '&').replace(/&#8211;|&ndash;/g, '-').replace(/&#0?39;|&#8217;/g, "'").replace(/&nbsp;/g, ' ').replace(/&[a-z]+;|&#\d+;/g, ' ');
const lines = (html: string) => decode(html.replace(/<(script|style)[\s\S]*?<\/\1>/g, '').replace(/<!--[\s\S]*?-->/g, '').replace(/<(?:\/?(?:tr|td|th|p|h\d|li|br|div|ul|ol|strong))[^>]*>/g, '\n').replace(/<[^>]+>/g, ' ')).split('\n').map((x) => x.replace(/\s+/g, ' ').trim()).filter(Boolean);
const TITLED = /^(?:(?:Assoc(?:iate|\.)?|Asst\.?|Assist(?:ant|\.)?)\s+)?(?:Prof(?:essor|\.)?\.?|Dr\.?)[\s.(]/i;
export const cleanDoctor = (raw: string) => {
  const name = raw.replace(/\s+/g, ' ').replace(/\bDr\.?(?=[A-Z])/g, 'Dr. ').replace(/\bMd\.(?=[A-Z])/g, 'Md. ').replace(/\bDr\s/g, 'Dr. ').replace(/^(?:Associate |Assistant |Assoc\. |Asst\. )?Prof(?:essor)?\.?\s*(?:\(?Dr\.?\)?\s*)?/i, 'Prof. Dr. ').replace(/^(Prof\. Dr\.|Dr\.) (?:Prof(?:essor)?\.? ?|Dr\. ?)+/i, '$1 ').replace(/\s*,.*$/, '').trim();
  const words = name.replace(/^(Prof\. )?Dr\. /, '').split(' ');
  // "Assist. Prof." on its own is a job, not somebody's name.
  const isOnlyTitle = !/[a-z]{3}/i.test(name.replace(/\b(assist(ant)?|asst|assoc(iate)?|prof(essor)?|dr|md|major|lt|col|brig|gen|consultant|junior|senior)\b\.?/gi, ''));
  return !TITLED.test(raw) || isOnlyTitle || /[\d@]|test|vacant|dummy/i.test(name) || words.length < 1 || words.length > 8 || name.length > 70 || words.join('').length < 4 ? '' : name === name.toUpperCase() || /[A-Z]{4,}/.test(name) ? name.replace(/[A-Z]{4,}/g, (w) => w[0] + w.slice(1).toLowerCase()) : name;
};

/* Bangladesh Medical University (formerly BSMMU) ---------------------------- */
/** Department sites that treat patients, and the specialty each one means. */
const BMU: Record<string, [string, string]> = {
  cardiology: ['Cardiology', 'heart'], dermatology: ['Dermatology', 'skin'], endocrinology: ['Endocrinology', 'hormone'], gastroenterology: ['Gastroenterology', 'stomach'], hematology: ['Haematology', 'blood'], hepatology: ['Hepatology', 'liver'],
  internalmedicine: ['Internal medicine', 'medicine'], neonatology: ['Neonatology', 'child'], nephrology: ['Nephrology', 'kidney'], neurology: ['Neurology', 'brain'], oncology: ['Oncology', 'cancer'], paediatrics: ['Paediatrics', 'child'],
  paediatricgastroenterology: ['Paediatric gastroenterology', 'child'], paediatrichaematologyoncology: ['Paediatric haematology and oncology', 'child'], paediatricnephrology: ['Paediatric nephrology', 'child'], physicalmedicine: ['Physical medicine', 'rehab'],
  psychiatry: ['Psychiatry', 'mind'], rheumatology: ['Rheumatology', 'bone'], transfusionmedicine: ['Transfusion medicine', 'blood'], anesthesiology: ['Anaesthesiology', 'anaesthesia'], cardiacsurgery: ['Cardiac surgery', 'heart'],
  communityophthalmology: ['Community ophthalmology', 'eye'], neurosurgery: ['Neurosurgery', 'brain'], obstetricsgynecology: ['Obstetrics and gynaecology', 'gynae'], ophthalmology: ['Ophthalmology', 'eye'], orthopedicsurgery: ['Orthopaedic surgery', 'bone'],
  otolaryngology: ['Ear, nose and throat', 'ent'], paediatricsurgery: ['Paediatric surgery', 'child'], radiology: ['Radiology and imaging', 'imaging'], surgery: ['General surgery', 'surgery'], urology: ['Urology', 'urology'], vascularsurgery: ['Vascular surgery', 'surgery'],
  conservativedentistry: ['Conservative dentistry', 'dental'], oralmaxiliofacial: ['Oral and maxillofacial surgery', 'dental'], orthodontics: ['Orthodontics', 'dental'], prosthodontics: ['Prosthodontics', 'dental'], pedodontics: ['Children\'s dentistry', 'dental'],
  paediatricneurology: ['Paediatric neurology', 'child'], respiratorymedicine: ['Respiratory medicine', 'chest'], palliative: ['Palliative medicine', 'cancer'], paediatriccardiology: ['Paediatric cardiology', 'child'], hepatobiliary: ['Hepatobiliary surgery', 'surgery'],
  colorectal: ['Colorectal surgery', 'surgery'], infertility: ['Reproductive endocrinology and infertility', 'gynae'], fetomaternal: ['Fetomaternal medicine', 'gynae'], gynecologicaloncology: ['Gynaecological oncology', 'gynae'], surgicaloncology: ['Surgical oncology', 'cancer'],
};
type Found = Omit<DoctorSeed, 'id' | 'slug' | 'collected'>;
const base = { nameBn: '', degrees: '', bmdc: '' };

const bmuPage = async (site: string): Promise<Found[]> => {
  const url = `https://${site}.bmu.ac.bd/faculty-members`;
  const html = await fetchOnce(`bmu-${site}.html`, url);
  const [department, specialty] = BMU[site];
  return html.split(/<h4 /).slice(1).flatMap((card): Found[] => {
    const text = lines(`<h4 ${card.split('View Profile')[0]}`);
    const name = cleanDoctor(text[0] ?? '');
    if (!name) return [];
    const post = text.slice(0, 4).find((x) => /^(Professor|Associate Professor|Assistant Professor|Medical Officer|Consultant|Registrar|Junior Consultant|Senior Consultant|Chairman)/i.test(x) && !/Dr\./.test(x)) ?? (/^Prof/.test(name) ? 'Professor' : '');
    const profile = card.match(new RegExp(`https://${site}\\.bmu\\.ac\\.bd/member/\\d+`))?.[0];
    return [{ ...base, name, specialty, department, post: post.replace(/\s*\(.*$/, '').replace(/^(Professor|Associate Professor|Assistant Professor)\b.*/i, '$1'), places: ['BMU'], source: 'bmu', sourceUrl: profile ?? url }];
  });
};
export const bmuDoctors = async (failed: string[]) => {
  const sites = Object.keys(BMU);
  const out: Found[] = [];
  // Four at a time: these are small public servers.
  for (let i = 0; i < sites.length; i += 4) {
    const got = await Promise.allSettled(sites.slice(i, i + 4).map(bmuPage));
    got.forEach((r, j) => { if (r.status === 'fulfilled') out.push(...r.value); else failed.push(`bmu ${sites[i + j]}`); });
  }
  return out;
};

/* NITOR, the national trauma and orthopaedic hospital ----------------------- */
const NITOR_UNITS = ['blue-unit-i', 'blue-unit-ii', 'green-unit-i', 'green-unit-ii', 'pink-unit-i', 'pink-unit-ii', 'red-unit-i', 'red-unit-ii', 'violet-unit-i', 'violet-unit-ii', 'yellow-unit-i', 'yellow-ii'];
const POST = /^(?:(?:Associate|Assistant)\s+)?Professor\b|^(?:Senior |Junior )?Consultant\b|^(?:Assistant )?Registrar\b|^(?:Emergency |Indoor )?Medical Officer\b/i;
export const nitorDoctors = async (failed: string[]) => {
  const out: Found[] = [];
  const add = (name: string, post: string, sourceUrl: string) => out.push({ ...base, name, specialty: 'bone', department: 'Orthopaedics and trauma', post, places: ['NITOR'], source: 'nitor', sourceUrl });
  try {
    const map = await fetchOnce('nitor-map.xml', 'https://nitor.gov.bd/wp-sitemap-posts-doctor-1.xml');
    const urls = [...map.matchAll(/<loc>([^<]+)/g)].map((m) => m[1]);
    for (let i = 0; i < urls.length; i += 4) await Promise.all(urls.slice(i, i + 4).map(async (url) => {
      const text = lines(await fetchOnce(`nitor-${url.split('/').at(-2)}.html`, url));
      const name = cleanDoctor(text.find((x, j) => j > 0 && TITLED.test(x) && !/NITOR/.test(x)) ?? '');
      const post = text.find((x) => POST.test(x) && x.length < 40);
      if (name) add(name, post ?? '', url);
    }));
  } catch { failed.push('nitor doctors'); }
  for (const unit of NITOR_UNITS) {
    const url = `https://nitor.gov.bd/unit/${unit}/`;
    try {
      let post = '';
      for (const x of lines(await fetchOnce(`nitor-unit-${unit}.html`, url))) {
        if (/^(Moto|Our Activities|Monthly)/i.test(x)) break;
        if (POST.test(x) && x.length < 40) post = x.replace(/[:\s]+$/, '');
        else if (post && TITLED.test(x) && x.length < 60) { const name = cleanDoctor(x); if (name) add(name, post, url); }
      }
    } catch { failed.push(`nitor ${unit}`); }
  }
  return out;
};

/* Dhaka Medical College Hospital: one doctor named per department ------------ */
const DMCH: Record<string, [string, string]> = {
  'urology-department': ['Urology', 'urology'], 'pediatric-surgery': ['Paediatric surgery', 'child'], 'pediatric-hematology-oncology': ['Paediatric haematology and oncology', 'child'], 'ophthalmology-department': ['Ophthalmology', 'eye'], 'neurology-department': ['Neurology', 'brain'],
  'neuro-surgery-department': ['Neurosurgery', 'brain'], 'nephrology-department': ['Nephrology', 'kidney'], 'laboratory-medicine': ['Laboratory medicine', 'lab'], 'hematology-department': ['Haematology', 'blood'], 'hepatology-department': ['Hepatology', 'liver'],
  'gynae-obs-department': ['Obstetrics and gynaecology', 'gynae'], 'gastroenterology-department': ['Gastroenterology', 'stomach'], 'endocrinology-department': ['Endocrinology', 'hormone'], 'casualty-department': ['Casualty and emergency surgery', 'surgery'], 'oral-maxillofacial-surgery': ['Oral and maxillofacial surgery', 'dental'],
  'pediatric-department': ['Paediatrics', 'child'], 'neonatology-department': ['Neonatology', 'child'], 'dermatology-department': ['Dermatology', 'skin'], 'cardiology-department': ['Cardiology', 'heart'], 'cardiac-surgery-department': ['Cardiac surgery', 'heart'], 'burn-plastic-surgery': ['Burn and plastic surgery', 'surgery'],
  'general-surgery': ['General surgery', 'surgery'], 'medicine-department': ['Medicine', 'medicine'], 'orthopedic-department': ['Orthopaedics', 'bone'],
};
export const dmchDoctors = async (failed: string[]): Promise<Found[]> => {
  try {
    const api = 'https://dmch.gov.bd/wp-json/wp/v2';
    const cats = JSON.parse(await fetchOnce('dmch-cats.json', `${api}/categories?per_page=100&_fields=id,slug`)) as { id: number; slug: string }[];
    const posts = JSON.parse(await fetchOnce('dmch-posts.json', `${api}/posts?per_page=100&_fields=title,categories,link`)) as { title: { rendered: string }; categories: number[]; link: string }[];
    return posts.flatMap((p): Found[] => {
      const dept = p.categories.map((id) => DMCH[cats.find((c) => c.id === id)?.slug ?? '']).find(Boolean);
      const name = cleanDoctor(decode(p.title.rendered));
      return dept && name ? [{ ...base, name, specialty: dept[1], department: dept[0], post: /^Prof/.test(name) ? 'Professor' : '', places: ['DMCH'], source: 'dmch', sourceUrl: p.link }] : [];
    });
  } catch { failed.push('dmch'); return []; }
};
