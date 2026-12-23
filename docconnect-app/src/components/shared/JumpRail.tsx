/** Sticky rail of section links. Not tabs: every section stays on the page. */
const JumpRail = ({
  sections, active, onJump,
}: { sections: readonly { id: string; label: string }[]; active: string; onJump: (id: string) => void }) => (
  <nav className="tabstrip tabstrip--jump" aria-label="Jump to section">
    {sections.map((s) => (
      <button
        key={s.id}
        type="button"
        className={`tabstrip-btn${active === s.id ? ' is-active' : ''}`}
        onClick={() => onJump(s.id)}
        aria-current={active === s.id}
      >
        {s.label}
      </button>
    ))}
  </nav>
);

export default JumpRail;
