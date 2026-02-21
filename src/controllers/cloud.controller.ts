// src/controllers/cloud.controller.ts
import { Request, Response, NextFunction } from "express";
import { cloudService } from "../services/cloud.service";
import { AuthRequest } from "../middlewares/auth";

export class CloudController {
  async createDroplet(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await cloudService.createDroplet(req.body, req.user.id);

      res.status(201).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async getDroplet(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const droplet = await cloudService.getDroplet(id, req.user.id);

      res.json({
        success: true,
        data: droplet,
      });
    } catch (error) {
      next(error);
    }
  }

  async listDroplets(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const droplets = await cloudService.listDroplets(req.user.id);

      res.json({
        success: true,
        data: droplets,
      });
    } catch (error) {
      next(error);
    }
  }

  async deleteDroplet(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      await cloudService.deleteDroplet(id, req.user.id);

      res.json({
        success: true,
        message: "Droplet deleted successfully",
      });
    } catch (error) {
      next(error);
    }
  }

  async powerAction(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { action } = req.body;

      const result = await cloudService.powerAction(id, req.user.id, action);

      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async getRegions(req: Request, res: Response, next: NextFunction) {
    try {
      const regions = await cloudService.getAvailableRegions();

      res.json({
        success: true,
        data: regions,
      });
    } catch (error) {
      next(error);
    }
  }

  async getSizes(req: Request, res: Response, next: NextFunction) {
    try {
      const sizes = await cloudService.getAvailableSizes();

      res.json({
        success: true,
        data: sizes,
      });
    } catch (error) {
      next(error);
    }
  }

  async getImages(req: Request, res: Response, next: NextFunction) {
    try {
      const images = await cloudService.getAvailableImages();

      res.json({
        success: true,
        data: images,
      });
    } catch (error) {
      next(error);
    }
  }
}

export const cloudController = new CloudController();

export default cloudController;
