import type { ErrorRequestHandler } from "express";

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  const status = (err && (err as any).status) || 500;
  const message = (err && (err as any).message) || "Internal Server Error";
  if (status >= 500) {
    // Avoid leaking sensitive info
    console.error(err);
  }
  res.status(status).json({ message });
};
