// src/services/codegen.service.ts
import { PrismaClient, Prisma } from "@prisma/client";
import fs from "fs/promises";
import path from "path";
import archiver from "archiver";
import { createWriteStream } from "fs";
import { AppError } from "../middlewares/errorHandler";
import logger from "../config/logger";
import { mcpPipeline } from "../pipelines/mcp.pipeline";

const prisma = new PrismaClient();

interface CodeGenerationSpec {
  type: "web" | "mobile" | "api";
  language: "typescript" | "javascript" | "python";
  framework?: string;
  architecture?: "microservices" | "monolithic" | "serverless";
  features?: string[];
  database?: string;
  authentication?: boolean;
}

interface GenerationRequest {
  specification: CodeGenerationSpec;
  name: string;
  description?: string;
  userId: string;
}

interface ProjectStructure {
  [key: string]: any;
}

export class CodeGenerationService {
  private readonly generationsDir = path.join(__dirname, "../../generations");

  constructor() {
    this.ensureGenerationsDir();
  }

  private async ensureGenerationsDir() {
    try {
      await fs.access(this.generationsDir);
    } catch {
      await fs.mkdir(this.generationsDir, { recursive: true });
    }
  }

  async generateProject(request: GenerationRequest) {
    let generationId: string | null = null;

    try {
      // Create generation record - use Prisma.JsonValue for specification
      const generation = await prisma.codeGeneration.create({
        data: {
          userId: request.userId,
          specification:
            request.specification as unknown as Prisma.InputJsonValue,
          language: request.specification.language,
          framework: request.specification.framework,
          architecture: request.specification.architecture,
          status: "PROCESSING",
          generatedCode: {} as Prisma.InputJsonValue, // Initialize with empty object
        },
      });
      generationId = generation.id;

      // Run through MCP pipeline
      const pipelineResult = await mcpPipeline.process({
        type: "codegen",
        data: request,
        metadata: {
          generationId,
          timestamp: new Date().toISOString(),
        },
      });

      // Generate project structure
      const projectStructure = await this.generateProjectStructure(
        pipelineResult.processedData.specification,
        request.name,
      );

      // Create project files
      const projectPath = path.join(this.generationsDir, generationId);
      await this.createProjectFiles(projectPath, projectStructure);

      // Create zip archive
      const zipPath = path.join(this.generationsDir, `${generationId}.zip`);
      await this.createZipArchive(projectPath, zipPath);

      // Update generation record
      await prisma.codeGeneration.update({
        where: { id: generationId },
        data: {
          generatedCode: projectStructure as Prisma.InputJsonValue,
          status: "COMPLETED",
          completedAt: new Date(),
        },
      });

      logger.info(`Project generated successfully: ${generationId}`);

      return {
        id: generationId,
        downloadUrl: `/api/codegen/download/${generationId}`,
        structure: projectStructure,
      };
    } catch (error) {
      logger.error("Code generation error:", error);

      if (generationId) {
        await prisma.codeGeneration.update({
          where: { id: generationId },
          data: {
            status: "FAILED",
          },
        });
      }

      throw new AppError(
        `Code generation failed: ${
          error instanceof Error ? error.message : "Unknown error"
        }`,
        500,
      );
    }
  }

  private async generateProjectStructure(
    spec: CodeGenerationSpec,
    projectName: string,
  ): Promise<ProjectStructure> {
    const structure: ProjectStructure = {
      name: projectName,
      version: "1.0.0",
      description: "Generated project",
      structure: {},
    };

    switch (spec.type) {
      case "api":
        structure.structure = this.generateAPIStructure(spec);
        break;
      case "web":
        structure.structure = this.generateWebStructure(spec);
        break;
      case "mobile":
        structure.structure = this.generateMobileStructure(spec);
        break;
    }

    return structure;
  }

  private generateAPIStructure(spec: CodeGenerationSpec): ProjectStructure {
    const baseStructure: ProjectStructure = {
      src: {
        controllers: {},
        models: {},
        routes: {},
        services: {},
        middlewares: {},
        utils: {},
        config: {},
      },
      tests: {
        unit: {},
        integration: {},
      },
      scripts: {},
      docs: {},
    };

    // Add language-specific files
    if (spec.language === "typescript") {
      (baseStructure.src as any).types = {};
    }

    // Add framework-specific structure
    if (spec.framework === "express") {
      (baseStructure.src as any)["app.ts"] = "// Express app setup";
      (baseStructure.src as any)["server.ts"] = "// Server entry point";
    }

    // Add database configuration
    if (spec.database) {
      if (!baseStructure.src.config) {
        baseStructure.src.config = {};
      }
      (baseStructure.src.config as any)[
        "database.ts"
      ] = `// ${spec.database} configuration`;

      if (spec.database === "prisma") {
        (baseStructure as any)["prisma"] = {
          "schema.prisma": "// Prisma schema",
        };
      }
    }

    // Add authentication if requested
    if (spec.authentication) {
      if (!baseStructure.src.middlewares) baseStructure.src.middlewares = {};
      if (!baseStructure.src.services) baseStructure.src.services = {};
      if (!baseStructure.src.controllers) baseStructure.src.controllers = {};
      if (!baseStructure.src.routes) baseStructure.src.routes = {};

      (baseStructure.src.middlewares as any)["auth.ts"] =
        "// Authentication middleware";
      (baseStructure.src.services as any)["auth.service.ts"] =
        "// Auth service";
      (baseStructure.src.controllers as any)["auth.controller.ts"] =
        "// Auth controller";
      (baseStructure.src.routes as any)["auth.routes.ts"] = "// Auth routes";
    }

    // Add package.json
    (baseStructure as any)["package.json"] = this.generatePackageJson(spec);

    return baseStructure;
  }

  private generateWebStructure(spec: CodeGenerationSpec): ProjectStructure {
    return {
      src: {
        components: {},
        pages: {},
        styles: {},
        utils: {},
        hooks: {},
        services: {},
      },
      public: {},
      "package.json": this.generatePackageJson(spec),
    };
  }

  private generateMobileStructure(spec: CodeGenerationSpec): ProjectStructure {
    return {
      src: {
        screens: {},
        components: {},
        navigation: {},
        services: {},
        utils: {},
        assets: {},
      },
      "package.json": this.generatePackageJson(spec),
    };
  }

  private generatePackageJson(spec: CodeGenerationSpec): any {
    const pkg: any = {
      name: "generated-project",
      version: "1.0.0",
      description: "Generated project",
      main: spec.language === "typescript" ? "dist/index.js" : "src/index.js",
      scripts: {
        start:
          spec.language === "typescript"
            ? "node dist/index.js"
            : "node src/index.js",
        test: "jest",
      },
      dependencies: {},
      devDependencies: {},
    };

    if (spec.language === "typescript") {
      pkg.scripts.dev = "ts-node src/index.ts";
      pkg.scripts.build = "tsc";
    } else {
      pkg.scripts.dev = "nodemon src/index.js";
    }

    // Add framework dependencies
    if (spec.framework === "express") {
      pkg.dependencies.express = "^4.18.0";
    }

    // Add database dependencies
    if (spec.database === "prisma") {
      pkg.dependencies["@prisma/client"] = "^5.0.0";
      pkg.devDependencies.prisma = "^5.0.0";
    }

    // Add TypeScript if needed
    if (spec.language === "typescript") {
      pkg.devDependencies.typescript = "^5.0.0";
      pkg.devDependencies["ts-node"] = "^10.9.0";
      pkg.devDependencies["@types/node"] = "^20.0.0";
    }

    return pkg;
  }

  private async createProjectFiles(
    projectPath: string,
    structure: ProjectStructure,
    currentPath = "",
  ) {
    for (const [key, value] of Object.entries(structure)) {
      const itemPath = path.join(projectPath, currentPath, key);

      if (value && typeof value === "object" && !Array.isArray(value)) {
        // It's a directory
        await fs.mkdir(itemPath, { recursive: true });
        await this.createProjectFiles(
          projectPath,
          value as ProjectStructure,
          path.join(currentPath, key),
        );
      } else {
        // It's a file
        let content = value as string;

        // Generate meaningful content based on file type
        if (key === "package.json" && typeof value === "object") {
          content = JSON.stringify(value, null, 2);
        } else if (key.endsWith(".ts") || key.endsWith(".js")) {
          content = this.generateFileContent(key, String(value || ""));
        }

        await fs.writeFile(itemPath, content);
      }
    }
  }

  private generateFileContent(filename: string, template: string): string {
    // Generate actual code content based on template
    if (template.includes("//")) {
      // Extract meaningful content from comments
      const comment = template.replace("//", "").trim();
      return this.getFileTemplate(filename, comment);
    }
    return template;
  }

  private getFileTemplate(filename: string, description: string): string {
    // Return actual code templates based on file type
    if (filename === "app.ts" || filename === "app.js") {
      return `import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';

const app = express();

// Middleware
app.use(helmet());
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
// TODO: Add your routes here

// Error handling
app.use((err: any, req: any, res: any, next: any) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

export default app;`;
    }

    if (filename === "server.ts" || filename === "server.js") {
      return `import app from './app';

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(\`Server running on port \${PORT}\`);
});`;
    }

    return `// ${description}\n// TODO: Implement this file\n`;
  }

  private async createZipArchive(
    sourcePath: string,
    outputPath: string,
  ): Promise<void> {
    return new Promise((resolve, reject) => {
      const output = createWriteStream(outputPath);
      const archive = archiver("zip", {
        zlib: { level: 9 },
      });

      output.on("close", () => {
        logger.info(
          `Archive created: ${outputPath} (${archive.pointer()} bytes)`,
        );
        resolve();
      });

      archive.on("error", (err: Error) => {
        reject(err);
      });

      archive.pipe(output);
      archive.directory(sourcePath, false);
      archive.finalize();
    });
  }

  async getGeneration(id: string, userId: string) {
    const generation = await prisma.codeGeneration.findFirst({
      where: {
        id,
        userId,
      },
    });

    if (!generation) {
      throw new AppError("Generation not found", 404);
    }

    return generation;
  }

  async getUserGenerations(userId: string, limit = 10, offset = 0) {
    return prisma.codeGeneration.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: limit,
      skip: offset,
    });
  }

  async getDownloadStream(generationId: string, userId: string) {
    const generation = await this.getGeneration(generationId, userId);

    const zipPath = path.join(this.generationsDir, `${generationId}.zip`);

    try {
      await fs.access(zipPath);
      return zipPath;
    } catch {
      throw new AppError("File not found", 404);
    }
  }
}

export const codeGenerationService = new CodeGenerationService();

export default codeGenerationService;
