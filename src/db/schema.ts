import {
  date,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

export const horizonEnum = pgEnum("horizon", [
  "week",
  "month",
  "quarter",
  "year",
  "roadmap",
]);

export const commitmentStatusEnum = pgEnum("commitment_status", [
  "planned",
  "protected",
  "done",
  "dropped",
]);

export const lifeAreas = pgTable("life_areas", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: text("user_id").notNull(),
  name: text("name").notNull(),
  color: text("color").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const planningHorizons = pgTable("planning_horizons", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: text("user_id").notNull(),
  horizon: horizonEnum("horizon").notNull(),
  title: text("title").notNull(),
  startsOn: date("starts_on").notNull(),
  endsOn: date("ends_on").notNull(),
  capacityHours: integer("capacity_hours").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const outcomes = pgTable("outcomes", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: text("user_id").notNull(),
  lifeAreaId: uuid("life_area_id").references(() => lifeAreas.id),
  horizonId: uuid("horizon_id").references(() => planningHorizons.id),
  title: text("title").notNull(),
  why: text("why"),
  target: text("target"),
  obstacle: text("obstacle"),
  ifThenPlan: text("if_then_plan"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const commitments = pgTable("commitments", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: text("user_id").notNull(),
  outcomeId: uuid("outcome_id").references(() => outcomes.id),
  title: text("title").notNull(),
  status: commitmentStatusEnum("status").notNull().default("planned"),
  estimatedHours: integer("estimated_hours").notNull().default(0),
  scheduledOn: date("scheduled_on"),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const reviews = pgTable("reviews", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: text("user_id").notNull(),
  horizonId: uuid("horizon_id").references(() => planningHorizons.id),
  plannedHours: integer("planned_hours").notNull().default(0),
  actualHours: integer("actual_hours").notNull().default(0),
  loadScore: integer("load_score").notNull().default(0),
  notes: text("notes"),
  blockers: jsonb("blockers").$type<string[]>().notNull().default([]),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});
