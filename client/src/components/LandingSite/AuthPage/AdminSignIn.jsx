import { Input } from "./Input";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { Loader } from "../../Dashboards/Common/Loader";
import { isEmail, isPassword, apiErrorMessage } from "../../../utils/validation";

export default function AdminSignIn() {
  const navigate = useNavigate();
  const [inputEmail, setInputEmail] = useState("");
  const [pass, setPass] = useState("");
  const [loader, setLoader] = useState(false);
  const [errors, setErrors] = useState({});

  const getHostel = async () => {
    const admin = JSON.parse(localStorage.getItem("admin"));
    try {
      const res = await fetch("http://localhost:3000/api/admin/get-hostel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: admin._id }),
      });
      const data = await res.json();
      localStorage.setItem("hostel", JSON.stringify(data.hostel));
    } catch {
      /* hostel fetch is optional after login */
    }
  };

  const login = async (event) => {
    event.preventDefault();
    const next = {};
    if (!isEmail(inputEmail)) next.email = "Enter a valid email address.";
    if (!isPassword(pass)) next.password = "Password must contain at least 8 characters.";
    setErrors(next);
    if (Object.keys(next).length) {
      toast.error("Please correct the highlighted fields.");
      return;
    }

    setLoader(true);
    const response = await fetch("http://localhost:3000/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: inputEmail, password: pass }),
    });
    const result = await response.json();

    if (result.success) {
      localStorage.setItem("token", result.data.token);
      const admin = await fetch("http://localhost:3000/api/admin/get-admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          isAdmin: result.data.user.isAdmin,
          token: result.data.token,
        }),
      });
      const adminResult = await admin.json();
      if (adminResult.success) {
        localStorage.setItem("admin", JSON.stringify(adminResult.admin));
        await getHostel();
        navigate("/admin-dashboard");
      } else {
        toast.error(apiErrorMessage(adminResult, "Could not load admin profile."));
      }
    } else {
      toast.error(apiErrorMessage(result, "Login failed."));
    }
    setLoader(false);
  };

  return (
    <div className="auth-card">
      <h1>Admin Sign In</h1>
      <p className="lead">Manage students, attendance, mess, invoices and hostel operations.</p>
      <form onSubmit={login} noValidate>
        <Input
          field={{
            name: "email",
            type: "email",
            placeholder: "admin@email.com",
            req: true,
            value: inputEmail,
            onChange: (event) => setInputEmail(event.target.value),
            error: errors.email,
          }}
        />
        <Input
          field={{
            name: "password",
            type: "password",
            placeholder: "••••••••",
            req: true,
            value: pass,
            onChange: (event) => setPass(event.target.value),
            error: errors.password,
          }}
        />
        <button type="submit" className="admin-submit-btn" style={{ width: "100%", marginTop: 8 }} disabled={loader}>
          {loader ? <><Loader /> Verifying...</> : "Sign in"}
        </button>
        <p className="auth-switch">
          You’re a student? <Link to="/auth/login">Sign in here</Link>
        </p>
      </form>
      <ToastContainer position="top-right" autoClose={3000} theme="light" />
    </div>
  );
}
