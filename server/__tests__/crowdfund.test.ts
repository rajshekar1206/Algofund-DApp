import { describe, it, expect } from "vitest";
import request from "supertest";
import { createServer } from "../index";

const app = createServer();

describe("Crowdfund API", () => {
  it("creates and lists campaigns", async () => {
    const create = await request(app)
      .post("/api/campaigns")
      .send({
        creator: "TESTADDR",
        title: "Save the Rainforest",
        description: "Plant trees",
        goalAlgos: 100,
        deadline: new Date(Date.now() + 86400000).toISOString(),
      })
      .expect(201);

    expect(create.body.campaign.title).toBe("Save the Rainforest");

    const list = await request(app).get("/api/campaigns").expect(200);
    expect(Array.isArray(list.body.campaigns)).toBe(true);
    expect(list.body.campaigns.length).toBeGreaterThan(0);
  });
});
