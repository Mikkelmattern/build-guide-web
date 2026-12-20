import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  createGuide,
  deleteGuide,
  getGames,
  getMyGuides,
  publishGuide,
  unpublishGuide,
} from "./apiFacade";
import formStyles from "./Form.module.css";
import styles from "./MyGuides.module.css";

/** The logged-in user's own guides: create, publish and delete them. */
export default function MyGuides() {
  const navigate = useNavigate();
  const [guides, setGuides] = useState([]);
  const [games, setGames] = useState([]);
  const [title, setTitle] = useState("");
  const [gameId, setGameId] = useState("");
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0); // goes up by 1 after each change

  // Get the user's guides, and again after each change
  useEffect(() => {
    getMyGuides()
      .then(setGuides)
      .catch((e) => setError(e.message));
  }, [version]);

  // Get the games once, for the dropdown
  useEffect(() => {
    getGames()
      .then(setGames)
      .catch((e) => setError(e.message));
  }, []);

  async function handleCreate(e) {
    e.preventDefault();
    try {
      setError("");
      const guide = await createGuide(title, gameId ? Number(gameId) : null);
      navigate(`/my-guides/${guide.id}`); // go straight to adding sections
    } catch (err) {
      setError(err.message);
    }
  }

  /** Runs an API call, then reloads the list. Shows the error if it fails. */
  async function change(apiCall) {
    try {
      setError("");
      await apiCall();
      setVersion(version + 1);
    } catch (err) {
      setError(err.message);
    }
  }

  function handleDelete(guide) {
    if (window.confirm(`Delete "${guide.title}" and all its sections?`)) {
      change(() => deleteGuide(guide.id));
    }
  }

  const gameName = (id) => games.find((g) => g.id === id)?.name ?? "No game";

  return (
    <main>
      <h1>My guides</h1>

      <form className={formStyles.form} onSubmit={handleCreate}>
        <h2>New guide</h2>
        <label>
          Title
          <input value={title} onChange={(e) => setTitle(e.target.value)} required />
        </label>
        <label>
          Game
          <select value={gameId} onChange={(e) => setGameId(e.target.value)}>
            <option value="">No game</option>
            {games.map((game) => (
              <option key={game.id} value={game.id}>
                {game.name}
              </option>
            ))}
          </select>
        </label>
        <button>Create guide</button>
      </form>

      {error && <p className={formStyles.error}>{error}</p>}

      {guides.length === 0 && <p>You haven't written any guides yet.</p>}
      <ul className={styles.grid}>
        {guides.map((guide) => (
          <li key={guide.id} className={styles.card}>
            <span className={guide.published ? styles.published : styles.draft}>
              {guide.published ? "Published" : "Draft"}
            </span>
            <h3>{guide.title}</h3>
            <p>{gameName(guide.gameId)}</p>

            <div className={styles.actions}>
              <Link to={`/my-guides/${guide.id}`}>Edit</Link>
              {guide.published ? (
                <button onClick={() => change(() => unpublishGuide(guide.id))}>Unpublish</button>
              ) : (
                <button onClick={() => change(() => publishGuide(guide.id))}>Publish</button>
              )}
              <button onClick={() => handleDelete(guide)}>Delete</button>
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}
