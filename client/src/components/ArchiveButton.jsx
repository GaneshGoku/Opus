import { useId, useRef } from 'react';
import { Archive } from 'lucide-react';

export default function ArchiveButton({ kind, name, disabled, onConfirm }) {
  const dialog = useRef(null);
  const title = useId();
  const description = useId();
  return (
    <>
      <button
        type="button"
        className="btn danger"
        disabled={disabled}
        onClick={() => dialog.current.showModal()}
      >
        <Archive size={16} />{' '}
        {kind === 'incident' ? 'Archive incident' : 'Archive'}
      </button>
      <dialog
        ref={dialog}
        aria-labelledby={title}
        aria-describedby={description}
        className="archive-dialog"
      >
        <h2 id={title}>Archive {kind}?</h2>
        <p id={description}>
          <strong>{name}</strong>{' '}
          {kind === 'incident'
            ? 'will leave the incident list. Administrators can still access the report and its history.'
            : 'will no longer be available for new reports. Existing incidents will keep their service history.'}
        </p>
        <div className="actions">
          <button
            type="button"
            className="btn"
            onClick={() => dialog.current.close()}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn danger"
            disabled={disabled}
            onClick={() => {
              dialog.current.close();
              onConfirm();
            }}
          >
            Confirm archive
          </button>
        </div>
      </dialog>
    </>
  );
}
