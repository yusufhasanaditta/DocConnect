import { useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { useDialog } from '../../hooks/useDialog';
import { useSheetDrag } from '../../hooks/useSheetDrag';

interface SheetProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
}

/** Every menu, comment thread and picker shares this container: a bottom sheet
 *  on a phone, a centred dialog from tablet width up. Dismissing it by pointer
 *  plays a short exit; Escape closes at once. */
const Sheet = ({ title, onClose, children, footer }: SheetProps) => {
  const ref = useDialog<HTMLElement>(onClose);
  const [isClosing, setIsClosing] = useState(false);
  const dismiss = () => setIsClosing(true);
  const drag = useSheetDrag(ref, onClose);

  return createPortal(
    <div className={`sheet-backdrop${isClosing ? ' is-closing' : ''}`} onClick={dismiss} role="presentation">
      <section
        ref={ref}
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        onAnimationEnd={(e) => { if (isClosing && e.target === e.currentTarget) onClose(); }}
      >
        <header className="sheet-head" {...drag}>
          <span className="sheet-grip" aria-hidden="true" />
          <h2 className="sheet-title">{title}</h2>
          <button type="button" className="icon-btn" onClick={dismiss} aria-label={`Close ${title}`}>
            <X size={20} />
          </button>
        </header>
        <div className="sheet-body">{children}</div>
        {footer ? <div className="sheet-foot">{footer}</div> : null}
      </section>
    </div>,
    document.body
  );
};

export default Sheet;
