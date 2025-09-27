import { describe, it, expect } from "vitest";
import request from "supertest";
import { createServer } from "../index";

const app = createServer();

describe("Validation", () => {
  it("rejects invalid create campaign", async () => {
    await request(app).post("/api/campaigns").send({}).expect(400);
  });
  it("rejects invalid donation", async () => {
    // first create valid campaign
    const create = await request(app).post("/api/campaigns").send({
      creator: "A",
      title: "t",
      description: "d",
      goalAlgos: 1,
      deadline: new Date(Date.now() + 86400000).toISOString(),
    });
    const id = create.body.campaign.id;
    await request(app).post(`/api/campaigns/${id}/donate`).send({}).expect(400);
  });
});
