// src/controllers/ai.controller.ts
import { Request, Response, NextFunction } from "express";
import { aiService } from "../services/ai.service";
import { AuthRequest } from "../middlewares/auth";

export class AIController {
  async processPrompt(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { prompt, model, temperature, maxTokens } = req.body;

      const result = await aiService.processPrompt({
        prompt,
        model,
        temperature,
        maxTokens,
        userId: req.user?.id,
      });

      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async getHistory(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const offset = parseInt(req.query.offset as string) || 0;

      const history = await aiService.getInteractionHistory(
        req.user.id,
        limit,
        offset,
      );

      res.json({
        success: true,
        data: history,
      });
    } catch (error) {
      next(error);
    }
  }

  async getInteraction(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const interaction = await aiService.getInteraction(id, req.user.id);

      res.json({
        success: true,
        data: interaction,
      });
    } catch (error) {
      next(error);
    }
  }
}

export const aiController = new AIController();

export default aiController;
