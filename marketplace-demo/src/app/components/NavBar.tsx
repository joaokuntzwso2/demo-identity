import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/useAuth";
import { Pill } from "./Pill";

export function NavBar() {
  const { isAuthenticated, signIn, signOut, isLoading } = useAuth();
  const navigate = useNavigate();

  const onSignIn = async () => {
    await signIn();
  };

  const onSignOut = async () => {
    await signOut();
    navigate("/");
  };

  return (
    <header className="nav">
      <div className="nav__inner">
        <Link className="brand" to="/">
          <div className="brand__mark">M</div>
          <div className="brand__text">
            <div className="brand__name">MarketSphere</div>
            <div className="brand__tag">Marketplace IAM Demo • WSO2 IS 7.2</div>
          </div>
        </Link>

        <nav className="navLinks" aria-label="Primary">
          <NavLink to="/" className={({ isActive }) => (isActive ? "navLink active" : "navLink")}>
            Home
          </NavLink>
          <NavLink to="/dashboard" className={({ isActive }) => (isActive ? "navLink active" : "navLink")}>
            Dashboard
          </NavLink>
          <NavLink to="/profile" className={({ isActive }) => (isActive ? "navLink active" : "navLink")}>
            Profile
          </NavLink>
          <NavLink to="/api" className={({ isActive }) => (isActive ? "navLink active" : "navLink")}>
            API
          </NavLink>
          <NavLink to="/agent" className={({ isActive }) => (isActive ? "navLink active" : "navLink")}>
            Agent
          </NavLink>
          <NavLink to="/admin" className={({ isActive }) => (isActive ? "navLink active" : "navLink")}>
            Admin
          </NavLink>
        </nav>

        <div className="navActions">
          {isLoading ? <Pill tone="neutral">Session…</Pill> : null}
          {isAuthenticated ? (
            <button className="btn btn--ghost" onClick={onSignOut}>
              Sign out
            </button>
          ) : (
            <button className="btn btn--primary" onClick={onSignIn}>
              Sign in / Sign up
            </button>
          )}
        </div>
      </div>
    </header>
  );
}