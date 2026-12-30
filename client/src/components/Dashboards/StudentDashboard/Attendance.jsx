import { useEffect, useState } from "react";
import { Doughnut } from "react-chartjs-2";
import "chart.js/auto";
import { safeJson } from "../../../utils/storage";

function Attendance() {
  const [totalDays, setTotalDays] = useState(0);
  const [daysOff, setDaysOff] = useState(0);
  const [thisWeek, setThisWeek] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const getAttendance = async () => {
      const student = safeJson("student");
      if (!student?._id) {
        setLoading(false);
        return;
      }
      const res = await fetch("http://localhost:3000/api/attendance/get", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ student: student._id }),
      });
      const data = await res.json();
      if (data.success) {
        let off = 0;
        const week = [];
        (data.attendance || []).forEach((day) => {
          if (day.status === "absent") off += 1;
          if (new Date(day.date) >= new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)) {
            week.push({
              weekdate: new Date(day.date).toLocaleDateString("en-US", {
                day: "numeric",
                month: "long",
                year: "numeric",
              }),
              weekday: new Date(day.date).toLocaleDateString("en-PK", { weekday: "long" }),
              present: day.status === "present",
            });
          }
        });
        setDaysOff(off);
        setThisWeek(week);
        setTotalDays((data.attendance || []).length);
      }
      setLoading(false);
    };
    getAttendance();
  }, []);

  return (
    <div className="hms-page">
      <div className="hms-page-head">
        <div>
          <span>RECORDS</span>
          <h1>Attendance</h1>
          <p>Your marked hostel attendance from the live database.</p>
        </div>
        <div className="hms-icon-3d"><i className="fa-solid fa-calendar-check" /></div>
      </div>
      <div className="hms-metric-row">
        <div className="hms-metric blue"><small>Total Days</small><strong>{totalDays}</strong></div>
        <div className="hms-metric green"><small>Present</small><strong>{totalDays - daysOff}</strong></div>
        <div className="hms-metric orange"><small>Absent</small><strong>{daysOff}</strong></div>
      </div>
      <div className="hms-split">
        <div className="hms-card hms-chart-box">
          <Doughnut
            data={{
              labels: ["Days off", "Days present"],
              datasets: [{
                data: [daysOff, Math.max(totalDays - daysOff, 0)],
                backgroundColor: ["#f59e0b", "#2563eb"],
                borderWidth: 0,
              }],
            }}
            options={{ plugins: { legend: { position: "bottom" } } }}
          />
        </div>
        <div className="hms-card">
          <div className="dashboard-panel-head"><div><span>THIS WEEK</span><h2>Recent Marks</h2></div></div>
          {loading ? (
            <div className="hms-empty"><i className="fa-solid fa-spinner fa-spin" /> Loading...</div>
          ) : thisWeek.length === 0 ? (
            <div className="hms-empty"><i className="fa-solid fa-calendar" /> No attendance this week.</div>
          ) : (
            <div className="hms-list">
              {thisWeek.map((day) => (
                <div className="hms-list-item" key={day.weekdate}>
                  <div>
                    <strong>{day.weekday}</strong>
                    <span>{day.weekdate}</span>
                  </div>
                  <span className={`hms-badge ${day.present ? "present" : "absent"}`}>
                    {day.present ? "Present" : "Absent"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Attendance;
