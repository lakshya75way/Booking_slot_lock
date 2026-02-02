import { Request, Response, NextFunction } from "express";
import { AppError } from "../utils/errors";
import { ZodError } from "zod";

export const errorMiddleware = (
  err: Error | AppError | ZodError | unknown,
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ error: err.message });
    return;
  }

  if (err instanceof ZodError) {
    res.status(400).json({
      error: "Validation error",
      details: err.issues.map((e) => ({ path: e.path, message: e.message })),
    });
    return;
  }

  console.error(err);

  res.status(500).json({
    error: "Internal server error",
    message:
      err instanceof Error ? err.message : "An unexpected error occurred",
  });
};
