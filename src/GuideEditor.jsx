import {useEffect, useState} from "react";
import {Link, useParams} from "react-router-dom";
import {createNode, deleteNode, getGuide, updateNode} from "./apiFacade";
import formStyles from "./Form.module.css";
import styles from "./GuideEditor.module.css";

const emptyNode = {title: "", content: "", parentId: "", storyOrderNumber: 1, priorityNumber: 1};

/** Turns the tree into a flat list, so every node can be picked as a parent. */
function flatten(nodes, depth = 0) {
    return nodes.flatMap((node) => [{...node, depth}, ...flatten(node.children, depth + 1)]);
}

/** Lets the author add, edit and delete sections in one of their guides. */
export default function GuideEditor() {
    const {id} = useParams();
    const [guide, setGuide] = useState(null);
    const [node, setNode] = useState(emptyNode);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [version, setVersion] = useState(0);
    const [editing, setEditing] = useState(null);   // the section being edited, or null
    const [content, setContent] = useState("");     // the text in the edit box

    useEffect(() => {
        getGuide(id, "STORY")
            .then(setGuide)
            .catch((e) => setError(e.message));
    }, [id, version]);

    function handleChange(e) {
        const {name, value} = e.target;
        setNode({...node, [name]: value});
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
            setNode({...emptyNode, parentId: node.parentId}); // keep the parent for the next one
            setVersion(version + 1);
        } catch (err) {
            setError(err.message);
        }
    }

    /** Opens the edit box under a section, with its current text. */
    function startEdit(n) {
        setEditing(n);
        setContent(n.content ?? ""); // content is null if you haven't revealed the section
        setError("");
        setMessage("");
    }

    async function handleSave() {
        // Nothing changed. This also stops an empty box from deleting the text of a hidden section
        if (content === (editing.content ?? "")) {
            setEditing(null);
            return;
        }
        try {
            setError("");
            await updateNode(editing.id, {content});
            setMessage(`Saved "${editing.title}"`);
            setEditing(null);            // hides the edit box again
            setVersion(version + 1);     // reloads the guide with the new text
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
            setEditing(null); // the section being edited might have been deleted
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
                            <li key={n.id} style={{paddingLeft: n.depth * 20}}>
                                <span>
                                    {n.title} <small>(story {n.storyOrderNumber}, fastest {n.priorityNumber})</small>
                                </span>
                                <span className={styles.actions}>
                                    <button onClick={() => startEdit(n)}>Edit</button>
                                    <button onClick={() => handleDelete(n)}>Delete</button>
                                </span>

                                {/* Only shown under the section you clicked Edit on */}
                                {editing?.id === n.id && (
                                    <div className={styles.editBox}>
                                        {editing.content === null && (
                                            <p className={styles.hint}>
                                                You haven't revealed this section, so its text isn't shown.
                                                Leave the box empty to keep it, or write new text to replace it.
                                            </p>
                                        )}
                                        <textarea rows={6} value={content}
                                                  onChange={(e) => setContent(e.target.value)}/>
                                        <div className={styles.actions}>
                                            <button onClick={handleSave}>Save</button>
                                            <button onClick={() => setEditing(null)}>Cancel</button>
                                        </div>
                                    </div>
                                )}
                            </li>
                        ))}
                    </ul>
                </section>

                <section>
                    <h2>Add a section</h2>
                    <form className={formStyles.form} onSubmit={handleAdd}>
                        <label>
                            Title
                            <input name="title" value={node.title} onChange={handleChange} required/>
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
                            <textarea name="content" rows={5} value={node.content} onChange={handleChange}/>
                        </label>
                        <div className={formStyles.row}>
                            <label>
                                Story order
                                <input name="storyOrderNumber" type="number" min={0} value={node.storyOrderNumber}
                                       onChange={handleChange}/>
                            </label>
                            <label>
                                Fastest route
                                <input name="priorityNumber" type="number" min={0} value={node.priorityNumber}
                                       onChange={handleChange}/>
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