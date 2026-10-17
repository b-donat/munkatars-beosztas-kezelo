import dotenv from "dotenv";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../../../generated/prisma/client.js";

dotenv.config({ path: "../.env" });

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL from .env file is missing");
}

const adapter = new PrismaPg({ connectionString });

export const prisma = new PrismaClient({ adapter });
