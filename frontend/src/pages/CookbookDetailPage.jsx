import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { cookbookApi } from "../api/cookbookApi";
import { useAuth } from "../auth/authContext";
import RecipeList from "../components/RecipeList";
import { recipeApi } from "../api/recipeApi";

export default function CookbookDetailPage() {
  const { id } = useParams();
  const { username } = useAuth();
  const [cookbook, setCookbook] = useState(null);
  const [recipes, setRecipes] = useState([]);
  const [availableRecipes, setAvailableRecipes] = useState([]);
  const [selectedRecipeId, setSelectedRecipeId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionError, setActionError] = useState(null);
  const [saving, setSaving] = useState(false);

  async function loadCookbook() {
    const [cookbookData, recipeData] = await Promise.all([
      cookbookApi.getById(id),
      cookbookApi.getRecipes(id),
    ]);

    setCookbook(cookbookData);
    setRecipes(recipeData);
  }

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);

      try {
        const [cookbookData, recipeData] = await Promise.all([
          cookbookApi.getById(id),
          cookbookApi.getRecipes(id),
        ]);

        if (cancelled) return;
        setCookbook(cookbookData);
        setRecipes(recipeData);

      } catch (err) {
        if (cancelled) return;
        setError(
          err?.status === 403 || err?.status === 404
            ? "This cookbook does not exist or is private."
            : "Could not load cookbook. Please try again",
        );
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, [id]);

  const isOwner = cookbook?.owner === username;

  useEffect(() => {
    if (!isOwner) return;

    recipeApi
      .getMine()
      .then(setAvailableRecipes)
      .catch(() => setActionError("could not load your recipes."));
  }, [isOwner]);

  async function handleAdd() {
    if (!selectedRecipeId) return;

    setSaving(true);
    setActionError(null);

    try {
      await cookbookApi.addRecipe(id, selectedRecipeId);
      await loadCookbook();
      setSelectedRecipeId("");
    } catch {
      setActionError(
        "Could not add recipe. It may already be in this cookbook.",
      );
    } finally {
      setSaving(false);
    }
  }
  
  async function handleRemove(recipeId) {
    setActionError(null);
    try {
      await cookbookApi.removeRecipe(id, recipeId);
      setRecipes((prev) => prev.filter((r) => r.id !== recipeId));
    } catch {
      setActionError("Could not remove recipe. Please try again.");
    }
  }

  if (loading) return <p className="cookbook-status">Loading cookbook...</p>;
  if (error)
    return (
      <p className="error" role="alert">
        {error}
      </p>
    );
  if (!cookbook) return null;

  const recipeIds = new Set(recipes.map((recipe) => recipe.id));
  const recipesToAdd = availableRecipes.filter(
    (recipe) => !recipeIds.has(recipe.id),
  );

  return (
    <section className="cookbook-detail">
      <Link to="/cookbooks">Back to cookbooks</Link>
      <h1>{cookbook.name}</h1>
      <p>{cookbook.description}</p>
      <p className="meta">
        By {cookbook.owner} · {cookbook.isPublic ? "Public" : "Private"}
      </p>
      {isOwner && (
        <div>
          <h2>Add a recipe</h2>
          <label className="recipe-options-label" htmlFor="recipe-select">Choose a recipe</label>{" "}
          <select
            className="recipe-options-select"
            id="recipe-select"
            value={selectedRecipeId}
            onChange={(event) => setSelectedRecipeId(event.target.value)}
          >
            <option value="">Select a recipe</option>
            {recipesToAdd.map((recipe) => (
              <option key={recipe.id} value={recipe.id}>
                {recipe.title}
              </option>
            ))}
          </select>{" "}
          <button
            className="recipe-option-button"
            type="button"
            onClick={handleAdd}
            disabled={!selectedRecipeId || saving}
          >
            {saving ? "Addind..." : "Add recipe"}
          </button>
        </div>
      )}

      <h2 className="cookbook-recipes-heading">Recipes</h2>
      {actionError && (
        <p className="error" role="alert">
          {actionError}
        </p>
      )}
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
