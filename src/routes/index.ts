// src/routes/index.ts
import { Router } from "express";
import authRoutes from "./auth.routes";
import aiRoutes from "./ai.routes";
import codegenRoutes from "./codegen.routes";
import cloudRoutes from "./cloud.routes";

const router = Router();

router.get("/health", (_req, res) => {
  res.json({
    status: "ok",

    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

router.use("/auth", authRoutes);
router.use("/ai", aiRoutes);
router.use("/codegen", codegenRoutes);
router.use("/cloud", cloudRoutes);

export default router;
