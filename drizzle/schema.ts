import { pgTable, serial, varchar, integer, boolean } from "drizzle-orm/pg-core";

export const pledges = pgTable("pledges", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 256 }).notNull(),
  amount: integer("amount").notNull(),
  fulfilled: boolean("fulfilled").notNull().default(false),
});

