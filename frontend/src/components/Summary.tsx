import type { Category, ExpenseSummary } from "../types";
import { formatRupees } from "../utils/formatCurrency";

type SummaryProps = {
  summary: ExpenseSummary[];
  categories: Category[];
  isLoading: boolean;
  error: string;
};

export function Summary({ summary, categories, isLoading, error }: SummaryProps) {
  const total = summary.reduce((sum, item) => sum + Number(item._sum.amount ?? 0), 0);

  return (
    <div className="sheet-summary" aria-label="Category totals">
      <span className="summary-tab">Totals</span>
      {isLoading ? (
        <span className="summary-status">Loading…</span>
      ) : error ? (
        <span className="summary-status summary-error" role="alert">Totals unavailable</span>
      ) : summary.length === 0 ? (
        <span className="summary-status">No totals</span>
      ) : (
        <>
          <span className="summary-total-cell"><strong>Total</strong> {formatRupees(total)}</span>
          {summary.map((item) => (
            <span className="summary-total-cell" key={item.categoryId ?? "uncategorized"}>
              <strong>{categoryName(item.categoryId, categories)}</strong>
              {formatRupees(item._sum.amount)}
            </span>
          ))}
        </>
      )}
    </div>
  );
}

function categoryName(categoryId: number | null, categories: Category[]) {
  if (categoryId === null) return "Uncategorized";
  return categories.find((category) => category.id === categoryId)?.name ?? `Category ${categoryId}`;
}
