
import { useState } from "react";
import { Loader } from "../Common/Loader";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { apiErrorMessage } from "../../../utils/validation";

const API = "http://localhost:3000/api";

const initialForm = {
  name: "",
  cms_id: "",
  room_no: "",
  batch: "",
  dept: "",
  course: "",
  email: "",
  father_name: "",
  contact: "",
  address: "",
  dob: "",
  cnic: "",
  password: "",
};

function Field({
  label,
  name,
  value,
  onChange,
  type = "text",
  placeholder,
  error,
}) {
  return (
    <div className="register-field">
      <label htmlFor={name}>{label}</label>
      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete="off"
        className={error ? "field-error" : ""}
      />
      {error && (
        <small className="register-error">
          <i className="fa-solid fa-circle-exclamation" /> {error}
        </small>
      )}
    </div>
  );
}

function RegisterStudent() {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const hostel = (() => {
    try {
      return JSON.parse(localStorage.getItem("hostel") || "{}");
    } catch (error) {
      console.error("Hostel data error:", error);
      return {};
    }
  })();

  const update = (e) => {
    const { name, value } = e.target;

    setForm((old) => ({
      ...old,
      [name]: value,
    }));

    setErrors((old) => ({
      ...old,
      [name]: "",
    }));
  };

  const validate = () => {
    const e = {};
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const digits = (v) => String(v || "").replace(/\D/g, "");

    if (!form.name.trim()) {
      e.name = "Student name is required.";
    }

    if (!/^\d{6,}$/.test(form.cms_id.trim())) {
      e.cms_id = "CMS ID must contain at least 6 digits.";
    }

    if (!form.room_no.trim()) {
      e.room_no = "Room number is required.";
    }

    if (!/^\d{4}$/.test(form.batch.trim())) {
      e.batch = "Batch must be a 4-digit year.";
    }

    if (!form.dept.trim()) {
      e.dept = "Department is required.";
    }

    if (!form.course.trim()) {
      e.course = "Course is required.";
    }

    if (!emailPattern.test(form.email.trim())) {
      e.email = "Enter a valid email address.";
    }

    if (!form.father_name.trim()) {
      e.father_name = "Father name is required.";
    }

    if (digits(form.contact).length !== 11) {
      e.contact = "Contact number must contain 11 digits.";
    }

    if (!form.address.trim()) {
      e.address = "Address is required.";
    }

    if (!form.dob) {
      e.dob = "Date of birth is required.";
    }

    if (digits(form.cnic).length !== 13) {
      e.cnic = "CNIC must contain 13 digits.";
    }

    if (!hostel?._id && !hostel?.name) {
      e.hostel = "Hostel information missing. Please login again.";
    }

    if (form.password.length < 8) {
      e.password = "Password must contain at least 8 characters.";
    }

    setErrors(e);

    if (Object.keys(e).length > 0) {
      toast.error("Please correct the highlighted fields.");
      return false;
    }

    return true;
  };

  const registerStudent = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (loading) {
      return;
    }

    if (!validate()) {
      return;
    }

    setLoading(true);

    try {
      const payload = {
        name: form.name.trim(),
        cms_id: form.cms_id.trim(),
        room_no: form.room_no.trim(),
        batch: form.batch.trim(),
        dept: form.dept.trim(),
        course: form.course.trim(),
        email: form.email.trim().toLowerCase(),
        father_name: form.father_name.trim(),
        contact: String(form.contact).replace(/\D/g, ""),
        address: form.address.trim(),
        dob: form.dob,
        cnic: String(form.cnic).replace(/\D/g, ""),
        password: form.password,
        hostel: hostel.name || hostel._id,
      };

      const response = await fetch(`${API}/student/register-student`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const raw = await response.text();
      let data = {};
      if (raw) {
        try {
          data = JSON.parse(raw);
        } catch {
          toast.error("Backend returned an invalid response. Student was not saved.");
          return;
        }
      }

      if (!response.ok || !data.success) {
        toast.error(apiErrorMessage(data, "Student registration failed."));
        return;
      }

      toast.success("Student registered successfully.");
      setForm(initialForm);
      setErrors({});
    } catch (error) {
      console.error("Registration error:", error);
      toast.error("Cannot connect to backend. Check whether the server is running.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-form-page">

      <div className="admin-form-heading">
        <div>
          <span>STUDENT MANAGEMENT</span>
          <h1>Register New Student</h1>
          <p>
            Create a complete student profile and assign the hostel room.
          </p>
        </div>

        <div className="admin-form-heading-icon">
          <i className="fa-solid fa-user-plus" />
        </div>
      </div>

      <form
        className="admin-modern-form"
        onSubmit={registerStudent}
        noValidate
      >

        {/* PERSONAL INFORMATION */}
        <div className="admin-form-section">

          <div className="admin-form-section-title">
            <span>01</span>
            <div>
              <b>Personal Information</b>
              <small>Basic student details</small>
            </div>
          </div>

          <div className="admin-form-grid">

            <Field
              label="Student Name *"
              name="name"
              value={form.name}
              onChange={update}
              placeholder="Enter full name"
              error={errors.name}
            />

            <Field
              label="CMS ID *"
              name="cms_id"
              value={form.cms_id}
              onChange={update}
              placeholder="e.g. 366885"
              error={errors.cms_id}
            />

            <Field
              label="Date of Birth *"
              name="dob"
              value={form.dob}
              onChange={update}
              type="date"
              error={errors.dob}
            />

            <Field
              label="CNIC *"
              name="cnic"
              value={form.cnic}
              onChange={update}
              placeholder="13 digit CNIC"
              error={errors.cnic}
            />

            <Field
              label="Father Name *"
              name="father_name"
              value={form.father_name}
              onChange={update}
              placeholder="Enter father name"
              error={errors.father_name}
            />

            <Field
              label="Contact *"
              name="contact"
              value={form.contact}
              onChange={update}
              placeholder="11 digit contact number"
              error={errors.contact}
            />

            <Field
              label="Email *"
              name="email"
              value={form.email}
              onChange={update}
              type="email"
              placeholder="student@example.com"
              error={errors.email}
            />

          </div>

          <div className="register-field full">
            <label htmlFor="address">Address *</label>

            <textarea
              id="address"
              name="address"
              value={form.address}
              onChange={update}
              placeholder="Enter complete address"
              className={errors.address ? "field-error" : ""}
            />

            {errors.address && (
              <small className="register-error">
                {errors.address}
              </small>
            )}
          </div>

        </div>

        {/* ACADEMIC AND HOSTEL INFORMATION */}
        <div className="admin-form-section">

          <div className="admin-form-section-title">
            <span>02</span>
            <div>
              <b>Academic & Hostel Information</b>
              <small>Course, room and hostel details</small>
            </div>
          </div>

          <div className="admin-form-grid">

            <Field
              label="Room Number *"
              name="room_no"
              value={form.room_no}
              onChange={update}
              placeholder="e.g. 317"
              error={errors.room_no}
            />

            <div className="register-field">
              <label>Hostel</label>

              <input
                value={hostel?.name || "Current Hostel"}
                disabled
              />

              {errors.hostel && (
                <small className="register-error">
                  {errors.hostel}
                </small>
              )}
            </div>

            <Field
              label="Department *"
              name="dept"
              value={form.dept}
              onChange={update}
              placeholder="e.g. BCA / CS"
              error={errors.dept}
            />

            <Field
              label="Course *"
              name="course"
              value={form.course}
              onChange={update}
              placeholder="e.g. BCA"
              error={errors.course}
            />

            <Field
              label="Batch *"
              name="batch"
              value={form.batch}
              onChange={update}
              placeholder="e.g. 2026"
              error={errors.batch}
            />

          </div>
        </div>

        {/* ACCOUNT SECURITY */}
        <div className="admin-form-section">

          <div className="admin-form-section-title">
            <span>03</span>
            <div>
              <b>Account Security</b>
              <small>Student login password</small>
            </div>
          </div>

          <div className="admin-form-grid one">

            <Field
              label="Password *"
              name="password"
              value={form.password}
              onChange={update}
              type="password"
              placeholder="Minimum 8 characters"
              error={errors.password}
            />

          </div>
        </div>

        {/* REGISTER BUTTON */}
        <div className="admin-form-footer">

          <span>
            <i className="fa-solid fa-shield-halved" />
            Data will be validated before submission.
          </span>

          <button
            className="admin-submit-btn"
            type="submit"
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader />
                Registering...
              </>
            ) : (
              <>
                <i className="fa-solid fa-user-plus" />
                Register Student
              </>
            )}
          </button>

        </div>

      </form>

      <ToastContainer
        position="top-right"
        autoClose={3000}
        theme="light"
      />

    </div>
  );
}

export default RegisterStudent;
