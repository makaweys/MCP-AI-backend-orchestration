// src/types/prisma.d.ts
import { Prisma } from "@prisma/client";

declare global {
  namespace PrismaTypes {
    type User = Prisma.UserGetPayload<{}>;
    type Session = Prisma.SessionGetPayload<{}>;
    type ApiKey = Prisma.ApiKeyGetPayload<{}>;
    type CodeGeneration = Prisma.CodeGenerationGetPayload<{}>;
    type AIInteraction = Prisma.AIInteractionGetPayload<{}>;
    type CloudResource = Prisma.CloudResourceGetPayload<{}>;
  }
}

export {};

export type User = Prisma.UserGetPayload<{}>;
export type Session = Prisma.SessionGetPayload<{}>;
export type ApiKey = Prisma.ApiKeyGetPayload<{}>;
export type CodeGeneration = Prisma.CodeGenerationGetPayload<{}>;
export type AIInteraction = Prisma.AIInteractionGetPayload<{}>;
export type CloudResource = Prisma.CloudResourceGetPayload<{}>;
