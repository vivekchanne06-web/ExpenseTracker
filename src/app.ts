import express from 'express';
import expenseRoutes from './routes/expense.routes.js';
import categoryRoutes from './routes/category.routes.js';
import { errorHandler } from "./middleware/error.middleware.js";


const app = express();
app.use(express.json());
app.use(errorHandler);
app.use('/api/expenses', expenseRoutes);
app.use('/api/categories', categoryRoutes);


export default app;