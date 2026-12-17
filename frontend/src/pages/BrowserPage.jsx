import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { recipeApi } from "../api/recipeApi";

export default function BrowserPage() {
  const [recipes, setRecipes] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    recipeApi
      .getPublic()
      .then((data) => {
        console.log("public recipes", data);
        setRecipes(Array.isArray(data) ? data : []);
      })
      .catch((err) => setError(err.message));
  }, []);

  if (error) {
    return (
      <p className="browse-error" role="alert">
        {error}
      </p>
    );
  }

  return (
    <main className="browse-page">
      <header className="browse-header">
        <h1>Browse recipes</h1>
        <p>Find something delicious to make.</p>
      </header>
      {recipes.length > 0 ? (
        <ul className="recipe-grid">
          {recipes.map((recipe) => (
            <li className="recipe-card" key={recipe.id}>
              <Link to={`/recipes/${recipe.id}`} className="recipe-link">
              <h4>{recipe.title}</h4>
              <span>View recipe</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="browse-empty">No recipes to show yet.</p>
      )}
    </main>
  );
}
