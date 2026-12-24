import { Request, Response } from "express";
import { prisma } from "../config/db.js";

export const createCategory = async (req: Request, res: Response) => {

    const { name } = req.body;
    if(!name){
        return res.status(400).json({
            success: false,
            message: "Please provide category name"
        })
    }
    const  category = await prisma.category.create({
        data: {name}
    })

    res.status(201).json({
        success: true,
         data: category
    })
}

export const deleteCategory = async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const { count } = await prisma.category.deleteMany({ where: { id } });

  if (!count) {
    return res.status(404).json({ success: false, message: "Category not found" });
  }
  res.json({ success: true, message: "Category deleted" });
};

