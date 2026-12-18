import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getGuides } from "./apiFacade";

/** The front page: all published guides, with a search bar. */
export default function GuideList() {
    const [guides, setGuides] = useState([]);
    const [search, setSearch] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        getGuides()
            .then(setGuides)
            .catch((e) => setError(e.message));
    }, []);

    const matches = guides.filter((guide) =>
        guide.title.toLowerCase().includes(search.toLowerCase())
    );

    if (error) return <p>{error}</p>;

    return (
        <main>
            <h1>Guides</h1>
            <input
                type="search"
                placeholder="Search guides"
                aria-label="Search guides"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
            />

            {matches.length === 0 && <p>No guides found</p>}
            <ul>
                {matches.map((guide) => (
                    <li key={guide.id}>
                        <Link to={`/guides/${guide.id}`}>{guide.title}</Link> by {guide.authorName}
                    </li>
                ))}
            </ul>
        </main>
    );
}