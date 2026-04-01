import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const loggedOutItems = [
  { to: "/", label: "Home", end: true },
  { to: "/games", label: "Play" },
  { to: "/rules", label: "Rules" },
  { to: "/scores", label: "Scores" },
  { to: "/login", label: "Login" },
  { to: "/register", label: "Register" },
];

const loggedInItems = [
  { to: "/", label: "Home", end: true },
  { to: "/games", label: "Play" },
  { to: "/rules", label: "Rules" },
  { to: "/scores", label: "Scores" },
];

export default function Navbar() {
  const { isLoggedIn, username, logout } = useAuth();
  const navItems = isLoggedIn ? loggedInItems : loggedOutItems;

  return (
    <nav className="navbar">
      <NavLink to="/" className="nav-logo">
        <span>Sudoku Master</span>
      </NavLink>
      <ul className="nav-links">
        {navItems.map(({ to, label, end }) => (
          <li key={to}>
            <NavLink
              to={to}
              end={end}
              className={({ isActive }) => (isActive ? "active" : undefined)}
            >
              {label}
            </NavLink>
          </li>
        ))}
        {isLoggedIn ? (
          <>
            <li>
              <span className="nav-username">@{username}</span>
            </li>
            <li>
              <button type="button" className="btn nav-logout-btn" onClick={logout}>
                Logout
              </button>
            </li>
          </>
        ) : null}
      </ul>
    </nav>
  );
}
