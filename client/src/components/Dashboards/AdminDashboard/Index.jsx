import { useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import ModernAdminDashboard from "./ModernAdminDashboard";
import "./ModernAdminDashboard.css";
import { safeJson } from "../../../utils/storage";

const menuItems = [
  { label: "Dashboard", icon: "fa-house", path: "/admin-dashboard" },
  { label: "Register Student", icon: "fa-user-plus", path: "/admin-dashboard/register-student" },
  { label: "All Students", icon: "fa-users", path: "/admin-dashboard/all-students" },
  { label: "Attendance", icon: "fa-calendar-check", path: "/admin-dashboard/attendance" },
  { label: "Mess", icon: "fa-utensils", path: "/admin-dashboard/mess" },
  { label: "Invoices", icon: "fa-file-invoice-dollar", path: "/admin-dashboard/invoices" },
  { label: "Complaints", icon: "fa-message", path: "/admin-dashboard/complaints" },
  { label: "Suggestions", icon: "fa-lightbulb", path: "/admin-dashboard/suggestions" },
  { label: "Requests", icon: "fa-inbox", path: "/admin-dashboard/requests" },
  { label: "Hostels", icon: "fa-building", path: "/admin-dashboard/hostels" },
  { label: "Admins", icon: "fa-user-shield", path: "/admin-dashboard/admins" },
  { label: "Settings", icon: "fa-gear", path: "/admin-dashboard/settings" },
];

export default function Index() {
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const admin = safeJson("admin");
  const hostel = safeJson("hostel");
  const isDashboard = location.pathname === "/admin-dashboard";

  const logout = () => {
    localStorage.removeItem("admin");
    localStorage.removeItem("hostel");
    localStorage.removeItem("token");
    navigate("/auth/admin-login");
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
            <span>Admin Control Center</span>
          </div>
        </div>

        <div className="admin-hostel-chip">
          <span className="admin-online-dot" />
          <div>
            <b>{hostel?.name || "Hostel Admin"}</b>
            <small>Management Portal</small>
          </div>
        </div>

        <nav className="admin-nav">
          <p className="admin-nav-title">MAIN MENU</p>
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/admin-dashboard"}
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
          <div className="admin-tip-card">
            <span className="admin-tip-icon">✦</span>
            <div>
              <b>Smart Hostel</b>
              <small>Better student management</small>
            </div>
          </div>
          <button className="admin-logout-btn" type="button" onClick={logout}>
            <i className="fa-solid fa-right-from-bracket" />
            Logout
          </button>
        </div>
      </aside>

      {mobileOpen && (
        <button
          className="admin-sidebar-backdrop"
          aria-label="Close menu"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <div className="admin-main">
        <header className="admin-topbar">
          <button
            className="admin-mobile-btn"
            type="button"
            onClick={() => setMobileOpen((value) => !value)}
            aria-label="Open navigation"
          >
            <i className="fa-solid fa-bars" />
          </button>
          <div className="admin-breadcrumb">
            <span>Admin</span>
            <i className="fa-solid fa-chevron-right" />
            <b>
              {isDashboard
                ? "Dashboard"
                : menuItems.find((item) => item.path === location.pathname)?.label || "Management"}
            </b>
          </div>
          <div className="admin-topbar-right">
            <div className="admin-topbar-search">
              <i className="fa-solid fa-magnifying-glass" />
              <span>Hostel Management System</span>
            </div>
            <button className="admin-top-icon" type="button" title="Notifications">
              <i className="fa-regular fa-bell" />
            </button>
            <div className="admin-profile">
              <div className="admin-avatar">{(admin?.name || "A").charAt(0).toUpperCase()}</div>
              <div>
                <b>{admin?.name || "Admin"}</b>
                <small>Administrator</small>
              </div>
            </div>
          </div>
        </header>

        <main className="admin-page-area">
          {isDashboard ? <ModernAdminDashboard userName={admin?.name || "Admin"} /> : <Outlet />}
        </main>
      </div>
    </div>
  );
}
