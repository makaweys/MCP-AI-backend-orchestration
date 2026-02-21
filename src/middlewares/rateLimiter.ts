// src/middlewares/rateLimiter.ts
import rateLimit from "express-rate-limit";
import config from "../config/env";

export const authLimiter = rateLimit({
  windowMs: config.RATE_LIMIT_WINDOW,
  max: config.RATE_LIMIT_MAX,
  skipSuccessfulRequests: true,
  message: "Too many requests from this IP, please try again later.",
});

export const apiLimiter = rateLimit({
  windowMs: config.RATE_LIMIT_WINDOW,
  max: config.RATE_LIMIT_MAX * 2,
  standardHeaders: true,
  legacyHeaders: false,
});

export const aiLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 50, // 50 requests per hour
  message: "AI request limit reached, please try again later.",
});
