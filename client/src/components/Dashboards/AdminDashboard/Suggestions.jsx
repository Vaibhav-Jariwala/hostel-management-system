import { useEffect, useState } from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { Modal } from "./Modal";
import { Loader } from "../Common/Loader";
import { ConfirmModal } from "../Common/ConfirmModal";
import { safeJson } from "../../../utils/storage";

function Suggestions() {
  const [suggestions, setSuggestions] = useState([]);
  const [loader, setLoader] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [modalData, setModalData] = useState({});
  const [pendingId, setPendingId] = useState(null);

  const getSuggestions = async () => {
    const hostel = safeJson("hostel");
    if (!hostel?._id) {
      toast.error("Hostel session is missing. Please login again.");
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const response = await fetch("http://localhost:3000/api/suggestion/hostel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hostel: hostel._id }),
      });
      const data = await response.json();
      if (data.success) {
        setSuggestions((data.suggestions || []).filter((item) => item.status === "pending"));
      } else {
        toast.error("Could not load suggestions.");
      }
    } catch {
      toast.error("Cannot connect to the backend.");
    } finally {
      setLoading(false);
    }
  };

  const updateSuggestion = async () => {
    if (!pendingId) return;
    setLoader(true);
    const response = await fetch("http://localhost:3000/api/suggestion/update", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: pendingId, status: "approved" }),
    });
    const data = await response.json();
    if (data.success) {
      toast.success("Suggestion approved.");
      getSuggestions();
    } else {
      toast.error("Something failed.");
    }
    setLoader(false);
    setPendingId(null);
  };

  const toggleModal = (suggestion = {}) => {
    setModalData(suggestion);
    setShowModal((open) => !open);
  };

  useEffect(() => {
    getSuggestions();
  }, []);

  return (
    <div className="hms-page">
      <div className="hms-page-head">
        <div>
          <span>FEEDBACK</span>
          <h1>Suggestions</h1>
          <p>Read and acknowledge pending student suggestions.</p>
        </div>
        <div className="hms-icon-3d"><i className="fa-solid fa-lightbulb" /></div>
      </div>

      <div className="hms-card">
        <div className="dashboard-panel-head">
          <div>
            <span>PENDING</span>
            <h2>Student Suggestions</h2>
          </div>
        </div>
        {loading ? (
          <div className="hms-empty"><i className="fa-solid fa-spinner fa-spin" /> Loading suggestions...</div>
        ) : suggestions.length === 0 ? (
          <div className="hms-empty"><i className="fa-regular fa-lightbulb" /> No pending suggestions.</div>
        ) : (
          <div className="hms-list">
            {suggestions.map((suggestion) => (
              <div className="hms-list-item" key={suggestion._id}>
                <div className="dashboard-activity-icon"><i className="fa-solid fa-lightbulb" /></div>
                <div>
                  <strong>{suggestion.title}</strong>
                  <span>{suggestion.description}</span>
                  <button type="button" className="hms-btn ghost" style={{ marginTop: 8 }} onClick={() => toggleModal(suggestion)}>
                    Read more
                  </button>
                </div>
                <button type="button" className="hms-btn success" onClick={() => setPendingId(suggestion._id)}>
                  {loader ? <Loader /> : <i className="fa-solid fa-check" />} Acknowledge
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {showModal && <Modal closeModal={toggleModal} suggestion={modalData} />}
      <ConfirmModal
        open={Boolean(pendingId)}
        title="Acknowledge suggestion"
        message="Mark this suggestion as approved?"
        confirmLabel="Approve"
        onCancel={() => setPendingId(null)}
        onConfirm={updateSuggestion}
      />
      <ToastContainer position="top-right" autoClose={3000} theme="light" />
    </div>
  );
}

export default Suggestions;
