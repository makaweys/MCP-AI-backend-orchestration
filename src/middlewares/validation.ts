// src/middlewares/validation.ts
import { Request, Response, NextFunction } from "express";
import Joi from "joi";
import { AppError } from "./errorHandler";

export const validate = (schema: Joi.ObjectSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const { error } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      const errorMessage = error.details
        .map((detail) => detail.message)
        .join(", ");
      return next(new AppError(errorMessage, 400));
    }

    next();
  };
};

// Validation schemas
export const authSchemas = {
  signup: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().min(8).required(),
    firstName: Joi.string().optional(),
    lastName: Joi.string().optional(),
  }),

  login: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required(),
    twoFactorCode: Joi.string().length(6).optional(),
  }),

  changePassword: Joi.object({
    currentPassword: Joi.string().required(),
    newPassword: Joi.string().min(8).required(),
  }),

  forgotPassword: Joi.object({
    email: Joi.string().email().required(),
  }),

  resetPassword: Joi.object({
    token: Joi.string().required(),
    password: Joi.string().min(8).required(),
  }),

  enable2FA: Joi.object({
    code: Joi.string().length(6).required(),
  }),
};

export const aiSchemas = {
  prompt: Joi.object({
    prompt: Joi.string().min(1).max(5000).required(),
    model: Joi.string()
      .valid("gpt-4", "gpt-3.5-turbo")
      .default("gpt-3.5-turbo"),
    temperature: Joi.number().min(0).max(2).default(0.7),
    maxTokens: Joi.number().min(1).max(4000).default(500),
  }),
};

export const codeGenSchemas = {
  generate: Joi.object({
    specification: Joi.object({
      type: Joi.string().valid("web", "mobile", "api").required(),
      language: Joi.string()
        .valid("typescript", "javascript", "python")
        .required(),
      framework: Joi.string().optional(),
      architecture: Joi.string()
        .valid("microservices", "monolithic", "serverless")
        .optional(),
      features: Joi.array().items(Joi.string()).optional(),
      database: Joi.string().optional(),
      authentication: Joi.boolean().default(true),
    }).required(),
    name: Joi.string().required(),
    description: Joi.string().optional(),
  }),
};

export const cloudSchemas = {
  createDroplet: Joi.object({
    name: Joi.string().required(),
    region: Joi.string().default("nyc1"),
    size: Joi.string().default("s-1vcpu-1gb"),
    image: Joi.string().default("ubuntu-22-04-x64"),
    sshKeys: Joi.array().items(Joi.string()).optional(),
    backups: Joi.boolean().default(false),
    monitoring: Joi.boolean().default(true),
    tags: Joi.array().items(Joi.string()).optional(),
  }),
};
