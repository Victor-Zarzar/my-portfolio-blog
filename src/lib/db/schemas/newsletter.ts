import {
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { subscribers } from "./subscribers";

export const newsletter = pgTable(
  "newsletter_deliveries",
  {
    postId: text("post_id").notNull(),
    subscriberId: uuid("subscriber_id")
      .notNull()
      .references(() => subscribers.id, { onDelete: "cascade" }),
    sentAt: timestamp("sent_at").defaultNow().notNull(),
  },
  (table) => [primaryKey({ columns: [table.postId, table.subscriberId] })],
);
