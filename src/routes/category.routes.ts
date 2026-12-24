import { Router } from "express";
import { createCategory, deleteCategory, } from "../controller/category.controller.js";

const router = Router();

router.post("/", createCategory);
router.delete("/:id", deleteCategory);

export default router;