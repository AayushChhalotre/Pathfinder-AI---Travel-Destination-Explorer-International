import { pgTable, text, serial, integer, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const itineraryItemsTable = pgTable("itinerary_items", {
  id: serial("id").primaryKey(),
  tripId: integer("trip_id").notNull(),
  dayNumber: integer("day_number").notNull(),
  orderIndex: integer("order_index").notNull(),
  title: text("title").notNull(),
  notes: text("notes"),
  startTime: text("start_time"),
  endTime: text("end_time"),
  activityId: integer("activity_id"),
  postIds: jsonb("post_ids").$type<number[]>().default([]),
});

export const insertItineraryItemSchema = createInsertSchema(itineraryItemsTable).omit({ id: true });
export type InsertItineraryItem = z.infer<typeof insertItineraryItemSchema>;
export type ItineraryItem = typeof itineraryItemsTable.$inferSelect;
