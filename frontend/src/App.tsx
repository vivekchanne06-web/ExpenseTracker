import { useEffect, useState } from "react";
import {
  createCategory,
  createExpense,
  deleteCategory,
  deleteExpense,
  getExpenseSummary,
  getExpenses,
  updateExpense,
} from "./api/expenses";
import {
  AUTH_UNAUTHORIZED_EVENT,
  clearStoredSession,
  getStoredEmail,
  getStoredToken,
  storeSession,
} from "./api/session";
import { AuthScreen } from "./components/AuthScreen";
import { CategoryManager } from "./components/CategoryManager";
import { ExpenseList } from "./components/ExpenseList";
import { Summary } from "./components/Summary";
import { formatRupees } from "./utils/formatCurrency";
import type {
  Category,
  Expense,
  ExpenseFilters,
  ExpenseInput,
  ExpenseSummary,
  ExpenseUpdate,
} from "./types";

const PAGE_SIZE = 5;

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(() => Boolean(getStoredToken()));
  const [userEmail, setUserEmail] = useState(() => getStoredEmail());
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [summary, setSummary] = useState<ExpenseSummary[]>([]);
  const [filters, setFilters] = useState<ExpenseFilters>({ month: "", categoryId: "" });
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [summaryLoading, setSummaryLoading] = useState(true);
  const [summaryError, setSummaryError] = useState("");

  useEffect(() => {
    function handleUnauthorized() {
      resetWorkspace();
    }

    window.addEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized);
    return () => window.removeEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized);
  }, []);

  useEffect(() => {
    if (!isAuthenticated) return;
    let isCurrent = true;

    async function loadExpenses() {
      setIsLoading(true);
      setLoadError("");
      try {
        const items = await getExpenses({ ...filters, page });
        if (!isCurrent) return;
        setExpenses(items);
        const loadedCategories = items.flatMap((expense) =>
          expense.category ? [expense.category] : [],
        );
        setCategories((current) => mergeCategories(current, loadedCategories));
      } catch (error: unknown) {
        if (isCurrent) setLoadError(errorMessage(error));
      } finally {
        if (isCurrent) setIsLoading(false);
      }
    }

    void loadExpenses();
    return () => {
      isCurrent = false;
    };
  }, [filters, isAuthenticated, page, reloadKey]);

  useEffect(() => {
    if (!isAuthenticated) return;
    let isCurrent = true;

    async function loadSummary() {
      setSummaryLoading(true);
      setSummaryError("");
      try {
        const items = await getExpenseSummary();
        if (isCurrent) setSummary(items);
      } catch (error: unknown) {
        if (isCurrent) setSummaryError(errorMessage(error));
      } finally {
        if (isCurrent) setSummaryLoading(false);
      }
    }

    void loadSummary();
    return () => {
      isCurrent = false;
    };
  }, [isAuthenticated, reloadKey]);

  function resetWorkspace() {
    clearStoredSession();
    setIsAuthenticated(false);
    setUserEmail("");
    setExpenses([]);
    setCategories([]);
    setSummary([]);
    setFilters({ month: "", categoryId: "" });
    setPage(1);
    setLoadError("");
    setSummaryError("");
    setIsLoading(true);
    setSummaryLoading(true);
  }

  function handleLogin(email: string, token: string) {
    storeSession(token, email);
    setUserEmail(email);
    setIsAuthenticated(true);
    setReloadKey((key) => key + 1);
  }

  async function handleCreateExpense(input: ExpenseInput) {
    await createExpense(input);
    setReloadKey((key) => key + 1);
  }

  async function handleUpdateExpense(id: number, input: ExpenseUpdate) {
    await updateExpense(id, input);
    setReloadKey((key) => key + 1);
  }

  async function handleDeleteExpense(id: number) {
    await deleteExpense(id);
    if (expenses.length === 1 && page > 1) {
      setPage((currentPage) => currentPage - 1);
    }
    setReloadKey((key) => key + 1);
  }

  async function handleCreateCategory(name: string) {
    const category = await createCategory(name);
    setCategories((current) => mergeCategories(current, [category]));
  }

  async function handleDeleteCategory(categoryId: number) {
    await deleteCategory(categoryId);
    setCategories((current) => current.filter((category) => category.id !== categoryId));
    if (filters.categoryId === String(categoryId)) {
      setFilters((current) => ({ ...current, categoryId: "" }));
      setPage(1);
    }
    setReloadKey((key) => key + 1);
  }

  const totalSpent = summary.reduce((total, item) => total + Number(item._sum.amount ?? 0), 0);
  const topCategory = summary.reduce<ExpenseSummary | null>((top, item) => {
    if (!top || Number(item._sum.amount ?? 0) > Number(top._sum.amount ?? 0)) return item;
    return top;
  }, null);
  const topCategoryName = topCategory
    ? topCategory.categoryId === null
      ? "Uncategorized"
      : categories.find((category) => category.id === topCategory.categoryId)?.name ??
        `Category ${topCategory.categoryId}`
    : "No spending yet";

  if (!isAuthenticated) {
    return <AuthScreen onAuthenticated={handleLogin} />;
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="app-brand" href="/" aria-label="Expense Tracker home">
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <path d="M5 18V11M12 18V5M19 18v-9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </span>
          <span>Expense Tracker</span>
        </a>
        <div className="user-actions">
          <span className="user-email">{userEmail}</span>
          <button className="button button-plain" onClick={resetWorkspace}>Log out</button>
        </div>
      </header>

      <div className="dashboard-main">
        <section className="page-heading">
          <div>
            <h1>Overview</h1>
            <p>Your spending at a glance.</p>
          </div>
        </section>

        <section className="stats-grid" aria-label="Spending overview">
          <article className="stat-card">
            <p className="stat-label">Total spent · all time</p>
            <p className="stat-value">
              {summaryLoading ? "Loading…" : summaryError ? "Unavailable" : formatRupees(totalSpent)}
            </p>
            <p className="stat-note">Across all categories</p>
          </article>
          <article className="stat-card">
            <p className="stat-label">Expenses on this page</p>
            <p className="stat-value">{isLoading ? "—" : expenses.length}</p>
            <p className="stat-note">Page {page}</p>
          </article>
          <article className="stat-card">
            <p className="stat-label">Top category · all time</p>
            <p className="stat-value stat-value-category">
              {summaryLoading ? "Loading…" : summaryError ? "Unavailable" : topCategoryName}
            </p>
            <p className="stat-note">
              {topCategory && !summaryLoading && !summaryError
                ? formatRupees(topCategory._sum.amount)
                : "Based on category totals"}
            </p>
          </article>
        </section>

        <section className="table-panel" aria-label="Expenses">
          <div className="panel-toolbar">
            <div className="panel-title">
              <h2>Transactions</h2>
              <span>{isLoading ? "Loading…" : `${expenses.length} on this page`}</span>
            </div>
            <div className="filters">
              <CategoryManager
                categories={categories}
                onCreate={handleCreateCategory}
                onDelete={handleDeleteCategory}
              />
              <label className="filter-control">
                <span>Month</span>
                <input
                  type="month"
                  value={filters.month}
                  onChange={(event) => {
                    setFilters((current) => ({ ...current, month: event.target.value }));
                    setPage(1);
                  }}
                  aria-label="Filter expenses by month"
                />
              </label>
              <label className="filter-control">
                <span>Category</span>
                <select
                  value={filters.categoryId}
                  onChange={(event) => {
                    setFilters((current) => ({ ...current, categoryId: event.target.value }));
                    setPage(1);
                  }}
                  aria-label="Filter expenses by category"
                >
                  <option value="">All categories</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>{category.name}</option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          <ExpenseList
            expenses={expenses}
            categories={categories}
            isLoading={isLoading}
            loadError={loadError}
            onRetry={() => setReloadKey((key) => key + 1)}
            onCreate={handleCreateExpense}
            onUpdate={handleUpdateExpense}
            onDelete={handleDeleteExpense}
          />

          <div className="statusbar">
            <span className="status-count">
              {isLoading ? "Loading expenses…" : `${expenses.length} ${expenses.length === 1 ? "expense" : "expenses"}`}
            </span>
            <div className="pagination">
              <button
                className="status-button"
                onClick={() => setPage((currentPage) => Math.max(1, currentPage - 1))}
                disabled={page === 1 || isLoading}
                aria-label="Previous page"
              >
                ‹
              </button>
              <span>Page {page}</span>
              <button
                className="status-button"
                onClick={() => setPage((currentPage) => currentPage + 1)}
                disabled={expenses.length < PAGE_SIZE || isLoading || Boolean(loadError)}
                aria-label="Next page"
              >
                ›
              </button>
            </div>
          </div>
        </section>

        <section className="breakdown-panel" aria-labelledby="breakdown-title">
          <div className="breakdown-heading">
            <h2 id="breakdown-title">Category breakdown</h2>
            <span>All-time totals</span>
          </div>
          <Summary
            summary={summary}
            categories={categories}
            isLoading={summaryLoading}
            error={summaryError}
          />
        </section>
      </div>
    </main>
  );
}

function mergeCategories(current: Category[], incoming: Category[]) {
  const categoriesById = new Map(current.map((category) => [category.id, category]));
  for (const category of incoming) categoriesById.set(category.id, category);
  return [...categoriesById.values()].sort((first, second) =>
    first.name.localeCompare(second.name),
  );
}

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : "An unexpected error occurred.";
}
