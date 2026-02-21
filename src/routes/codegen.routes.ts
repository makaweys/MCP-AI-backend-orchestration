// src/routes/codegen.routes.ts
import { Router } from "express";
import { codeGenController } from "../controllers/codegen.controller";
import { authenticate } from "../middlewares/auth";
import { validate, codeGenSchemas } from "../middlewares/validation";
import { apiLimiter } from "../middlewares/rateLimiter";

const router = Router();

router.use(authenticate);

router.post(
  "/generate",
  apiLimiter,
  validate(codeGenSchemas.generate),
  codeGenController.generate,
);
router.get("/generations", codeGenController.getGenerations);
router.get("/generations/:id", codeGenController.getGeneration);
router.get("/download/:id", codeGenController.download);

export default router;
