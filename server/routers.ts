import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";
import { storagePut } from "./storage";
import { 
  calculatePullbackEfficiency, 
  calculateProtrendEfficiency,
  generateAIJournalEntry,
  analyzeScreenshotWithAI,
  checkOvertradingLimit,
  formatDateToString,
  formatDateToMonth,
} from "./services";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Pullback Entry Model
  pullback: router({
    create: protectedProcedure
      .input(z.object({
        currencyPair: z.string(),
        htfDirectionConfirmed: z.boolean(),
        swingRangeMarked: z.boolean(),
        bosDetected: z.boolean(),
        mssDetected: z.boolean(),
        candleMarked: z.boolean(),
        liquiditySweepDetected: z.boolean(),
        liquidityType: z.string().optional(),
        positionEntered: z.boolean(),
        targetZone: z.string().optional(),
        notes: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const efficiencyScore = calculatePullbackEfficiency(input);
        
        await db.createPullbackChecklist({
          userId: ctx.user.id,
          currencyPair: input.currencyPair,
          htfDirectionConfirmed: input.htfDirectionConfirmed,
          swingRangeMarked: input.swingRangeMarked,
          bosDetected: input.bosDetected,
          mssDetected: input.mssDetected,
          candleMarked: input.candleMarked,
          liquiditySweepDetected: input.liquiditySweepDetected,
          liquidityType: input.liquidityType,
          positionEntered: input.positionEntered,
          targetZone: input.targetZone,
          notes: input.notes,
          efficiencyScore: efficiencyScore as any,
        });
        
        return { success: true, efficiencyScore };
      }),
    
    list: protectedProcedure.query(({ ctx }) => db.getPullbackChecklistsByUser(ctx.user.id)),
    
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        data: z.record(z.string(), z.any()),
      }))
      .mutation(async ({ input }) => {
        await db.updatePullbackChecklist(input.id, input.data as any);
        return { success: true };
      }),
  }),

  // ProTrend Entry Model
  protrend: router({
    create: protectedProcedure
      .input(z.object({
        currencyPair: z.string(),
        trendDirectionConfirmed: z.boolean(),
        swingRangeMarked: z.boolean(),
        protectedLowMarked: z.boolean(),
        poiReactionDetected: z.boolean(),
        initialMitigationSwept: z.boolean(),
        liquiditySweepDetected: z.boolean(),
        liquidityType: z.string().optional(),
        positionEntered: z.boolean(),
        targetZone: z.string().optional(),
        notes: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const efficiencyScore = calculateProtrendEfficiency(input);
        
        await db.createProtrendChecklist({
          userId: ctx.user.id,
          currencyPair: input.currencyPair,
          trendDirectionConfirmed: input.trendDirectionConfirmed,
          swingRangeMarked: input.swingRangeMarked,
          protectedLowMarked: input.protectedLowMarked,
          poiReactionDetected: input.poiReactionDetected,
          initialMitigationSwept: input.initialMitigationSwept,
          liquiditySweepDetected: input.liquiditySweepDetected,
          liquidityType: input.liquidityType,
          positionEntered: input.positionEntered,
          targetZone: input.targetZone,
          notes: input.notes,
          efficiencyScore: efficiencyScore as any,
        });
        
        return { success: true, efficiencyScore };
      }),
    
    list: protectedProcedure.query(({ ctx }) => db.getProtrendChecklistsByUser(ctx.user.id)),
    
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        data: z.record(z.string(), z.any()),
      }))
      .mutation(async ({ input }) => {
        await db.updateProtrendChecklist(input.id, input.data as any);
        return { success: true };
      }),
  }),

  // Trade Journal
  journal: router({
    create: protectedProcedure
      .input(z.object({
        currencyPair: z.string(),
        modelUsed: z.enum(["Pullback Entry Model", "ProTrend Entry Model"]),
        entryPrice: z.number(),
        exitPrice: z.number().optional(),
        entryTime: z.date().optional(),
        exitTime: z.date().optional(),
        result: z.enum(["win", "loss", "breakeven", "pending"]).optional(),
        profitLoss: z.number().optional(),
        riskRewardRatio: z.number().optional(),
        notes: z.string().optional(),
        setupQualityScore: z.number().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        // Check overtrading limit
        const today = formatDateToString(new Date());
        const dailyCount = await db.getDailyTradeCount(ctx.user.id, today);
        const currentCount = dailyCount?.tradeCount ?? 0;
        const overtradingCheck = checkOvertradingLimit(currentCount);
        
        if (overtradingCheck.isOvertrading) {
          throw new Error(overtradingCheck.message);
        }
        
        // Generate AI journal entry
        const aiJournalEntry = await generateAIJournalEntry({
          pair: input.currencyPair,
          model: input.modelUsed,
          entryPrice: input.entryPrice,
          exitPrice: input.exitPrice,
          result: input.result,
          notes: input.notes,
          setupQualityScore: input.setupQualityScore,
        });
        
        // Create trade journal
        await db.createTradeJournal({
          userId: ctx.user.id,
          currencyPair: input.currencyPair,
          modelUsed: input.modelUsed,
          entryPrice: input.entryPrice as any,
          exitPrice: input.exitPrice as any,
          entryTime: input.entryTime,
          exitTime: input.exitTime,
          result: input.result as any,
          profitLoss: input.profitLoss as any,
          riskRewardRatio: input.riskRewardRatio as any,
          notes: input.notes,
          aiJournalEntry,
          setupQualityScore: input.setupQualityScore as any,
        });
        
        // Increment daily trade count
        await db.incrementDailyTradeCount(ctx.user.id, today);
        
        return { success: true, aiJournalEntry };
      }),
    
    list: protectedProcedure.query(({ ctx }) => db.getTradeJournalsByUser(ctx.user.id)),
    
    get: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(({ input }) => db.getTradeJournalById(input.id)),
    
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        data: z.record(z.string(), z.any()),
      }))
      .mutation(async ({ input }) => {
        await db.updateTradeJournal(input.id, input.data as any);
        return { success: true };
      }),
  }),

  // Screenshots & AI Analysis
  screenshots: router({
    upload: protectedProcedure
      .input(z.object({
        fileData: z.instanceof(Buffer),
        fileName: z.string(),
        currencyPair: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        try {
          // Upload to storage
          const { key, url } = await storagePut(
            `${ctx.user.id}-screenshots/${input.fileName}`,
            input.fileData,
            "image/png"
          );
          
          // Analyze with AI
          const analysis = await analyzeScreenshotWithAI(url, input.currencyPair);
          
          // Save screenshot record
          await db.createScreenshot({
            userId: ctx.user.id,
            storageKey: key,
            storageUrl: url,
            currencyPair: input.currencyPair,
            mssDetected: analysis.mssDetected,
            fvgDetected: analysis.fvgDetected,
            liquiditySweeped: analysis.liquiditySweeped,
            htfBiasAligned: analysis.htfBiasAligned,
            aiAnalysis: analysis.analysis,
          });
          
          return {
            success: true,
            url,
            analysis: {
              mssDetected: analysis.mssDetected,
              fvgDetected: analysis.fvgDetected,
              liquiditySweeped: analysis.liquiditySweeped,
              htfBiasAligned: analysis.htfBiasAligned,
            },
          };
        } catch (error) {
          console.error("Screenshot upload error:", error);
          throw new Error("Failed to upload and analyze screenshot");
        }
      }),
    
    list: protectedProcedure.query(({ ctx }) => db.getScreenshotsByUser(ctx.user.id)),
  }),

  // Analytics
  analytics: router({
    winRate: protectedProcedure.query(({ ctx }) => db.getWinRateByUser(ctx.user.id)),
    
    pairPerformance: protectedProcedure.query(({ ctx }) => db.getPairPerformance(ctx.user.id)),
    
    modelComparison: protectedProcedure.query(({ ctx }) => db.getModelComparison(ctx.user.id)),
  }),

  // Monthly Report Card
  reports: router({
    getMonthly: protectedProcedure
      .input(z.object({ month: z.string() }))
      .query(({ ctx, input }) => db.getMonthlyReportCard(ctx.user.id, input.month)),
  }),
});

export type AppRouter = typeof appRouter;
