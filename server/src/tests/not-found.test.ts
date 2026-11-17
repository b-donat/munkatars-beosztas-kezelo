import request from "supertest";
import { describe, expect, it } from "vitest";
import app from "../app.js";

describe("Nem létező API-végpont", () => {
  it("404-es állapotkódot ad vissza", async () => {
    const response = await request(app).get("/api/nem-letezo-vegpont");

    expect(response.status).toBe(404);
  });
});
