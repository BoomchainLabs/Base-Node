import { db } from "./db";
import { configurations, node_health_history, type Configuration, type InsertConfiguration, type NodeHealth, type InsertNodeHealth } from "@shared/schema";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  getConfigurations(): Promise<Configuration[]>;
  getConfiguration(id: number): Promise<Configuration | undefined>;
  createConfiguration(config: InsertConfiguration): Promise<Configuration>;
  deleteConfiguration(id: number): Promise<void>;
  
  saveHealthStatus(health: InsertNodeHealth): Promise<NodeHealth>;
  getHealthHistory(network: string, limit?: number): Promise<NodeHealth[]>;
}

export class DatabaseStorage implements IStorage {
  async getConfigurations(): Promise<Configuration[]> {
    return await db.select().from(configurations);
  }

  async getConfiguration(id: number): Promise<Configuration | undefined> {
    const [config] = await db.select().from(configurations).where(eq(configurations.id, id));
    return config;
  }

  async createConfiguration(insertConfig: InsertConfiguration): Promise<Configuration> {
    const [config] = await db.insert(configurations).values(insertConfig).returning();
    return config;
  }

  async deleteConfiguration(id: number): Promise<void> {
    await db.delete(configurations).where(eq(configurations.id, id));
  }

  async saveHealthStatus(health: InsertNodeHealth): Promise<NodeHealth> {
    const [saved] = await db.insert(node_health_history).values(health).returning();
    return saved;
  }

  async getHealthHistory(network: string, limit: number = 20): Promise<NodeHealth[]> {
    return await db
      .select()
      .from(node_health_history)
      .where(eq(node_health_history.network, network))
      .orderBy(desc(node_health_history.timestamp))
      .limit(limit);
  }
}

export const storage = new DatabaseStorage();
