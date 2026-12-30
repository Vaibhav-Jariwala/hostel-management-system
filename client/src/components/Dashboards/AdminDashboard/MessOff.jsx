import { useEffect, useState } from "react";
import { Bar } from "react-chartjs-2";
import "chart.js/auto";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { ConfirmModal } from "../Common/ConfirmModal";
import { safeJson } from "../../../utils/storage";

function MessOff() {
  const [newReqs, setNewReqs] = useState([]);
  const [approvedReqs, setApprovedReqs] = useState(0);
  const [rejectedReqs, setRejectedReqs] = useState(0);
  const [loading, setLoading] = useState(true);
  const [pendingAction, setPendingAction] = useState(null);

  const getRequests = async () => {
    const hostel = safeJson("hostel");
    if (!hostel?._id) {
      toast.error("Hostel session is missing. Please login again.");
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("http://localhost:3000/api/messoff/list", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hostel: hostel._id }),
      });
      const data = await res.json();
      if (data.success) {
        const list = (data.list || []).map((req) => ({
          ...req,
          id: req._id,
          from: new Date(req.leaving_date).toDateString().slice(4, 10),
          to: new Date(req.return_date).toDateString().slice(4, 10),
        }));
        setNewReqs(list);
        setApprovedReqs(data.approved);
        setRejectedReqs(data.rejected);
      }
    } catch {
      toast.error("Cannot connect to the backend.");
    } finally {
      setLoading(false);
    }
  };

  const updateRequest = async (id, status) => {
    const res = await fetch("http://localhost:3000/api/messoff/update", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    const data = await res.json();
    if (data.success) {
      const student = newReqs.find((req) => req.id === id)?.student;
      toast.success(`Request from ${student?.name || "student"} has been ${status}.`);
      setNewReqs((list) => list.filter((req) => req.id !== id));
      if (status === "approved") setApprovedReqs((value) => value + 1);
      if (status === "rejected") setRejectedReqs((value) => value + 1);
    } else {
      toast.error("Something went wrong.");
    }
    setPendingAction(null);
  };

  useEffect(() => {
    getRequests();
  }, []);

  return (
    <div className="hms-page">
      <div className="hms-page-head">
        <div>
          <span>MESS OPERATIONS</span>
          <h1>Mess Off Requests</h1>
          <p>Approve or reject student mess-off applications.</p>
        </div>
        <div className="hms-icon-3d"><i className="fa-solid fa-utensils" /></div>
      </div>

      <div className="hms-metric-row">
        <div className="hms-metric green"><small>Approved</small><strong>{approvedReqs}</strong></div>
        <div className="hms-metric orange"><small>Pending</small><strong>{newReqs.length}</strong></div>
        <div className="hms-metric purple"><small>Rejected</small><strong>{rejectedReqs}</strong></div>
      </div>

      <div className="hms-split">
        <div className="hms-card hms-chart-box">
          <Bar
            data={{
              labels: ["Approved", "Rejected", "Pending"],
              datasets: [{
                label: "Requests",
                data: [approvedReqs, rejectedReqs, newReqs.length],
                backgroundColor: ["#10b981", "#ef4444", "#f59e0b"],
                borderRadius: 8,
                barThickness: 42,
              }],
            }}
            options={{ plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true } } }}
          />
        </div>
        <div className="hms-card">
          <div className="dashboard-panel-head">
            <div>
              <span>QUEUE</span>
              <h2>Pending Requests</h2>
            </div>
          </div>
          {loading ? (
            <div className="hms-empty"><i className="fa-solid fa-spinner fa-spin" /> Loading requests...</div>
          ) : newReqs.length === 0 ? (
            <div className="hms-empty"><i className="fa-solid fa-inbox" /> No new requests.</div>
          ) : (
            <div className="hms-list">
              {newReqs.map((req) => (
                <div className="hms-list-item" key={req.id}>
                  <div className="dashboard-activity-icon"><i className="fa-solid fa-utensils" /></div>
                  <div>
                    <strong>{req.student?.name} · Room {req.student?.room_no}</strong>
                    <span>{req.from} to {req.to}</span>
                  </div>
                  <button type="button" className="hms-icon-action success" onClick={() => setPendingAction({ id: req.id, status: "approved" })}>
                    <i className="fa-solid fa-check" />
                  </button>
                  <button type="button" className="hms-icon-action danger" onClick={() => setPendingAction({ id: req.id, status: "rejected" })}>
                    <i className="fa-solid fa-xmark" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <ConfirmModal
        open={Boolean(pendingAction)}
        title={pendingAction?.status === "approved" ? "Approve request" : "Reject request"}
        message="This will update the mess-off request status."
        confirmLabel={pendingAction?.status === "approved" ? "Approve" : "Reject"}
        danger={pendingAction?.status === "rejected"}
        onCancel={() => setPendingAction(null)}
        onConfirm={() => updateRequest(pendingAction.id, pendingAction.status)}
      />
      <ToastContainer position="top-right" autoClose={3000} theme="light" />
    </div>
  );
}

export default MessOff;
