import { useState } from "react";
import { Link, useNavigate, useOutletContext } from "react-router-dom";
import { login, signup } from "./apiFacade";
import styles from "./Form.module.css";

/**
 * The sign-up form. It's controlled: every input's value lives in state,
 * so the form can check the passwords match while you type.
 */
export default function SignupPage() {
  const { setUser } = useOutletContext();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: "", email: "", password: "", repeat: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // One handler for all inputs: the input's name decides which field changes
  function handleChange(e) {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value }); // copy the old values, then replace one
  }

  const passwordsMatch = form.password === form.repeat;

  async function handleSubmit(e) {
    e.preventDefault();
    if (!passwordsMatch) return;

    try {
      setError("");
      setLoading(true);
      await signup(form.username, form.email, form.password);
      // Log straight in, so they don't have to type it all again
      const user = await login(form.username, form.password);
      setUser(user);
      navigate("/");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main>
      <h1>Sign up</h1>
      <form className={styles.form} onSubmit={handleSubmit}>
        <label>
          Username
          <input name="username" value={form.username} onChange={handleChange} required />
        </label>
        <label>
          Email
          <input name="email" type="email" value={form.email} onChange={handleChange} required />
        </label>
        <label>
          Password
          <input
            name="password"
            type="password"
            minLength={8}
            value={form.password}
            onChange={handleChange}
            required
          />
        </label>
        <label>
          Repeat password
          <input name="repeat" type="password" value={form.repeat} onChange={handleChange} required />
        </label>

        {form.repeat && !passwordsMatch && <p className={styles.error}>The passwords don't match</p>}
        {error && <p className={styles.error}>{error}</p>}

        <button disabled={loading || !passwordsMatch}>
          {loading ? "Creating account..." : "Create account"}
        </button>
        <p>
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </form>
    </main>
  );
}
