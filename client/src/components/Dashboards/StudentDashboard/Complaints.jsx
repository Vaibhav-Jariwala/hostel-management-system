import { useEffect, useState } from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { safeJson } from "../../../utils/storage";
import { required, apiErrorMessage } from "../../../utils/validation";

function Complaints() {
  const [loading, setLoading] = useState(false);
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [type, setType] = useState("Electric");
  const [regComplaints, setRegComplaints] = useState([]);
  const [errors, setErrors] = useState({});
  const types = ["Electric", "Furniture", "Cleaning", "Others"];

  const registerComplaint = async (event) => {
    event.preventDefault();
    const student = safeJson("student");
    const next = {};
    if (!required(title)) next.title = "Title is required.";
    if (!required(desc)) next.desc = "Description is required.";
    if (!required(type)) next.type = "Type is required.";
    if (!student?._id) next.student = "Student session is missing.";
    setErrors(next);
    if (Object.keys(next).length) {
      toast.error("Please complete the complaint form.");
      return;
    }

    setLoading(true);
    const res = await fetch("http://localhost:3000/api/complaint/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        student: student._id,
        hostel: student.hostel,
        title,
        description: desc,
        type,
      }),
    });
    const data = await res.json();
    if (data.success) {
      setRegComplaints([]);
      toast.success("Complaint registered successfully.");
      setTitle("");
      setDesc("");
      setType("Electric");
    } else {
      toast.error(apiErrorMessage(data, "Could not register complaint."));
    }
    setLoading(false);
  };

  useEffect(() => {
    const student = safeJson("student");
    if (!student?._id) return;
    const fetchComplaints = async () => {
      const res = await fetch("http://localhost:3000/api/complaint/student", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ student: student._id }),
      });
      const data = await res.json();
      const complaints = (data.complaints || []).map((complaint) => ({
        title: complaint.title,
        status: complaint.status,
        date: new Date(complaint.date).toLocaleDateString("en-US", {
          day: "numeric",
          month: "long",
          year: "numeric",
        }),
        type: complaint.type,
      }));
      setRegComplaints(complaints);
    };
    fetchComplaints();
  }, [regComplaints.length]);

  return (
    <div className="hms-page">
      <div className="hms-page-head">
        <div>
          <span>SUPPORT</span>
          <h1>Complaints</h1>
          <p>Register a hostel issue and track previous tickets.</p>
        </div>
        <div className="hms-icon-3d"><i className="fa-solid fa-message" /></div>
      </div>
      <div className="hms-split">
        <form className="hms-card" style={{ padding: 22 }} onSubmit={registerComplaint} noValidate>
          <div className="register-field">
            <label>Complaint type *</label>
            <select value={type} onChange={(e) => setType(e.target.value)}>
              {types.map((item) => <option key={item}>{item}</option>)}
            </select>
            {type.toLowerCase() === "others" && (
              <input style={{ marginTop: 8 }} value={type} onChange={(e) => setType(e.target.value)} placeholder="Custom type" />
            )}
            {errors.type && <small className="register-error">{errors.type}</small>}
          </div>
          <div className="register-field" style={{ marginTop: 12 }}>
            <label>Title *</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Short title" className={errors.title ? "field-error" : ""} />
            {errors.title && <small className="register-error">{errors.title}</small>}
          </div>
          <div className="register-field" style={{ marginTop: 12 }}>
            <label>Description *</label>
            <textarea value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Details of complaint" className={errors.desc ? "field-error" : ""} />
            {errors.desc && <small className="register-error">{errors.desc}</small>}
          </div>
          <button className="admin-submit-btn" type="submit" disabled={loading} style={{ marginTop: 16, width: "100%" }}>
            {loading ? "Registering..." : "Register Complaint"}
          </button>
        </form>
        <div className="hms-card">
          <div className="dashboard-panel-head"><div><span>HISTORY</span><h2>Registered Complaints</h2></div></div>
          {regComplaints.length === 0 ? (
            <div className="hms-empty">No complaints registered.</div>
          ) : (
            <div className="hms-list">
              {regComplaints.map((item, index) => (
                <div className="hms-list-item" key={`${item.title}-${index}`}>
                  <div>
                    <strong>{item.title}</strong>
                    <span>{item.date} · {item.type}</span>
                  </div>
                  <span className={`hms-badge ${String(item.status).toLowerCase()}`}>{item.status}</span>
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

export default Complaints;
