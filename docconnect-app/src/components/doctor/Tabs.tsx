import type { KeyboardEvent } from 'react';
import type { LucideIcon } from 'lucide-react';

export interface TabOption<T extends string> {
  id: T;
  label: string;
  Icon?: LucideIcon;
}

const STYLES = {
  segment: ['seg-toggle', 'seg-toggle-btn'],
  strip: ['tabstrip', 'tabstrip-btn'],
  chips: ['chip-scroll', 'filter-chip'],
} as const;

/** One tab list, three looks. Only the active tab is in the Tab order; arrow
 *  keys, Home and End move between them, as the ARIA pattern expects. */
const Tabs = <T extends string>({
  options, value, onChange, label, look = 'segment',
}: {
  options: readonly TabOption<T>[];
  value: T;
  onChange: (id: T) => void;
  label: string;
  look?: keyof typeof STYLES;
}) => {
  const [wrap, button] = STYLES[look];

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const at = options.findIndex((o) => o.id === value);
    const to = {
      ArrowRight: (at + 1) % options.length,
      ArrowLeft: (at - 1 + options.length) % options.length,
      Home: 0,
      End: options.length - 1,
    }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    onChange(options[to].id);
    e.currentTarget.querySelectorAll<HTMLElement>('[role="tab"]')[to]?.focus();
  };

  return (
    <div className={wrap} role="tablist" aria-label={label} onKeyDown={onKeyDown}>
      {options.map(({ id, label: text, Icon }) => (
        <button
          key={id}
          type="button"
          role="tab"
          aria-selected={value === id}
          tabIndex={value === id ? 0 : -1}
          className={`${button}${value === id ? ' is-active' : ''}`}
          onClick={() => onChange(id)}
        >
          {Icon ? <Icon size={15} aria-hidden="true" /> : null} {text}
        </button>
      ))}
    </div>
  );
};

export default Tabs;
