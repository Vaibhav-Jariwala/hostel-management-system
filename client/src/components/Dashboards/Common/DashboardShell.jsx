import { useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";

export default function DashboardShell({
  variant = "admin",
  brandTitle,
  brandSubtitle,
  chipTitle,
  chipSubtitle,
  menuItems,
  userName,
  roleLabel,
  logoutKeys,
  logoutTo,
  children,
}) {
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const current =
    menuItems.find((item) =>
      item.end ? location.pathname === item.path : location.pathname.startsWith(item.path)
    )?.label || "Dashboard";

  const logout = () => {
    logoutKeys.forEach((key) => localStorage.removeItem(key));
    navigate(logoutTo);
  };

  return (
    <div className={`app-shell ${variant === "student" ? "student-theme" : ""}`}>
      <aside className={`app-sidebar ${mobileOpen ? "is-open" : ""}`}>
        <div className="app-brand">
          <div className="app-brand-logo">
            <i className={`fa-solid ${variant === "student" ? "fa-graduation-cap" : "fa-building-columns"}`} />
          </div>
          <div>
            <strong>{brandTitle}</strong>
            <span>{brandSubtitle}</span>
          </div>
        </div>

        <div className="app-chip">
          <span className="app-online" />
          <div>
            <b>{chipTitle}</b>
            <small>{chipSubtitle}</small>
          </div>
        </div>

        <nav className="app-nav">
          <p className="app-nav-title">MAIN MENU</p>
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={Boolean(item.end)}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) => `app-nav-link ${isActive ? "active" : ""}`}
            >
              <span className="app-nav-icon">
                <i className={`fa-solid ${item.icon}`} />
              </span>
              <span>{item.label}</span>
              <i className="fa-solid fa-chevron-right app-nav-arrow" />
            </NavLink>
          ))}
        </nav>

        <div className="app-sidebar-bottom">
          <button className="app-logout-btn" type="button" onClick={logout}>
            <i className="fa-solid fa-right-from-bracket" />
            Logout
          </button>
        </div>
      </aside>

      {mobileOpen ? (
        <button
          className="app-sidebar-backdrop"
          aria-label="Close menu"
          onClick={() => setMobileOpen(false)}
        />
      ) : null}

      <div className="app-main">
        <header className="app-topbar">
          <button
            className="app-mobile-btn"
            type="button"
            onClick={() => setMobileOpen((open) => !open)}
            aria-label="Open navigation"
          >
            <i className="fa-solid fa-bars" />
          </button>
          <div className="app-breadcrumb">
            <span>{variant === "student" ? "Student" : "Admin"}</span>
            <i className="fa-solid fa-chevron-right" />
            <b>{current}</b>
          </div>
          <div className="app-topbar-right">
            <div className="app-search-chip">
              <i className="fa-solid fa-magnifying-glass" />
              <span>Hostel Management System</span>
            </div>
            <NavLink
              to={variant === "student" ? "/student-dashboard/settings" : "/admin-dashboard/settings"}
              className="app-icon-btn"
              title="Settings"
            >
              <i className="fa-solid fa-gear" />
            </NavLink>
            <div className="app-profile">
              <div className="app-avatar">{(userName || "U").charAt(0).toUpperCase()}</div>
              <div>
                <b>{userName || (variant === "student" ? "Student" : "Admin")}</b>
                <small>{roleLabel}</small>
              </div>
            </div>
          </div>
        </header>
        <main className="app-page">{children}</main>
      </div>
    </div>
  );
}
