
import { useState } from "react";
import { NavLink } from "react-router";
import { useAuth } from "../context/AuthContext";
import "./Navbar.css";

function Navbar() {
  const { user, logout } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogout() {
    setLoading(true);
    setError("");

    try {
      await logout();
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }

  if (!user) {
    return null;
  }

  return (
    <nav className="navbar">
      <div className="brand">
        <span className="brand-icon">SM</span>
        Student Management
      </div>

      <div className="nav-links">
        <NavLink to="/" end>
          Dashboard
        </NavLink>

        <NavLink to="/students">
          Students
        </NavLink>

        <NavLink to="/about">
          About
        </NavLink>
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "15px",
          flexWrap: "wrap"
        }}
      >
        <span>Welcome, {user.name}</span>

        <button
          onClick={handleLogout}
          disabled={loading}
          style={{
            background: "#dc2626",
            color: "white"
          }}
        >
          {loading ? "Logging out..." : "Logout"}
        </button>

        {error && (
          <span role="alert" style={{ color: "#fca5a5" }}>
            {error}
          </span>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
