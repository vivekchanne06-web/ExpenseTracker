import { z } from "zod";

export const expenseSchema = z.object({
  title: z.string().trim().min(1),
  amount: z.number().positive(),
  categoryId: z.number().int().positive().optional(),
});