import { useEffect, useState } from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { safeJson } from "../../../utils/storage";
import { isCmsId } from "../../../utils/validation";

function Requests() {
  const student = safeJson("student");
  const [cmsId, setCmsId] = useState(student?.cms_id ? String(student.cms_id) : "");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [messList, setMessList] = useState([]);

  useEffect(() => {
    if (!student?._id) return;
    fetch("http://localhost:3000/api/Messoff/count", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ student: student._id }),
    })
      .then((res) => res.json())
      .then((result) => {
        if (result.success) setMessList(result.list || []);
      });
  }, [student?._id]);

  const submit = async (event) => {
    event.preventDefault();
    if (!isCmsId(cmsId)) {
      setError("CMS ID must contain at least 6 digits.");
      toast.error("Enter a valid CMS ID.");
      return;
    }
    setError("");
    setLoading(true);
    const response = await fetch("http://localhost:3000/api/request/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cms_id: cmsId }),
    });
    if (response.status === 200) {
      toast.success("Account request sent successfully.");
    } else {
      const data = await response.json();
      toast.error(data?.errors?.[0]?.msg || "Request could not be sent.");
    }
    setLoading(false);
  };

  return (
    <div className="hms-page">
      <div className="hms-page-head">
        <div>
          <span>REQUEST CENTER</span>
          <h1>Requests</h1>
          <p>Submit a CMS account request or review your mess-off applications.</p>
        </div>
        <div className="hms-icon-3d"><i className="fa-solid fa-inbox" /></div>
      </div>
      <div className="hms-split">
        <form className="hms-card" style={{ padding: 22 }} onSubmit={submit} noValidate>
          <div className="register-field">
            <label>CMS ID *</label>
            <input value={cmsId} onChange={(e) => setCmsId(e.target.value)} placeholder="366885" className={error ? "field-error" : ""} />
            {error && <small className="register-error">{error}</small>}
          </div>
          <button className="admin-submit-btn" type="submit" disabled={loading} style={{ marginTop: 16, width: "100%" }}>
            {loading ? "Sending..." : "Send Account Request"}
          </button>
        </form>
        <div className="hms-card">
          <div className="dashboard-panel-head"><div><span>MESS OFF</span><h2>Your Requests</h2></div></div>
          {messList.length === 0 ? (
            <div className="hms-empty">No mess-off requests yet.</div>
          ) : (
            <div className="hms-list">
              {messList.map((req) => (
                <div className="hms-list-item" key={req._id}>
                  <div>
                    <strong>{String(req.status).toUpperCase()}</strong>
                    <span>
                      {new Date(req.leaving_date).toDateString().slice(4, 10)} to {new Date(req.return_date).toDateString().slice(4, 10)}
                    </span>
                  </div>
                  <span className={`hms-badge ${String(req.status).toLowerCase()}`}>{req.status}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      <ToastContainer position="top-right" autoClose={3000} theme="light" />
    </div>
  );
}

export default Requests;
