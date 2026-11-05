import { rateLimit } from "express-rate-limit";

export const forgotPasswordRateLimit = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 6,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    msg: "Túl sok próbálkozás. Próbáld újra később.",
  },
});

export const resetPassordRateLimit = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    msg: "Túl sok próbálkozás. Próbáld újra később.",
  },
});
