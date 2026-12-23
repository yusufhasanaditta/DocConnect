import { useState } from 'react';
import { Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Avatar, SectionHeader } from './Primitives';
import StoryViewer from './StoryViewer';
import { useStories } from '../../context/selectors';

const StoryRail = () => {
  const navigate = useNavigate();
  const stories = useStories();
  const [open, setOpen] = useState<number | null>(null);

  return (
    <section className="home-section screen-pad">
      <SectionHeader title="Stories" action="Add story" onAction={() => navigate('/app/story/new')} />
      <div className="hscroll">
        <button type="button" className="story" onClick={() => navigate('/app/story/new')}>
          <span className="story-ring story-ring--add"><Plus size={22} aria-hidden="true" /></span>
          <span className="story-name">Add Story</span>
        </button>
        {stories.map((s, index) => (
          <button key={s.id} type="button" className="story" onClick={() => setOpen(index)}>
            <span className="story-ring">
              <Avatar src={s.authorAvatar ?? (s.kind === 'hospital' ? s.cover : undefined)} name={s.title} size={56} hospital={s.kind === 'hospital'} />
            </span>
            <span className="story-name">{s.title}</span>
            <span className="story-note">{s.badge}</span>
          </button>
        ))}
      </div>
      {open !== null && <StoryViewer items={stories} startIndex={open} onClose={() => setOpen(null)} />}
    </section>
  );
};

export default StoryRail;
