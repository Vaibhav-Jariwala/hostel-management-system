import { useEffect, useState } from "react";
import { Line } from "react-chartjs-2";
import "chart.js/auto";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { ConfirmModal } from "../Common/ConfirmModal";
import { safeJson } from "../../../utils/storage";

function Complaints() {
  const [unsolvedComplaints, setComplaints] = useState([]);
  const [resolvedComplaints, setResolvedComplaints] = useState([]);
  const [allComplaints, setAllComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pendingResolve, setPendingResolve] = useState(null);

  const labels = Array.from({ length: 7 }, (_, index) =>
    new Date(Date.now() - (6 - index) * 24 * 60 * 60 * 1000).toLocaleDateString("en-US", {
      day: "numeric",
      month: "short",
    })
  );

  const getComplaints = async () => {
    const hostel = safeJson("hostel")._id;
    if (!hostel) {
      toast.error("Hostel session is missing. Please login again.");
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const response = await fetch("http://localhost:3000/api/complaint/hostel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hostel }),
      });
      const data = await response.json();
      if (data.success) {
        const complaints = (data.complaints || []).map((complaint) => ({
          id: complaint._id,
          type: complaint.type,
          title: complaint.title,
          desc: complaint.description,
          student: complaint.student?.name,
          room: complaint.student?.room_no,
          status: complaint.status,
          date: new Date(complaint.date).toLocaleDateString("en-US", {
            day: "numeric",
            month: "long",
            year: "numeric",
          }),
        })).reverse();
        setAllComplaints(complaints);
        setResolvedComplaints(complaints.filter((item) => item.status.toLowerCase() !== "pending"));
        setComplaints(complaints.filter((item) => item.status.toLowerCase() === "pending"));
      }
    } catch {
      toast.error("Cannot connect to the backend.");
    } finally {
      setLoading(false);
    }
  };

  const dismissComplaint = async () => {
    if (!pendingResolve?.id) return;
    const response = await fetch("http://localhost:3000/api/complaint/resolve/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: pendingResolve.id }),
    });
    const data = await response.json();
    if (data.success) {
      toast.success("Complaint resolved.");
      setComplaints((list) => list.filter((item) => item.id !== pendingResolve.id));
      setResolvedComplaints((list) => list.concat(pendingResolve));
    } else {
      toast.error("Something went wrong.");
    }
    setPendingResolve(null);
  };

  useEffect(() => {
    getComplaints();
  }, []);

  const graphData = labels.map((_, index) => {
    const date = new Date(Date.now() - (6 - index) * 24 * 60 * 60 * 1000).toLocaleDateString("en-US", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
    return allComplaints.filter((item) => item.date === date).length;
  });

  return (
    <div className="hms-page">
      <div className="hms-page-head">
        <div>
          <span>SUPPORT</span>
          <h1>Complaints</h1>
          <p>Review student complaints and mark resolved issues.</p>
        </div>
        <div className="hms-icon-3d"><i className="fa-solid fa-message" /></div>
      </div>

      <div className="hms-metric-row">
        <div className="hms-metric orange"><small>Pending</small><strong>{unsolvedComplaints.length}</strong></div>
        <div className="hms-metric green"><small>Resolved</small><strong>{resolvedComplaints.length}</strong></div>
      </div>

      <div className="hms-split">
        <div className="hms-card hms-chart-box">
          <Line
            data={{
              labels,
              datasets: [{
                label: "Complaints",
                data: graphData,
                borderColor: "#2563eb",
                backgroundColor: "rgba(37,99,235,.12)",
                tension: 0.35,
                fill: true,
              }],
            }}
            options={{ plugins: { legend: { display: false } } }}
          />
        </div>
        <div className="hms-card">
          <div className="dashboard-panel-head">
            <div>
              <span>INBOX</span>
              <h2>New Complaints</h2>
            </div>
          </div>
          {loading ? (
            <div className="hms-empty"><i className="fa-solid fa-spinner fa-spin" /> Loading complaints...</div>
          ) : unsolvedComplaints.length === 0 ? (
            <div className="hms-empty"><i className="fa-solid fa-circle-check" /> No new complaints.</div>
          ) : (
            <div className="hms-list">
              {unsolvedComplaints.map((complaint) => (
                <div className="hms-list-item" key={complaint.id}>
                  <div className="dashboard-activity-icon"><i className="fa-solid fa-triangle-exclamation" /></div>
                  <div>
                    <strong>{complaint.title}</strong>
                    <span>{complaint.student} · {complaint.type}</span>
                  </div>
                  <button type="button" className="hms-btn success" onClick={() => setPendingResolve(complaint)}>
                    Resolve
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <ConfirmModal
        open={Boolean(pendingResolve)}
        title="Resolve complaint"
        message={`Mark “${pendingResolve?.title || "this complaint"}” as resolved?`}
        confirmLabel="Resolve"
        onCancel={() => setPendingResolve(null)}
        onConfirm={dismissComplaint}
      />
      <ToastContainer position="top-right" autoClose={2500} theme="light" />
    </div>
  );
}

export default Complaints;
