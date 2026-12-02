import RecipeCard from "./RecipeCard";

export default function RecipeList({ recipes }) {
  if (recipes.length === 0) {
    return <p>No recipes found.</p>;
  }
  return (
    <ul>
      {recipes.map((recipe) => (
        <li key={recipe.id}>
          <RecipeCard recipe={recipe} />
        </li>
      ))}
    </ul>
  );
}


