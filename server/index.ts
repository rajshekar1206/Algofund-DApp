import "dotenv/config";
import express from "express";
import cors from "cors";
import { handleDemo } from "./routes/demo";
import { handleHealth } from "./routes/health";
import { errorHandler } from "./middlewares/error";
import {
  listCampaigns,
  createCampaign,
  getCampaign,
  donate,
  withdraw,
} from "./routes/crowdfund";

export function createServer() {
  const app = express();

  // Middleware
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Health
  app.get("/health", handleHealth);

  // Example API routes
  app.get("/api/ping", (_req, res) => {
    const ping = process.env.PING_MESSAGE ?? "ping";
    res.json({ message: ping });
  });

  app.get("/api/demo", handleDemo);

  // Crowdfunding API
  app.get("/api/campaigns", listCampaigns);
  app.post("/api/campaigns", createCampaign);
  app.get("/api/campaigns/:id", getCampaign);
  app.post("/api/campaigns/:id/donate", donate);
  app.post("/api/campaigns/:id/withdraw", withdraw);

  // Error handling
  app.use(errorHandler);

  return app;
}
