// src/services/cloud.service.ts
import axios from "axios";
import { PrismaClient } from "@prisma/client";
import { AppError } from "../middlewares/errorHandler";
import config from "../config/env";
import logger from "../config/logger";

const prisma = new PrismaClient();

interface DropletConfig {
  name: string;
  region: string;
  size: string;
  image: string;
  sshKeys?: string[];
  backups?: boolean;
  monitoring?: boolean;
  tags?: string[];
}

interface DigitalOceanResponse {
  droplet: {
    id: number;
    name: string;
    status: string;
    created_at: string;
    networks: {
      v4: Array<{
        ip_address: string;
        type: string;
      }>;
    };
  };
}

export class CloudService {
  private doApi = axios.create({
    baseURL: "https://api.digitalocean.com/v2",
    headers: {
      Authorization: `Bearer ${config.DIGITALOCEAN_TOKEN}`,
      "Content-Type": "application/json",
    },
  });

  async createDroplet(config: DropletConfig, userId: string) {
    try {
      // Validate configuration
      await this.validateDropletConfig(config);

      // Prepare droplet configuration
      const dropletConfig = {
        name: config.name,
        region: config.region,
        size: config.size,
        image: config.image,
        ssh_keys: config.sshKeys || [],
        backups: config.backups || false,
        monitoring: config.monitoring || true,
        tags: config.tags || [],
      };

      // Create droplet via DigitalOcean API
      const response = await this.doApi.post("/droplets", dropletConfig);
      const droplet = response.data.droplet;

      // Save resource to database
      const cloudResource = await prisma.cloudResource.create({
        data: {
          userId,
          provider: "digitalocean",
          resourceType: "droplet",
          resourceId: droplet.id.toString(),
          name: droplet.name,
          status: droplet.status,
          config: dropletConfig,
        },
      });

      logger.info(`Droplet created: ${droplet.name} (ID: ${droplet.id})`);

      return {
        id: cloudResource.id,
        dropletId: droplet.id,
        name: droplet.name,
        status: droplet.status,
        ipAddress: this.getDropletIp(droplet),
        createdAt: droplet.created_at,
      };
    } catch (error) {
      logger.error("Droplet creation error:", error);
      throw new AppError(
        `Failed to create droplet: ${
          error instanceof Error ? error.message : "Unknown error"
        }`,
        500,
      );
    }
  }

  async getDroplet(resourceId: string, userId: string) {
    const resource = await prisma.cloudResource.findFirst({
      where: {
        id: resourceId,
        userId,
        resourceType: "droplet",
      },
    });

    if (!resource) {
      throw new AppError("Resource not found", 404);
    }

    try {
      const response = await this.doApi.get(`/droplets/${resource.resourceId}`);
      const droplet = response.data.droplet;

      return {
        id: resource.id,
        dropletId: droplet.id,
        name: droplet.name,
        status: droplet.status,
        ipAddress: this.getDropletIp(droplet),
        memory: droplet.memory,
        vcpus: droplet.vcpus,
        disk: droplet.disk,
        region: droplet.region.slug,
        createdAt: droplet.created_at,
      };
    } catch (error) {
      logger.error("Failed to fetch droplet:", error);
      throw new AppError("Failed to fetch droplet information", 500);
    }
  }

  async listDroplets(userId: string) {
    const resources = await prisma.cloudResource.findMany({
      where: {
        userId,
        resourceType: "droplet",
      },
    });

    const droplets = [];
    for (const resource of resources) {
      try {
        const response = await this.doApi.get(
          `/droplets/${resource.resourceId}`,
        );
        droplets.push({
          id: resource.id,
          ...response.data.droplet,
        });
      } catch (error) {
        // If droplet not found in DO, mark as deleted
        if (axios.isAxiosError(error) && error.response?.status === 404) {
          await prisma.cloudResource.update({
            where: { id: resource.id },
            data: { status: "deleted" },
          });
        }
      }
    }

    return droplets;
  }

  async deleteDroplet(resourceId: string, userId: string) {
    const resource = await prisma.cloudResource.findFirst({
      where: {
        id: resourceId,
        userId,
        resourceType: "droplet",
      },
    });

    if (!resource) {
      throw new AppError("Resource not found", 404);
    }

    try {
      await this.doApi.delete(`/droplets/${resource.resourceId}`);

      await prisma.cloudResource.update({
        where: { id: resourceId },
        data: { status: "deleted" },
      });

      logger.info(`Droplet deleted: ${resource.name}`);
    } catch (error) {
      logger.error("Failed to delete droplet:", error);
      throw new AppError("Failed to delete droplet", 500);
    }
  }

  async powerAction(
    resourceId: string,
    userId: string,
    action: "power_on" | "power_off" | "reboot" | "shutdown",
  ) {
    const resource = await prisma.cloudResource.findFirst({
      where: {
        id: resourceId,
        userId,
        resourceType: "droplet",
      },
    });

    if (!resource) {
      throw new AppError("Resource not found", 404);
    }

    try {
      const response = await this.doApi.post(
        `/droplets/${resource.resourceId}/actions`,
        {
          type: action,
        },
      );

      // Update status based on action
      let newStatus = resource.status;
      if (action === "power_on") newStatus = "active";
      if (action === "power_off") newStatus = "off";

      await prisma.cloudResource.update({
        where: { id: resourceId },
        data: { status: newStatus },
      });

      return response.data.action;
    } catch (error) {
      logger.error(`Failed to ${action} droplet:`, error);
      throw new AppError(`Failed to ${action} droplet`, 500);
    }
  }

  async getAvailableRegions() {
    try {
      const response = await this.doApi.get("/regions");
      return response.data.regions.filter((r: any) => r.available);
    } catch (error) {
      logger.error("Failed to fetch regions:", error);
      throw new AppError("Failed to fetch available regions", 500);
    }
  }

  async getAvailableSizes() {
    try {
      const response = await this.doApi.get("/sizes");
      return response.data.sizes.filter((s: any) => s.available);
    } catch (error) {
      logger.error("Failed to fetch sizes:", error);
      throw new AppError("Failed to fetch available sizes", 500);
    }
  }

  async getAvailableImages() {
    try {
      const response = await this.doApi.get("/images?type=distribution");
      return response.data.images;
    } catch (error) {
      logger.error("Failed to fetch images:", error);
      throw new AppError("Failed to fetch available images", 500);
    }
  }

  private async validateDropletConfig(config: DropletConfig) {
    // Validate region
    const regions = await this.getAvailableRegions();
    if (!regions.some((r: any) => r.slug === config.region)) {
      throw new AppError(`Invalid region: ${config.region}`, 400);
    }

    // Validate size
    const sizes = await this.getAvailableSizes();
    if (!sizes.some((s: any) => s.slug === config.size)) {
      throw new AppError(`Invalid size: ${config.size}`, 400);
    }

    // Validate image
    const images = await this.getAvailableImages();
    if (
      !images.some(
        (i: any) => i.slug === config.image || i.id.toString() === config.image,
      )
    ) {
      throw new AppError(`Invalid image: ${config.image}`, 400);
    }
  }

  private getDropletIp(droplet: any): string | null {
    const ipv4 = droplet.networks?.v4?.find(
      (net: any) => net.type === "public",
    );
    return ipv4 ? ipv4.ip_address : null;
  }
}

export const cloudService = new CloudService();
