// src/config/env.ts
import dotenv from "dotenv";

dotenv.config();

interface EnvConfig {
  NODE_ENV: string;
  PORT: number;
  DATABASE_URL: string;
  JWT_SECRET: string;
  JWT_REFRESH_SECRET: string;
  JWT_EXPIRES_IN: string;
  JWT_REFRESH_EXPIRES_IN: string;
  OPENAI_API_KEY: string;
  OPENAI_ORG_ID?: string;
  ZAI_API_KEY?: string;
  DIGITALOCEAN_TOKEN: string;
  DIGITALOCEAN_SPACES_KEY?: string;
  DIGITALOCEAN_SPACES_SECRET?: string;
  SMTP_HOST: string;
  SMTP_PORT: number;
  SMTP_USER: string;
  SMTP_PASS: string;
  SMTP_FROM: string;
  FRONTEND_URL: string;
  REDIS_URL?: string;
  RATE_LIMIT_WINDOW: number;
  RATE_LIMIT_MAX: number;
}

const config: EnvConfig = {
  NODE_ENV: process.env.NODE_ENV || "development",
  PORT: parseInt(process.env.PORT || "3000", 10),
  DATABASE_URL:
    process.env.DATABASE_URL ||
    "postgresql://postgres:password@localhost:5432/myapp",
  JWT_SECRET: process.env.JWT_SECRET || "your-secret-key-change-in-production",
  JWT_REFRESH_SECRET:
    process.env.JWT_REFRESH_SECRET ||
    "your-refresh-secret-key-change-in-production",
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "15m",
  JWT_REFRESH_EXPIRES_IN: process.env.JWT_REFRESH_EXPIRES_IN || "7d",
  OPENAI_API_KEY: process.env.OPENAI_API_KEY || "",
  OPENAI_ORG_ID: process.env.OPENAI_ORG_ID,
  ZAI_API_KEY: process.env.ZAI_API_KEY,
  DIGITALOCEAN_TOKEN: process.env.DIGITALOCEAN_TOKEN || "",
  DIGITALOCEAN_SPACES_KEY: process.env.DIGITALOCEAN_SPACES_KEY,
  DIGITALOCEAN_SPACES_SECRET: process.env.DIGITALOCEAN_SPACES_SECRET,
  SMTP_HOST: process.env.SMTP_HOST || "smtp.gmail.com",
  SMTP_PORT: parseInt(process.env.SMTP_PORT || "587", 10),
  SMTP_USER: process.env.SMTP_USER || "",
  SMTP_PASS: process.env.SMTP_PASS || "",
  SMTP_FROM: process.env.SMTP_FROM || "noreply@yourapp.com",
  FRONTEND_URL: process.env.FRONTEND_URL || "http://localhost:3000",
  REDIS_URL: process.env.REDIS_URL,
  RATE_LIMIT_WINDOW: parseInt(process.env.RATE_LIMIT_WINDOW || "900000", 10), // 15 minutes
  RATE_LIMIT_MAX: parseInt(process.env.RATE_LIMIT_MAX || "100", 10),
};

// Validate required environment variables
const requiredEnvVars = ["DATABASE_URL", "JWT_SECRET", "JWT_REFRESH_SECRET"];
for (const envVar of requiredEnvVars) {
  if (!config[envVar as keyof EnvConfig]) {
    throw new Error(`Missing required environment variable: ${envVar}`);
  }
}

export default config;
