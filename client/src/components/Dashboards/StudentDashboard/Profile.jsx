import { useEffect, useState } from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { safeJson } from "../../../utils/storage";
import { isCnic, isContact, isEmail, required, apiErrorMessage } from "../../../utils/validation";

function Profile() {
  const stored = safeJson("student");
  const [student, setStudent] = useState(stored);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState({
    name: stored.name || "",
    cms_id: stored.cms_id || "",
    room_no: stored.room_no || "",
    batch: stored.batch || "",
    dept: stored.dept || "",
    course: stored.course || "",
    email: stored.email || "",
    father_name: stored.father_name || "",
    contact: stored.contact || "",
    address: stored.address || "",
    dob: stored.dob ? String(stored.dob).slice(0, 10) : "",
    cnic: stored.cnic || "",
  });

  useEffect(() => {
    const load = async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        toast.error("Student session is missing. Please login again.");
        setLoading(false);
        return;
      }
      try {
        const res = await fetch("http://localhost:3000/api/student/get-student", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ isAdmin: false, token }),
        });
        const data = await res.json();
        if (data.success) {
          setStudent(data.student);
          localStorage.setItem("student", JSON.stringify(data.student));
          setForm({
            name: data.student.name || "",
            cms_id: data.student.cms_id || "",
            room_no: data.student.room_no || "",
            batch: data.student.batch || "",
            dept: data.student.dept || "",
            course: data.student.course || "",
            email: data.student.email || "",
            father_name: data.student.father_name || "",
            contact: data.student.contact || "",
            address: data.student.address || "",
            dob: data.student.dob ? String(data.student.dob).slice(0, 10) : "",
            cnic: data.student.cnic || "",
          });
        } else {
          toast.error(apiErrorMessage(data, "Could not load profile."));
        }
      } catch {
        toast.error("Cannot connect to the backend.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const update = (event) => {
    const { name, value } = event.target;
    setForm((old) => ({ ...old, [name]: value }));
    setErrors((old) => ({ ...old, [name]: "" }));
  };

  const validate = () => {
    const next = {};
    if (!required(form.name)) next.name = "Name is required.";
    if (!required(String(form.cms_id))) next.cms_id = "CMS ID is required.";
    if (!required(String(form.room_no))) next.room_no = "Room number is required.";
    if (!required(String(form.batch))) next.batch = "Batch is required.";
    if (!required(form.dept)) next.dept = "Department is required.";
    if (!required(form.course)) next.course = "Course is required.";
    if (!isEmail(form.email)) next.email = "Enter a valid email.";
    if (!required(form.father_name)) next.father_name = "Father name is required.";
    if (!isContact(form.contact)) next.contact = "Contact must contain 11 digits.";
    if (!required(form.address)) next.address = "Address is required.";
    if (!form.dob) next.dob = "Date of birth is required.";
    if (!isCnic(form.cnic)) next.cnic = "CNIC must contain 13 digits.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const save = async (event) => {
    event.preventDefault();
    if (!validate()) {
      toast.error("Please correct the highlighted fields.");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("http://localhost:3000/api/student/update-student", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          user: student.user,
          hostel: student.hostel,
        }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success("Profile updated.");
        const nextStudent = { ...student, ...form };
        setStudent(nextStudent);
        localStorage.setItem("student", JSON.stringify(nextStudent));
      } else {
        toast.error(apiErrorMessage(data, "Could not update profile."));
      }
    } catch {
      toast.error("Cannot connect to the backend.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="hms-page">
      <div className="hms-page-head">
        <div>
          <span>MY ACCOUNT</span>
          <h1>Profile</h1>
          <p>Review your hostel record and keep contact details current.</p>
        </div>
        <div className="hms-icon-3d"><i className="fa-solid fa-id-card" /></div>
      </div>

      {loading ? (
        <div className="hms-card hms-empty"><i className="fa-solid fa-spinner fa-spin" /> Loading profile...</div>
      ) : (
        <form className="admin-modern-form" onSubmit={save} noValidate>
          <div className="admin-form-section">
            <div className="admin-form-grid">
              {["name", "cms_id", "room_no", "batch", "dept", "course", "email", "father_name", "contact", "dob", "cnic"].map((field) => (
                <div className="register-field" key={field}>
                  <label htmlFor={field}>{field.replace("_", " ")} *</label>
                  <input
                    id={field}
                    name={field}
                    type={field === "dob" ? "date" : field === "email" ? "email" : "text"}
                    value={form[field]}
                    onChange={update}
                    className={errors[field] ? "field-error" : ""}
                  />
                  {errors[field] && <small className="register-error">{errors[field]}</small>}
                </div>
              ))}
            </div>
            <div className="register-field full">
              <label htmlFor="address">Address *</label>
              <textarea id="address" name="address" value={form.address} onChange={update} className={errors.address ? "field-error" : ""} />
              {errors.address && <small className="register-error">{errors.address}</small>}
            </div>
          </div>
          <div className="admin-form-footer">
            <span>Name: <b>{student?.name}</b></span>
            <button className="admin-submit-btn" type="submit" disabled={saving}>
              {saving ? "Saving..." : "Save Profile"}
            </button>
          </div>
        </form>
      )}
      <ToastContainer position="top-right" autoClose={3000} theme="light" />
    </div>
  );
}

export default Profile;
