import PropTypes from "prop-types";
import { Link } from "react-router-dom";

export default function RecipeCard({ recipe }) {
  return (
    <article className="recipe-card">
      <Link to={`/recipes/${recipe.id}`} className="recipe-card-link">
        <h2>{recipe.title}</h2>
        <span>View recipe </span>
      </Link>
    </article>
  );
}

RecipeCard.propTypes = {
  recipe: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    title: PropTypes.string.isRequired,
  }).isRequired,
};
