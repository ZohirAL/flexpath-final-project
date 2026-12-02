import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { cookbookApi } from "../api/cookbookApi";
import { useAuth } from "../auth/authContext";
import RecipeList from "../components/RecipeList";

export default function CookbookDetailPage() {
  const { id } = useParams();
  const { username } = useAuth();
  const [cookbook, setCookbook] = useState(null);
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [removeError, setRemoveError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    Promise.all([cookbookApi.getById(id), cookbookApi.getRecipes(id)])
      .then(([cookbookData, recipeData]) => {
        if (cancelled) return;
        setCookbook(cookbookData);
        setRecipes(recipeData);
      })
      .catch((err) => {
        if (cancelled) return;
        const status = err?.status;
        if (status === 403 || status === 404) {
          setError("This cookbook does not exist or is private.");
        } else {
          setError("Could not load cookbook. Please try again.");
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  async function handleRemove(recipeId) {
    setRemoveError(null);
    try {
      await cookbookApi.removeRecipe(id, recipeId);
      setRecipes((prev) => prev.filter((r) => r.id !== recipeId));
    } catch {
      setRemoveError("Could not remove recipe. Please try again.");
    }
  }

  if (loading) return <p>Loading cookbook...</p>;
  if (error) return <p className="error">{error}</p>;
  if (!cookbook) return null;

  const isOwner = cookbook.owner === username;

  return (
    <section className="cookbook-detail">
      <Link to="/cookbooks">Back to cookbooks</Link>
      <h1>{cookbook.name}</h1>
      <p>{cookbook.description}</p>
      <p className="meta">
        By {cookbook.owner} · {cookbook.isPublic ? "Public" : "Private"}
      </p>

      <h2>Recipes</h2>
      {removeError && <p className="error">{removeError}</p>}
      {recipes.length === 0 ? (
        <p>No recipes in this cookbook yet.</p>
      ) : (
        <RecipeList
          recipes={recipes}
          renderActions={
            isOwner
              ? (recipe) => (
                  <button type="button" onClick={() => handleRemove(recipe.id)}>
                    Remove
                  </button>
                )
              : undefined
          }
        />
      )}
    </section>
  );
}
