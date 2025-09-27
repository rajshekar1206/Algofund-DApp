import type { RequestHandler } from "express";

export const handleHealth: RequestHandler = (_req, res) => {
  res.json({ status: "ok" });
};
