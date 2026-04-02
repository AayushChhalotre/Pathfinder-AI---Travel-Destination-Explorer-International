import { pgTable, text, serial, integer, real, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const destinationsTable = pgTable("destinations", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  country: text("country").notNull(),
  region: text("region").notNull(),
  tagline: text("tagline").notNull(),
  description: text("description").notNull(),
  imageUrl: text("image_url"),
  climate: text("climate").notNull(),
  budget: text("budget").notNull(),
  bestMonths: jsonb("best_months").notNull().$type<number[]>(),
  vibeIds: jsonb("vibe_ids").notNull().$type<number[]>(),
  tags: jsonb("tags").notNull().$type<string[]>(),
  avgCostPerDay: real("avg_cost_per_day"),
  flightHours: real("flight_hours"),
  safetyScore: real("safety_score"),
  highlights: jsonb("highlights").notNull().$type<string[]>(),
  lat: real("lat"),
  lng: real("lng"),
  trendScore: real("trend_score").default(50),
  savedCount: integer("saved_count").default(0),
});

export const insertDestinationSchema = createInsertSchema(destinationsTable).omit({ id: true });
export type InsertDestination = z.infer<typeof insertDestinationSchema>;
export type DestinationRecord = typeof destinationsTable.$inferSelect;
