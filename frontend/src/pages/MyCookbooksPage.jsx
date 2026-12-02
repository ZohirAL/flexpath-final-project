import { useState, useEffect } from "react";
import { cookbookApi } from "../api/cookbookApi";
import { Link } from "react-router-dom";

export default function MyCookbooksPage() {
  const [cookbooks, setCookbooks] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    cookbookApi
      .getMine()
      .then((data) => setCookbooks(Array.isArray(data) ? data : []))
      .catch((err) => setError(err.message))
      .finally( () => setLoading(false));
  }, []);

  if (error) {
    return <p role="alert">{error}</p>;
  }
  if (loading) {
    return <p>Loading cookbooks...</p>;
  }

  return (
    <section>
      <h1>My cookbooks</h1>
      {cookbooks.length === 0 ? (
        <p>No cookbooks yet.</p>
      ) : (
        <ul>
          {cookbooks.map((cookbook) => (
            <li key={cookbook.id}>
              <Link to={`/cookbooks/${cookbook.id}`}>{cookbook.name}</Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
