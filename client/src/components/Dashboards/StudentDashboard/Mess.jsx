import { useEffect, useState } from "react";
import { Doughnut } from "react-chartjs-2";
import "chart.js/auto";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { safeJson } from "../../../utils/storage";

function Mess() {
  const daysOfMonthTillToday = new Date().getDate();
  const [leaveDate, setLeaveDate] = useState("");
  const [returnDate, setReturnDate] = useState("");
  const [requests, setRequests] = useState(0);
  const [messOff, setMessOff] = useState(0);
  const [loading, setLoading] = useState(false);
  const [requestsList, setRequestsList] = useState([]);
  const [errors, setErrors] = useState({});

  const requestMessOff = async (event) => {
    event.preventDefault();
    const student = safeJson("student");
    const next = {};
    if (!leaveDate) next.leaveDate = "Leaving date is required.";
    if (!returnDate) next.returnDate = "Return date is required.";
    if (leaveDate && returnDate && new Date(returnDate) < new Date(leaveDate)) {
      next.returnDate = "Return date must be after leaving date.";
    }
    if (!student?._id) next.student = "Student session is missing.";
    setErrors(next);
    if (Object.keys(next).length) {
      toast.error("Please correct the highlighted fields.");
      return;
    }

    setLoading(true);
    const response = await fetch("http://localhost:3000/api/Messoff/request", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        student: student._id,
        leaving_date: leaveDate,
        return_date: returnDate,
      }),
    });
    const result = await response.json();
    if (result.success) {
      setRequests((value) => value + 1);
      setLeaveDate("");
      setReturnDate("");
      toast.success("Mess off requested successfully.");
    } else {
      toast.error(result.message || "Could not send request.");
    }
    setLoading(false);
  };

  useEffect(() => {
    const student = safeJson("student");
    if (!student?._id) return;
    fetch("http://localhost:3000/api/Messoff/count", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ student: student._id }),
    })
      .then((res) => res.json())
      .then((result) => {
        if (result.success) {
          setMessOff(result.approved);
          setRequests(result.list.length);
          setRequestsList(result.list);
        }
      });
  }, [requests]);

  return (
    <div className="hms-page">
      <div className="hms-page-head">
        <div>
          <span>DINING</span>
          <h1>Mess Off</h1>
          <p>Request mess leave and track previous applications.</p>
        </div>
        <div className="hms-icon-3d"><i className="fa-solid fa-utensils" /></div>
      </div>

      <div className="hms-metric-row">
        <div className="hms-metric blue"><small>Mess Attended</small><strong>{daysOfMonthTillToday - messOff}</strong></div>
        <div className="hms-metric orange"><small>Mess Off</small><strong>{messOff}</strong></div>
        <div className="hms-metric purple"><small>Requests</small><strong>{requests}</strong></div>
      </div>

      <div className="hms-split">
        <div className="hms-card hms-chart-box">
          <Doughnut
            data={{
              labels: ["Mess Off", "Requested", "Attended"],
              datasets: [{
                data: [messOff, requests, Math.max(daysOfMonthTillToday - messOff, 0)],
                backgroundColor: ["#f59e0b", "#eab308", "#2563eb"],
                borderWidth: 0,
              }],
            }}
            options={{ plugins: { legend: { position: "bottom" } } }}
          />
        </div>
        <div className="hms-card" style={{ padding: 20 }}>
          <form onSubmit={requestMessOff} noValidate>
            <div className="register-field">
              <label>Leaving date *</label>
              <input type="date" value={leaveDate} onChange={(e) => setLeaveDate(e.target.value)} className={errors.leaveDate ? "field-error" : ""} />
              {errors.leaveDate && <small className="register-error">{errors.leaveDate}</small>}
            </div>
            <div className="register-field" style={{ marginTop: 12 }}>
              <label>Return date *</label>
              <input type="date" value={returnDate} onChange={(e) => setReturnDate(e.target.value)} className={errors.returnDate ? "field-error" : ""} />
              {errors.returnDate && <small className="register-error">{errors.returnDate}</small>}
            </div>
            <button className="admin-submit-btn" type="submit" disabled={loading} style={{ marginTop: 16, width: "100%" }}>
              {loading ? "Sending..." : "Request Mess Off"}
            </button>
          </form>
        </div>
      </div>

      <div className="hms-card" style={{ marginTop: 16 }}>
        <div className="dashboard-panel-head"><div><span>HISTORY</span><h2>All Requests</h2></div></div>
        {requestsList.length === 0 ? (
          <div className="hms-empty">No requests sent.</div>
        ) : (
          <div className="hms-list">
            {requestsList.map((req) => (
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
      <ToastContainer position="top-right" autoClose={3000} theme="light" />
    </div>
  );
}

export default Mess;
