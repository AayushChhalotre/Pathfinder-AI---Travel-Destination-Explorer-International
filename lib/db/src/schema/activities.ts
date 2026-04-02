import { pgTable, text, serial, integer, real, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const activitiesTable = pgTable("activities", {
  id: serial("id").primaryKey(),
  destinationId: integer("destination_id").notNull(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  category: text("category").notNull(),
  imageUrl: text("image_url"),
  address: text("address"),
  placeName: text("place_name"),
  openingHours: jsonb("opening_hours").$type<{
    monday?: string;
    tuesday?: string;
    wednesday?: string;
    thursday?: string;
    friday?: string;
    saturday?: string;
    sunday?: string;
    notes?: string;
  }>(),
  priceRange: text("price_range"),
  durationMinutes: integer("duration_minutes"),
  tips: text("tips"),
  bookingRequired: boolean("booking_required").default(false),
  bookingUrl: text("booking_url"),
  tags: jsonb("tags").notNull().$type<string[]>(),
  lat: real("lat"),
  lng: real("lng"),
});

export const insertActivitySchema = createInsertSchema(activitiesTable).omit({ id: true });
export type InsertActivity = z.infer<typeof insertActivitySchema>;
export type Activity = typeof activitiesTable.$inferSelect;
