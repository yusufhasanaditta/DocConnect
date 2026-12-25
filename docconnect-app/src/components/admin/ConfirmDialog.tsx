import { useState, type FormEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useDialog } from '../../hooks/useDialog';
import { useLang } from '../../hooks/usePrefs';

export interface Ask { title: string; body: ReactNode; yes: string; danger?: boolean; /** Label of a reason that has to be written. */ reason?: string; onYes: (reason: string) => Promise<unknown> | void }

/** Asked before anything that is hard to take back. */
const ConfirmDialog = ({ ask, onClose }: { ask: Ask; onClose: () => void }) => {
  const { t } = useLang();
  const ref = useDialog<HTMLFormElement>(onClose);
  const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const reason = String(new FormData(e.currentTarget).get('reason') ?? '').trim();
    setBusy(true);
    await ask.onYes(reason);
    onClose();
  };
  return createPortal(
    <div className="ad-confirm-back" role="presentation" onClick={onClose}>
      <form ref={ref} tabIndex={-1} className="ad-confirm" role="alertdialog" aria-modal="true" aria-labelledby="ad-confirm-title" aria-describedby="ad-confirm-body" onClick={(e) => e.stopPropagation()} onSubmit={submit}>
        <h2 id="ad-confirm-title">{ask.title}</h2>
        <div id="ad-confirm-body">{ask.body}</div>
        {ask.reason ? <label className="ad-field">{ask.reason}<input className="ad-input" name="reason" required maxLength={200} autoComplete="off" /></label> : null}
        <div className="ad-form-actions">
          <button type="button" className="ad-btn ad-btn--ghost" onClick={onClose}>{t('Go back', 'ফিরে যান')}</button>
          <button type="submit" className={`ad-btn ${ask.danger ? 'ad-btn--danger' : 'ad-btn--primary'}`} disabled={busy}>{ask.yes}</button>
        </div>
      </form>
    </div>,
    document.body,
  );
};

export default ConfirmDialog;
