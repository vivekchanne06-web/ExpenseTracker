import { Request, Response, NextFunction } from "express";

export const errorHandler = (err: any, req: Request, res: Response, next: NextFunction) => {
  if (err.code === "P2002") {
    return res.status(409).json({ success: false, message: "Already exists" });
  }

  console.error(err);
  res.status(err.status || 500).json({
    success: false,
    message: err.status ? err.message : "Something went wrong",
  });
};