import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { cookbookApi } from "../api/cookbookApi";

export default function CookbooksPage() {
  const [cookbooks, setCookbooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    cookbookApi
      .getPublic()
      .then((data) => {
        if (!cancelled) {
          setCookbooks(data);
        }
      })

      .catch(() => {
        if (!cancelled) {
          setError("Could not load cookbooks. Please try again.");
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) return <p className="cookbooks-status">Loading cookbooks...</p>;
  if (error)
    return (
      <p className="cookbooks-status error" role="alert">
        {error}
      </p>
    );

  return (
    <main className="cookbooks-page">
      <header className="cookbooks-header">
        <h1>Public cookbooks</h1>
        <p>Collection shared by the community.</p>
      </header>
      {cookbooks.length === 0 ? (
        <p className="cookbooks-empty">No public cookbooks yet.</p>
      ) : (
        <ul className="cookbook-list">
          {cookbooks.map((cookbook) => (
            <li key={cookbook.id} className="cookbook-card">
              <Link
                to={`/cookbooks/${cookbook.id}`}
                className="cookbook-card-link"
              >
                <h2>{cookbook.name}</h2>
              </Link>
              <p className="cookbook-description">
                {cookbook.description || "No description provided."}
              </p>
              <p className="meta">By {cookbook.owner}</p>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
