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
    <article>
      <Link to="/browse">Back to recipes</Link>
      <h1>{recipe.title}</h1>
      {recipe.description && <p>{recipe.description}</p>}

      <dl>
        <dt>Prep Time</dt>
        <dd>{prepTime !== null ? `${prepTime} minutes` : "Not specified"}</dd>
      </dl>
      <h2>Ingredients</h2>
      <ul>
        {ingredients.map((item, index) => (
          <li key={index}>{item}</li>
        ))}
      </ul>
      <h2>Instructions</h2>
      <ol>
        {steps.map((step, index) => (
          <li key={index}>{step}</li>
        ))}
      </ol>
    </article>
  );
}
