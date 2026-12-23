import { useMemo, useState } from 'react';
import { Eye, EyeOff, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Avatar } from '../../components/doctor/Primitives';
import { DataTable, type Column } from '../../components/admin/DataTable';
import { PageHead, Panel, Pill, Segmented, StatCard, Toast } from '../../components/admin/ui';
import { toneFor } from '../../components/admin/tone';
import { ADMIN_POSTS, type AdminPost, type ContentStatus } from '../../data/adminData';

const SCOPES = ['All', 'Visible', 'Hidden', 'Reported', 'Hospital', 'Doctor'] as const;

const Content = () => {
  const navigate = useNavigate();
  const [scope, setScope] = useState<(typeof SCOPES)[number]>('All');
  const [posts, setPosts] = useState<AdminPost[]>(ADMIN_POSTS);
  const [toast, setToast] = useState('');

  const flash = (m: string) => { setToast(m); window.setTimeout(() => setToast(''), 1800); };
  const patch = (ids: string[], s: ContentStatus) =>
    setPosts((l) => l.map((p) => (ids.includes(p.id) ? { ...p, status: s } : p)));

  const filtered = useMemo(() => posts.filter((p) => {
    if (scope === 'Reported') return p.reports > 0;
    if (scope === 'Hospital' || scope === 'Doctor') return p.kind === scope;
    if (scope === 'Visible' || scope === 'Hidden') return p.status === scope;
    return true;
  }), [posts, scope]);

  const columns: Column<AdminPost>[] = [
    {
      key: 'author', header: 'Author', sortValue: (p) => p.author, csv: (p) => p.author,
      render: (p) => <span className="dt-user"><Avatar src={p.avatar} name={p.author} size={30} hospital={p.kind === 'Hospital'} /><span><b>{p.author}</b><em>{p.kind}</em></span></span>,
    },
    { key: 'excerpt', header: 'Post', grow: true, csv: (p) => p.excerpt, render: (p) => <span className="dt-clamp">{p.excerpt}</span> },
    { key: 'likes', header: 'Likes', align: 'right', sortValue: (p) => p.likes, csv: (p) => p.likes, render: (p) => p.likes },
    { key: 'comments', header: 'Comments', align: 'right', sortValue: (p) => p.comments, csv: (p) => p.comments, render: (p) => p.comments },
    { key: 'reports', header: 'Reports', align: 'right', sortValue: (p) => p.reports, csv: (p) => p.reports, render: (p) => (p.reports ? <b className="dt-warn">{p.reports}</b> : '0') },
    { key: 'status', header: 'Status', sortValue: (p) => p.status, csv: (p) => p.status, render: (p) => <Pill tone={toneFor(p.status)}>{p.status}</Pill> },
    { key: 'date', header: 'Posted', sortValue: (p) => p.date, csv: (p) => p.date, render: (p) => <span className="dt-muted">{p.date}</span> },
  ];

  return (
    <div className="ad-page">
      <PageHead title="Content" subtitle={`${posts.length} posts · ${posts.filter((p) => p.reports > 0).length} with reports`} />

      <div className="ad-grid ad-grid--stats">
        <StatCard label="Visible" value={String(posts.filter((p) => p.status === 'Visible').length)} tint="green" />
        <StatCard label="Hidden" value={String(posts.filter((p) => p.status === 'Hidden').length)} tint="slate" />
        <StatCard label="Reported" value={String(posts.filter((p) => p.reports > 0).length)} tint="red" />
        <StatCard label="Total engagement" value={posts.reduce((s, p) => s + p.likes + p.comments, 0).toLocaleString()} tint="blue" />
      </div>

      <Panel>
        <div className="ad-toolbar"><Segmented options={SCOPES} value={scope} onChange={setScope} /></div>
        <DataTable
          rows={filtered}
          columns={columns}
          getId={(p) => p.id}
          searchKeys={(p) => `${p.author} ${p.excerpt}`}
          onRowClick={(p) => navigate(`/admin/content/${p.id}`)}
          csvName="content"
          bulkActions={(ids, clear) => (
            <>
              <button type="button" className="ad-btn ad-btn--ghost" onClick={() => { patch(ids, 'Hidden'); clear(); flash('Hidden'); }}><EyeOff size={14} /> Hide</button>
              <button type="button" className="ad-btn ad-btn--ghost" onClick={() => { patch(ids, 'Visible'); clear(); flash('Restored'); }}><Eye size={14} /> Restore</button>
              <button type="button" className="ad-btn ad-btn--danger" onClick={() => { setPosts((l) => l.filter((p) => !ids.includes(p.id))); clear(); flash('Deleted'); }}><Trash2 size={14} /> Delete</button>
            </>
          )}
        />
      </Panel>

      <Toast text={toast} />
    </div>
  );
};

export default Content;
