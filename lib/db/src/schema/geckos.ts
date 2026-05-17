import { pgTable, serial, text, numeric, boolean, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const geckoStatusEnum = pgEnum("gecko_status", ["available", "sold", "reserved"]);
export const geckoSexEnum = pgEnum("gecko_sex", ["male", "female", "unknown"]);

export const geckosTable = pgTable("geckos", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  species: text("species").notNull(),
  age: text("age"),
  sex: geckoSexEnum("sex"),
  price: numeric("price", { precision: 10, scale: 2 }).notNull(),
  description: text("description"),
  imageUrl: text("image_url"),
  status: geckoStatusEnum("status").notNull().default("available"),
  featured: boolean("featured").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertGeckoSchema = createInsertSchema(geckosTable).omit({ id: true, createdAt: true });
export type InsertGecko = z.infer<typeof insertGeckoSchema>;
export type Gecko = typeof geckosTable.$inferSelect;
