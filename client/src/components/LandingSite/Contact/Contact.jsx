import { useState } from "react";
import emailjs from "@emailjs/browser";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { isEmail, required } from "../../../utils/validation";

function Contact() {
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const [errors, setErrors] = useState({});

  const handleSubmit = (event) => {
    event.preventDefault();
    const next = {};
    if (!isEmail(email)) next.email = "Enter a valid email address.";
    if (!required(subject)) next.subject = "Subject is required.";
    if (!required(message)) next.message = "Message is required.";
    setErrors(next);
    if (Object.keys(next).length) {
      toast.error("Please complete the contact form.");
      return;
    }

    setIsSending(true);
    emailjs
      .send("service_0efzx8m", "template_3ref3vd", { email, subject, message }, "Tew9A-B-c5W2S7CYH")
      .then(() => {
        setIsSending(false);
        setIsSent(true);
        toast.success("Message sent.");
      })
      .catch(() => {
        setIsSending(false);
        toast.error("Could not send the message.");
      });
  };

  return (
    <section className="hms-page" style={{ padding: "20px 24px 80px" }}>
      <div className="hms-page-head">
        <div>
          <span>SUPPORT</span>
          <h1>Contact Us</h1>
          <p>If you are facing any problem, let us know.</p>
        </div>
      </div>
      <form className="hms-card" style={{ padding: 24, maxWidth: 640, margin: "0 auto" }} onSubmit={handleSubmit} noValidate>
        <div className="register-field">
          <label>Your email *</label>
          <input type="email" name="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" className={errors.email ? "field-error" : ""} />
          {errors.email && <small className="register-error">{errors.email}</small>}
        </div>
        <div className="register-field" style={{ marginTop: 12 }}>
          <label>Subject *</label>
          <input name="subject" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="How can we help?" className={errors.subject ? "field-error" : ""} />
          {errors.subject && <small className="register-error">{errors.subject}</small>}
        </div>
        <div className="register-field" style={{ marginTop: 12 }}>
          <label>Message *</label>
          <textarea name="message" rows="6" value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Leave a comment..." className={errors.message ? "field-error" : ""} />
          {errors.message && <small className="register-error">{errors.message}</small>}
        </div>
        <button className="admin-submit-btn" type="submit" disabled={isSending || isSent} style={{ marginTop: 16 }}>
          {isSending ? "Sending..." : isSent ? "Sent!" : "Send message"}
        </button>
      </form>
      <ToastContainer position="top-right" autoClose={3000} theme="light" />
    </section>
  );
}

export { Contact };
