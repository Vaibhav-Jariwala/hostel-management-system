import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { safeJson } from "../../../utils/storage";
import { isPassword, apiErrorMessage } from "../../../utils/validation";

function Settings() {
  const navigate = useNavigate();
  const [oldPass, setOldPass] = useState("");
  const [pass, setPass] = useState("");
  const [confirmPass, setConfirmPass] = useState("");
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const changePassword = async (event) => {
    event.preventDefault();
    const user = safeJson("student");
    const next = {};
    if (!isPassword(oldPass)) next.oldPass = "Old password must contain at least 8 characters.";
    if (!isPassword(pass)) next.pass = "New password must contain at least 8 characters.";
    if (pass !== confirmPass) next.confirmPass = "Passwords do not match.";
    if (!user?.email) next.email = "Student session is missing.";
    setErrors(next);
    if (Object.keys(next).length) {
      toast.error("Please correct the highlighted fields.");
      return;
    }
    setLoading(true);
    const result = await fetch("http://localhost:3000/api/auth/change-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: user.email, password: oldPass, newPassword: pass }),
    }).then((res) => res.json());

    if (result.success) {
      toast.success("Password changed successfully.");
      setTimeout(() => navigate("/student-dashboard"), 700);
    } else {
      toast.error(apiErrorMessage(result, "Could not change password."));
    }
    setLoading(false);
  };

  return (
    <div className="settings-modern-page">
      <div className="settings-modern-head">
        <div>
          <span>ACCOUNT SECURITY</span>
          <h1>Settings</h1>
          <p>Update your student login password.</p>
        </div>
        <div className="settings-security-icon"><i className="fa-solid fa-shield-halved" /></div>
      </div>
      <form className="settings-password-card" onSubmit={changePassword} noValidate>
        <label>
          Old Password
          <input type="password" value={oldPass} onChange={(e) => setOldPass(e.target.value)} placeholder="Current password" />
          {errors.oldPass && <small className="register-error">{errors.oldPass}</small>}
        </label>
        <label>
          New Password
          <input type="password" value={pass} onChange={(e) => setPass(e.target.value)} placeholder="New password" />
          {errors.pass && <small className="register-error">{errors.pass}</small>}
        </label>
        <label>
          Confirm New Password
          <input type="password" value={confirmPass} onChange={(e) => setConfirmPass(e.target.value)} placeholder="Repeat new password" />
          {errors.confirmPass && <small className="register-error">{errors.confirmPass}</small>}
        </label>
        <button className="settings-save-btn" type="submit" disabled={loading}>
          {loading ? "Updating..." : "Update Password"}
        </button>
      </form>
      <ToastContainer position="top-right" autoClose={3000} theme="light" />
    </div>
  );
}

export default Settings;
