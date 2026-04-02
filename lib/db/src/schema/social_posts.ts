import { pgTable, text, serial, integer, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const socialPostsTable = pgTable("social_posts", {
  id: serial("id").primaryKey(),
  destinationId: integer("destination_id").notNull(),
  platform: text("platform").notNull(),
  url: text("url").notNull(),
  title: text("title"),
  description: text("description"),
  creatorName: text("creator_name").notNull(),
  creatorHandle: text("creator_handle"),
  thumbnailUrl: text("thumbnail_url"),
  placeName: text("place_name"),
  activityTags: jsonb("activity_tags").notNull().$type<string[]>(),
  postedAt: timestamp("posted_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  likeCount: integer("like_count"),
  viewCount: integer("view_count"),
});

export const insertSocialPostSchema = createInsertSchema(socialPostsTable).omit({ id: true, createdAt: true });
export type InsertSocialPost = z.infer<typeof insertSocialPostSchema>;
export type SocialPost = typeof socialPostsTable.$inferSelect;
