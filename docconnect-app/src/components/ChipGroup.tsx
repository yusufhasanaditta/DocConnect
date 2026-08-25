interface ChipGroupProps {
  options: string[];
  selected: string[];
  onToggle: (option: string) => void;
  label: string;
}

/** Multi-select chips. These previously rendered as non-interactive divs with
 *  two values hardcoded as selected, so tapping them did nothing. */
const ChipGroup = ({ options, selected, onToggle, label }: ChipGroupProps) => (
  <div className="chip-group" role="group" aria-label={label}>
    {options.map((option) => {
      const isSelected = selected.includes(option);
      return (
        <button
          key={option}
          type="button"
          className={`chip${isSelected ? ' is-selected' : ''}`}
          onClick={() => onToggle(option)}
          aria-pressed={isSelected}
        >
          {option}
        </button>
      );
    })}
  </div>
);

export default ChipGroup;
