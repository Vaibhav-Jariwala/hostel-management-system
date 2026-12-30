export function ConfirmModal({
  title,
  message,
  confirmLabel = "Confirm",
  danger = false,
  onConfirm,
  onClose,
}) {
  return (
    <div className="hms-modal-backdrop" onClick={onClose}>
      <div
        className="hms-modal"
        role="dialog"
        aria-modal="true"
        onClick={(event) => event.stopPropagation()}
      >
        <header>
          <h3>{title}</h3>
          <button type="button" className="hms-icon-action" onClick={onClose} aria-label="Close">
            <i className="fa-solid fa-xmark" />
          </button>
        </header>
        <div className="hms-modal-body">{message}</div>
        <footer>
          <button type="button" className="hms-btn ghost" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className={`hms-btn ${danger ? "danger" : ""}`}
            onClick={onConfirm}
          >
            {confirmLabel}
          </button>
        </footer>
      </div>
    </div>
  );
}
