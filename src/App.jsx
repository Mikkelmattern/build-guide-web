import { useEffect, useState } from "react";
import { getGuide } from "./apiFacade";
import GuideNode from "./GuideNode";

export default function App() {
    const [guide, setGuide] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => {
        getGuide(1, "STORY")
            .then(setGuide)
            .catch((e) => setError(e.message));
    }, []);

    if (error) return <p>{error}</p>;
    if (!guide) return <p>Loading...</p>;

    return (
        <main>
            <h1>{guide.title}</h1>
            <ul>
                {guide.nodes.map((node) => (
                    <GuideNode key={node.id} node={node} />
                ))}
            </ul>
        </main>
    );
}