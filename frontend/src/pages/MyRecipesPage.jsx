import { useState, useEffect } from "react";
import { recipeApi } from "../api/recipeApi";
import { Link } from "react-router-dom";

export default function MyRecipesPage() {
  const [recipes, setRecipes] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    recipeApi
      .getMine()
      .then((data) => setRecipes(Array.isArray(data) ? data : []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const filteredRecipes = recipes.filter((recipe) =>
    (recipe.title ?? "")
      .toLowerCase()
      .includes(searchText.trim().toLowerCase()),
  );

  async function handleDelete(id) {
    if (!window.confirm("Delete this recipe?")) return;

    setError("");
    try {
      await recipeApi.remove(id);
      setRecipes((current) => current.filter((recipe) => recipe.id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="my-recipes-page">
      <header className="my-recipes-header">
        <h1>My recipes</h1>
        <p>Your saved recipes, all in one place.</p>
      </header>
      <Link to="/recipes/new">Create recipe</Link>

      <form className="my-recipes-search" onSubmit={(event) => event.preventDefault()}>
        <input
          value={searchText}
          onChange={(event) => setSearchText(event.target.value)}
          placeholder="Search your recipes by title"
          aria-label="Search your recipes by title"
        />
      </form>
      {error && (
        <p className="recipes-error" role="alert">
          {error}
        </p>
      )}
      {loading ? (
        <p>Loading recipes...</p>
      ) : filteredRecipes.length === 0 ? (
        <p className="recipes-empty">
          {searchText.trim()
            ? "No matching recipes found."
            : "You haven't added any recipes yet."}
        </p>
      ) : (
        <ul className="recipe-grid">
          {filteredRecipes.map((recipe) => (
            <li className="recipe-list-item" key={recipe.id}>
              <article className="recipe-card">
                <Link className="recipe-card-link" to={`/recipes/${recipe.id}`}>
                  <h2>{recipe.title}</h2>
                </Link>

                <div className="recipe-actions">
                  <Link to={`/recipes/${recipe.id}/edit`}>Edit</Link>
                  <button type="button" onClick={() => handleDelete(recipe.id)}>
                    Delete
                  </button>
                </div>
              </article>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
