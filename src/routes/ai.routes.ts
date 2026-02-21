// src/routes/ai.routes.ts
import { Router } from "express";
import { aiController } from "../controllers/ai.controller";
import { authenticate, optionalAuth } from "../middlewares/auth";
import { validate, aiSchemas } from "../middlewares/validation";
import { aiLimiter } from "../middlewares/rateLimiter";

const router = Router();

// Public route with optional auth
router.post(
  "/prompt",
  aiLimiter,
  optionalAuth,
  validate(aiSchemas.prompt),
  aiController.processPrompt,
);

// Protected routes
router.use(authenticate);
router.get("/history", aiController.getHistory);
router.get("/history/:id", aiController.getInteraction);

export default router;
