import { useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { safeJson } from "../../../utils/storage";

const menuItems = [
  { label: "Dashboard", icon: "fa-house", path: "/student-dashboard" },
  { label: "Profile", icon: "fa-id-card", path: "/student-dashboard/profile" },
  { label: "Attendance", icon: "fa-calendar-check", path: "/student-dashboard/attendance" },
  { label: "Mess Off", icon: "fa-utensils", path: "/student-dashboard/mess" },
  { label: "Invoices", icon: "fa-file-invoice-dollar", path: "/student-dashboard/invoices" },
  { label: "Complaints", icon: "fa-message", path: "/student-dashboard/complaints" },
  { label: "Suggestions", icon: "fa-lightbulb", path: "/student-dashboard/suggestions" },
  { label: "Requests", icon: "fa-inbox", path: "/student-dashboard/requests" },
  { label: "Settings", icon: "fa-gear", path: "/student-dashboard/settings" },
];

export default function Index() {
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const student = safeJson("student");
  const isDashboard = location.pathname === "/student-dashboard";

  const logout = () => {
    localStorage.removeItem("student");
    localStorage.removeItem("token");
    navigate("/auth/login");
  };

  return (
    <div className="admin-shell">
      <aside className={`admin-sidebar ${mobileOpen ? "is-open" : ""}`}>
        <div className="admin-brand">
          <div className="admin-brand-logo">
            <i className="fa-solid fa-building-columns" />
          </div>
          <div>
            <strong>Hostel Management</strong>
            <span>Student Portal</span>
          </div>
        </div>
        <div className="admin-hostel-chip">
          <span className="admin-online-dot" />
          <div>
            <b>{student?.name || "Student"}</b>
            <small>CMS {student?.cms_id || "—"}</small>
          </div>
        </div>
        <nav className="admin-nav">
          <p className="admin-nav-title">MAIN MENU</p>
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/student-dashboard"}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) => `admin-nav-link ${isActive ? "active" : ""}`}
            >
              <span className="admin-nav-icon">
                <i className={`fa-solid ${item.icon}`} />
              </span>
              <span>{item.label}</span>
              <i className="fa-solid fa-chevron-right admin-nav-arrow" />
            </NavLink>
          ))}
        </nav>
        <div className="admin-sidebar-bottom">
          <button className="admin-logout-btn" type="button" onClick={logout}>
            <i className="fa-solid fa-right-from-bracket" />
            Logout
          </button>
        </div>
      </aside>

      {mobileOpen && (
        <button className="admin-sidebar-backdrop" aria-label="Close menu" onClick={() => setMobileOpen(false)} />
      )}

      <div className="admin-main">
        <header className="admin-topbar">
          <button className="admin-mobile-btn" type="button" onClick={() => setMobileOpen((v) => !v)} aria-label="Open navigation">
            <i className="fa-solid fa-bars" />
          </button>
          <div className="admin-breadcrumb">
            <span>Student</span>
            <i className="fa-solid fa-chevron-right" />
            <b>
              {isDashboard
                ? "Dashboard"
                : menuItems.find((item) => item.path === location.pathname)?.label || "Portal"}
            </b>
          </div>
          <div className="admin-topbar-right">
            <div className="admin-profile">
              <div className="admin-avatar">{(student?.name || "S").charAt(0).toUpperCase()}</div>
              <div>
                <b>{student?.name || "Student"}</b>
                <small>Room {student?.room_no || "—"}</small>
              </div>
            </div>
          </div>
        </header>
        <main className="admin-page-area">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
