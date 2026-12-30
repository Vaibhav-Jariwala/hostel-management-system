import { HeroSVG } from "./HeroSVG";
import { Link } from "react-router-dom";

function HeroSection() {
  return (
    <main className="landing-hero">
      <div>
        <span className="dashboard-eyebrow">HOSTEL OPERATIONS PLATFORM</span>
        <h1>
          Hostel <b>Management</b> System
        </h1>
        <p>One modern workspace for attendance, mess, invoices, complaints and student services.</p>
        <div className="landing-hero-actions">
          <Link to="/auth/login" className="hms-btn primary">Student Login</Link>
          <Link to="/auth/admin-login" className="hms-btn ghost">Admin Login</Link>
          <Link to="/auth/request" className="hms-btn ghost">Request Registration</Link>
        </div>
      </div>
      <div className="landing-hero-art">
        <HeroSVG />
      </div>
    </main>
  );
}

export { HeroSection };
