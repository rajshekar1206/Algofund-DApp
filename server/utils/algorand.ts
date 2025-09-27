import algosdk from "algosdk";

export interface DonationGroupParams {
  appId: number;
  from: string;
  to: string;
  amountMicroalgos: number;
}

export function prepareDonationGroup(_c: DonationGroupParams): algosdk.Transaction[] {
  // Placeholder for constructing a grouped transaction: payment + app call
  // Implement with suggestedParams, assign group ID, return encoded txns
  return [];
}
