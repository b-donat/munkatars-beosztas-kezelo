import request from "supertest";
import { describe, expect, it } from "vitest";
import app from "../app.js";

describe("Karbantartási API jogosultságkezelése", () => {
  it("bejelentkezés nélkül nem engedi lekérni a feladatokat", async () => {
    const response = await request(app).get("/api/maintenance/tasks");

    expect([401, 403]).toContain(response.status);
  });
});
