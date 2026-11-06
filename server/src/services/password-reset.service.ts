import argon2 from "argon2";
import crypto from "node:crypto";

import { prisma } from "../lib/prisma.js";
import { sendPasswordResetOtp } from "./mail.service.js";

export async function createAndSendPasswordResetOtp(
  userId: number,
): Promise<void> {
  const user = await prisma.user.findUnique({
    where: {
      id: userId,
    },
    select: {
      id: true,
      username: true,
      email: true,
      firstName: true,
      isActive: true,
    },
  });

  if (!user || !user.isActive) {
    throw new Error("A felhasználó nem található vagy inaktív.");
  }

  const otp = crypto.randomInt(0, 1_000_000).toString().padStart(6, "0");

  const otpHash = await argon2.hash(otp, {
    type: argon2.argon2id,
  });

  const otpExpiresAt = new Date(Date.now() + 15 * 60 * 1000);

  await prisma.user.update({
    where: {
      id: user.id,
    },
    data: {
      otpHash,
      otpExpiresAt,
      otpAttempts: 0,
    },
  });

  try {
    await sendPasswordResetOtp({
      to: user.email,
      firstName: user.firstName,
      username: user.username,
      otp,
    });
  } catch (err) {
    await prisma.user.update({
      where: {
        id: user.id,
      },
      data: {
        otpHash: null,
        otpExpiresAt: null,
        otpAttempts: 0,
      },
    });

    throw err;
  }
}
