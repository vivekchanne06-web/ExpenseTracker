import {Router} from 'express';
import { getExpenses, createExpense, deleteExpense, updateExpense, getSummary, createWithCategory } from '../controller/expense.controller.js';
const router = Router();

router.get('/', getExpenses);
router.post('/', createExpense);
router.delete('/:id', deleteExpense);
router.patch('/:id', updateExpense);
router.get("/summary", getSummary);
router.post("/with-category", createWithCategory);


export default router;