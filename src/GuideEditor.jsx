import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { createNode, deleteNode, getGuide } from "./apiFacade";
import formStyles from "./Form.module.css";
import styles from "./GuideEditor.module.css";

const emptyNode = { title: "", content: "", parentId: "", storyOrderNumber: 1, priorityNumber: 1 };

/** Turns the tree into a flat list, so every node can be picked as a parent. */
function flatten(nodes, depth = 0) {
  return nodes.flatMap((node) => [{ ...node, depth }, ...flatten(node.children, depth + 1)]);
}

/** Lets the author add and delete sections in one of their guides. */
export default function GuideEditor() {
  const { id } = useParams();
  const [guide, setGuide] = useState(null);
  const [node, setNode] = useState(emptyNode);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [version, setVersion] = useState(0);

  useEffect(() => {
    getGuide(id, "STORY")
      .then(setGuide)
      .catch((e) => setError(e.message));
  }, [id, version]);

  function handleChange(e) {
    const { name, value } = e.target;
    setNode({ ...node, [name]: value });
  }

  async function handleAdd(e) {
    e.preventDefault();
    try {
      setError("");
      await createNode(id, {
        ...node,
        parentId: node.parentId ? Number(node.parentId) : null, // "" means top level
        storyOrderNumber: Number(node.storyOrderNumber),
        priorityNumber: Number(node.priorityNumber),
      });
      setMessage(`Added "${node.title}"`);
      setNode({ ...emptyNode, parentId: node.parentId }); // keep the parent for the next one
      setVersion(version + 1);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(n) {
    if (!window.confirm(`Delete "${n.title}" and everything under it?`)) return;
    try {
      setError("");
      setMessage("");
      await deleteNode(n.id);
      setVersion(version + 1);
    } catch (err) {
      setError(err.message);
    }
  }

  if (!guide) return <p>{error || "Loading..."}</p>;

  const allNodes = flatten(guide.nodes);

  return (
    <main>
      <Link to="/my-guides">Back to my guides</Link>
      <h1>{guide.title}</h1>
      <p>
        {guide.published ? "Published" : "Draft"} · <Link to={`/guides/${guide.id}`}>See it as a reader</Link>
      </p>

      <div className={styles.columns}>
        <section>
          <h2>Sections</h2>
          {allNodes.length === 0 && <p>No sections yet. Add the first one.</p>}
          <ul className={styles.tree}>
            {allNodes.map((n) => (
              <li key={n.id} style={{ paddingLeft: n.depth * 20 }}>
                <span>
                  {n.title} <small>(story {n.storyOrderNumber}, fastest {n.priorityNumber})</small>
                </span>
                <button onClick={() => handleDelete(n)}>Delete</button>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2>Add a section</h2>
          <form className={formStyles.form} onSubmit={handleAdd}>
            <label>
              Title
              <input name="title" value={node.title} onChange={handleChange} required />
            </label>
            <label>
              Under
              <select name="parentId" value={node.parentId} onChange={handleChange}>
                <option value="">Top level</option>
                {allNodes.map((n) => (
                  <option key={n.id} value={n.id}>
                    {"— ".repeat(n.depth) + n.title}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Content
              <textarea name="content" rows={5} value={node.content} onChange={handleChange} />
            </label>
            <div className={formStyles.row}>
              <label>
                Story order
                <input name="storyOrderNumber" type="number" min={0} value={node.storyOrderNumber} onChange={handleChange} />
              </label>
              <label>
                Fastest route
                <input name="priorityNumber" type="number" min={0} value={node.priorityNumber} onChange={handleChange} />
              </label>
            </div>

            {error && <p className={formStyles.error}>{error}</p>}
            {message && <p className={formStyles.success}>{message}</p>}

            <button>Add section</button>
          </form>
        </section>
      </div>
    </main>
  );
}
