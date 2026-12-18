import styles from "./GuideNode.module.css";

/** Shows one node, and a GuideNode for each of its children. */
export default function GuideNode({ node }) {
    return (
        <li className={styles.node}>
            <h3>{node.title}</h3>
            {node.revealed ? <p>{node.content}</p> : <p className={styles.hidden}>Hidden</p>}

            <ul className={styles.list}>
                {node.children.map((child) => (
                    <GuideNode key={child.id} node={child} />
                ))}
            </ul>
        </li>
    );
}