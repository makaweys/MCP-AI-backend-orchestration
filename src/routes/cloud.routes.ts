// src/routes/cloud.routes.ts
import { Router } from "express";
import { cloudController } from "../controllers/cloud.controller";
import { authenticate, authorize } from "../middlewares/auth";
import { validate, cloudSchemas } from "../middlewares/validation";
import { apiLimiter } from "../middlewares/rateLimiter";

const router = Router();

router.use(authenticate);

// Droplet management
router.post(
  "/droplets",
  apiLimiter,
  validate(cloudSchemas.createDroplet),
  cloudController.createDroplet,
);
router.get("/droplets", cloudController.listDroplets);
router.get("/droplets/:id", cloudController.getDroplet);
router.delete("/droplets/:id", cloudController.deleteDroplet);
router.post("/droplets/:id/action", cloudController.powerAction);

// Available resources (cached, public)
router.get("/regions", cloudController.getRegions);
router.get("/sizes", cloudController.getSizes);
router.get("/images", cloudController.getImages);

export default router;
