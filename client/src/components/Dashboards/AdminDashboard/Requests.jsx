import { useEffect, useState } from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

function Requests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch("http://localhost:3000/api/request/getall");
      const data = await res.json();
      setRequests(Array.isArray(data) ? data : []);
    } catch {
      toast.error("Cannot connect to the backend.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="hms-page">
      <div className="hms-page-head">
        <div>
          <span>ACCOUNT REQUESTS</span>
          <h1>Requests</h1>
          <p>CMS account requests submitted by students before registration.</p>
        </div>
        <button type="button" className="hms-btn primary" onClick={load}>
          <i className="fa-solid fa-rotate" /> Refresh
        </button>
      </div>

      <div className="hms-metric-row">
        <div className="hms-metric blue"><small>Total Requests</small><strong>{requests.length}</strong></div>
      </div>

      <div className="hms-card">
        {loading ? (
          <div className="hms-empty"><i className="fa-solid fa-spinner fa-spin" /> Loading requests...</div>
        ) : requests.length === 0 ? (
          <div className="hms-empty"><i className="fa-solid fa-inbox" /> No account requests found.</div>
        ) : (
          <div className="hms-table-wrap">
            <table className="hms-table">
              <thead>
                <tr>
                  <th>CMS ID</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {requests.map((item) => (
                  <tr key={item._id}>
                    <td><strong>{item.cms_id}</strong></td>
                    <td><span className="hms-badge pending">Received</span></td>
                    <td>{item.date ? new Date(item.date).toLocaleDateString() : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <ToastContainer position="top-right" autoClose={3000} theme="light" />
    </div>
  );
}

export default Requests;
