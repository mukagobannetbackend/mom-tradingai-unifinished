import { eq, and, desc, gte, lte } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, pullbackChecklists, protrendChecklists, tradeJournals, screenshots, dailyTradeCounters, monthlyReportCards } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Pullback Entry Model Queries
export async function createPullbackChecklist(data: typeof pullbackChecklists.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(pullbackChecklists).values(data);
  return result;
}

export async function getPullbackChecklistsByUser(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.select().from(pullbackChecklists).where(eq(pullbackChecklists.userId, userId)).orderBy(desc(pullbackChecklists.createdAt));
}

export async function updatePullbackChecklist(id: number, data: Partial<typeof pullbackChecklists.$inferInsert>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.update(pullbackChecklists).set(data).where(eq(pullbackChecklists.id, id));
}

// ProTrend Entry Model Queries
export async function createProtrendChecklist(data: typeof protrendChecklists.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.insert(protrendChecklists).values(data);
}

export async function getProtrendChecklistsByUser(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.select().from(protrendChecklists).where(eq(protrendChecklists.userId, userId)).orderBy(desc(protrendChecklists.createdAt));
}

export async function updateProtrendChecklist(id: number, data: Partial<typeof protrendChecklists.$inferInsert>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.update(protrendChecklists).set(data).where(eq(protrendChecklists.id, id));
}

// Trade Journal Queries
export async function createTradeJournal(data: typeof tradeJournals.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.insert(tradeJournals).values(data);
}

export async function getTradeJournalsByUser(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.select().from(tradeJournals).where(eq(tradeJournals.userId, userId)).orderBy(desc(tradeJournals.createdAt));
}

export async function getTradeJournalById(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.select().from(tradeJournals).where(eq(tradeJournals.id, id)).limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function updateTradeJournal(id: number, data: Partial<typeof tradeJournals.$inferInsert>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.update(tradeJournals).set(data).where(eq(tradeJournals.id, id));
}

// Screenshot Queries
export async function createScreenshot(data: typeof screenshots.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.insert(screenshots).values(data);
}

export async function getScreenshotsByUser(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.select().from(screenshots).where(eq(screenshots.userId, userId)).orderBy(desc(screenshots.createdAt));
}

// Daily Trade Counter Queries
export async function getDailyTradeCount(userId: number, tradeDate: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.select().from(dailyTradeCounters).where(
    and(eq(dailyTradeCounters.userId, userId), eq(dailyTradeCounters.tradeDate, tradeDate))
  ).limit(1);
  
  return result.length > 0 ? result[0] : null;
}

export async function incrementDailyTradeCount(userId: number, tradeDate: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const existing = await getDailyTradeCount(userId, tradeDate);
  
  if (existing) {
    return db.update(dailyTradeCounters).set({ tradeCount: (existing.tradeCount ?? 0) + 1 }).where(eq(dailyTradeCounters.id, existing.id));
  } else {
    return db.insert(dailyTradeCounters).values({ userId, tradeDate, tradeCount: 1 });
  }
}

// Monthly Report Card Queries
export async function getOrCreateMonthlyReportCard(userId: number, month: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.select().from(monthlyReportCards).where(
    and(eq(monthlyReportCards.userId, userId), eq(monthlyReportCards.month, month))
  ).limit(1);
  
  if (result.length > 0) {
    return result[0];
  }
  
  // Create new report card
  await db.insert(monthlyReportCards).values({
    userId,
    month,
    totalTrades: 0,
    winCount: 0,
    lossCount: 0,
    breakevenCount: 0,
    winRate: "0",
    pullbackWins: 0,
    pullbackLosses: 0,
    protrendWins: 0,
    protrendLosses: 0,
  } as any);
  
  const newResult = await db.select().from(monthlyReportCards).where(
    and(eq(monthlyReportCards.userId, userId), eq(monthlyReportCards.month, month))
  ).limit(1);
  
  return newResult[0];
}

export async function updateMonthlyReportCard(id: number, data: Partial<typeof monthlyReportCards.$inferInsert>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.update(monthlyReportCards).set(data).where(eq(monthlyReportCards.id, id));
}

export async function getMonthlyReportCard(userId: number, month: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.select().from(monthlyReportCards).where(
    and(eq(monthlyReportCards.userId, userId), eq(monthlyReportCards.month, month))
  ).limit(1);
  
  return result.length > 0 ? result[0] : null;
}

// Analytics Queries
export async function getWinRateByUser(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const trades = await db.select().from(tradeJournals).where(eq(tradeJournals.userId, userId));
  
  if (trades.length === 0) return 0;
  
  const wins = trades.filter(t => t.result === 'win').length;
  return (wins / trades.length) * 100;
}

export async function getPairPerformance(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const trades = await db.select().from(tradeJournals).where(eq(tradeJournals.userId, userId));
  
  const pairStats: Record<string, { wins: number; losses: number; total: number }> = {};
  
  trades.forEach(trade => {
    if (!pairStats[trade.currencyPair]) {
      pairStats[trade.currencyPair] = { wins: 0, losses: 0, total: 0 };
    }
    
    pairStats[trade.currencyPair].total += 1;
    if (trade.result === 'win') {
      pairStats[trade.currencyPair].wins += 1;
    } else if (trade.result === 'loss') {
      pairStats[trade.currencyPair].losses += 1;
    }
  });
  
  return pairStats;
}

export async function getModelComparison(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const trades = await db.select().from(tradeJournals).where(eq(tradeJournals.userId, userId));
  
  const pullbackStats = { wins: 0, losses: 0, total: 0 };
  const protrendStats = { wins: 0, losses: 0, total: 0 };
  
  trades.forEach(trade => {
    if (trade.modelUsed === 'Pullback Entry Model') {
      pullbackStats.total += 1;
      if (trade.result === 'win') pullbackStats.wins += 1;
      else if (trade.result === 'loss') pullbackStats.losses += 1;
    } else if (trade.modelUsed === 'ProTrend Entry Model') {
      protrendStats.total += 1;
      if (trade.result === 'win') protrendStats.wins += 1;
      else if (trade.result === 'loss') protrendStats.losses += 1;
    }
  });
  
  return {
    pullback: pullbackStats,
    protrend: protrendStats,
  };
}
