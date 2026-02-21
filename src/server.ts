// src/server.ts
import app from "./app";
import config from "./config/env";
import logger from "./config/logger";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const startServer = async () => {
  try {
    // Test database connection
    await prisma.$connect();
    logger.info("✅ Database connection established");

    // Start server
    const server = app.listen(config.PORT, () => {
      logger.info(
        `🚀 Server running on port ${config.PORT} in ${config.NODE_ENV} mode`,
      );
      logger.info(`📝 Health check: http://localhost:${config.PORT}/health`);
      logger.info(`🔑 API endpoint: http://localhost:${config.PORT}/api`);
    });

    // Graceful shutdown
    const gracefulShutdown = async (signal: string) => {
      logger.info(`📥 Received ${signal} signal`);

      server.close(async () => {
        logger.info("🛑 HTTP server closed");

        await prisma.$disconnect();
        logger.info("🗄️  Database connection closed");

        process.exit(0);
      });

      // Force close after 10 seconds
      setTimeout(() => {
        logger.error(
          "Could not close connections in time, forcefully shutting down",
        );
        process.exit(1);
      }, 10000);
    };

    process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
    process.on("SIGINT", () => gracefulShutdown("SIGINT"));
  } catch (error) {
    logger.error("❌ Failed to start server:", error);
    process.exit(1);
  }
};

// Handle uncaught exceptions
process.on("uncaughtException", (error) => {
  logger.error("❌ Uncaught Exception:", error);
  process.exit(1);
});

// Handle unhandled promise rejections
process.on("unhandledRejection", (reason, promise) => {
  logger.error("❌ Unhandled Rejection at:", promise, "reason:", reason);
  process.exit(1);
});

startServer();
