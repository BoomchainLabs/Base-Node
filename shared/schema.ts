import { pgTable, text, serial, integer, timestamp } from "drizzle-orm/pg-core";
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

export const insertConfigurationSchema = createInsertSchema(configurations).omit({
  id: true,
  createdAt: true,
});

export type Configuration = typeof configurations.$inferSelect;
export type InsertConfiguration = z.infer<typeof insertConfigurationSchema>;
