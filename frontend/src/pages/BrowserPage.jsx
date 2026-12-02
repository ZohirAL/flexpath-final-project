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
    return <p role="alert">{error}</p>;
  }

  return (
    <section>
      <h1>Browse recipes</h1>
      <ul>
        {" "}
        {recipes.map((recipe) => (
          <li key={recipe.id}>
            <Link to={`/recipes/${recipe.id}`}>{recipe.title}</Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
