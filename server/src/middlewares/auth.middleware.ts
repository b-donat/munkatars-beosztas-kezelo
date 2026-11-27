import type { Request, Response, NextFunction } from "express";

import type { UserRole } from "../../../generated/prisma/client.js";

export function authenticate(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  if (!req.session.userId) {
    res.status(401).json({
      msg: "Bejelentkezés szükséges.",
    });
    return;
  }

  next();
}

export function requireRoles(...allowedRoles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.session.userId) {
      res.status(401).json({
        msg: "Bejelentkezés szükséges.",
      });
      return;
    }

    const role = req.session.role;

    if (!role || !allowedRoles.includes(role)) {
      res.status(403).json({
        msg: "Nem rendelkezel a szükséges jogosúltságokkal",
      });
      return;
    }
    next();
  };
}
