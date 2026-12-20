import { startTransition, useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { getUser, logout } from "./apiFacade";
import styles from "./Layout.module.css";

/** The navbar, shown on every page. Also keeps track of who is logged in. */
export default function Layout() {
  // Read the token once when the app opens, so a refresh keeps you logged in
  const [user, setUser] = useState(getUser);
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    // Both changes happen in the same update. Otherwise a protected page would
    // notice that user is null first, and send you to the login page
    startTransition(() => {
      navigate("/");
      setUser(null);
    });
  }

  // Gives the active link its own style
  const linkClass = ({ isActive }) => (isActive ? styles.active : styles.link);

  return (
    <>
      <nav className={styles.nav}>
        <NavLink to="/" end className={styles.logo}>
          Build Guide
        </NavLink>
        <NavLink to="/" end className={linkClass}>
          Guides
        </NavLink>
        {user && (
          <NavLink to="/my-guides" className={linkClass}>
            My guides
          </NavLink>
        )}

        <div className={styles.right}>
          {user ? (
            <>
              <span>Hi, {user.username}</span>
              <button onClick={handleLogout}>Log out</button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={linkClass}>
                Log in
              </NavLink>
              <NavLink to="/signup" className={linkClass}>
                Sign up
              </NavLink>
            </>
          )}
        </div>
      </nav>

      <div className={styles.page}>
        {/* The page for the current URL. Pages can read user and setUser with useOutletContext() */}
        <Outlet context={{ user, setUser }} />
      </div>
    </>
  );
}
