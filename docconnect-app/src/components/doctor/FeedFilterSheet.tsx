import { Check } from 'lucide-react';
import Sheet from './Sheet';
import { POST_KIND_FILTERS, type Post } from '../../data/doctorData';

export type FeedFilter = (typeof POST_KIND_FILTERS)[number] | null;

const FeedFilterSheet = ({
  posts, value, onChange, onClose,
}: {
  posts: Post[];
  value: FeedFilter;
  onChange: (v: FeedFilter) => void;
  onClose: () => void;
}) => (
  <Sheet title="Filter feed" onClose={onClose}>
    {[null, ...POST_KIND_FILTERS].map((kind) => {
      const count = kind ? posts.filter((p) => p.kind === kind).length : posts.length;
      const on = value === kind;
      return (
        <button
          key={kind ?? 'all'}
          type="button"
          className={`settings-row${on ? ' is-selected' : ''}`}
          aria-pressed={on}
          onClick={() => { onChange(kind); onClose(); }}
        >
          <span>{kind ?? 'All'}</span>
          <small>{count}</small>
          {on ? <Check size={17} aria-hidden="true" /> : null}
        </button>
      );
    })}
  </Sheet>
);

export default FeedFilterSheet;
