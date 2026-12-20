import styles from "./GuideNode.module.css";

/** Shows one node, and a GuideNode for each of its children. */
export default function GuideNode({ node, onToggle }) {
  return (
    <li className={styles.node}>
      <div className={styles.header}>
        <h3>{node.title}</h3>
        <button onClick={() => onToggle(node)}>
          {node.revealed ? "Hide" : "I've reached this"}
        </button>
      </div>

      {node.revealed ? <p>{node.content}</p> : <p className={styles.hidden}>Hidden</p>}

      <ul className={styles.list}>
        {node.children.map((child) => (
          <GuideNode key={child.id} node={child} onToggle={onToggle} />
        ))}
      </ul>
    </li>
  );
}
