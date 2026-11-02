import express from "express";
import dotenv from "dotenv";
import { prisma } from "./lib/prisma.js";

import maintenanceRouter from "./routers/maintenance.routes.js";
import { errorHandler } from "./middlewares/error.middleware.js";
dotenv.config({ path: "../.env" });

const app = express();
const port = Number(process.env.PORT) || 3000;

app.use(express.json());

app.get("/api/health", async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;

    res.status(200).json({
      status: "ok",
      database: "connected",
    });
  } catch (err) {
    console.error(err);

    res.status(500).json({
      status: "error",
      database: "disconnected",
    });
  }
});

app.use("/api/maintenance", maintenanceRouter);

app.use(errorHandler);

app.listen(port, () => {
  console.log(`Server running: http://localhost:${port}`);
});
