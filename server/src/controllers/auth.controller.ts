import type { Request, Response, NextFunction } from "express";
import argon2 from "argon2";

import { prisma } from "../lib/prisma.js";

import crypto from "node:crypto";

import {
  SESSION_COOKIE_NAME,
  sessionCookieOptions,
} from "../config/session.js";

import { passwordValidate } from "../utils/password.validation.js";

import { sendPasswordResetOtp } from "../services/mail.service.js";

export async function login(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const username =
      typeof req.body?.username === "string" ? req.body.username.trim() : "";

    const password =
      typeof req.body?.password === "string" ? req.body.password : "";

    if (!password || !username) {
      res.status(400).json({
        msg: "Add meg a felhasználónevet és a jelszót.",
      });
      return;
    }

    const user = await prisma.user.findUnique({
      where: {
        username,
      },
    });

    const isPasswordEqual =
      user?.isActive === true
        ? await argon2.verify(user.passwordHash, password).catch(() => false)
        : false;

    if (!isPasswordEqual || !user) {
      res.status(401).json({
        msg: "Hibás felhasználónév vagy jelszó.",
      });
      return;
    }
    req.session.regenerate((regErr) => {
      if (regErr) {
        next(regErr);
        return;
      }
      req.session.role = user.role;
      req.session.userId = user.id;

      req.session.save((saveErr) => {
        if (saveErr) {
          next(saveErr);
          return;
        }

        res.status(200).json({
          user: {
            id: user.id,
            username: user.username,
            lastName: user.lastName,
            firstName: user.firstName,
            role: user.role,
          },
        });
      });
    });
  } catch (err) {
    next(err);
  }
}

export async function getSessionUser(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const userId = req.session.userId;
    if (!userId) {
      res.status(401).json({
        msg: "Bejelentkezés szükséges.",
      });
      return;
    }

    const user = await prisma.user.findFirst({
      where: {
        id: userId,
        isActive: true,
      },
      select: {
        id: true,
        username: true,
        lastName: true,
        firstName: true,
        role: true,
      },
    });

    if (!user) {
      req.session.destroy((destroyErr) => {
        if (destroyErr) {
          next(destroyErr);
          return;
        }

        res.clearCookie(SESSION_COOKIE_NAME, sessionCookieOptions);
        res.status(401).json({
          msg: "Lejárt munkamenet.",
        });
      });
      return;
    }
    res.status(200).json({
      user,
    });
  } catch (err) {
    next(err);
  }
}

export function logout(req: Request, res: Response, next: NextFunction): void {
  req.session.destroy((err) => {
    if (err) {
      next(err);
      return;
    }
    res.clearCookie(SESSION_COOKIE_NAME, sessionCookieOptions);
    res.status(204).end();
  });
}

export async function forgotPassword(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const username =
      typeof req.body?.username === "string" ? req.body.username.trim() : "";

    if (!username) {
      res.status(400).json({
        msg: "Add meg a felhasználónevedet.",
      });

      return;
    }

    const user = await prisma.user.findUnique({
      where: {
        username,
      },
      select: {
        id: true,
        isActive: true,
        email: true,
        firstName: true,
      },
    });

    const userFacingMessage =
      "Ha létezik a megadott fiók, ellenőrizd az e-mail-fiókodat az ellenőrző kódért.";

    if (!user?.isActive) {
      res.status(200).json({
        msg: userFacingMessage,
      });
      return;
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
      console.error("A jelszó-visszaállító e-mail küldés nem sikerült.");

      res.status(503).json({
        msg: "Az ellenőrző kód küldése jelenleg nem érhető el. Próbáld újra később.",
        err,
      });
      return;
    }

    /*Ideiglenes fejelsztéshez csak */
    /*
    if (process.env.NODE_ENV === "development") {
      console.log(
        `Fejlesztői ellenőrzők kód a(z): ${username} fiókhoz: ${otp}`,
      );
    }
*/

    res.status(200).json({
      msg: userFacingMessage,
    });
  } catch (err) {
    next(err);
  }
}

export async function verifyOtp(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const username =
      typeof req.body?.username === "string" ? req.body.username.trim() : "";

    const otp = typeof req.body?.otp === "string" ? req.body.otp.trim() : "";

    if (!username || !/^\d{6}$/.test(otp)) {
      res.status(400).json({
        msg: "Az ellenőrző kód hibás vagy lejárt.",
      });
      return;
    }

    const user = await prisma.user.findUnique({
      where: {
        username,
      },
      select: {
        id: true,
        isActive: true,
        otpHash: true,
        otpExpiresAt: true,
        otpAttempts: true,
      },
    });

    if (
      !user?.isActive ||
      !user.otpExpiresAt ||
      !user.otpHash ||
      user.otpExpiresAt.getTime() <= Date.now() ||
      user.otpAttempts >= 5
    ) {
      res.status(400).json({
        msg: "Az ellenőrző kód hibás vagy lejárt.",
      });
      return;
    }

    const otpMatches = await argon2
      .verify(user.otpHash, otp)
      .catch(() => false);

    if (!otpMatches) {
      await prisma.user.update({
        where: {
          id: user.id,
        },
        data: {
          otpAttempts: {
            increment: 1,
          },
        },
      });

      res.status(400).json({
        msg: "Az ellenőrző kód hibás vagy lejárt.",
      });
      return;
    }

    res.status(200).json({
      msg: "Az ellenőrző kód érvényes.",
    });
  } catch (err) {
    next(err);
  }
}

export async function resetPassword(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const username =
      typeof req.body?.username === "string" ? req.body.username.trim() : "";

    const newPassword =
      typeof req.body?.newPassword === "string" ? req.body.newPassword : "";
    const otp = typeof req.body?.otp === "string" ? req.body.otp.trim() : "";

    if (!username || !/^\d{6}$/.test(otp)) {
      res.status(400).json({
        msg: "Az ellenőrző kód hibás vagy lejárt.",
      });
      return;
    }

    const passwordValidation = passwordValidate(newPassword);

    if (!passwordValidation.valid) {
      res.status(400).json({
        msg: passwordValidation.msg,
      });
    }

    const user = await prisma.user.findUnique({
      where: {
        username,
      },
      select: {
        id: true,
        isActive: true,
        otpHash: true,
        otpExpiresAt: true,
        otpAttempts: true,
      },
    });

    if (
      !user?.isActive ||
      !user.otpExpiresAt ||
      !user.otpHash ||
      user.otpExpiresAt.getTime() <= Date.now() ||
      user.otpAttempts >= 5
    ) {
      res.status(400).json({
        msg: "Az ellenőrző kód hibás vagy lejárt.",
      });
      return;
    }
    const otpMatches = await argon2
      .verify(user.otpHash, otp)
      .catch(() => false);

    if (!otpMatches) {
      await prisma.user.update({
        where: {
          id: user.id,
        },
        data: {
          otpAttempts: {
            increment: 1,
          },
        },
      });

      res.status(400).json({
        msg: "Az ellenőrzőkód hibás vagy lejárt.",
      });
      return;
    }

    const passwordHash = await argon2.hash(newPassword, {
      type: argon2.argon2id,
    });

    await prisma.$transaction(async (transaction) => {
      await transaction.user.update({
        where: {
          id: user.id,
        },
        data: {
          passwordHash,
          otpHash: null,
          otpExpiresAt: null,
          otpAttempts: 0,
        },
      });

      await transaction.$executeRaw`
    DELETE FROM user_sessions
    WHERE (sess::jsonb->>'userId')::int =${user.id}
    `;
    });

    res.status(200).json({
      msg: "A jelszó sikeresen megváltozott.",
    });
  } catch (err) {
    next(err);
  }
}
