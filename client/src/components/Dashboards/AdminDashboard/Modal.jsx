import PropTypes from "prop-types";

Modal.propTypes = {
  closeModal: PropTypes.func,
  suggestion: PropTypes.object,
};

function Modal({ closeModal, suggestion }) {
  const ack = () => {
    closeModal();
  };

  return (
    <div className="hms-modal-backdrop" onClick={() => closeModal()}>
      <div className="hms-modal" role="dialog" onClick={(event) => event.stopPropagation()}>
        <header>
          <h3>{suggestion.title}</h3>
          <button type="button" className="hms-icon-action" onClick={() => closeModal()}>
            <i className="fa-solid fa-xmark" />
          </button>
        </header>
        <div className="hms-modal-body">{suggestion.description}</div>
        <footer>
          <button type="button" className="hms-btn ghost" onClick={() => closeModal()}>
            Close
          </button>
          <button type="button" className="hms-btn success" onClick={ack}>
            Acknowledge
          </button>
        </footer>
      </div>
    </div>
  );
}

export { Modal };
