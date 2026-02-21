// src/pipelines/mcp.pipeline.ts
import logger from "../config/logger";

interface PipelineContext {
  type: "ai" | "codegen" | "cloud";
  data: any;
  metadata: Record<string, any>;
}

interface PipelineResult {
  processedData: any;
  metadata: Record<string, any>;
  logs: string[];
}

class MCPPipeline {
  private logs: string[] = [];

  async process(context: PipelineContext): Promise<PipelineResult> {
    this.logs = [];
    this.log(`Starting MCP pipeline for type: ${context.type}`);

    try {
      // 1. Preprocessing
      this.log("Step 1: Preprocessing...");
      const preprocessed = await this.preprocess(context);

      // 2. Routing
      this.log("Step 2: Routing...");
      const routed = await this.route(preprocessed);

      // 3. Processing
      this.log("Step 3: Processing...");
      const processed = await this.processStep(routed);

      // 4. Postprocessing
      this.log("Step 4: Postprocessing...");
      const postprocessed = await this.postprocess(processed);

      // 5. Response preparation
      this.log("Step 5: Preparing response...");
      const response = await this.prepareResponse(postprocessed);

      this.log("Pipeline completed successfully");

      return {
        processedData: response,
        metadata: context.metadata,
        logs: this.logs,
      };
    } catch (error) {
      this.log(
        `Pipeline error: ${
          error instanceof Error ? error.message : "Unknown error"
        }`,
      );
      throw error;
    }
  }

  private async preprocess(context: PipelineContext): Promise<PipelineContext> {
    // Validate input
    if (!context.data) {
      throw new Error("No data provided to pipeline");
    }

    // Sanitize input
    const sanitized = this.sanitizeInput(context.data);

    // Enrich with metadata
    const enriched = {
      ...context,
      data: sanitized,
      metadata: {
        ...context.metadata,
        preprocessedAt: new Date().toISOString(),
        environment: process.env.NODE_ENV,
      },
    };

    return enriched;
  }

  private async route(context: PipelineContext): Promise<PipelineContext> {
    // Route based on type
    let routingInfo = {};

    switch (context.type) {
      case "ai":
        routingInfo = {
          handler: "ai-service",
          priority: "high",
          timeout: 30000,
        };
        break;
      case "codegen":
        routingInfo = {
          handler: "codegen-service",
          priority: "medium",
          timeout: 60000,
        };
        break;
      case "cloud":
        routingInfo = {
          handler: "cloud-service",
          priority: "medium",
          timeout: 120000,
        };
        break;
    }

    context.metadata.routing = routingInfo;
    return context;
  }

  private async processStep(
    context: PipelineContext,
  ): Promise<PipelineContext> {
    // Apply type-specific processing
    let processedData = { ...context.data };

    switch (context.type) {
      case "ai":
        processedData = this.processAIRequest(processedData);
        break;
      case "codegen":
        processedData = this.processCodeGenRequest(processedData);
        break;
      case "cloud":
        processedData = this.processCloudRequest(processedData);
        break;
    }

    context.data = processedData;
    context.metadata.processedAt = new Date().toISOString();

    return context;
  }

  private async postprocess(
    context: PipelineContext,
  ): Promise<PipelineContext> {
    // Apply post-processing logic
    const result = { ...context.data };

    // Add metrics
    context.metadata.metrics = {
      processingTime:
        Date.now() - new Date(context.metadata.preprocessedAt).getTime(),
      dataSize: JSON.stringify(result).length,
    };

    // Validate output
    this.validateOutput(result);

    context.data = result;
    return context;
  }

  private async prepareResponse(context: PipelineContext): Promise<any> {
    // Prepare final response structure
    return {
      data: context.data,
      metadata: {
        ...context.metadata,
        requestId: this.generateRequestId(),
        timestamp: new Date().toISOString(),
      },
    };
  }

  private sanitizeInput(input: any): any {
    // Remove any sensitive information
    const sanitized = JSON.parse(JSON.stringify(input));

    // Remove sensitive fields
    const sensitiveFields = ["password", "token", "secret", "key"];
    this.redactSensitiveFields(sanitized, sensitiveFields);

    return sanitized;
  }

  private redactSensitiveFields(obj: any, fields: string[]): void {
    if (!obj || typeof obj !== "object") return;

    for (const key in obj) {
      if (fields.includes(key.toLowerCase())) {
        obj[key] = "[REDACTED]";
      } else if (typeof obj[key] === "object") {
        this.redactSensitiveFields(obj[key], fields);
      }
    }
  }

  private processAIRequest(data: any): any {
    // Enhance AI request
    return {
      ...data,
      enhanced: true,
      timestamp: new Date().toISOString(),
    };
  }

  private processCodeGenRequest(data: any): any {
    // Enhance code generation request
    return {
      ...data,
      validated: true,
      timestamp: new Date().toISOString(),
    };
  }

  private processCloudRequest(data: any): any {
    // Enhance cloud request
    return {
      ...data,
      validated: true,
      timestamp: new Date().toISOString(),
    };
  }

  private validateOutput(output: any): void {
    // Validate output structure
    if (!output) {
      throw new Error("Pipeline output is empty");
    }
  }

  private log(message: string): void {
    this.logs.push(message);
    logger.debug(`[MCP Pipeline] ${message}`);
  }

  private generateRequestId(): string {
    return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

export const mcpPipeline = new MCPPipeline();
