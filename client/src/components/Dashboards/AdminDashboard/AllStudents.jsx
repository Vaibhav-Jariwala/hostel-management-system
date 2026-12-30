import { useEffect, useState } from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { getAllStudents } from "../../../utils";
import { ConfirmModal } from "../Common/ConfirmModal";
import { apiErrorMessage } from "../../../utils/validation";
import { safeJson } from "../../../utils/storage";

function AllStudents() {
  const [allStudents, setAllStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [pendingDelete, setPendingDelete] = useState(null);

  const refresh = async () => {
    setLoading(true);
    try {
      const data = await getAllStudents();
      if (data.success) setAllStudents(data.students || []);
      else toast.error(apiErrorMessage(data, "Could not load students."));
    } catch {
      toast.error("Cannot connect to the backend.");
    } finally {
      setLoading(false);
    }
  };

  const getCSV = async () => {
    const hostel = safeJson("hostel");
    if (!hostel?._id) {
      toast.error("Hostel session is missing. Please login again.");
      return;
    }
    try {
      const res = await fetch("http://localhost:3000/api/student/csv", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hostel: hostel._id }),
      });
      const data = await res.json();
      if (data.success) {
        const link = document.createElement("a");
        link.href = "data:text/csv;charset=utf-8," + encodeURIComponent(data.csv);
        link.download = "students.csv";
        link.click();
        toast.success("CSV downloaded successfully.");
      } else {
        toast.error(apiErrorMessage(data, "CSV download failed."));
      }
    } catch {
      toast.error("Cannot connect to the backend.");
    }
  };

  const deleteStudent = async () => {
    if (!pendingDelete?._id) return;
    try {
      const res = await fetch("http://localhost:3000/api/student/delete-student", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: pendingDelete._id }),
      });
      const data = await res.json();
      if (data.success) {
        setAllStudents((list) => list.filter((student) => student._id !== pendingDelete._id));
        toast.success("Student deleted successfully.");
      } else {
        toast.error(apiErrorMessage(data, "Could not delete student."));
      }
    } catch {
      toast.error("Cannot connect to the backend.");
    } finally {
      setPendingDelete(null);
    }
  };

  useEffect(() => {
    refresh();
  }, []);

  const filtered = allStudents.filter((student) => {
    const haystack = `${student.name} ${student.cms_id} ${student.room_no} ${student.email}`.toLowerCase();
    return haystack.includes(query.toLowerCase());
  });

  return (
    <div className="hms-page">
      <div className="hms-page-head">
        <div>
          <span>STUDENT RECORDS</span>
          <h1>All Students</h1>
          <p>View, search and manage registered hostel students.</p>
        </div>
        <div className="hms-icon-3d"><i className="fa-solid fa-users" /></div>
      </div>

      <div className="hms-metric-row">
        <div className="hms-metric blue"><small>Total Students</small><strong>{allStudents.length}</strong></div>
        <div className="hms-metric green"><small>Visible Results</small><strong>{filtered.length}</strong></div>
      </div>

      <div className="hms-card" style={{ padding: 18 }}>
        <div className="hms-toolbar" style={{ marginBottom: 16 }}>
          <label className="hms-search">
            <i className="fa-solid fa-magnifying-glass" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search name, CMS ID or room" />
          </label>
          <button type="button" className="hms-btn primary" onClick={getCSV}>
            <i className="fa-solid fa-download" /> Download CSV
          </button>
        </div>

        {loading ? (
          <div className="hms-empty"><i className="fa-solid fa-spinner fa-spin" /> Loading students...</div>
        ) : filtered.length === 0 ? (
          <div className="hms-empty"><i className="fa-solid fa-user-slash" /> No students found.</div>
        ) : (
          <div className="hms-table-wrap">
            <table className="hms-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>CMS ID</th>
                  <th>Room</th>
                  <th>Contact</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((student) => (
                  <tr key={student._id}>
                    <td>
                      <strong>{student.name}</strong>
                      <small>{student.email}</small>
                    </td>
                    <td>{student.cms_id}</td>
                    <td>{student.room_no}</td>
                    <td>{student.contact}</td>
                    <td><span className="hms-badge">Active</span></td>
                    <td>
                      <button
                        type="button"
                        className="hms-icon-action danger"
                        title="Delete student"
                        onClick={() => setPendingDelete(student)}
                      >
                        <i className="fa-solid fa-trash" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmModal
        open={Boolean(pendingDelete)}
        title="Delete student"
        message={`Remove ${pendingDelete?.name || "this student"} from the hostel records? This cannot be undone.`}
        confirmLabel="Delete"
        danger
        onCancel={() => setPendingDelete(null)}
        onConfirm={deleteStudent}
      />
      <ToastContainer position="top-right" autoClose={3000} theme="light" />
    </div>
  );
}

export default AllStudents;
