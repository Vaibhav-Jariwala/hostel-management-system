import { useEffect, useState } from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { ConfirmModal } from "../Common/ConfirmModal";
import { apiErrorMessage } from "../../../utils/validation";
import { safeJson } from "../../../utils/storage";

function Invoices() {
  const [allInvoices, setAllInvoices] = useState([]);
  const [pendingInvoices, setPendingInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pendingApprove, setPendingApprove] = useState(null);

  const getInvoices = async () => {
    const hostel = safeJson("hostel");
    if (!hostel?._id) {
      toast.error("Hostel session is missing. Please login again.");
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("http://localhost:3000/api/invoice/getbyid", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hostel: hostel._id }),
      });
      const data = await res.json();
      if (data.success) {
        setAllInvoices(data.invoices || []);
        setPendingInvoices((data.invoices || []).filter((invoice) => invoice.status === "pending"));
      } else {
        toast.error(apiErrorMessage(data, "Could not load invoices."));
      }
    } catch {
      toast.error("Cannot connect to the backend.");
    } finally {
      setLoading(false);
    }
  };

  const genInvoices = async () => {
    const hostel = safeJson("hostel");
    try {
      const res = await fetch("http://localhost:3000/api/invoice/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hostel: hostel._id }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success("Invoices generated successfully.");
        getInvoices();
      } else {
        toast.error(apiErrorMessage(data, "Could not generate invoices."));
      }
    } catch {
      toast.error("Cannot connect to the backend.");
    }
  };

  const approveInvoice = async () => {
    if (!pendingApprove?.student?._id) return;
    try {
      const res = await fetch("http://localhost:3000/api/invoice/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ student: pendingApprove.student._id, status: "approved" }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success("Invoice approved successfully.");
        getInvoices();
      } else {
        toast.error("Something went wrong.");
      }
    } catch {
      toast.error("Cannot connect to the backend.");
    } finally {
      setPendingApprove(null);
    }
  };

  useEffect(() => {
    getInvoices();
  }, []);

  return (
    <div className="hms-page">
      <div className="hms-page-head">
        <div>
          <span>BILLING</span>
          <h1>Invoices</h1>
          <p>Generate hostel invoices and approve pending payments.</p>
        </div>
        <button type="button" className="hms-btn primary" onClick={genInvoices}>
          <i className="fa-solid fa-file-invoice-dollar" /> Generate Invoices
        </button>
      </div>

      <div className="hms-metric-row">
        <div className="hms-metric blue"><small>Total</small><strong>{allInvoices.length}</strong></div>
        <div className="hms-metric orange"><small>Pending</small><strong>{pendingInvoices.length}</strong></div>
      </div>

      <div className="hms-card">
        <div className="dashboard-panel-head">
          <div>
            <span>PAYMENTS</span>
            <h2>Pending Invoices</h2>
          </div>
        </div>
        {loading ? (
          <div className="hms-empty"><i className="fa-solid fa-spinner fa-spin" /> Loading invoices...</div>
        ) : pendingInvoices.length === 0 ? (
          <div className="hms-empty"><i className="fa-solid fa-receipt" /> No pending invoices.</div>
        ) : (
          <div className="hms-table-wrap">
            <table className="hms-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Room</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {pendingInvoices.map((invoice) => (
                  <tr key={invoice._id || invoice.id || invoice.student?._id}>
                    <td><strong>{invoice.student?.name}</strong></td>
                    <td>{invoice.student?.room_no}</td>
                    <td>Rs. {invoice.amount}</td>
                    <td><span className="hms-badge pending">{invoice.status}</span></td>
                    <td>
                      <button type="button" className="hms-btn success" onClick={() => setPendingApprove(invoice)}>
                        Approve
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
        open={Boolean(pendingApprove)}
        title="Approve payment"
        message={`Mark invoice for ${pendingApprove?.student?.name || "this student"} as approved?`}
        confirmLabel="Approve"
        onCancel={() => setPendingApprove(null)}
        onConfirm={approveInvoice}
      />
      <ToastContainer position="top-right" autoClose={3000} theme="light" />
    </div>
  );
}

export default Invoices;
