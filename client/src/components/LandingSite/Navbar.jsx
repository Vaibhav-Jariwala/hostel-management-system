import { useState } from "react";
import { Link } from "react-router-dom";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <nav className="landing-nav">
      <Link to="/" className="landing-brand">
        <i className="fa-solid fa-building-columns" />
        HMS
      </Link>
      <div className={`landing-links ${menuOpen ? "open" : ""}`}>
        <Link to="/about" onClick={() => setMenuOpen(false)}>About</Link>
        <Link to="/contact" onClick={() => setMenuOpen(false)}>Contact</Link>
        <Link to="/auth/request" onClick={() => setMenuOpen(false)}>Request</Link>
        <Link to="/auth/admin-login" onClick={() => setMenuOpen(false)}>Admin Login</Link>
        <Link to="/auth/login" className="landing-login" onClick={() => setMenuOpen(false)}>Login</Link>
      </div>
      <button type="button" className="landing-menu" onClick={() => setMenuOpen((open) => !open)} aria-label="Toggle menu">
        <i className={`fa-solid ${menuOpen ? "fa-xmark" : "fa-bars"}`} />
      </button>
    </nav>
  );
}

export { Navbar };
