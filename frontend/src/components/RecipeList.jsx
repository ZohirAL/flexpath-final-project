import RecipeCard from "./RecipeCard";
import PropTypes from "prop-types";

export default function RecipeList({ recipes, renderActions }) {
  if (recipes.length === 0) {
    return <p className="recipes-empty">No recipes found.</p>;
  }
  return (
    <ul className="recipe-grid">
      {recipes.map((recipe) => (
        <li className="recipe-list-item" key={recipe.id}>
          <RecipeCard recipe={recipe} />
          {renderActions && (
            <div className="recipe-actions">{renderActions(recipe)}</div>
          )}
        </li>
      ))}
    </ul>
  );
}

RecipeList.propTypes = {
  recipes: PropTypes.array.isRequired,
  renderActions: PropTypes.func,
};
