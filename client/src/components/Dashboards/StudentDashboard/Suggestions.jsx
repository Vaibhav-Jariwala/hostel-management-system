import { useState } from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { safeJson } from "../../../utils/storage";
import { required } from "../../../utils/validation";

function Suggestions() {
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const registerSuggestions = async (event) => {
    event.preventDefault();
    const student = safeJson("student");
    const next = {};
    if (!required(title)) next.title = "Title is required.";
    if (!required(desc)) next.desc = "Description is required.";
    if (!student?._id) next.student = "Student session is missing.";
    setErrors(next);
    if (Object.keys(next).length) {
      toast.error("Please complete the suggestion form.");
      return;
    }
    setLoading(true);
    const response = await fetch("http://localhost:3000/api/suggestion/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        student: student._id,
        hostel: student.hostel,
        title,
        description: desc,
      }),
    });
    const data = await response.json();
    if (data.success) {
      toast.success("Suggestion registered successfully.");
      setTitle("");
      setDesc("");
    } else {
      toast.error("Suggestion registration failed.");
    }
    setLoading(false);
  };

  return (
    <div className="hms-page">
      <div className="hms-page-head">
        <div>
          <span>FEEDBACK</span>
          <h1>Suggestions</h1>
          <p>Share an improvement idea with hostel administration.</p>
        </div>
        <div className="hms-icon-3d"><i className="fa-solid fa-lightbulb" /></div>
      </div>
      <form className="hms-card" style={{ padding: 24, maxWidth: 640 }} onSubmit={registerSuggestions} noValidate>
        <div className="register-field">
          <label>Title *</label>
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Suggestion title" className={errors.title ? "field-error" : ""} />
          {errors.title && <small className="register-error">{errors.title}</small>}
        </div>
        <div className="register-field" style={{ marginTop: 12 }}>
          <label>Description *</label>
          <textarea value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Your suggestion" className={errors.desc ? "field-error" : ""} />
          {errors.desc && <small className="register-error">{errors.desc}</small>}
        </div>
        <button className="admin-submit-btn" type="submit" disabled={loading} style={{ marginTop: 16 }}>
          {loading ? "Sending..." : "Make Suggestion"}
        </button>
      </form>
      <ToastContainer position="top-right" autoClose={3000} theme="light" />
    </div>
  );
}

export default Suggestions;
