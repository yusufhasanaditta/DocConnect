import { useEffect, useRef, useState } from 'react';

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

const open: symbol[] = [];

/** Keyboard behaviour every modal needs: focus moves in, Tab stays in, Escape
 *  closes the topmost one, and focus returns to whatever opened it. */
export const useDialog = <T extends HTMLElement>(onClose: () => void) => {
  const ref = useRef<T>(null);
  const close = useRef(onClose);
  // Read during the first render: autoFocus would have moved it by the effect.
  const [opener] = useState(() => document.activeElement as HTMLElement | null);

  useEffect(() => { close.current = onClose; }, [onClose]);

  useEffect(() => {
    const id = Symbol('dialog');
    open.push(id);
    const node = ref.current;
    if (node && !node.contains(document.activeElement)) node.focus();

    const onKey = (e: KeyboardEvent) => {
      if (open.at(-1) !== id || !node) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        close.current();
        return;
      }
      if (e.key !== 'Tab') return;
      const items = [...node.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.offsetParent !== null);
      const first = items[0];
      const last = items.at(-1);
      if (!first || !last) {
        e.preventDefault();
        return;
      }
      const at = document.activeElement;
      if (e.shiftKey && (at === first || at === node)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && at === last) {
        e.preventDefault();
        first.focus();
      } else if (!node.contains(at)) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      open.splice(open.indexOf(id), 1);
      // The page behind must stay where the reader left it.
      if (opener?.isConnected) opener.focus({ preventScroll: true });
    };
  }, [opener]);

  return ref;
};
