import { Input } from "./Input";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { verifysession } from "../../../utils/";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { Loader } from "../../Dashboards/Common/Loader";
import { isEmail, isPassword, apiErrorMessage } from "../../../utils/validation";

export default function SignIn() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [loader, setLoader] = useState(false);
  const [errors, setErrors] = useState({});

  if (localStorage.getItem("token")) {
    verifysession();
  }

  const login = async (event) => {
    event.preventDefault();
    const next = {};
    if (!isEmail(email)) next.email = "Enter a valid email address.";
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
      body: JSON.stringify({ email, password: pass }),
    });
    const result = await response.json();

    if (result.success) {
      localStorage.setItem("token", result.data.token);
      const student = await fetch("http://localhost:3000/api/student/get-student", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          isAdmin: result.data.user.isAdmin,
          token: result.data.token,
        }),
      });
      const studentResult = await student.json();
      if (studentResult.success) {
        localStorage.setItem("student", JSON.stringify(studentResult.student));
        navigate("/student-dashboard");
      } else {
        toast.error(apiErrorMessage(studentResult, "Could not load student profile."));
      }
    } else {
      toast.error(apiErrorMessage(result, "Login failed."));
    }
    setLoader(false);
  };

  return (
    <div className="auth-card">
      <h1>Student Sign In</h1>
      <p className="lead">Access attendance, invoices, mess-off and hostel services.</p>
      <form onSubmit={login} noValidate>
        <Input
          field={{
            name: "email",
            type: "email",
            placeholder: "student@email.com",
            req: true,
            value: email,
            onChange: (event) => setEmail(event.target.value),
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
          Don’t have an account? <Link to="/auth/request">Request an account</Link>
        </p>
        <p className="auth-switch">
          Administrator? <Link to="/auth/admin-login">Admin login</Link>
        </p>
      </form>
      <ToastContainer position="top-right" autoClose={3000} theme="light" />
    </div>
  );
}
