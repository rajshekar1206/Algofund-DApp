import fs from "node:fs";
import path from "node:path";
import algosdk from "algosdk";

async function main() {
  const tealDir = path.join(process.cwd(), "contracts", "teal");
  const approvalPath = path.join(tealDir, "crowdfund_approval.teal");
  const clearPath = path.join(tealDir, "crowdfund_clear.teal");
  if (!fs.existsSync(approvalPath) || !fs.existsSync(clearPath)) {
    console.error("TEAL not found. Run: python scripts/compile_contracts.py");
    process.exit(1);
  }
  console.log("Ready to deploy using algosdk. Configure node/indexer endpoints in .env.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
