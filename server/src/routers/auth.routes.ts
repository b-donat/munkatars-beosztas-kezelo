import { Router } from "express";

import {
  login,
  getSessionUser,
  forgotPassword,
  logout,
  verifyOtp,
  resetPassword,
} from "../controllers/auth.controller.js";

import {
  forgotPasswordRateLimit,
  resetPassordRateLimit,
} from "../middlewares/auth-rate-limit.middleware.js";

const router = Router();

router.post("/login", login);
router.get("/session", getSessionUser);
router.post("/logout", logout);

router.post("/forgot-password", forgotPasswordRateLimit, forgotPassword);

router.post("/verify-otp", resetPassordRateLimit, verifyOtp);

router.post("/reset-password", resetPassordRateLimit, resetPassword);

export default router;
