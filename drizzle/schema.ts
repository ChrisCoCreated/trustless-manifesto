import { pgTable, varchar, bigint, timestamp } from "drizzle-orm/pg-core";

export const pledgers = pgTable("pledgers", {
  address: varchar("address", { length: 42 }).primaryKey().notNull(),
  ens: varchar("ens", { length: 256 }),
  timestamp: bigint("timestamp", { mode: "number" }).notNull(),
  blockNumber: bigint("block_number", { mode: "number" }).notNull(),
  txHash: varchar("tx_hash", { length: 66 }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

