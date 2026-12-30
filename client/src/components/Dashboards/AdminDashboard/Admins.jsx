import { useEffect, useState } from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { isCnic, isContact, isEmail, isPassword, required, apiErrorMessage } from "../../../utils/validation";
import { safeJson } from "../../../utils/storage";

function Admins() {
  const stored = safeJson("admin");
  const hostel = safeJson("hostel");
  const [admin, setAdmin] = useState(stored);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState({
    name: stored.name || "",
    email: stored.email || "",
    father_name: stored.father_name || "",
    contact: stored.contact || "",
    address: stored.address || "",
    dob: stored.dob ? String(stored.dob).slice(0, 10) : "",
    cnic: stored.cnic || "",
    password: "",
  });

  useEffect(() => {
    const load = async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        toast.error("Admin session is missing. Please login again.");
        setLoading(false);
        return;
      }
      try {
        const res = await fetch("http://localhost:3000/api/admin/get-admin", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ isAdmin: true, token }),
        });
        const data = await res.json();
        if (data.success) {
          setAdmin(data.admin);
          localStorage.setItem("admin", JSON.stringify(data.admin));
          setForm({
            name: data.admin.name || "",
            email: data.admin.email || "",
            father_name: data.admin.father_name || "",
            contact: data.admin.contact || "",
            address: data.admin.address || "",
            dob: data.admin.dob ? String(data.admin.dob).slice(0, 10) : "",
            cnic: data.admin.cnic || "",
            password: "",
          });
        } else {
          toast.error(apiErrorMessage(data, "Could not load admin profile."));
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
    if (!isEmail(form.email)) next.email = "Enter a valid email.";
    if (!required(form.father_name)) next.father_name = "Father name is required.";
    if (!isContact(form.contact)) next.contact = "Contact must contain 11 digits.";
    if (!required(form.address)) next.address = "Address is required.";
    if (!form.dob) next.dob = "Date of birth is required.";
    if (!isCnic(form.cnic)) next.cnic = "CNIC must contain 13 digits.";
    if (!isPassword(form.password)) next.password = "Password must contain at least 8 characters.";
    if (!hostel?._id && !hostel?.name) next.hostel = "Hostel session is missing.";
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
      const res = await fetch("http://localhost:3000/api/admin/update-admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          hostel: hostel?._id || hostel,
        }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success("Admin profile updated.");
        setAdmin(data.admin);
        localStorage.setItem("admin", JSON.stringify(data.admin));
      } else {
        toast.error(apiErrorMessage(data, "Could not update admin."));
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
          <span>ADMINISTRATION</span>
          <h1>Admins</h1>
          <p>View and update the signed-in administrator profile.</p>
        </div>
        <div className="hms-icon-3d"><i className="fa-solid fa-user-shield" /></div>
      </div>

      {loading ? (
        <div className="hms-card hms-empty"><i className="fa-solid fa-spinner fa-spin" /> Loading admin...</div>
      ) : (
        <form className="admin-modern-form" onSubmit={save} noValidate>
          <div className="admin-form-section">
            <div className="admin-form-section-title">
              <span>01</span>
              <div><b>{admin?.name || "Administrator"}</b><small>{admin?.email}</small></div>
            </div>
            <div className="admin-form-grid">
              {["name", "email", "father_name", "contact", "dob", "cnic"].map((field) => (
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
            <div className="admin-form-grid one" style={{ marginTop: 16 }}>
              <div className="register-field">
                <label htmlFor="password">Confirm password *</label>
                <input id="password" name="password" type="password" value={form.password} onChange={update} className={errors.password ? "field-error" : ""} />
                {errors.password && <small className="register-error">{errors.password}</small>}
                {errors.hostel && <small className="register-error">{errors.hostel}</small>}
              </div>
            </div>
          </div>
          <div className="admin-form-footer">
            <span><i className="fa-solid fa-shield-halved" /> Uses the existing update-admin API.</span>
            <button className="admin-submit-btn" type="submit" disabled={saving}>
              {saving ? "Saving..." : "Save Admin Profile"}
            </button>
          </div>
        </form>
      )}
      <ToastContainer position="top-right" autoClose={3000} theme="light" />
    </div>
  );
}

export default Admins;
