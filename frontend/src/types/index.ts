export type Category = {
  id: number;
  name: string;
};

export type Expense = {
  id: number;
  title: string;
  amount: string;
  categoryId: number | null;
  category: Category | null;
  createdAt: string;
};

export type ExpenseSummary = {
  categoryId: number | null;
  _sum: {
    amount: string | null;
  };
};

export type ExpenseFilters = {
  month: string;
  categoryId: string;
};

export type ExpenseInput = {
  title: string;
  amount: number;
  categoryId?: number;
};

export type ExpenseUpdate = {
  title?: string;
  amount?: number;
};
