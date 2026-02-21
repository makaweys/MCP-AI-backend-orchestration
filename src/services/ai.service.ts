// src/services/ai.service.ts
import { PrismaClient } from "@prisma/client";
import OpenAI from "openai";
import { AppError } from "../middlewares/errorHandler";
import config from "../config/env";
import logger from "../config/logger";
import { mcpPipeline } from "../pipelines/mcp.pipeline";

const prisma = new PrismaClient();

interface AIRequest {
  prompt: string;
  model?: string;
  temperature?: number;
  maxTokens?: number;
  userId?: string;
}

interface AIResponse {
  id: string;
  content: string;
  model: string;
  tokensUsed: number;
  duration: number;
}

export class AIService {
  private openai: OpenAI;
  private useZAI: boolean;

  constructor() {
    this.openai = new OpenAI({
      apiKey: config.OPENAI_API_KEY,
      organization: config.OPENAI_ORG_ID,
    });
    this.useZAI = !!config.ZAI_API_KEY;
  }

  async processPrompt(request: AIRequest): Promise<AIResponse> {
    const startTime = Date.now();
    let interactionId: string | null = null;

    try {
      // Create interaction record
      if (request.userId) {
        const interaction = await prisma.aIInteraction.create({
          data: {
            userId: request.userId,
            prompt: request.prompt,
            model: request.model || "gpt-3.5-turbo",
            status: "PROCESSING",
          },
        });
        interactionId = interaction.id;
      }

      // Run through MCP pipeline
      const pipelineResult = await mcpPipeline.process({
        type: "ai",
        data: request,
        metadata: {
          userId: request.userId,
          timestamp: new Date().toISOString(),
        },
      });

      // Get AI response based on configured provider
      let response: string;
      let tokensUsed: number;

      if (this.useZAI) {
        const result = await this.callZAI(pipelineResult.processedData);
        response = result.content;
        tokensUsed = result.tokensUsed;
      } else {
        const result = await this.callOpenAI(pipelineResult.processedData);
        response = result.content;
        tokensUsed = result.tokensUsed;
      }

      const duration = Date.now() - startTime;

      // Update interaction record
      if (interactionId) {
        await prisma.aIInteraction.update({
          where: { id: interactionId },
          data: {
            response,
            tokensUsed,
            duration,
            status: "COMPLETED",
          },
        });
      }

      logger.info(
        `AI request processed in ${duration}ms, tokens: ${tokensUsed}`,
      );

      return {
        id: interactionId || "",
        content: response,
        model: request.model || "gpt-3.5-turbo",
        tokensUsed,
        duration,
      };
    } catch (error) {
      logger.error("AI processing error:", error);

      // Update interaction record with error
      if (interactionId) {
        await prisma.aIInteraction.update({
          where: { id: interactionId },
          data: {
            status: "FAILED",
            error: error instanceof Error ? error.message : "Unknown error",
          },
        });
      }

      throw new AppError(
        `AI processing failed: ${
          error instanceof Error ? error.message : "Unknown error"
        }`,
        500,
      );
    }
  }

  private async callOpenAI(request: any) {
    try {
      const completion = await this.openai.chat.completions.create({
        model: request.model || "gpt-3.5-turbo",
        messages: [
          {
            role: "system",
            content:
              "You are a helpful AI assistant specialized in software development and cloud infrastructure.",
          },
          {
            role: "user",
            content: request.prompt,
          },
        ],
        temperature: request.temperature || 0.7,
        max_tokens: request.maxTokens || 500,
      });

      return {
        content: completion.choices[0]?.message?.content || "",
        tokensUsed: completion.usage?.total_tokens || 0,
      };
    } catch (error) {
      logger.error("OpenAI API error:", error);
      throw error;
    }
  }

  private async callZAI(request: any) {
    // Implement Z.ai API call here
    // This is a placeholder implementation
    try {
      // const response = await axios.post('https://api.z.ai/v1/chat/completions', {
      //   model: request.model,
      //   messages: [{ role: 'user', content: request.prompt }],
      //   temperature: request.temperature,
      //   max_tokens: request.maxTokens,
      // }, {
      //   headers: {
      //     'Authorization': `Bearer ${config.ZAI_API_KEY}`,
      //     'Content-Type': 'application/json',
      //   },
      // });

      // return {
      //   content: response.data.choices[0].message.content,
      //   tokensUsed: response.data.usage.total_tokens,
      // };

      // Placeholder for now
      return {
        content: "This is a placeholder response from Z.ai API",
        tokensUsed: 100,
      };
    } catch (error) {
      logger.error("Z.ai API error:", error);
      throw error;
    }
  }

  async getInteractionHistory(userId: string, limit = 10, offset = 0) {
    return prisma.aIInteraction.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: limit,
      skip: offset,
      select: {
        id: true,
        prompt: true,
        response: true,
        model: true,
        tokensUsed: true,
        duration: true,
        status: true,
        createdAt: true,
      },
    });
  }

  async getInteraction(id: string, userId: string) {
    const interaction = await prisma.aIInteraction.findFirst({
      where: {
        id,
        userId,
      },
    });

    if (!interaction) {
      throw new AppError("Interaction not found", 404);
    }

    return interaction;
  }
}

export const aiService = new AIService();
