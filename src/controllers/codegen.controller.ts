// src/controllers/codegen.controller.ts
import { Request, Response, NextFunction } from "express";
import { codeGenerationService } from "../services/codegen.service";
import { AuthRequest } from "../middlewares/auth";
import path from "path";

export class CodeGenController {
  async generate(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await codeGenerationService.generateProject({
        specification: req.body.specification,
        name: req.body.name,
        description: req.body.description,
        userId: req.user.id,
      });

      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async getGenerations(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const offset = parseInt(req.query.offset as string) || 0;

      const generations = await codeGenerationService.getUserGenerations(
        req.user.id,
        limit,
        offset,
      );

      res.json({
        success: true,
        data: generations,
      });
    } catch (error) {
      next(error);
    }
  }

  async getGeneration(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const generation = await codeGenerationService.getGeneration(
        id,
        req.user.id,
      );

      res.json({
        success: true,
        data: generation,
      });
    } catch (error) {
      next(error);
    }
  }

  async download(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const filePath = await codeGenerationService.getDownloadStream(
        id,
        req.user.id,
      );

      res.download(filePath, `generation-${id}.zip`);
    } catch (error) {
      next(error);
    }
  }
}

export const codeGenController = new CodeGenController();

export default codeGenController;
