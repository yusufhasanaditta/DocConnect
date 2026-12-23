import { useState, type KeyboardEvent } from 'react';
import { createPortal } from 'react-dom';
import { Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useDialog } from '../../hooks/useDialog';
import type { Command } from './commands';

const MAX_RESULTS = 8;

/** Ctrl K search. Opened by keyboard many times a day, so it does not animate. */
const CommandPalette = ({ commands, onClose }: { commands: Command[]; onClose: () => void }) => {
  const navigate = useNavigate();
  const ref = useDialog<HTMLDivElement>(onClose);
  const [query, setQuery] = useState('');
  const [index, setIndex] = useState(0);

  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const results = commands
    .filter((c) => words.every((w) => `${c.label} ${c.note}`.toLowerCase().includes(w)))
    .slice(0, MAX_RESULTS);

  const go = (c: Command | undefined) => {
    if (!c) return;
    onClose();
    navigate(c.to);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      go(results[index]);
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const step = e.key === 'ArrowDown' ? 1 : -1;
      setIndex((i) => (results.length ? (i + step + results.length) % results.length : 0));
    }
  };

  return createPortal(
    <div className="palette-backdrop" onClick={onClose} role="presentation">
      <div ref={ref} className="palette" role="dialog" aria-modal="true" aria-label="Search" onClick={(e) => e.stopPropagation()}>
        <div className="palette-field">
          <Search size={18} aria-hidden="true" />
          <input
            autoFocus
            role="combobox"
            aria-label="Search pages, people and jobs"
            aria-expanded={results.length > 0}
            aria-controls="palette-list"
            aria-activedescendant={results[index] ? `palette-${index}` : undefined}
            placeholder="Search pages, people and jobs"
            value={query}
            onChange={(e) => { setQuery(e.target.value); setIndex(0); }}
            onKeyDown={onKeyDown}
          />
          <kbd aria-hidden="true">Esc</kbd>
        </div>
        <ul id="palette-list" role="listbox" aria-label="Results">
          {results.map((c, i) => (
            <li
              key={c.id}
              id={`palette-${i}`}
              role="option"
              aria-selected={i === index}
              onPointerMove={() => setIndex(i)}
              onClick={() => go(c)}
            >
              <span>{c.label}</span>
              <small>{c.note}</small>
            </li>
          ))}
        </ul>
        {results.length ? null : <p className="palette-none" role="status">Nothing matches “{query}”.</p>}
      </div>
    </div>,
    document.body
  );
};

export default CommandPalette;
