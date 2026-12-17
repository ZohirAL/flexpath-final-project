import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { recipeApi } from "../api/recipeApi";

const toLines = (test) =>
  (test ?? "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

export default function RecipeDetail() {
  const { id } = useParams();
  const [recipe, setRecipe] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    recipeApi
      .getById(id)
      .then(setRecipe)
      .catch((err) => setError(err.message));
  }, [id]);

  if (error) return <p role="alert">{error}</p>;
  if (!recipe) return <p>Loading recipe...</p>;

  const prepTime = recipe.prep_time ?? recipe.prepTime;
  const ingredients = toLines(recipe.ingredients);
  const steps = toLines(recipe.instructions);

  return (
    <article className="cookbook-detail">
      <nav className="recipe-links">
        <Link to="/browse">Back to recipes</Link>
        <Link to={`/recipes/${recipe.id}/edit`}>Edit recipe</Link>
      </nav>
      <h1>{recipe.title}</h1>
      {recipe.description && <p>{recipe.description}</p>}

      <dl>
        <dt>Prep Time</dt>
        <dd>{prepTime != null ? `${prepTime} minutes` : "Not specified"}</dd>
      </dl>
      <h2>Ingredients</h2>
      <ul className="recipe-detail-list">
        {ingredients.map((item, index) => (
          <li key={index}>{item}</li>
        ))}
      </ul>
      <h2>Instructions</h2>
      <ol className="recipe-detail-list">
        {steps.map((step, index) => (
          <li key={index}>{step}</li>
        ))}
      </ol>
    </article>
  );
}
