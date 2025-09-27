import type { RequestHandler } from "express";
import { randomUUID } from "node:crypto";
import type {
  Campaign,
  CreateCampaignInput,
  CampaignListResponse,
  CreateCampaignResponse,
  DonationInput,
  DonationResponse,
} from "@shared/api";

// In-memory store as a fallback when DB is not configured
const campaigns = new Map<string, Campaign>();

function recomputeStatus(c: Campaign): Campaign["status"] {
  const now = Date.now();
  const deadlineMs = new Date(c.deadline).getTime();
  if (c.raisedAlgos >= c.goalAlgos) return "succeeded";
  if (now > deadlineMs && c.raisedAlgos < c.goalAlgos) return "failed";
  return "active";
}

export const listCampaigns: RequestHandler = (_req, res) => {
  const items = Array.from(campaigns.values())
    .map((c) => ({ ...c, status: recomputeStatus(c) }))
    .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
  const response: CampaignListResponse = { campaigns: items };
  res.json(response);
};

export const createCampaign: RequestHandler = (req, res) => {
  const body = req.body as CreateCampaignInput;
  if (!body?.creator || !body?.title || !body?.goalAlgos || !body?.deadline) {
    return res.status(400).json({ message: "Invalid input" });
  }
  const id = randomUUID();
  const campaign: Campaign = {
    id,
    creator: body.creator,
    title: body.title,
    description: body.description || "",
    goalAlgos: Number(body.goalAlgos),
    deadline: new Date(body.deadline).toISOString(),
    raisedAlgos: 0,
    createdAt: new Date().toISOString(),
    status: "active",
  };
  campaigns.set(id, campaign);
  const response: CreateCampaignResponse = { campaign };
  res.status(201).json(response);
};

export const getCampaign: RequestHandler = (req, res) => {
  const id = req.params.id;
  const c = campaigns.get(id);
  if (!c) return res.status(404).json({ message: "Not found" });
  res.json({ campaign: { ...c, status: recomputeStatus(c) } });
};

export const donate: RequestHandler = (req, res) => {
  const id = req.params.id;
  const body = req.body as DonationInput;
  const c = campaigns.get(id);
  if (!c) return res.status(404).json({ message: "Not found" });
  if (!body?.donor || !body?.amountAlgos || body.amountAlgos <= 0)
    return res.status(400).json({ message: "Invalid input" });

  // Here we would construct a grouped transaction (payment + app call)
  // and return it for the client to sign via wallet. For now, record donation.
  const updated: Campaign = { ...c, raisedAlgos: c.raisedAlgos + body.amountAlgos };
  updated.status = recomputeStatus(updated);
  campaigns.set(id, updated);
  const response: DonationResponse = { ok: true, campaign: updated };
  res.json(response);
};

export const withdraw: RequestHandler = (req, res) => {
  const id = req.params.id;
  const c = campaigns.get(id);
  if (!c) return res.status(404).json({ message: "Not found" });
  if (c.creator !== req.body?.creator)
    return res.status(403).json({ message: "Only creator can withdraw" });
  const status = recomputeStatus(c);
  if (status !== "succeeded")
    return res.status(400).json({ message: "Campaign not successful" });

  // In real implementation, construct app call + payment to creator as group
  // For demo, mark as succeeded and no-op
  return res.json({ ok: true, campaign: { ...c, status } });
};
