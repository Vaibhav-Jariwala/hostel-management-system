import PropTypes from "prop-types";

Input.propTypes = {
  field: PropTypes.shape({
    name: PropTypes.string.isRequired,
    placeholder: PropTypes.string.isRequired,
    req: PropTypes.bool.isRequired,
    type: PropTypes.string.isRequired,
    onChange: PropTypes.func.isRequired,
    value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    error: PropTypes.string,
  }).isRequired,
};

function Input({ field }) {
  return (
    <div className="auth-field">
      <label htmlFor={field.name}>Your {field.name}</label>
      <input
        type={field.type}
        name={field.name}
        id={field.name}
        placeholder={field.placeholder}
        required={field.req}
        value={field.value ?? ""}
        onChange={field.onChange}
        className={field.error ? "field-error" : ""}
      />
      {field.error && <small className="auth-error">{field.error}</small>}
    </div>
  );
}

export { Input };
