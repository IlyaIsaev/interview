import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const questions = sqliteTable("questions", {
  id: integer("id").primaryKey(),
  body: text("body").notNull(),
  answer: text("answer").notNull().default(""),
  topic: text("topic").notNull().default(""),
  archived: integer("archived", { mode: "boolean" }).notNull().default(false),
});
