import { useState, useEffect } from "react";
import { cookbookApi } from "../api/cookbookApi";
import { Link } from "react-router-dom";

export default function MyCookbooksPage() {
  const [cookbooks, setCookbooks] = useState([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    cookbookApi
      .getMine()
      .then((data) => setCookbooks(Array.isArray(data) ? data : []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const filteredCookbooks = cookbooks.filter((cookbook) =>
    `${cookbook.name ?? ""} ${cookbook.description ?? ""}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  async function handleDelete(id) {
    if (!window.confirm("Delete this cookbook?")) return;

    setError("");
    try {
      await cookbookApi.remove(id);
      setCookbooks((current) =>
        current.filter((cookbook) => cookbook.id !== id),
      );
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) return <p>Loading cookbooks...</p>;
  if (error) return <p role="alert">{error}</p>;

  return (
    <main className="my-recipes-page">
      <header className="my-recipes-header">
        <h1>My cookbooks</h1>
        <Link to="/cookbooks/new" className="button">
          Create cookbook
        </Link>
      </header>
      <label className="my-recipes-search">
        Search cookbooks
        <input
        type="search"
        value={search}
        onChange={ (event) => setSearch (event.target.value)}
        placeholder="Search by name or description" />
      </label>
      {filteredCookbooks.length === 0 ? (
        <p>No cookbooks found.</p>
      ) : (
        <div className="recipe-grid">
          {filteredCookbooks.map ( (cookbook) => (
            <article className="recipe-card" key={cookbook.id} >
              <Link
              className="recipe-card-link" to={`/cookbooks/${cookbook.id}`} >
                <h2>{cookbook.name}</h2>
                {cookbook.description && <p>{cookbook.description}</p>}
                <p className="meta">{cookbook.isPublic ? "Public" : "Private"}</p>
              </Link>
              <div className="recipe-actions">
                <Link to={`/cookbooks/${cookbook.id}/edit`}>Edit</Link>
                <button type="button" onClick={() => handleDelete(cookbook.id)}>
                    Delete
                  </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
