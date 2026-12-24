import { useState, type FormEvent, type KeyboardEvent } from "react";
import type { Category, Expense, ExpenseInput, ExpenseUpdate } from "../types";
import { formatRupees } from "../utils/formatCurrency";

type ExpenseListProps = {
  expenses: Expense[];
  categories: Category[];
  isLoading: boolean;
  loadError: string;
  onRetry: () => void;
  onCreate: (input: ExpenseInput) => Promise<void>;
  onUpdate: (id: number, input: ExpenseUpdate) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
};

export function ExpenseList({
  expenses,
  categories,
  isLoading,
  loadError,
  onRetry,
  onCreate,
  onUpdate,
  onDelete,
}: ExpenseListProps) {
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [createError, setCreateError] = useState("");

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCreateError("");
    setIsSaving(true);
    try {
      await onCreate({
        title: title.trim(),
        amount: Number(amount),
        ...(categoryId ? { categoryId: Number(categoryId) } : {}),
      });
      setTitle("");
      setAmount("");
      setCategoryId("");
    } catch (error) {
      setCreateError(error instanceof Error ? error.message : "Could not add expense.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <>
      {loadError && (
        <div className="sheet-error" role="alert">
          <span>{loadError}</span>
          <button type="button" className="text-link" onClick={onRetry}>Retry</button>
        </div>
      )}
      <form className="add-expense-bar" onSubmit={handleCreate}>
        <input
          className="add-title-input"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Expense title"
          maxLength={120}
          aria-label="New expense title"
          required
        />
        <select
          className="add-category-input"
          value={categoryId}
          onChange={(event) => setCategoryId(event.target.value)}
          aria-label="New expense category"
        >
          <option value="">Uncategorized</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>{category.name}</option>
          ))}
        </select>
        <div className="add-amount-wrap">
          <span aria-hidden="true">₹</span>
          <input
            className="add-amount-input"
            type="number"
            min="0.01"
            step="0.01"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            placeholder="0.00"
            aria-label="New expense amount"
            required
          />
        </div>
        <button className="button button-green add-expense-button" type="submit" disabled={isSaving}>
          {isSaving ? "Adding…" : "Add expense"}
        </button>
      </form>
      {createError && <div className="inline-alert" role="alert">{createError}</div>}
      <div className="sheet-scroll">
        <table className="sheet-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Title</th>
              <th>Category</th>
              <th className="amount-heading">Amount</th>
              <th className="actions-heading">Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr><td className="table-message" colSpan={5}>Loading expenses…</td></tr>
            ) : loadError ? (
              <tr><td className="table-message" colSpan={5}>Could not load expenses.</td></tr>
            ) : expenses.length === 0 ? (
              <tr><td className="table-message" colSpan={5}>No expenses found. Add one above.</td></tr>
            ) : (
              expenses.map((expense) => (
                <ExpenseRow
                  key={expense.id}
                  expense={expense}
                  onUpdate={onUpdate}
                  onDelete={onDelete}
                />
              ))
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}

type ExpenseRowProps = {
  expense: Expense;
  onUpdate: ExpenseListProps["onUpdate"];
  onDelete: ExpenseListProps["onDelete"];
};

function ExpenseRow({ expense, onUpdate, onDelete }: ExpenseRowProps) {
  const [editingField, setEditingField] = useState<"title" | "amount" | null>(null);
  const [title, setTitle] = useState(expense.title);
  const [amount, setAmount] = useState(expense.amount);
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState("");

  function cancelEdit() {
    setTitle(expense.title);
    setAmount(expense.amount);
    setEditingField(null);
    setError("");
  }

  async function saveEdit(field: "title" | "amount") {
    setError("");
    setIsBusy(true);
    try {
      if (field === "title") {
        const value = title.trim();
        if (!value) {
          setError("Title is required.");
          return;
        }
        await onUpdate(expense.id, { title: value });
      } else {
        const value = Number(amount);
        if (!Number.isFinite(value) || value <= 0) {
          setError("Enter an amount greater than zero.");
          return;
        }
        await onUpdate(expense.id, { amount: value });
      }
      setEditingField(null);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not update expense.");
    } finally {
      setIsBusy(false);
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>, field: "title" | "amount") {
    if (event.key === "Enter") {
      event.preventDefault();
      void saveEdit(field);
    } else if (event.key === "Escape") {
      event.preventDefault();
      cancelEdit();
    }
  }

  async function handleDelete() {
    setError("");
    setIsBusy(true);
    try {
      await onDelete(expense.id);
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Could not delete expense.");
      setIsBusy(false);
    }
  }

  return (
    <>
      <tr className="expense-row">
        <td className="date-cell">{formatDate(expense.createdAt)}</td>
        <td
          className="editable-cell"
          onClick={() => {
            if (!isBusy && editingField !== "title") {
              setTitle(expense.title);
              setEditingField("title");
            }
          }}
        >
          {editingField === "title" ? (
            <input
              className="cell-input editing"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              onKeyDown={(event) => handleKeyDown(event, "title")}
              aria-label={`Edit title for ${expense.title}`}
              maxLength={120}
              autoFocus
            />
          ) : <span>{expense.title}</span>}
        </td>
        <td className="category-cell">
          <span className="category-pill">{expense.category?.name ?? "Uncategorized"}</span>
        </td>
        <td
          className="amount-cell editable-cell"
          onClick={() => {
            if (!isBusy && editingField !== "amount") {
              setAmount(expense.amount);
              setEditingField("amount");
            }
          }}
        >
          {editingField === "amount" ? (
            <input
              className="cell-input amount-input editing"
              type="number"
              min="0.01"
              step="0.01"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              onKeyDown={(event) => handleKeyDown(event, "amount")}
              aria-label={`Edit amount for ${expense.title}`}
              autoFocus
            />
          ) : <span>{formatRupees(expense.amount)}</span>}
        </td>
        <td className="actions-cell">
          <button
            className="icon-action"
            type="button"
            aria-label={`Edit ${expense.title}`}
            title={`Edit ${expense.title}`}
            disabled={isBusy}
            onClick={() => {
              setTitle(expense.title);
              setEditingField("title");
            }}
          >
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="m14 5 5 5M4 20l4.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10L4 20Z" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <button
            className="icon-action danger-action"
            type="button"
            aria-label={`Delete ${expense.title}`}
            title={`Delete ${expense.title}`}
            disabled={isBusy}
            onClick={handleDelete}
          >
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M4.5 7h15M9 7V4.5h6V7m-8 0 .8 12.5h8.4L17 7m-5 3v6m-3-6 .4 6m5.6-6-.4 6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </td>
      </tr>
      {error && <tr><td className="inline-error" colSpan={5} role="alert">{error}</td></tr>}
    </>
  );
}

function formatDate(date: string) {
  const parsed = new Date(date);
  return Number.isNaN(parsed.getTime())
    ? date
    : new Intl.DateTimeFormat("en-IN", { day: "2-digit", month: "short", year: "numeric" }).format(parsed);
}
