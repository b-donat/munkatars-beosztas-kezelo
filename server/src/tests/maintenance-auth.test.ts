import request from "supertest";
import { describe, expect, it } from "vitest";
import app from "../app.js";

describe("Karbantartási API jogosultságkezelése", () => {
  const unauthorized = [401, 403];

  it("nem engedi lekérni a feladatokat", async () => {
    const response = await request(app).get("/api/maintenance/tasks");

    expect(unauthorized).toContain(response.status);
  });

  it("nem engedi lekérni a karbantartókat", async () => {
    const response = await request(app).get("/api/maintenance/workers");

    expect(unauthorized).toContain(response.status);
  });

  it("nem engedi lekérni a saját feladatokat", async () => {
    const response = await request(app).get("/api/maintenance/tasks/my");

    expect(unauthorized).toContain(response.status);
  });

  it("nem engedi lekérni a helyiségeket", async () => {
    const response = await request(app).get("/api/maintenance/locations");

    expect(unauthorized).toContain(response.status);
  });

  it("nem engedi létrehozni a feladatot", async () => {
    const response = await request(app).post("/api/maintenance/tasks").send({});

    expect(unauthorized).toContain(response.status);
  });

  it("nem engedi kiosztani a feladatot", async () => {
    const response = await request(app)
      .patch("/api/maintenance/tasks/1/assign")
      .send({});

    expect(unauthorized).toContain(response.status);
  });

  it("nem engedi megszakítani a feladatot", async () => {
    const response = await request(app)
      .patch("/api/maintenance/tasks/1/cancel")
      .send({});

    expect(unauthorized).toContain(response.status);
  });

  it("nem engedi készre jelenteni a feladatot", async () => {
    const response = await request(app)
      .patch("/api/maintenance/tasks/1/complete")
      .send({});

    expect(unauthorized).toContain(response.status);
  });

  it("nem engedi jóváhagyni a feladatot", async () => {
    const response = await request(app)
      .patch("/api/maintenance/tasks/1/approve")
      .send({});

    expect(unauthorized).toContain(response.status);
  });

  it("nem engedi javításra visszaküldeni a feladatot", async () => {
    const response = await request(app)
      .patch("/api/maintenance/tasks/1/rework")
      .send({});

    expect(unauthorized).toContain(response.status);
  });
});
