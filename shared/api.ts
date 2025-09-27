/**
 * Shared types for client and server
 */

export interface DemoResponse {
  message: string;
}

export interface Campaign {
  id: string;
  creator: string; // wallet address
  title: string;
  description: string;
  goalAlgos: number; // in ALGOs
  deadline: string; // ISO date
  raisedAlgos: number;
  createdAt: string; // ISO date
  status: "active" | "succeeded" | "failed";
}

export interface CreateCampaignInput {
  creator: string;
  title: string;
  description: string;
  goalAlgos: number;
  deadline: string;
}

export interface DonationInput {
  donor: string;
  amountAlgos: number;
}

export interface CampaignListResponse {
  campaigns: Campaign[];
}

export interface CreateCampaignResponse {
  campaign: Campaign;
}

export interface DonationResponse {
  ok: boolean;
  campaign: Campaign;
}
