import type { Request, Response } from "express";
import { prisma } from "../lib/prisma.js";

export async function login(req: Request, res: Response) {
  const { username } = req.body;

  const user = await prisma.user.findUnique({
    where: { username },
  });

  res.json({ user });
}
