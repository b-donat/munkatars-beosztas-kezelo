import express from "express";
import session from "express-session";
import request from "supertest";

import { describe, expect, it, vi } from "vitest";

import cleaningTaskRouter from "../routers/cleaning-task.routes.js";
import { prisma } from "../lib/prisma.js";

vi.mock("../lib/prisma.js", () => ({
  prisma: {
    location: {
      findFirst: vi.fn(),
    },
    user: {
      findFirst: vi.fn(),
    },
    cleaningTask: {
      create: vi.fn(),
    },
  },
}));

const app = express();

app.use(express.json());

app.use(
  session({
    secret: "test-secret",
    resave: false,
    saveUninitialized: false,
  }),
);

app.use((req, res, next) => {
  req.session.userId = 1;
  req.session.role = "CLEANING_MANAGER";
  next();
});

app.use(cleaningTaskRouter);

const mockTask = {
  id: 1,
  title: "WC takarítás",
  taskDate: new Date("2030-12-31"),
  status: "PENDING" as const,
  cleanerId: 2,
  locationId: 1,

  location: {
    id: 1,
    name: "WC 1",
    roomNumber: 11,

    area: {
      id: 5,
      name: "WC folyosó",
    },
  },

  cleaner: {
    id: 2,
    firstName: "Teszt",
    lastName: "Takarító",
  },

  inspectorComment: null,
  cleanerComment: null,
};

describe("POST /tasks", () => {
  it("a takarításvezető sikeresen létrehozhat egy takarítási feladatot", async () => {
    const requestBody = {
      taskDate: "2030-12-31",
      locationId: 1,
      cleanerId: 2,
      title: "WC takarítás",
    };

    vi.mocked(prisma.location.findFirst, { partial: true }).mockResolvedValue({
      id: 1,
    });

    vi.mocked(prisma.user.findFirst, { partial: true }).mockResolvedValue({
      id: 2,
    });

    vi.mocked(prisma.cleaningTask.create, {
      partial: true,
    }).mockResolvedValue(mockTask);

    const response = await request(app).post("/tasks").send(requestBody);

    expect(response.status).toBe(201);

    expect(prisma.cleaningTask.create).toHaveBeenCalledTimes(1);

    expect(prisma.cleaningTask.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: {
          ...requestBody,
          taskDate: new Date(requestBody.taskDate),
          status: "PENDING",
        },
      }),
    );

    expect(response.body).toBe(mockTask.id);
  });
});
