import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./ModernAdminDashboard.css";

const API = "http://localhost:3000/api";

function safeStorage(key) {
  try {
    return JSON.parse(localStorage.getItem(key) || "{}");
  } catch {
    return {};
  }
}

function StatCard({ icon, title, value, note, tone, onClick }) {
  return (
    <button className={`dashboard-stat ${tone}`} onClick={onClick} type="button">
      <span className="dashboard-stat-icon">
        <i className={`fa-solid ${icon}`} />
      </span>
      <span className="dashboard-stat-content">
        <small>{title}</small>
        <strong>{value}</strong>
        <em>{note}</em>
      </span>
      <span className="dashboard-stat-arrow">
        <i className="fa-solid fa-arrow-up-right-from-square" />
      </span>
    </button>
  );
}

function Status({ children }) {
  const value = String(children || "pending").toLowerCase().replaceAll(" ", "-");
  return <span className={`dashboard-status ${value}`}>{children}</span>;
}

export default function ModernAdminDashboard({ userName }) {
  const navigate = useNavigate();
  const admin = safeStorage("admin");
  const displayName = userName || admin?.name || "Admin";
  const [students, setStudents] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [messRequests, setMessRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const hostel = safeStorage("hostel");

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      setLoading(true);
      try {
        const hostelId = hostel?._id;
        const requests = [
          fetch(`${API}/student/get-all-students`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ hostel: hostelId }),
          }),
          fetch(`${API}/complaint/hostel`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ hostel: hostelId }),
          }),
          fetch(`${API}/suggestion/hostel`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ hostel: hostelId }),
          }),
          fetch(`${API}/messoff/list`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ hostel: hostelId }),
          }),
        ];

        const [studentsRes, complaintsRes, suggestionsRes, messRes] =
          await Promise.all(requests);

        const [studentsData, complaintsData, suggestionsData, messData] =
          await Promise.all([
            studentsRes.json(),
            complaintsRes.json(),
            suggestionsRes.json(),
            messRes.json(),
          ]);

        if (!mounted) return;
        if (studentsData?.success) setStudents(studentsData.students || []);
        if (complaintsData?.success) setComplaints(complaintsData.complaints || []);
        if (suggestionsData?.success) setSuggestions(suggestionsData.suggestions || []);
        if (messData?.success) setMessRequests(messData.list || []);
      } catch (error) {
        console.error("Dashboard loading error:", error);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    if (hostel?._id) load();
    else setLoading(false);

    return () => {
      mounted = false;
    };
  }, [hostel?._id]);

  const pendingComplaints = complaints.filter(
    (item) => String(item.status).toLowerCase() !== "resolved"
  ).length;

  const pendingSuggestions = suggestions.filter(
    (item) => String(item.status).toLowerCase() === "pending"
  ).length;

  const pendingMess = messRequests.filter(
    (item) => String(item.status).toLowerCase() === "pending"
  ).length;

  const recentStudents = useMemo(
    () => [...students].slice(-5).reverse(),
    [students]
  );

  const recentComplaints = useMemo(
    () => [...complaints].slice(-4).reverse(),
    [complaints]
  );

  const occupancy = Math.min(100, Math.round((students.length / Math.max(students.length + 2, 1)) * 100));

  return (
    <div className="dashboard-page">
      <section className="dashboard-hero">
        <div className="dashboard-hero-copy">
          <span className="dashboard-eyebrow">ADMIN CONTROL CENTER</span>
          <h1>
            Welcome back,
            <br />
            <b>{displayName}</b> <span>👋</span>
          </h1>
          <p>
            Monitor students, attendance, mess requests, complaints and hostel
            operations from one place.
          </p>
          <div className="dashboard-hero-actions">
            <button
              type="button"
              className="dashboard-primary-btn"
              onClick={() => navigate("/admin-dashboard/register-student")}
            >
              <i className="fa-solid fa-user-plus" /> Register Student
            </button>
            <button
              type="button"
              className="dashboard-light-btn"
              onClick={() => navigate("/admin-dashboard/all-students")}
            >
              <i className="fa-solid fa-users" /> View Students
            </button>
          </div>
        </div>

        <div className="dashboard-hero-art">
          <div className="dashboard-orb orb-one" />
          <div className="dashboard-orb orb-two" />
          <div className="dashboard-building">
            <i className="fa-solid fa-building-columns" />
            <strong>SMART<br />HOSTEL</strong>
            <span>Management System</span>
          </div>
        </div>
      </section>

      <section className="dashboard-stats">
        <StatCard
          icon="fa-users"
          title="Total Students"
          value={loading ? "..." : students.length}
          note="Open student records"
          tone="blue"
          onClick={() => navigate("/admin-dashboard/all-students")}
        />
        <StatCard
          icon="fa-comments"
          title="Open Complaints"
          value={loading ? "..." : pendingComplaints}
          note="Review complaints"
          tone="purple"
          onClick={() => navigate("/admin-dashboard/complaints")}
        />
        <StatCard
          icon="fa-lightbulb"
          title="Pending Suggestions"
          value={loading ? "..." : pendingSuggestions}
          note="Review suggestions"
          tone="orange"
          onClick={() => navigate("/admin-dashboard/suggestions")}
        />
        <StatCard
          icon="fa-utensils"
          title="Mess Requests"
          value={loading ? "..." : pendingMess}
          note="Process mess off"
          tone="green"
          onClick={() => navigate("/admin-dashboard/mess")}
        />
      </section>

      <section className="dashboard-grid">
        <div className="dashboard-panel dashboard-chart-panel">
          <div className="dashboard-panel-head">
            <div>
              <span>OVERVIEW</span>
              <h2>Student & Hostel Activity</h2>
            </div>
            <span className="dashboard-live">
              <i /> Live Data
            </span>
          </div>

          <div className="dashboard-bars">
            {[
              ["Students", students.length, "blue"],
              ["Complaints", complaints.length, "purple"],
              ["Suggestions", suggestions.length, "orange"],
              ["Mess Off", messRequests.length, "green"],
            ].map(([label, value, tone]) => {
              const max = Math.max(students.length, complaints.length, suggestions.length, messRequests.length, 1);
              const height = Math.max(12, (value / max) * 100);
              return (
                <div className="dashboard-bar-column" key={label}>
                  <strong>{value}</strong>
                  <div className={`dashboard-bar ${tone}`} style={{ height: `${height}%` }} />
                  <small>{label}</small>
                </div>
              );
            })}
          </div>
        </div>

        <div className="dashboard-panel dashboard-occupancy">
          <div className="dashboard-panel-head">
            <div>
              <span>HOSTEL STATUS</span>
              <h2>Occupancy Overview</h2>
            </div>
            <i className="fa-solid fa-building" />
          </div>
          <div className="dashboard-donut" style={{ "--progress": `${occupancy}%` }}>
            <div>
              <strong>{occupancy}%</strong>
              <span>Occupied</span>
            </div>
          </div>
          <div className="dashboard-occupancy-row">
            <span><i className="dot blue" /> Registered Students</span>
            <b>{students.length}</b>
          </div>
          <div className="dashboard-occupancy-row">
            <span><i className="dot green" /> Active Hostel</span>
            <b>{hostel?.name ? "Yes" : "—"}</b>
          </div>
        </div>
      </section>

      <section className="dashboard-grid tables">
        <div className="dashboard-panel">
          <div className="dashboard-panel-head">
            <div>
              <span>STUDENT MANAGEMENT</span>
              <h2>Recent Students</h2>
            </div>
            <button type="button" onClick={() => navigate("/admin-dashboard/all-students")}>
              View All <i className="fa-solid fa-arrow-right" />
            </button>
          </div>

          <div className="dashboard-table-wrap">
            <table className="dashboard-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>CMS</th>
                  <th>Room</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentStudents.length ? (
                  recentStudents.map((student) => (
                    <tr key={student._id || student.cms_id}>
                      <td>
                        <strong>{student.name}</strong>
                        <small>{student.dept || "Student"}</small>
                      </td>
                      <td>{student.cms_id}</td>
                      <td>{student.room_no}</td>
                      <td><Status>Active</Status></td>
                    </tr>
                  ))
                ) : (
                  <tr><td colSpan="4" className="dashboard-empty">No students found.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="dashboard-panel">
          <div className="dashboard-panel-head">
            <div>
              <span>SUPPORT</span>
              <h2>Recent Complaints</h2>
            </div>
            <button type="button" onClick={() => navigate("/admin-dashboard/complaints")}>
              View All <i className="fa-solid fa-arrow-right" />
            </button>
          </div>

          <div className="dashboard-activity-list">
            {recentComplaints.length ? (
              recentComplaints.map((item) => (
                <div className="dashboard-activity" key={item._id}>
                  <div className="dashboard-activity-icon">
                    <i className="fa-solid fa-message" />
                  </div>
                  <div>
                    <strong>{item.title || item.type || "Complaint"}</strong>
                    <span>{item.student?.name || "Student"}</span>
                  </div>
                  <Status>{item.status || "Pending"}</Status>
                </div>
              ))
            ) : (
              <div className="dashboard-empty">No complaints found.</div>
            )}
          </div>
        </div>
      </section>

      <section className="dashboard-quick-actions">
        <button onClick={() => navigate("/admin-dashboard/attendance")} type="button">
          <i className="fa-solid fa-calendar-check" />
          <span>Mark Attendance</span>
          <small>Manage daily records</small>
        </button>
        <button onClick={() => navigate("/admin-dashboard/mess")} type="button">
          <i className="fa-solid fa-utensils" />
          <span>Mess Off</span>
          <small>{pendingMess} pending requests</small>
        </button>
        <button onClick={() => navigate("/admin-dashboard/invoices")} type="button">
          <i className="fa-solid fa-file-invoice-dollar" />
          <span>Invoices</span>
          <small>Generate & approve</small>
        </button>
        <button onClick={() => navigate("/admin-dashboard/settings")} type="button">
          <i className="fa-solid fa-gear" />
          <span>Settings</span>
          <small>Account security</small>
        </button>
      </section>
    </div>
  );
}
