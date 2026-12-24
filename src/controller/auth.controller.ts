import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { prisma } from "../config/db.js";

const authSchema = z.object({
  email: z.email(),
  password: z.string().min(6).max(72),
});

export const register = async (req: Request, res: Response) => {
  const result = authSchema.safeParse(req.body);
  if (!result.success) {
    return res
      .status(400)
      .json({
        success: false,
        message: "Valid email and 6+ character password required",
      });
  }
  const { email, password } = result.data;
  const user = await prisma.user.create({
    data: { email, password: await bcrypt.hash(password, 10) },
    select: { id: true, email: true },
  });
  res.status(201).json({ success: true, data: user });
};

export const login = async (req: Request, res: Response) => {
  const result = authSchema.safeParse(req.body);
  if (!result.success) {
    return res
      .status(400)
      .json({ success: false, message: "Valid email and password required" });
  }
  const { email, password } = result.data;
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res
      .status(401)
      .json({ success: false, message: "Invalid email or password" });
  }
  const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET!, {
    expiresIn: "1d",
  });
  res.json({ success: true, token });
};
