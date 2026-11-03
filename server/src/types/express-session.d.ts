import type { UserRole } from "../../../generated/prisma/client.js";

declare module "express-session" {
  interface SessionData {
    userId: number;
    role: UserRole;
  }
}

export {};
