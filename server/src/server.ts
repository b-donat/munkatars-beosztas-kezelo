import express from "express";
import dotenv from "dotenv";
import helmet from "helmet";

import { prisma } from "./lib/prisma.js";
import { sessionMiddleware } from "./config/session.js";
import { errorHandler } from "./middlewares/error.middleware.js";

import authRouter from "./routers/auth.routes.js";
import maintenanceRouter from "./routers/maintenance.routes.js";
import adminRouter from "./routers/admin.routes.js";
import areasRouter from "./routers/areas.routes.js";
import locationsRouter from "./routers/locations.routes.js";

import cleaningRouter from "./routers/cleaning.routes.js";

import transportRoutes from "./routers/transport.routes.js";

dotenv.config({ path: "../.env" });

const app = express();
const port = Number(process.env.APP_PORT) || Number(process.env.PORT) || 3000;

if (process.env.NODE_ENV === "production") {
  app.set("trust proxy", 1);
}

app.use(helmet());
app.use(express.json());
app.use(sessionMiddleware);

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

app.use("/api/auth", authRouter);

app.use("/api/maintenance", maintenanceRouter);

app.use("/api/admin", adminRouter);

app.use("/api/areas", areasRouter);

app.use("/api/locations", locationsRouter);

app.use("/api/cleaning", cleaningRouter);

app.use("/api/transport", transportRoutes);

app.use(errorHandler);

app.listen(port, () => {
  console.log(`Server running: http://localhost:${port}`);
});
