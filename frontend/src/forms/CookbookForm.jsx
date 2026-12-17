import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { cookbookApi } from "../api/cookbookApi";

const emptyForm = {
  name: "",
  description: "",
  isPublic: false,
};

export default function CookbookForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const editing = Boolean(id);

  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!editing) return;

    cookbookApi
      .getById(id)
      .then((cookbook) => {
        setForm({
          name: cookbook.name ?? "",
          description: cookbook.description ?? "",
          isPublic: cookbook.isPublic ?? "",
        });
      })
      .catch((err) => setError(err.message));
  }, [editing, id]);

  function handleChange(event) {
    const { name, value, checked, type } = event.target;
    setForm((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSaving(true);

    try {
      const saved = editing
        ? await cookbookApi.update(id, form)
        : await cookbookApi.create(form);
      navigate(`/cookbooks/${saved.id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="cookbook-detail">
      <h1>{editing ? "Edit cookbook" : "Create cookbook"}</h1>

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      <form className="recipe-form" onSubmit={handleSubmit}>
        <label>
          Name
          <input
            name="name"
            value={form.name}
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
        <label className="checkbox-label">
          <input
            type="checkbox"
            name="isPublic"
            checked={form.isPublic}
            onChange={handleChange}
          />
          Make this cookbook public
        </label>

        <button type="submit" disabled={saving}>
          {saving ? "Saving..." : editing ? "Save changes" : "Create cookbook"}
        </button>
      </form>
    </main>
  );
}
