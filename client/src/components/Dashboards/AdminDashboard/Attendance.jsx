import { useEffect, useState } from "react";
import { Doughnut } from "react-chartjs-2";
import "chart.js/auto";
import { getAllStudents } from "../../../utils";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { safeJson } from "../../../utils/storage";

function Attendance() {
  const [unmarkedStudents, setUnmarkedStudents] = useState([]);
  const [markedStudents, setMarkedStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [present, setPresent] = useState(0);

  const getALL = async () => {
    const hostel = safeJson("hostel");
    if (!hostel?._id) {
      toast.error("Hostel session is missing. Please login again.");
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const marked = await fetch("http://localhost:3000/api/attendance/getHostelAttendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hostel: hostel._id }),
      });
      const markedData = await marked.json();
      const markedList = (markedData.attendance || []).map((record) => ({
        id: record.student._id,
        cms: record.student.cms_id,
        name: record.student.name,
        room: record.student.room_no,
        attendance: record.status === "present",
      }));
      setMarkedStudents(markedList);
      setPresent(markedList.filter((student) => student.attendance).length);

      const data = await getAllStudents();
      const unmarked = (data.students || [])
        .filter((student) => !markedList.find((item) => item.id === student._id))
        .map((student) => ({
          id: student._id,
          cms: student.cms_id,
          name: student.name,
          room: student.room_no,
          attendance: undefined,
        }));
      setUnmarkedStudents(unmarked);
    } catch {
      toast.error("Cannot connect to the backend.");
    } finally {
      setLoading(false);
    }
  };

  const markAttendance = async (id, isPresent) => {
    const response = await fetch("http://localhost:3000/api/attendance/mark", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ student: id, status: isPresent ? "present" : "absent" }),
    });
    const data = await response.json();
    if (data.success) {
      toast.success("Attendance marked successfully.");
      const student = unmarkedStudents.find((item) => item.id === id);
      if (!student) return;
      student.attendance = isPresent;
      setUnmarkedStudents(unmarkedStudents.filter((item) => item.attendance === undefined));
      setMarkedStudents((list) => list.concat(student));
      if (isPresent) setPresent((value) => value + 1);
    } else {
      toast.error("Could not mark attendance.");
    }
  };

  useEffect(() => {
    getALL();
  }, []);

  const date = new Date().toLocaleDateString("en-US", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="hms-page">
      <div className="hms-page-head">
        <div>
          <span>DAILY OPERATIONS</span>
          <h1>Attendance</h1>
          <p>Mark present and absent students for {date}.</p>
        </div>
        <div className="hms-icon-3d"><i className="fa-solid fa-calendar-check" /></div>
      </div>

      <div className="hms-metric-row">
        <div className="hms-metric green"><small>Present</small><strong>{present}</strong></div>
        <div className="hms-metric orange"><small>Absent</small><strong>{markedStudents.length - present}</strong></div>
        <div className="hms-metric purple"><small>Unmarked</small><strong>{unmarkedStudents.length}</strong></div>
      </div>

      <div className="hms-split">
        <div className="hms-card hms-chart-box">
          <Doughnut
            data={{
              labels: ["Present", "Absentees", "Unmarked"],
              datasets: [{
                data: [present, markedStudents.length - present, unmarkedStudents.length],
                backgroundColor: ["#10b981", "#f59e0b", "#94a3b8"],
                borderWidth: 0,
                hoverOffset: 8,
              }],
            }}
            options={{ plugins: { legend: { position: "bottom" } } }}
          />
        </div>
        <div className="hms-card">
          <div className="dashboard-panel-head">
            <div>
              <span>PENDING</span>
              <h2>Unmarked Students</h2>
            </div>
          </div>
          {loading ? (
            <div className="hms-empty"><i className="fa-solid fa-spinner fa-spin" /> Loading attendance...</div>
          ) : unmarkedStudents.length === 0 ? (
            <div className="hms-empty"><i className="fa-solid fa-circle-check" /> All students are marked.</div>
          ) : (
            <div className="hms-list">
              {unmarkedStudents.map((student) => (
                <div className="hms-list-item" key={student.id}>
                  <div className="dashboard-activity-icon"><i className="fa-solid fa-user" /></div>
                  <div>
                    <strong>{student.name}</strong>
                    <span>{student.cms} · Room {student.room}</span>
                  </div>
                  <button type="button" className="hms-icon-action success" onClick={() => markAttendance(student.id, true)} title="Present">
                    <i className="fa-solid fa-check" />
                  </button>
                  <button type="button" className="hms-icon-action danger" onClick={() => markAttendance(student.id, false)} title="Absent">
                    <i className="fa-solid fa-xmark" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      <ToastContainer position="top-right" autoClose={2500} theme="light" />
    </div>
  );
}

export default Attendance;
