import { pgTable, text, serial, integer, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const configurations = pgTable("configurations", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  network: text("network").notNull(), // 'mainnet' | 'sepolia'
  client: text("client").notNull(),   // 'geth' | 'reth' | 'nethermind'
  rpcPort: integer("rpc_port").default(8545),
  enginePort: integer("engine_port").default(8551),
  createdAt: timestamp("created_at").defaultNow(),
});

export const node_health_history = pgTable("node_health_history", {
  id: serial("id").primaryKey(),
  network: text("network").notNull(),
  isHealthy: boolean("is_healthy").notNull(),
  blockNumber: text("block_number"),
  latency: integer("latency"),
  timestamp: timestamp("timestamp").defaultNow(),
});

export const insertConfigurationSchema = createInsertSchema(configurations).omit({
  id: true,
  createdAt: true,
});

export const insertHealthSchema = createInsertSchema(node_health_history).omit({
  id: true,
  timestamp: true,
});

export type Configuration = typeof configurations.$inferSelect;
export type InsertConfiguration = z.infer<typeof insertConfigurationSchema>;
export type NodeHealth = typeof node_health_history.$inferSelect;
export type InsertNodeHealth = z.infer<typeof insertHealthSchema>;
