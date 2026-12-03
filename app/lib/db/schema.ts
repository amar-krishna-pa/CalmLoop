import { relations, sql } from "drizzle-orm";
import {
  pgTable,
  text,
  timestamp,
  boolean,
  index,
  integer,
  uuid,
  jsonb,
  date,
  pgEnum,
  check,
} from "drizzle-orm/pg-core";
import { EXPOSURE_PRACTICE_STATUSES } from "@/app/constants/exposures/practice-statuses";

export const exposurePracticeStatus = pgEnum(
  "exposure_practice_status",
  EXPOSURE_PRACTICE_STATUSES,
);

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").default(false).notNull(),
  image: text("image"),
  role: text("role").notNull().default("user"),
  currentStreak: integer("current_streak").notNull().default(0),
  longestStreak: integer("longest_streak").notNull().default(0),
  lastActivityDate: date("last_activity_date"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => /* @__PURE__ */ new Date())
    .notNull(),
});

export const session = pgTable(
  "session",
  {
    id: text("id").primaryKey(),
    expiresAt: timestamp("expires_at").notNull(),
    token: text("token").notNull().unique(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
  },
  (table) => [index("session_userId_idx").on(table.userId)],
);

export const account = pgTable(
  "account",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at"),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
    scope: text("scope"),
    password: text("password"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (table) => [index("account_userId_idx").on(table.userId)],
);

export const verification = pgTable(
  "verification",
  {
    id: text("id").primaryKey(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: timestamp("expires_at").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (table) => [index("verification_identifier_idx").on(table.identifier)],
);

export const passkey = pgTable(
  "passkey",
  {
    id: text("id").primaryKey(),
    name: text("name"),
    publicKey: text("public_key").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    credentialID: text("credential_id").notNull(),
    counter: integer("counter").notNull(),
    deviceType: text("device_type").notNull(),
    backedUp: boolean("backed_up").notNull(),
    transports: text("transports"),
    createdAt: timestamp("created_at", { precision: 6, withTimezone: true }),
    aaguid: text("aaguid"),
  },
  (table) => [
    index("passkey_credentialId_idx").on(table.credentialID),
    index("passkey_userId_idx").on(table.userId),
  ],
);

export const chatSessions = pgTable("chat_sessions", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  title: text("title"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const messages = pgTable("messages", {
  id: uuid("id").primaryKey().defaultRandom(),
  sessionId: uuid("session_id")
    .notNull()
    .references(() => chatSessions.id, { onDelete: "cascade" }),
  role: text("role").notNull(),
  content: text("content").notNull(),
  sourceEntryIds: jsonb("source_entry_ids"),
  grounded: boolean("grounded"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const fears = pgTable(
  "fears",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    themes: text("themes").array().notNull().default([]),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (table) => [index("fears_user_id_idx").on(table.userId)],
);

// One row each time an entry turned out to be about this fear. Holds the quote the extraction
export const fearOccurrences = pgTable(
  "fear_occurrences",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    fearId: uuid("fear_id")
      .notNull()
      .references(() => fears.id, { onDelete: "cascade" }),
    evidence: text("evidence").notNull(),
    behaviors: text("behaviors").array().notNull().default([]),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (table) => [
    index("fear_occurrences_user_id_idx").on(table.userId),
    index("fear_occurrences_fear_id_idx").on(table.fearId),
  ],
);

// A reusable practice plan for a saved fear. Attempts are recorded separately.
export const exposureTasks = pgTable(
  "exposure_tasks",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    fearId: uuid("fear_id")
      .notNull()
      .references(() => fears.id, { onDelete: "cascade" }),
    occurrenceId: uuid("occurrence_id")
      .notNull()
      .references(() => fearOccurrences.id),
    action: text("action").notNull(),
    expectedSuds: integer("expected_suds").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (table) => [
    index("exposure_tasks_user_fear_idx").on(table.userId, table.fearId),
    index("exposure_tasks_occurrence_id_idx").on(table.occurrenceId),
    check(
      "exposure_tasks_expected_suds_range",
      sql`${table.expectedSuds} BETWEEN 0 AND 10`,
    ),
  ],
);

// One row per completed practice attempt for a reusable exposure task.
export const erpSessions = pgTable(
  "erp_sessions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    exposureTaskId: uuid("exposure_task_id")
      .notNull()
      .references(() => exposureTasks.id, { onDelete: "cascade" }),
    suds: integer("suds").notNull(),
    notes: text("notes"),
    completedAt: timestamp("completed_at").defaultNow().notNull(),
  },
  (table) => [
    index("erp_sessions_user_id_idx").on(table.userId),
    index("erp_sessions_user_task_completed_at_idx").on(
      table.userId,
      table.exposureTaskId,
      table.completedAt,
    ),
  ],
);

export const userRelations = relations(user, ({ many }) => ({
  sessions: many(session),
  accounts: many(account),
  passkeys: many(passkey),
  chatSessions: many(chatSessions),
  fears: many(fears),
  exposureTasks: many(exposureTasks),
  erpSessions: many(erpSessions),
}));

export const sessionRelations = relations(session, ({ one }) => ({
  user: one(user, {
    fields: [session.userId],
    references: [user.id],
  }),
}));

export const accountRelations = relations(account, ({ one }) => ({
  user: one(user, {
    fields: [account.userId],
    references: [user.id],
  }),
}));

export const passkeyRelations = relations(passkey, ({ one }) => ({
  user: one(user, {
    fields: [passkey.userId],
    references: [user.id],
  }),
}));

export const chatSessionRelations = relations(
  chatSessions,
  ({ one, many }) => ({
    user: one(user, {
      fields: [chatSessions.userId],
      references: [user.id],
    }),
    messages: many(messages),
  }),
);

export const messageRelations = relations(messages, ({ one }) => ({
  session: one(chatSessions, {
    fields: [messages.sessionId],
    references: [chatSessions.id],
  }),
}));

export const fearRelations = relations(fears, ({ one, many }) => ({
  user: one(user, {
    fields: [fears.userId],
    references: [user.id],
  }),
  occurrences: many(fearOccurrences),
  exposureTasks: many(exposureTasks),
}));

export const exposureTaskRelations = relations(
  exposureTasks,
  ({ one, many }) => ({
    user: one(user, {
      fields: [exposureTasks.userId],
      references: [user.id],
    }),
    fear: one(fears, {
      fields: [exposureTasks.fearId],
      references: [fears.id],
    }),
    occurrence: one(fearOccurrences, {
      fields: [exposureTasks.occurrenceId],
      references: [fearOccurrences.id],
    }),
    erpSessions: many(erpSessions),
  }),
);

export const fearOccurrenceRelations = relations(
  fearOccurrences,
  ({ one, many }) => ({
    exposureTasks: many(exposureTasks),
    fear: one(fears, {
      fields: [fearOccurrences.fearId],
      references: [fears.id],
    }),
    user: one(user, {
      fields: [fearOccurrences.userId],
      references: [user.id],
    }),
  }),
);

export const erpSessionRelations = relations(erpSessions, ({ one }) => ({
  user: one(user, {
    fields: [erpSessions.userId],
    references: [user.id],
  }),
  exposureTask: one(exposureTasks, {
    fields: [erpSessions.exposureTaskId],
    references: [exposureTasks.id],
  }),
}));
