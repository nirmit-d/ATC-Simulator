import { pgTable, serial, varchar, integer, timestamp, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const scoresTable = pgTable(
  "scores",
  {
    id: serial("id").primaryKey(),
    handle: varchar("handle", { length: 24 }).notNull(),
    mode: varchar("mode", { length: 16 }).notNull(),
    difficulty: varchar("difficulty", { length: 16 }).notNull(),
    score: integer("score").notNull(),
    streak: integer("streak").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("scores_leaderboard_idx").on(table.mode, table.difficulty, table.score)],
);

export const insertScoreSchema = createInsertSchema(scoresTable).omit({ id: true, createdAt: true });
export type InsertScore = z.infer<typeof insertScoreSchema>;
export type Score = typeof scoresTable.$inferSelect;
