import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

function Settings() {
  const navigate = useNavigate();
  const [oldPass, setOldPass] = useState("");
  const [pass, setPass] = useState("");
  const [confirmPass, setConfirmPass] = useState("");
  const [loading, setLoading] = useState(false);

  const changePassword = async (e) => {
    e.preventDefault();

    const user = JSON.parse(localStorage.getItem("admin") || "{}");
    const errors = [];

    if (!oldPass || oldPass.length < 8) errors.push("Old password must contain at least 8 characters.");
    if (!pass || pass.length < 8) errors.push("New password must contain at least 8 characters.");
    if (pass !== confirmPass) errors.push("New password and confirm password do not match.");
    if (!user?.email) errors.push("Admin session is missing. Please login again.");

    if (errors.length) {
      errors.forEach((message) => toast.error(message));
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("http://localhost:3000/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: user.email,
          password: oldPass,
          newPassword: pass,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        const message = Array.isArray(result?.errors)
          ? result.errors.map((x) => x.msg).join(" ")
          : "Password could not be changed.";
        toast.error(message);
        return;
      }

      toast.success("Password changed successfully.");
      setOldPass("");
      setPass("");
      setConfirmPass("");
      setTimeout(() => navigate("/admin-dashboard"), 700);
    } catch (error) {
      console.error(error);
      toast.error("Cannot connect to the backend.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="settings-modern-page">
      <div className="settings-modern-head">
        <div>
          <span>ACCOUNT SECURITY</span>
          <h1>Settings</h1>
          <p>Keep your administrator account secure with a strong password.</p>
        </div>
        <div className="settings-security-icon">
          <i className="fa-solid fa-shield-halved" />
        </div>
      </div>

      <div className="settings-modern-grid">
        <div className="settings-info-card">
          <div className="settings-info-icon"><i className="fa-solid fa-lock" /></div>
          <h2>Security Center</h2>
          <p>Use a password with at least 8 characters. Avoid using easily guessed information.</p>
          <div className="settings-check"><i className="fa-solid fa-circle-check" /> Minimum 8 characters</div>
          <div className="settings-check"><i className="fa-solid fa-circle-check" /> Current password verification</div>
          <div className="settings-check"><i className="fa-solid fa-circle-check" /> Confirm new password</div>
        </div>

        <form className="settings-password-card" onSubmit={changePassword}>
          <div className="settings-card-title">
            <div>
              <span>ADMIN ACCOUNT</span>
              <h2>Change Password</h2>
            </div>
            <i className="fa-solid fa-key" />
          </div>

          <label>
            Old Password
            <input
              type="password"
              value={oldPass}
              onChange={(e) => setOldPass(e.target.value)}
              placeholder="Enter current password"
              minLength={8}
              required
            />
          </label>

          <label>
            New Password
            <input
              type="password"
              value={pass}
              onChange={(e) => setPass(e.target.value)}
              placeholder="Enter new password"
              minLength={8}
              required
            />
          </label>

          <label>
            Confirm New Password
            <input
              type="password"
              value={confirmPass}
              onChange={(e) => setConfirmPass(e.target.value)}
              placeholder="Repeat new password"
              minLength={8}
              required
            />
          </label>

          <button className="settings-save-btn" type="submit" disabled={loading}>
            <i className={`fa-solid ${loading ? "fa-spinner fa-spin" : "fa-floppy-disk"}`} />
            {loading ? "Updating..." : "Update Password"}
          </button>
        </form>
      </div>

      <ToastContainer position="top-right" autoClose={3000} theme="light" />
    </div>
  );
}

export default Settings;
