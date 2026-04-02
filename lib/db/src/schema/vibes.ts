import { pgTable, text, serial, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const vibesTable = pgTable("vibes", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  label: text("label").notNull(),
  description: text("description").notNull(),
  emoji: text("emoji").notNull(),
  imageUrl: text("image_url"),
  category: text("category").notNull(),
  tags: jsonb("tags").notNull().$type<string[]>(),
});

export const insertVibeSchema = createInsertSchema(vibesTable).omit({ id: true });
export type InsertVibe = z.infer<typeof insertVibeSchema>;
export type Vibe = typeof vibesTable.$inferSelect;
