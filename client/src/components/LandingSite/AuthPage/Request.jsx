import { Input } from "./Input";
import { Link } from "react-router-dom";
import { useState } from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { isCmsId, apiErrorMessage } from "../../../utils/validation";

export default function RequestAcc() {
  const [inputCms, setInputCms] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const register = (event) => {
    event.preventDefault();
    if (!isCmsId(inputCms)) {
      setError("CMS ID must contain at least 6 digits.");
      toast.error("Enter a valid CMS ID.");
      return;
    }
    setError("");
    setLoading(true);
    fetch("http://localhost:3000/api/request/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cms_id: inputCms }),
    }).then((response) => {
      setLoading(false);
      if (response.status === 200) {
        toast.success("Request sent successfully.");
        setInputCms("");
      } else {
        response.json().then((data) => {
          toast.error(apiErrorMessage(data, "Request could not be sent."));
        });
      }
    }).catch(() => {
      setLoading(false);
      toast.error("Cannot connect to the backend.");
    });
  };

  return (
    <div className="auth-card">
      <h1>Request an Account</h1>
      <p className="lead">Send your CMS ID to the hostel manager for registration.</p>
      <form onSubmit={register} noValidate>
        <Input
          field={{
            name: "cms",
            type: "text",
            placeholder: "366885",
            req: true,
            value: inputCms,
            onChange: (event) => setInputCms(event.target.value),
            error,
          }}
        />
        <button type="submit" className="admin-submit-btn" style={{ width: "100%", marginTop: 8 }} disabled={loading}>
          {loading ? "Sending..." : "Request"}
        </button>
        <p className="auth-switch">
          Already have an account? <Link to="/auth/login">Sign In</Link>
        </p>
      </form>
      <ToastContainer position="top-right" autoClose={3000} theme="light" />
    </div>
  );
}
