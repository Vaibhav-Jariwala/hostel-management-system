import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Doughnut } from "react-chartjs-2";
import "chart.js/auto";
import { safeJson } from "../../../utils/storage";

function Home() {
  const navigate = useNavigate();
  const student = safeJson("student");
  const [invoiceList, setInvoiceList] = useState([]);
  const [daysOff, setDaysOff] = useState(0);
  const [loading, setLoading] = useState(true);
  const totalDays = new Date().getDate();

  useEffect(() => {
    const load = async () => {
      if (!student?._id) {
        setLoading(false);
        return;
      }
      try {
        const [invoiceRes, attendanceRes] = await Promise.all([
          fetch("http://localhost:3000/api/invoice/student", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ student: student._id }),
          }),
          fetch("http://localhost:3000/api/attendance/get", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ student: student._id }),
          }),
        ]);
        const invoiceData = await invoiceRes.json();
        const attendanceData = await attendanceRes.json();
        if (invoiceData.success) {
          const list = (invoiceData.invoices || [])
            .filter((invoice) => String(invoice.status).toLowerCase() === "pending")
            .map((invoice) => ({
              title: invoice.title,
              amount: "Rs. " + invoice.amount,
              status: invoice.status,
              date: new Date(invoice.date).toLocaleDateString("en-US", {
                day: "numeric",
                month: "long",
                year: "numeric",
              }),
            }));
          setInvoiceList(list);
        }
        if (attendanceData.success) {
          setDaysOff((attendanceData.attendance || []).filter((day) => day.status === "absent").length);
        }
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [student?._id]);

  return (
    <div className="dashboard-page">
      <section className="dashboard-hero">
        <div className="dashboard-hero-copy">
          <span className="dashboard-eyebrow">STUDENT PORTAL</span>
          <h1>
            Welcome back,
            <br />
            <b>{student?.name || "Student"}</b>
          </h1>
          <p>Track attendance, invoices, mess-off requests and hostel services in one place.</p>
          <div className="dashboard-hero-actions">
            <button type="button" className="dashboard-primary-btn" onClick={() => navigate("/student-dashboard/profile")}>
              <i className="fa-solid fa-id-card" /> View Profile
            </button>
            <button type="button" className="dashboard-light-btn" onClick={() => navigate("/student-dashboard/invoices")}>
              <i className="fa-solid fa-file-invoice-dollar" /> Invoices
            </button>
          </div>
        </div>
        <div className="dashboard-hero-art">
          <div className="dashboard-building">
            <i className="fa-solid fa-user-graduate" />
            <strong>ROOM<br />{student?.room_no || "—"}</strong>
            <span>CMS {student?.cms_id || "—"}</span>
          </div>
        </div>
      </section>

      <section className="dashboard-stats">
        <button className="dashboard-stat blue" type="button" onClick={() => navigate("/student-dashboard/attendance")}>
          <span className="dashboard-stat-icon"><i className="fa-solid fa-calendar-check" /></span>
          <span className="dashboard-stat-content">
            <small>Days Off</small>
            <strong>{loading ? "..." : daysOff}</strong>
            <em>Open attendance</em>
          </span>
        </button>
        <button className="dashboard-stat orange" type="button" onClick={() => navigate("/student-dashboard/invoices")}>
          <span className="dashboard-stat-icon"><i className="fa-solid fa-receipt" /></span>
          <span className="dashboard-stat-content">
            <small>Unpaid Invoices</small>
            <strong>{loading ? "..." : invoiceList.length}</strong>
            <em>Review billing</em>
          </span>
        </button>
        <button className="dashboard-stat purple" type="button" onClick={() => navigate("/student-dashboard/complaints")}>
          <span className="dashboard-stat-icon"><i className="fa-solid fa-message" /></span>
          <span className="dashboard-stat-content">
            <small>Support</small>
            <strong>Help</strong>
            <em>File a complaint</em>
          </span>
        </button>
        <button className="dashboard-stat green" type="button" onClick={() => navigate("/student-dashboard/mess")}>
          <span className="dashboard-stat-icon"><i className="fa-solid fa-utensils" /></span>
          <span className="dashboard-stat-content">
            <small>Mess</small>
            <strong>Off</strong>
            <em>Request leave</em>
          </span>
        </button>
      </section>

      <section className="dashboard-grid tables">
        <div className="dashboard-panel">
          <div className="dashboard-panel-head">
            <div>
              <span>BILLING</span>
              <h2>Unpaid Invoices</h2>
            </div>
          </div>
          {invoiceList.length === 0 ? (
            <div className="hms-empty"><i className="fa-solid fa-circle-check" /> No unpaid invoices.</div>
          ) : (
            <div className="hms-list">
              {invoiceList.map((invoice, index) => (
                <div className="hms-list-item" key={`${invoice.title}-${index}`}>
                  <div className="dashboard-activity-icon"><i className="fa-solid fa-file-invoice" /></div>
                  <div>
                    <strong>{invoice.title}</strong>
                    <span>{invoice.date}</span>
                  </div>
                  <span className="hms-badge pending">{invoice.amount}</span>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="dashboard-panel hms-chart-box">
          <Doughnut
            data={{
              labels: ["Days off", "Days present"],
              datasets: [{
                data: [daysOff, Math.max(totalDays - daysOff, 0)],
                backgroundColor: ["#f59e0b", "#2563eb"],
                borderWidth: 0,
                hoverOffset: 8,
              }],
            }}
            options={{ plugins: { legend: { position: "bottom" } } }}
          />
        </div>
      </section>
    </div>
  );
}

export default Home;
