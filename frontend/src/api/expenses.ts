import type {
  Category,
  Expense,
  ExpenseFilters,
  ExpenseInput,
  ExpenseSummary,
  ExpenseUpdate,
} from "../types";
import { apiRequest } from "./client";

export function getExpenses(filters: ExpenseFilters & { page: number }) {
  const params = new URLSearchParams({ page: String(filters.page) });
  if (filters.month) params.set("month", filters.month);
  if (filters.categoryId) params.set("categoryId", filters.categoryId);
  return apiRequest<Expense[]>(`/api/expenses?${params.toString()}`);
}

export function getExpenseSummary() {
  return apiRequest<ExpenseSummary[]>("/api/expenses/summary");
}

export function createExpense(input: ExpenseInput) {
  return apiRequest<Expense>("/api/expenses", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function updateExpense(id: number, input: ExpenseUpdate) {
  return apiRequest<Expense>(`/api/expenses/${id}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  });
}

export function deleteExpense(id: number) {
  return apiRequest<unknown>(`/api/expenses/${id}`, { method: "DELETE" });
}

export function createCategory(name: string) {
  return apiRequest<Category>("/api/categories", {
    method: "POST",
    body: JSON.stringify({ name }),
  });
}

export function deleteCategory(id: number) {
  return apiRequest<unknown>(`/api/categories/${id}`, { method: "DELETE" });
}
