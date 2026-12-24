import express from "express";
import authRoutes from "./routes/auth.routes.js";
import expenseRoutes from "./routes/expense.routes.js";
import categoryRoutes from "./routes/category.routes.js";
import { auth } from "./middleware/auth.middleware.js";
import { errorHandler } from "./middleware/error.middleware.js";

const app = express();
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/expenses", auth, expenseRoutes);
app.use("/api/categories", auth, categoryRoutes);
app.use(errorHandler);

export default app;