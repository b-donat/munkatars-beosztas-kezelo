import request from "supertest";
import { afterAll, describe, expect, it } from "vitest";
import app from "../app.js";
import { prisma } from "../lib/prisma.js";

describe("GET /api/health", () => {
  it("elérhető adatbázis esetén sikeres választ ad", async () => {
    const response = await request(app).get("/api/health");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      status: "ok",
      database: "connected",
    });
  });
});

afterAll(async () => {
  await prisma.$disconnect();
});
