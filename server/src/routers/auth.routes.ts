import { Router } from "express";

import {
  login,
  getSessionUser,
  logout,
} from "../controllers/auth.controller.js";

const router = Router();

router.post("/login", login);
router.get("/session", getSessionUser);
router.post("/logout", logout);

export default router;
