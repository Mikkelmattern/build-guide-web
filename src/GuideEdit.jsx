import {useEffect, useState} from "react";
import {Link, useParams} from "react-router-dom";
import {createNode, deleteNode, getGuide} from "./apiFacade";
import formStyles from "./Form.module.css";
import styles from "./GuideEditor.module.css";

const emptyNode = {title: "", content: "", parentId: "", storyOrderNumber: 1, priorityNumber: 1};


<button onClick={handleSave}>Save</button>

return (
    <main>
        <Link to="/my-guides">Back to my guides</Link>
        <h1>{guide.title}</h1>


        <div className={styles.columns}>
            <section>
                <h2>Sections</h2>
                {allNodes.length === 0 && <p>No sections yet. Add the first one.</p>}
                <ul className={styles.tree}>
                    {allNodes.map((n) => (
                        <li key={n.id} style={{paddingLeft: n.depth * 20}}>
                <span>
                    <span>{n.title} <small>(story {n.storyOrderNumber}, fastest {n.priorityNumber})</small> </span>
                    <span>
                        <button onClick={() => {
                            setEditing(n);
                            setContent(n.content ?? "");
                        }}> Edit
                    </button>
                        <li key={n.id}> {n.title}
                            <button onClick={() => { setEditing(n); setContent(n.content ?? ""); }}
                        </li>
                    </span>
                </span>
                            <button onClick={() => handleDelete(n)}>Delete</button>
                        </li>
                    ))}
                </ul>

            </section>
        </div>
    </main>
);