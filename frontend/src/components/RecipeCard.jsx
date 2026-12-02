import { Link } from "react-router-dom";


export default function RecipeCard({recipe}) {
  return (
    <div className="recipe-card">
      <h4>
        <Link to={`/recipes/${recipe.id}`}>{recipe.title}</Link>
      </h4>
      {/* {recipe.prep_time != null && <p>Prep Time: {recipe.prep_time} minutes</p>} */}
    </div>
  );
}
