
import express from "express";
import { rateLimit } from "express-rate-limit";

import {
  register,
  login,
  getMe,
  logout,
} from "../controllers/authController.js";

import protect from "../middleware/authMiddleware.js";

const router = express.Router();

// Login: maximum 10 unsuccessful attempts per 15 minutes per IP.
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: {
    success: false,
    message: "Too many login attempts. Please try again after 15 minutes.",
  },
});

// Registration: maximum 5 attempts per 15 minutes per IP.
const registerLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many registration attempts. Please try again later.",
  },
});

router.post("/register", registerLimiter, register);

router.post("/login", loginLimiter, login);

router.get("/me", protect, getMe);

router.post("/logout", protect, logout);

export default router;
