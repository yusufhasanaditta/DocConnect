import { useState } from 'react';
import { Eye, EyeOff, MessageSquare, Share2, ThumbsUp, Trash2 } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { Avatar } from '../../components/doctor/Primitives';
import { DetailHead, KeyVal, NotFound, Panel, Pill, Timeline, Toast } from '../../components/admin/ui';
import { toneFor } from '../../components/admin/tone';
import { ADMIN_POSTS, type AdminPost, type ContentStatus } from '../../data/adminData';

const ContentDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const found = ADMIN_POSTS.find((p) => p.id === id);
  const [post, setPost] = useState<AdminPost | undefined>(found);
  const [toast, setToast] = useState('');

  if (!post) return <NotFound what="Post" />;
  const flash = (m: string) => { setToast(m); window.setTimeout(() => setToast(''), 1800); };
  const set = (s: ContentStatus, m: string) => { setPost((p) => (p ? { ...p, status: s } : p)); flash(m); };

  return (
    <div className="ad-page">
      <DetailHead
        onBack={() => navigate('/admin/content')}
        avatar={<Avatar src={post.avatar} name={post.author} size={48} hospital={post.kind === 'Hospital'} />}
        title={post.author}
        subtitle={`${post.kind} · ${post.date}`}
        badges={<><Pill tone={toneFor(post.status)}>{post.status}</Pill>{post.reports > 0 && <Pill tone="red">{post.reports} reports</Pill>}</>}
        actions={
          post.status === 'Visible'
            ? <button type="button" className="ad-btn ad-btn--danger" onClick={() => set('Hidden', 'Hidden from feeds')}><EyeOff size={14} /> Hide</button>
            : <button type="button" className="ad-btn ad-btn--primary" onClick={() => set('Visible', 'Restored')}><Eye size={14} /> Restore</button>
        }
      />

      <div className="ad-cols ad-cols--2-1">
        <Panel title="Post preview">
          <article className="ad-post-preview">
            <header><Avatar src={post.avatar} name={post.author} size={40} hospital={post.kind === 'Hospital'} /><div><b>{post.author}</b><span>{post.date}</span></div></header>
            <p>{post.excerpt}</p>
            <footer>
              <span><ThumbsUp size={13} /> {post.likes}</span>
              <span><MessageSquare size={13} /> {post.comments}</span>
              <span><Share2 size={13} /> {post.shares}</span>
            </footer>
          </article>
        </Panel>
        <Panel title="Signals">
          <KeyVal rows={[
            ['Reports', String(post.reports)],
            ['Likes', post.likes.toLocaleString()],
            ['Comments', String(post.comments)],
            ['Shares', String(post.shares)],
            ['Reach est.', (post.likes * 12).toLocaleString()],
          ]} />
          <button type="button" className="ad-btn ad-btn--danger ad-w-full" onClick={() => navigate('/admin/content')}>
            <Trash2 size={14} /> Delete post
          </button>
        </Panel>
      </div>

      <Panel title="Moderation history">
        <Timeline items={[
          { icon: <Eye size={13} />, tone: 'slate', text: <>Published to feed</>, time: post.date },
          ...(post.reports > 0 ? [{ icon: <EyeOff size={13} />, tone: 'red', text: <>{post.reports} community reports received</>, time: '1 day ago' }] : []),
          ...(post.status === 'Hidden' ? [{ icon: <EyeOff size={13} />, tone: 'amber', text: <>Auto-hidden at report threshold</>, time: '20 hrs ago' }] : []),
        ]} />
      </Panel>

      <Toast text={toast} />
    </div>
  );
};

export default ContentDetail;
