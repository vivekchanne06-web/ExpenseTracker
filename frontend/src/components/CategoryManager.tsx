import { useState, type FormEvent } from "react";
import type { Category } from "../types";

type CategoryManagerProps = {
  categories: Category[];
  onCreate: (name: string) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
};

export function CategoryManager({ categories, onCreate, onDelete }: CategoryManagerProps) {
  const [name, setName] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) return;
    setError("");
    setIsSaving(true);
    try {
      await onCreate(trimmedName);
      setName("");
    } catch (createError) {
      setError(createError instanceof Error ? createError.message : "Could not create category.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(category: Category) {
    setError("");
    try {
      await onDelete(category.id);
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Could not delete category.");
    }
  }

  return (
    <details className="category-menu">
      <summary className="button button-plain">Add category <span aria-hidden="true">▾</span></summary>
      <div className="category-popover">
        <form className="category-form" onSubmit={handleSubmit}>
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Category name"
            maxLength={60}
            aria-label="New category name"
            required
          />
          <button className="button button-green" type="submit" disabled={isSaving}>
            {isSaving ? "Adding…" : "Add"}
          </button>
        </form>
        {error && <p className="category-error" role="alert">{error}</p>}
        <div className="category-list-label">Available categories</div>
        {categories.length === 0 ? (
          <p className="category-empty">No categories yet.</p>
        ) : (
          <ul className="category-list">
            {categories.map((category) => (
              <li key={category.id}>
                <span>{category.name}</span>
                <button
                  type="button"
                  className="category-delete"
                  aria-label={`Delete ${category.name} category`}
                  onClick={() => void handleDelete(category)}
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </details>
  );
}
