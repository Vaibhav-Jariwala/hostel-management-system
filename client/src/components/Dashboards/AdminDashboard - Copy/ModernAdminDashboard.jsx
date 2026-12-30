import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./ModernAdminDashboard.css";

const menuItems = [
  ["Dashboard", "fa-house", "/admin-dashboard"],
  ["Register Student", "fa-user-plus", "/admin-dashboard/register-student"],
  ["All Students", "fa-users", "/admin-dashboard/all-students"],
  ["Attendance", "fa-calendar-check", "/admin-dashboard/attendance"],
  ["Mess", "fa-utensils", "/admin-dashboard/mess"],
  ["Complaints", "fa-message", "/admin-dashboard/complaints"],
  ["Suggestions", "fa-lightbulb", "/admin-dashboard/suggestions"],
  ["Invoices", "fa-file-invoice-dollar", "/admin-dashboard/invoices"],
  ["Requests", "fa-envelope-open-text", "/admin-dashboard/requests"],
  ["Hostels", "fa-building", "/admin-dashboard/hostels"],
  ["Admins", "fa-shield-halved", "/admin-dashboard/admins"],
  ["Settings", "fa-gear", "/admin-dashboard/settings"],
];

const students = [
  {
    name: "Muhammad Danish Azeem",
    cms: "366885",
    room: "317",
    hostel: "Attar Hostel 1",
    dept: "SEECS",
    status: "Active",
  },
  {
    name: "AbdulAhad",
    cms: "368115",
    room: "212",
    hostel: "Attar Hostel 1",
    dept: "SEECS",
    status: "Active",
  },
  {
    name: "Vaibhav Jariwala",
    cms: "123456",
    room: "101",
    hostel: "Attar Hostel 1",
    dept: "BCA",
    status: "Active",
  },
];

const complaints = [
  ["WiFi Not Working", "AbdulAhad", "25 Sep 2026", "Pending"],
  ["Mess Food Quality", "Muhammad Danish", "20 Sep 2026", "Resolved"],
  ["Room Maintenance", "Vaibhav Jariwala", "18 Sep 2026", "Pending"],
];

function StatCard({ title, value, note, icon, tone }) {
  return (
    <div className={`mh-stat-card ${tone}`}>
      <div className="mh-stat-icon">
        <i className={`fa-solid ${icon}`} />
      </div>

      <div className="mh-stat-copy">
        <span>{title}</span>
        <strong>{value}</strong>
        <small>{note}</small>
      </div>

      <div className="mh-stat-arrow">
        <i className="fa-solid fa-arrow-right" />
      </div>
    </div>
  );
}

function StatusBadge({ children }) {
  return (
    <span className={`mh-status ${String(children).toLowerCase()}`}>
      {children}
    </span>
  );
}

export default function ModernAdminDashboard({
  userName = "Muhammad Danish",
}) {
  const navigate = useNavigate();

  const [active, setActive] = useState("Dashboard");
  const [search, setSearch] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  const filteredStudents = useMemo(() => {
    const q = search.trim().toLowerCase();

    if (!q) {
      return students;
    }

    return students.filter((s) =>
      Object.values(s).some((v) =>
        String(v).toLowerCase().includes(q)
      )
    );
  }, [search]);

  // =========================
  // REACT ROUTER NAVIGATION
  // =========================
  const go = (label, path) => {
    setActive(label);
    setMenuOpen(false);

    if (path) {
      navigate(path);
    }
  };

  return (
    <div className="mh-app">

      {/* =========================
          SIDEBAR
      ========================= */}
      <aside className={`mh-sidebar ${menuOpen ? "open" : ""}`}>

        {/* BRAND */}
        <div className="mh-brand">
          <div className="mh-brand-mark">
            <i className="fa-solid fa-bed" />
          </div>

          <div>
            <h1>Hostel Management</h1>
            <span>Admin Panel</span>
          </div>
        </div>

        {/* MENU */}
        <nav className="mh-nav">
          {menuItems.map(([label, icon, path]) => (
            <button
              type="button"
              key={label}
              className={`mh-nav-item ${
                active === label ? "active" : ""
              }`}
              onClick={() => go(label, path)}
            >
              <i className={`fa-solid ${icon}`} />

              <span>{label}</span>

              {label === "Mess" && (
                <i className="fa-solid fa-chevron-right mh-nav-chevron" />
              )}
            </button>
          ))}
        </nav>

        {/* SIDEBAR FOOTER */}
        <div className="mh-sidebar-footer">
          <div className="mh-mini-building">

            <div className="mh-stars">✦</div>

            <div>
              <strong>Good Management</strong>
              <span>Better Student Life</span>
            </div>

            <button
              type="button"
              aria-label="Continue"
              onClick={() =>
                go("All Students", "/admin-dashboard/all-students")
              }
            >
              <i className="fa-solid fa-arrow-right" />
            </button>

          </div>
        </div>
      </aside>

      {/* =========================
          MAIN CONTENT
      ========================= */}
      <main className="mh-main">

        {/* TOP BAR */}
        <header className="mh-topbar">

          {/* MOBILE MENU */}
          <button
            type="button"
            className="mh-mobile-menu"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            <i className="fa-solid fa-bars" />
          </button>

          {/* SEARCH */}
          <div className="mh-search">
            <i className="fa-solid fa-magnifying-glass" />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search students, hostels, complaints..."
            />
          </div>

          {/* TOP ACTIONS */}
          <div className="mh-top-actions">

            <button
              type="button"
              className="mh-icon-btn"
              title="Notifications"
            >
              <i className="fa-regular fa-bell" />
              <b>3</b>
            </button>

            <button
              type="button"
              className="mh-icon-btn"
              title="Theme"
            >
              <i className="fa-regular fa-sun" />
            </button>

            <div className="mh-profile">

              <div className="mh-avatar">
                {userName.charAt(0).toUpperCase()}
              </div>

              <div>
                <strong>{userName}</strong>
                <span>Admin</span>
              </div>

              <i className="fa-solid fa-chevron-down" />

            </div>

          </div>
        </header>

        {/* =========================
            DASHBOARD CONTENT
        ========================= */}
        <section className="mh-content">

          {/* HERO */}
          <section className="mh-hero">

            <div className="mh-hero-copy">

              <span className="mh-eyebrow">
                ADMIN DASHBOARD
              </span>

              <h2>
                Welcome Back, {userName} <span>👋</span>
              </h2>

              <p>
                Manage students, hostels, attendance, mess and more —
                all in one place.
              </p>

              <div className="mh-date">

                <i className="fa-regular fa-calendar" />

                <span>
                  {new Date().toLocaleDateString("en-IN", {
                    weekday: "long",
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })}
                </span>

              </div>

            </div>

            <div className="mh-hero-art">

              <div className="mh-hero-overlay" />

              <div className="mh-hero-quote">

                <strong>
                  “A Better Hostel
                  <br />
                  A Brighter Future”
                </strong>

                <span>
                  Hostel Management System
                </span>

              </div>

            </div>

          </section>

          {/* =========================
              STAT CARDS
          ========================= */}
          <section className="mh-stats">

            <StatCard
              title="Total Students"
              value="3"
              note="↑ +1 this month"
              icon="fa-users"
              tone="blue"
            />

            <StatCard
              title="Total Hostels"
              value="2"
              note="Active Hostels"
              icon="fa-building"
              tone="green"
            />

            <StatCard
              title="Total Mess Users"
              value="2"
              note="Active Users"
              icon="fa-utensils"
              tone="orange"
            />

            <StatCard
              title="Total Complaints"
              value="1"
              note="Pending Review"
              icon="fa-file-lines"
              tone="purple"
            />

          </section>

          {/* =========================
              ANALYTICS
          ========================= */}
          <section className="mh-analytics-grid">

            {/* REGISTRATION CHART */}
            <div className="mh-panel mh-registration">

              <div className="mh-panel-head">

                <div>
                  <h3>
                    <i className="fa-solid fa-chart-column" />
                    Student Registration
                  </h3>
                </div>

                <button
                  type="button"
                  className="mh-select"
                >
                  This Year
                  <i className="fa-solid fa-chevron-down" />
                </button>

              </div>

              <div className="mh-chart">

                <div className="mh-y-axis">
                  <span>20</span>
                  <span>15</span>
                  <span>10</span>
                  <span>5</span>
                  <span>0</span>
                </div>

                <div className="mh-chart-area">

                  <div className="mh-grid-lines">
                    <span />
                    <span />
                    <span />
                    <span />
                    <span />
                  </div>

                  <svg
                    viewBox="0 0 720 220"
                    preserveAspectRatio="none"
                    className="mh-line-chart"
                  >

                    <defs>
                      <linearGradient
                        id="studentFill"
                        x1="0"
                        x2="0"
                        y1="0"
                        y2="1"
                      >
                        <stop
                          offset="0%"
                          stopColor="#2563eb"
                          stopOpacity=".28"
                        />

                        <stop
                          offset="100%"
                          stopColor="#2563eb"
                          stopOpacity=".02"
                        />
                      </linearGradient>
                    </defs>

                    <path
                      d="M0 205 L60 190 L120 158 L180 178 L240 125 L300 140 L360 92 L420 45 L480 94 L540 140 L600 175 L660 190 L720 130 L720 220 L0 220 Z"
                      fill="url(#studentFill)"
                    />

                    <polyline
                      points="0,205 60,190 120,158 180,178 240,125 300,140 360,92 420,45 480,94 540,140 600,175 660,190 720,130"
                      fill="none"
                      stroke="#2563eb"
                      strokeWidth="4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />

                    <circle
                      cx="420"
                      cy="45"
                      r="6"
                      fill="#2563eb"
                    />

                  </svg>

                  <div className="mh-x-axis">
                    {[
                      "Jan",
                      "Feb",
                      "Mar",
                      "Apr",
                      "May",
                      "Jun",
                      "Jul",
                      "Aug",
                      "Sep",
                      "Oct",
                      "Nov",
                      "Dec",
                    ].map((m) => (
                      <span key={m}>{m}</span>
                    ))}
                  </div>

                </div>

              </div>

            </div>

            {/* HOSTEL OCCUPANCY */}
            <div className="mh-panel mh-occupancy">

              <div className="mh-panel-head">

                <h3>
                  <i className="fa-solid fa-chart-pie" />
                  Hostel Occupancy
                </h3>

                <button
                  type="button"
                  className="mh-select"
                >
                  All Hostels
                  <i className="fa-solid fa-chevron-down" />
                </button>

              </div>

              <div className="mh-occupancy-body">

                <div className="mh-donut">

                  <div>
                    <strong>75%</strong>
                    <span>Occupied</span>
                  </div>

                </div>

                <div className="mh-legend">

                  <p>
                    <span className="dot occupied" />
                    Occupied Rooms
                    <b>38</b>
                  </p>

                  <p>
                    <span className="dot available" />
                    Available Rooms
                    <b>12</b>
                  </p>

                  <p>
                    <span className="dot total" />
                    Total Rooms
                    <b>50</b>
                  </p>

                </div>

              </div>

            </div>

          </section>

          {/* =========================
              TABLES
          ========================= */}
          <section className="mh-tables-grid">

            {/* RECENT STUDENTS */}
            <div className="mh-panel">

              <div className="mh-panel-head">

                <h3>
                  <i className="fa-solid fa-user-group" />
                  Recent Students
                </h3>

                <button
                  type="button"
                  className="mh-view-all"
                  onClick={() =>
                    go(
                      "All Students",
                      "/admin-dashboard/all-students"
                    )
                  }
                >
                  View All
                </button>

              </div>

              <div className="mh-table-wrap">

                <table className="mh-table">

                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Name</th>
                      <th>CMS ID</th>
                      <th>Room</th>
                      <th>Hostel</th>
                      <th>Dept</th>
                      <th>Status</th>
                    </tr>
                  </thead>

                  <tbody>

                    {filteredStudents.map((s, i) => (
                      <tr key={s.cms}>

                        <td>{i + 1}</td>

                        <td className="strong">
                          {s.name}
                        </td>

                        <td>{s.cms}</td>

                        <td>{s.room}</td>

                        <td>{s.hostel}</td>

                        <td>{s.dept}</td>

                        <td>
                          <StatusBadge>
                            {s.status}
                          </StatusBadge>
                        </td>

                      </tr>
                    ))}

                  </tbody>

                </table>

              </div>

            </div>

            {/* RECENT COMPLAINTS */}
            <div className="mh-panel">

              <div className="mh-panel-head">

                <h3>
                  <i className="fa-solid fa-comments" />
                  Recent Complaints
                </h3>

                <button
                  type="button"
                  className="mh-view-all"
                  onClick={() =>
                    go(
                      "Complaints",
                      "/admin-dashboard/complaints"
                    )
                  }
                >
                  View All
                </button>

              </div>

              <div className="mh-table-wrap">

                <table className="mh-table complaint-table">

                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Title</th>
                      <th>Student</th>
                      <th>Date</th>
                      <th>Status</th>
                    </tr>
                  </thead>

                  <tbody>

                    {complaints.map((c, i) => (
                      <tr key={`${c[0]}-${c[1]}`}>

                        <td>{i + 1}</td>

                        <td className="strong">
                          {c[0]}
                        </td>

                        <td>{c[1]}</td>

                        <td>{c[2]}</td>

                        <td>
                          <StatusBadge>
                            {c[3]}
                          </StatusBadge>
                        </td>

                      </tr>
                    ))}

                  </tbody>

                </table>

              </div>

            </div>

          </section>

        </section>
      </main>
    </div>
  );
}