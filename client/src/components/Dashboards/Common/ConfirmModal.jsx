export function ConfirmModal({
  open,
  title = "Confirm",
  message,
  confirmLabel = "Confirm",
  danger = false,
  onConfirm,
  onCancel,
}) {
  if (!open) return null;

  return (
    <div className="hms-modal-backdrop" onClick={onCancel}>
      <div className="hms-modal" role="dialog" onClick={(event) => event.stopPropagation()}>
        <header>
          <h3>{title}</h3>
          <button type="button" className="hms-icon-action" onClick={onCancel} aria-label="Close">
            <i className="fa-solid fa-xmark" />
          </button>
        </header>
        <div className="hms-modal-body">{message}</div>
        <footer>
          <button type="button" className="hms-btn ghost" onClick={onCancel}>
            Cancel
          </button>
          <button
            type="button"
            className={`hms-btn ${danger ? "danger" : "primary"}`}
            onClick={onConfirm}
          >
            {confirmLabel}
          </button>
        </footer>
      </div>
    </div>
  );
}
