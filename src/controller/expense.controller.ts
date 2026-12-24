import { Request, Response } from "express";
import { prisma } from "../config/db.js";
import { expenseSchema } from "../validators/expense.schema.js";

export const getExpenses = async (req: Request, res: Response) => {
  const { categoryId, month } = req.query; // month: "2026-12"

  let createdAt;
  if (month) {
    const start = new Date(`${month}-01`);
    if (isNaN(start.getTime())) {
      return res
        .status(400)
        .json({ success: false, message: "Use month as YYYY-MM" });
    }
    const end = new Date(start);
    end.setUTCMonth(end.getUTCMonth() + 1);
    createdAt = { gte: start, lt: end };
  }

  const page = Math.max(Math.trunc(Number(req.query.page)) || 1, 1);
  const limit = 5;

  const expenses = await prisma.expense.findMany({
    where: {
      categoryId: categoryId ? Number(categoryId) : undefined,
      createdAt,
    },
    include: { category: true },
    orderBy: { createdAt: "desc" },
    skip: (page - 1) * limit,
    take: limit,
  });

  res.status(200).json({ success: true, data: expenses });
};

export const createExpense = async (req: Request, res: Response) => {
  const result = expenseSchema.safeParse(req.body);

  if (!result.success) {
    return res
      .status(400)
      .json({ success: false, errors: result.error.issues });
  }

  const { title, amount, categoryId } = result.data;

  if (categoryId) {
    const found = await prisma.category.findUnique({
      where: { id: categoryId },
    });

    if (!found) {
      return res
        .status(404)
        .json({ success: false, message: "Category not found" });
    }
  }

  const expense = await prisma.expense.create({
    data: { title, amount, categoryId },
    include: { category: true },
  });

  res.status(201).json({ success: true, data: expense });
};

export const updateExpense = async (req: Request, res: Response) => {
  const id = Number(req.params.id);

  const result = expenseSchema
    .pick({ title: true, amount: true })
    .partial()
    .safeParse(req.body);

  if (!result.success) {
    return res
      .status(400)
      .json({ success: false, errors: result.error.issues });
  }

  const { count } = await prisma.expense.updateMany({
    where: { id },
    data: result.data,
  });

  if (!count) {
    return res
      .status(404)
      .json({ success: false, message: "Expense not found" });
  }

  res
    .status(200)
    .json({ success: true, message: "Expense updated successfully" });
};

export const deleteExpense = async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const { count } = await prisma.expense.deleteMany({ where: { id } });

  if (!count) {
    return res
      .status(404)
      .json({ success: false, message: "Expense not found" });
  }

  res.status(200).json({ success: true, message: "Expense deleted" });
};

export const getSummary = async (req: Request, res: Response) => {
  const summary = await prisma.expense.groupBy({
    by: ["categoryId"],
    _sum: { amount: true },
  });

  res.status(200).json({ success: true, data: summary });
};

export const createWithCategory = async (req: Request, res: Response) => {
  const { title, amount, categoryName } = req.body;

  const expense = await prisma.$transaction(async (tx) => {
    const category = await tx.category.create({ data: { name: categoryName } });
    return tx.expense.create({
      data: { title, amount, categoryId: category.id },
    });
  });

  res.status(201).json({ success: true, data: expense });
};