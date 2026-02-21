// src/routes/auth.routes.ts
import { Router } from "express";
import { authController } from "../controllers/auth.controller";
import { authenticate } from "../middlewares/auth";
import { validate, authSchemas } from "../middlewares/validation";
import { authLimiter } from "../middlewares/rateLimiter";

const router = Router();

// Public routes
router.post(
  "/signup",
  authLimiter,
  validate(authSchemas.signup),
  authController.signup,
);
router.post(
  "/login",
  authLimiter,
  validate(authSchemas.login),
  authController.login,
);
router.post("/refresh-token", authLimiter, authController.refreshToken);
router.post(
  "/forgot-password",
  authLimiter,
  validate(authSchemas.forgotPassword),
  authController.forgotPassword,
);
router.post(
  "/reset-password",
  authLimiter,
  validate(authSchemas.resetPassword),
  authController.resetPassword,
);

// Protected routes
router.use(authenticate);
router.post("/logout", authController.logout);
router.post("/logout-all", authController.logoutAll);
router.post(
  "/change-password",
  validate(authSchemas.changePassword),
  authController.changePassword,
);
router.get("/profile", authController.getProfile);
router.post("/2fa/setup", authController.setup2FA);
router.post(
  "/2fa/enable",
  validate(authSchemas.enable2FA),
  authController.enable2FA,
);
router.post(
  "/2fa/disable",
  validate(authSchemas.enable2FA),
  authController.disable2FA,
);

export default router;
