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
    logger.info("Database connection established");

    // Start server
    const server = app.listen(config.PORT, () => {
      logger.info(
        `Server running on port ${config.PORT} in ${config.NODE_ENV} mode`,
      );
    });

    // Graceful shutdown
    const gracefulShutdown = async () => {
      logger.info("Received shutdown signal");

      server.close(async () => {
        logger.info("HTTP server closed");

        await prisma.$disconnect();
        logger.info("Database connection closed");

        process.exit(0);
      });
    };

    process.on("SIGTERM", gracefulShutdown);
    process.on("SIGINT", gracefulShutdown);
  } catch (error) {
    logger.error("Failed to start server:", error);
    process.exit(1);
  }
};

startServer();
