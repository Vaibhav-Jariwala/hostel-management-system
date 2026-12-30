export function Field({
  label,
  name,
  value,
  onChange,
  type = "text",
  placeholder,
  error,
  disabled,
  children,
}) {
  return (
    <div className={`hms-field ${name === "address" || name === "description" ? "full" : ""}`}>
      <label htmlFor={name}>{label}</label>
      {children || (
        <input
          id={name}
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          disabled={disabled}
          autoComplete="off"
          className={error ? "field-error" : ""}
        />
      )}
      {error ? (
        <small className="hms-error">
          <i className="fa-solid fa-circle-exclamation" /> {error}
        </small>
      ) : null}
    </div>
  );
}

export function StatusBadge({ children }) {
  const value = String(children || "pending").toLowerCase().replace(/\s+/g, "-");
  return <span className={`hms-badge ${value}`}>{children || "Pending"}</span>;
}

export function EmptyState({ icon = "fa-inbox", title, text }) {
  return (
    <div className="hms-empty">
      <i className={`fa-solid ${icon}`} />
      <b>{title}</b>
      {text ? <span>{text}</span> : null}
    </div>
  );
}

export function PageHeader({ kicker, title, text, icon }) {
  return (
    <div className="hms-head">
      <div>
        <span>{kicker}</span>
        <h1>{title}</h1>
        {text ? <p>{text}</p> : null}
      </div>
      {icon ? (
        <div className="hms-head-icon">
          <i className={`fa-solid ${icon}`} />
        </div>
      ) : null}
    </div>
  );
}
