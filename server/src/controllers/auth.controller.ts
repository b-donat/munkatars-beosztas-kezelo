import type { Request, Response, NextFunction } from "express";
import argon2 from "argon2";

import { prisma } from "../lib/prisma.js";
import { SESSION_COOKIE_NAME } from "../config/session.js";

const sessionCokieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
};

export async function login(req: Request, res: Response, next: NextFunction) {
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
        console.error(regErr);
        res.status(500).json({
          msg: "Sikertelen bejelentkezés",
        });
        return;
      }
      req.session.role = user.role;
      req.session.userId = user.id;

      req.session.save((saveErr) => {
        if (saveErr) {
          console.log(saveErr);

          res.status(500).json({
            msg: "Sikertelen bejelentkezés",
          });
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
): Promise<void> {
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
    req.session.destroy(() => {});

    res.status(401).json({
      msg: "Lejárt munkamenet.",
    });
    return;
  }
  res.status(200).json({
    user,
  });
}

export function logout(req: Request, res: Response): void {
  req.session.destroy((err) => {
    if (err) {
      console.error(err);
      res.status(500).json({
        msg: "Sikertelen kijelentkezés",
      });
      return;
    }
    res.clearCookie(SESSION_COOKIE_NAME, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
    });
    res.status(204).end();
  });
}
