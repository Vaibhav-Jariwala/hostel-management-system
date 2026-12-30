import { useEffect, useState } from "react";
import { safeJson } from "../../../utils/storage";

function Invoices() {
  const [invoiceList, setInvoiceList] = useState([]);
  const [totalInvoices, setTotalInvoices] = useState(0);
  const [pendingInvoices, setPendingInvoices] = useState(0);
  const [paidInvoices, setPaidInvoices] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const student = safeJson("student");
    if (!student?._id) {
      setLoading(false);
      return;
    }
    fetch("http://localhost:3000/api/invoice/student", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ student: student._id }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          let paid = 0;
          let pending = 0;
          const list = (data.invoices || []).map((invoice) => {
            const status = String(invoice.status).toLowerCase();
            if (status === "paid" || status === "approved") paid += 1;
            else pending += 1;
            return {
              title: invoice.title,
              amount: "Rs. " + invoice.amount,
              status: invoice.status,
              date: new Date(invoice.date).toLocaleDateString("en-US", {
                day: "numeric",
                month: "long",
                year: "numeric",
              }),
            };
          });
          setInvoiceList(list);
          setTotalInvoices((data.invoices || []).length);
          setPaidInvoices(paid);
          setPendingInvoices(pending);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="hms-page">
      <div className="hms-page-head">
        <div>
          <span>BILLING</span>
          <h1>Invoices</h1>
          <p>Mess bills and hostel fees from your account.</p>
        </div>
        <div className="hms-icon-3d"><i className="fa-solid fa-file-invoice-dollar" /></div>
      </div>
      <div className="hms-metric-row">
        <div className="hms-metric blue"><small>Total</small><strong>{totalInvoices}</strong></div>
        <div className="hms-metric green"><small>Paid / Approved</small><strong>{paidInvoices}</strong></div>
        <div className="hms-metric orange"><small>Pending</small><strong>{pendingInvoices}</strong></div>
      </div>
      <div className="hms-card">
        {loading ? (
          <div className="hms-empty"><i className="fa-solid fa-spinner fa-spin" /> Loading invoices...</div>
        ) : invoiceList.length === 0 ? (
          <div className="hms-empty"><i className="fa-solid fa-receipt" /> No invoices found.</div>
        ) : (
          <div className="hms-list">
            {invoiceList.map((invoice, index) => (
              <div className="hms-list-item" key={`${invoice.title}-${invoice.date}-${index}`}>
                <div className="dashboard-activity-icon"><i className="fa-solid fa-file-invoice" /></div>
                <div>
                  <strong>{invoice.title}</strong>
                  <span>{invoice.date}</span>
                </div>
                <div>
                  <strong>{invoice.amount}</strong>
                  <span className={`hms-badge ${String(invoice.status).toLowerCase()}`}>{invoice.status}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Invoices;
