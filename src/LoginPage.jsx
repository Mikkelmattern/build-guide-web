import { useState } from "react";
import { Link, useLocation, useNavigate, useOutletContext } from "react-router-dom";
import { login } from "./apiFacade";
import styles from "./Form.module.css";

/**
 * The login form. It's uncontrolled: React doesn't keep the inputs' values in state,
 * so they're read from the form when it's submitted.
 */
export default function LoginPage() {
  const { setUser } = useOutletContext();
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault(); // stops the browser from reloading the page
    const form = new FormData(e.target);

    try {
      setError("");
      setLoading(true);
      const user = await login(form.get("username"), form.get("password"));
      setUser(user);
      // Back to the page they tried to open, or the front page
      navigate(location.state?.from || "/");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main>
      <h1>Log in</h1>
      <form className={styles.form} onSubmit={handleSubmit}>
        <label>
          Username
          <input name="username" required autoComplete="username" />
        </label>
        <label>
          Password
          <input name="password" type="password" required autoComplete="current-password" />
        </label>

        {error && <p className={styles.error}>{error}</p>}

        <button disabled={loading}>{loading ? "Logging in..." : "Log in"}</button>
        <p>
          No account? <Link to="/signup">Sign up</Link>
        </p>
      </form>
    </main>
  );
}
