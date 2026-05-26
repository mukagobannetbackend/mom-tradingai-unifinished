import { decimal, int, mysqlEnum, mysqlTable, text, timestamp, varchar, boolean, json } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// Pullback Entry Model Checklist
export const pullbackChecklists = mysqlTable("pullback_checklists", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  currencyPair: varchar("currencyPair", { length: 20 }).notNull(),
  htfDirectionConfirmed: boolean("htfDirectionConfirmed").default(false),
  swingRangeMarked: boolean("swingRangeMarked").default(false),
  bosDetected: boolean("bosDetected").default(false),
  mssDetected: boolean("mssDetected").default(false),
  candleMarked: boolean("candleMarked").default(false),
  liquiditySweepDetected: boolean("liquiditySweepDetected").default(false),
  liquidityType: varchar("liquidityType", { length: 20 }), // 'buyside' or 'sellside'
  positionEntered: boolean("positionEntered").default(false),
  targetZone: text("targetZone"),
  notes: text("notes"),
  efficiencyScore: decimal("efficiencyScore", { precision: 5, scale: 2 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type PullbackChecklist = typeof pullbackChecklists.$inferSelect;
export type InsertPullbackChecklist = typeof pullbackChecklists.$inferInsert;

// ProTrend Entry Model Checklist
export const protrendChecklists = mysqlTable("protrend_checklists", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  currencyPair: varchar("currencyPair", { length: 20 }).notNull(),
  trendDirectionConfirmed: boolean("trendDirectionConfirmed").default(false),
  swingRangeMarked: boolean("swingRangeMarked").default(false),
  protectedLowMarked: boolean("protectedLowMarked").default(false),
  poiReactionDetected: boolean("poiReactionDetected").default(false),
  initialMitigationSwept: boolean("initialMitigationSwept").default(false),
  liquiditySweepDetected: boolean("liquiditySweepDetected").default(false),
  liquidityType: varchar("liquidityType", { length: 20 }), // 'buyside' or 'sellside'
  positionEntered: boolean("positionEntered").default(false),
  targetZone: text("targetZone"),
  notes: text("notes"),
  efficiencyScore: decimal("efficiencyScore", { precision: 5, scale: 2 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ProtrendChecklist = typeof protrendChecklists.$inferSelect;
export type InsertProtrendChecklist = typeof protrendChecklists.$inferInsert;

// Trade Journal
export const tradeJournals = mysqlTable("trade_journals", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  currencyPair: varchar("currencyPair", { length: 20 }).notNull(),
  modelUsed: mysqlEnum("modelUsed", ["Pullback Entry Model", "ProTrend Entry Model"]).notNull(),
  entryPrice: decimal("entryPrice", { precision: 12, scale: 5 }).notNull(),
  exitPrice: decimal("exitPrice", { precision: 12, scale: 5 }),
  entryTime: timestamp("entryTime"),
  exitTime: timestamp("exitTime"),
  result: mysqlEnum("result", ["win", "loss", "breakeven", "pending"]).default("pending"),
  profitLoss: decimal("profitLoss", { precision: 12, scale: 5 }),
  riskRewardRatio: decimal("riskRewardRatio", { precision: 5, scale: 2 }),
  notes: text("notes"),
  aiJournalEntry: text("aiJournalEntry"),
  setupQualityScore: decimal("setupQualityScore", { precision: 5, scale: 2 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type TradeJournal = typeof tradeJournals.$inferSelect;
export type InsertTradeJournal = typeof tradeJournals.$inferInsert;

// Screenshot Uploads with AI Analysis
export const screenshots = mysqlTable("screenshots", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  storageKey: varchar("storageKey", { length: 255 }).notNull(),
  storageUrl: text("storageUrl").notNull(),
  currencyPair: varchar("currencyPair", { length: 20 }),
  mssDetected: boolean("mssDetected").default(false),
  fvgDetected: boolean("fvgDetected").default(false),
  liquiditySweeped: boolean("liquiditySweeped").default(false),
  htfBiasAligned: boolean("htfBiasAligned").default(false),
  aiAnalysis: text("aiAnalysis"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Screenshot = typeof screenshots.$inferSelect;
export type InsertScreenshot = typeof screenshots.$inferInsert;

// Daily Trade Counter for Overtrading Detection
export const dailyTradeCounters = mysqlTable("daily_trade_counters", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  tradeDate: varchar("tradeDate", { length: 10 }).notNull(), // YYYY-MM-DD format
  tradeCount: int("tradeCount").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type DailyTradeCounter = typeof dailyTradeCounters.$inferSelect;
export type InsertDailyTradeCounter = typeof dailyTradeCounters.$inferInsert;

// Monthly Report Card
export const monthlyReportCards = mysqlTable("monthly_report_cards", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  month: varchar("month", { length: 7 }).notNull(), // YYYY-MM format
  totalTrades: int("totalTrades").default(0),
  winCount: int("winCount").default(0),
  lossCount: int("lossCount").default(0),
  breakevenCount: int("breakevenCount").default(0),
  winRate: decimal("winRate", { precision: 5, scale: 2 }).default("0"),
  pullbackWins: int("pullbackWins").default(0),
  pullbackLosses: int("pullbackLosses").default(0),
  protrendWins: int("protrendWins").default(0),
  protrendLosses: int("protrendLosses").default(0),
  topPairs: json("topPairs"), // JSON array of {pair, count}
  totalProfitLoss: decimal("totalProfitLoss", { precision: 12, scale: 5 }),
  averageRiskReward: decimal("averageRiskReward", { precision: 5, scale: 2 }),
  bestSetupType: varchar("bestSetupType", { length: 50 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type MonthlyReportCard = typeof monthlyReportCards.$inferSelect;
export type InsertMonthlyReportCard = typeof monthlyReportCards.$inferInsert;