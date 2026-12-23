import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';

/** Shows a document, and keeps a second copy outside the app that only the
 *  printer sees, so the scrolling shell around it never cuts a page. */
const Printable = ({ children }: { children: ReactNode }) => (
  <>
    {children}
    {createPortal(<div className="print-root" aria-hidden="true">{children}</div>, document.body)}
  </>
);

export default Printable;
