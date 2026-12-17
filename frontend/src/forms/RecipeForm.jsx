import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { recipeApi } from "../api/recipeApi";

const emptyForm = {
  title: "",
  description: "",
  prepTime: "",
  ingredients: "",
  instructions: "",
  countryId: "",
  categoryId: "",
};

export default function RecipeForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const editing = Boolean(id);

  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!editing) return;

    recipeApi
      .getById(id)
      .then((recipe) => {
        setForm({
          title: recipe.title ?? "",
          description: recipe.description ?? "",
          prepTime: recipe.prepTime ?? "",
          ingredients: recipe.ingredients ?? "",
          instructions: recipe.instructions ?? "",
          countryId: recipe.countryId ?? "",
          categoryId: recipe.categoryId ?? "",
        });
      })
      .catch((err) => setError(err.message));
  }, [editing, id]);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSaving(true);

    const recipe = {
      ...form,
      prep_time: form.prepTime === "" ? null : Number(form.prepTime),
      countryId: Number(form.countryId),
      categoryId: Number(form.categoryId),
    };

    try {
      if (editing) {
        await recipeApi.update(id, recipe);
        navigate(`/recipes/${id}`);
      } else {
        const created = await recipeApi.create(recipe);
        navigate(`/recipes/${created.id}`);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="cookbook-detail">
      <h1>{editing ? "Edit recipe" : "Create recipe"}</h1>

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      <form onSubmit={handleSubmit}>
        <label>
          Title
          <input
            name="title"
            value={form.title}
            onChange={handleChange}
            required
          />
        </label>
        <label>
          Description
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
          />
        </label>
        <label>
          Prep time in minutes
          <input
            name="prepTime"
            type="number"
            min="0"
            value={form.prepTime}
            onChange={handleChange}
          />
        </label>
        <label>
          Ingredients: one per line
          <textarea
            name="ingredients"
            value={form.ingredients}
            onChange={handleChange}
          />
        </label>
        <label>
          Instructions: one step per line
          <textarea
            name="instructions"
            value={form.instructions}
            onChange={handleChange}
          />
        </label>
        <label>
          Country Id
          <input
            name="countryId"
            type="number"
            value={form.countryId}
            onChange={handleChange}
            required
          />
        </label>
        <label>
          Category Id
          <input
            name="categoryId"
            type="number"
            value={form.categoryId}
            onChange={handleChange}
            required
          />
        </label>
        <button type="submit" disabled={saving}>
          {saving ? "Saving..." : editing ? "Save changes" : "Create recipe"}
        </button>
      </form>
    </main>
  );
}
