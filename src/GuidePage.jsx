import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getGuide, hideNode, revealNode, resetReveals } from "./apiFacade";
import GuideNode from "./GuideNode";
import styles from "./GuidePage.module.css";

/** Shows one guide with its tree. The id comes from the URL. */
export default function GuidePage() {
  const { id } = useParams();
  const [guide, setGuide] = useState(null);
  const [mode, setMode] = useState("STORY");
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0); // goes up by 1 after each reveal or hide

  // Runs when the page opens, and again when the id, mode or version changes
  useEffect(() => {
    getGuide(id, mode)
      .then(setGuide)
      .catch((e) => setError(e.message));
  }, [id, mode, version]);

  /** Reveals or hides a node, then reloads the guide. */
  async function toggleNode(node) {
    try {
      setError("");
      if (node.revealed) {
        await hideNode(node.id);
      } else {
        await revealNode(node.id);
      }
      setVersion(version + 1); // makes the useEffect above fetch the guide again
    } catch (e) {
      setError(e.message);
    }
  }

    async function handleReset() {
        if (!window.confirm("Hide every section in this guide again?")) return;
        try {
            setError("");
            await resetReveals(id);
            setVersion(version + 1); // reload the guide so everything shows as hidden
        } catch (e) {
            setError(e.message);
        }
    }

  if (!guide) return <p>{error || "Loading..."}</p>;

  return (
    <main>
      <Link to="/">All guides</Link>
      <h1>{guide.title}</h1>

      <div className={styles.modes}>
        <button disabled={mode === "STORY"} onClick={() => setMode("STORY")}>
          Story order
        </button>
        <button disabled={mode === "FASTEST"} onClick={() => setMode("FASTEST")}>
          Fastest route
        </button>
          <button onClick={handleReset}>Reset progress</button>
      </div>

      {error && <p className={styles.error}>{error}</p>}

      <ul className={styles.tree}>
        {guide.nodes.map((node) => (
          <GuideNode key={node.id} node={node} onToggle={toggleNode} />
        ))}
      </ul>
    </main>
  );
}
