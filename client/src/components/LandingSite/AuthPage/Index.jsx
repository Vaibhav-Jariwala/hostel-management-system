import { Outlet, Link } from "react-router-dom";

export default function AuthPage() {
  return (
    <section className="auth-wrap">
      <div style={{ width: "100%", maxWidth: 440 }}>
        <Link to="/" className="landing-brand" style={{ justifyContent: "center", marginBottom: 22 }}>
          <i className="fa-solid fa-building-columns" />
          Hostel Management
        </Link>
        <Outlet />
      </div>
    </section>
  );
}
