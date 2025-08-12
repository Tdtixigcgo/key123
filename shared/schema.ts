import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, boolean } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const greetingKeys = pgTable("greeting_keys", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  code: varchar("code", { length: 9 }).notNull().unique(),
  title: text("title").notNull(),
  message: text("message").notNull(),
  musicFileName: text("music_file_name"),
  musicFilePath: text("music_file_path"),
  qrCodePath: text("qr_code_path"),
  qrColor: varchar("qr_color", { length: 7 }).default("#E91E63"),
  qrBgColor: varchar("qr_bg_color", { length: 7 }).default("#FFFFFF"),
  logoPath: text("logo_path"),
  isActive: boolean("is_active").default(true).notNull(),
  viewCount: integer("view_count").default(0).notNull(),
  scanCount: integer("scan_count").default(0).notNull(),
  createdBy: varchar("created_by").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const greetingViews = pgTable("greeting_views", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  keyId: varchar("key_id").notNull(),
  viewedAt: timestamp("viewed_at").defaultNow().notNull(),
  userAgent: text("user_agent"),
  ipAddress: varchar("ip_address", { length: 45 }),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  greetingKeys: many(greetingKeys),
}));

export const greetingKeysRelations = relations(greetingKeys, ({ one, many }) => ({
  creator: one(users, {
    fields: [greetingKeys.createdBy],
    references: [users.id],
  }),
  views: many(greetingViews),
}));

export const greetingViewsRelations = relations(greetingViews, ({ one }) => ({
  greetingKey: one(greetingKeys, {
    fields: [greetingViews.keyId],
    references: [greetingKeys.id],
  }),
}));

// Schemas
export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertGreetingKeySchema = createInsertSchema(greetingKeys).omit({
  id: true,
  code: true,
  viewCount: true,
  scanCount: true,
  createdAt: true,
  updatedAt: true,
  qrCodePath: true,
});

export const updateGreetingKeySchema = insertGreetingKeySchema.partial().extend({
  id: z.string(),
  qrCodePath: z.string().optional(),
});

export const insertGreetingViewSchema = createInsertSchema(greetingViews).omit({
  id: true,
  viewedAt: true,
});

// Types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertGreetingKey = z.infer<typeof insertGreetingKeySchema>;
export type UpdateGreetingKey = z.infer<typeof updateGreetingKeySchema>;
export type GreetingKey = typeof greetingKeys.$inferSelect;
export type InsertGreetingView = z.infer<typeof insertGreetingViewSchema>;
export type GreetingView = typeof greetingViews.$inferSelect;
