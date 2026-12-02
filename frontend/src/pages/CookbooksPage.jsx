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

  if (loading) return <p>Loading cookbooks...</p>;
  if (error) return <p className="error">{error}</p>;
  if (cookbooks.length === 0) return <p>No public cookbooks yet.</p>;

  return (
    <section className="cookbooks-page">
      <h1>Public cookbooks</h1>
      <ul className="cookbook-list">
        {cookbooks.map((cookbook) => (
          <li key={cookbook.id} className="cookbook-card">
            <Link to={`/cookbooks/${cookbook.id}`}>
              <h2>{cookbook.name}</h2>
            </Link>
            <p>{cookbook.description}</p>
            <p className="meta">By {cookbook.owner}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
