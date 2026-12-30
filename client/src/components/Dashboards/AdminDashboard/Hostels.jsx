import { useEffect, useState } from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { safeJson } from "../../../utils/storage";
import { getAllStudents } from "../../../utils";

function Hostels() {
  const [hostel, setHostel] = useState(safeJson("hostel"));
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const admin = safeJson("admin");

  useEffect(() => {
    const load = async () => {
      if (!admin?._id) {
        toast.error("Admin session is missing. Please login again.");
        setLoading(false);
        return;
      }
      try {
        const res = await fetch("http://localhost:3000/api/admin/get-hostel", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: admin._id }),
        });
        const data = await res.json();
        if (data.success && data.hostel) {
          setHostel(data.hostel);
          localStorage.setItem("hostel", JSON.stringify(data.hostel));
        }
        const studentData = await getAllStudents();
        if (studentData.success) setStudents(studentData.students || []);
      } catch {
        toast.error("Cannot connect to the backend.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [admin?._id]);

  return (
    <div className="hms-page">
      <div className="hms-page-head">
        <div>
          <span>PROPERTY</span>
          <h1>Hostels</h1>
          <p>Live hostel details fetched from the current admin account.</p>
        </div>
        <div className="hms-icon-3d"><i className="fa-solid fa-building" /></div>
      </div>

      {loading ? (
        <div className="hms-card hms-empty"><i className="fa-solid fa-spinner fa-spin" /> Loading hostel...</div>
      ) : !hostel?._id ? (
        <div className="hms-card hms-empty"><i className="fa-solid fa-building" /> No hostel linked to this admin.</div>
      ) : (
        <>
          <div className="hms-metric-row">
            <div className="hms-metric blue"><small>Rooms</small><strong>{hostel.rooms ?? "—"}</strong></div>
            <div className="hms-metric purple"><small>Capacity</small><strong>{hostel.capacity ?? "—"}</strong></div>
            <div className="hms-metric green"><small>Vacant</small><strong>{hostel.vacant ?? "—"}</strong></div>
            <div className="hms-metric orange"><small>Students</small><strong>{students.length}</strong></div>
          </div>
          <div className="hms-card" style={{ padding: 22 }}>
            <div className="profile-grid">
              <div className="profile-item"><small>HOSTEL NAME</small><b>{hostel.name}</b></div>
              <div className="profile-item"><small>LOCATION</small><b>{hostel.location || "—"}</b></div>
              <div className="profile-item"><small>ROOMS</small><b>{hostel.rooms ?? "—"}</b></div>
              <div className="profile-item"><small>CAPACITY</small><b>{hostel.capacity ?? "—"}</b></div>
            </div>
          </div>
        </>
      )}
      <ToastContainer position="top-right" autoClose={3000} theme="light" />
    </div>
  );
}

export default Hostels;
