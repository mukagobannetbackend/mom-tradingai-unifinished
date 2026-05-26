import { invokeLLM } from "./_core/llm";
import { storagePut } from "./storage";

/**
 * Calculate setup quality score based on checklist completion
 * Returns percentage (0-100)
 */
export function calculateSetupQualityScore(checklistData: Record<string, boolean>): number {
  const completedItems = Object.values(checklistData).filter(v => v === true).length;
  const totalItems = Object.values(checklistData).length;
  
  if (totalItems === 0) return 0;
  
  return Math.round((completedItems / totalItems) * 100);
}

/**
 * Calculate Pullback Entry Model efficiency score
 */
export function calculatePullbackEfficiency(data: {
  htfDirectionConfirmed: boolean;
  swingRangeMarked: boolean;
  bosDetected: boolean;
  mssDetected: boolean;
  candleMarked: boolean;
  liquiditySweepDetected: boolean;
  positionEntered: boolean;
}): number {
  const checklist = {
    htfDirectionConfirmed: data.htfDirectionConfirmed,
    swingRangeMarked: data.swingRangeMarked,
    bosDetected: data.bosDetected,
    mssDetected: data.mssDetected,
    candleMarked: data.candleMarked,
    liquiditySweepDetected: data.liquiditySweepDetected,
    positionEntered: data.positionEntered,
  };
  
  return calculateSetupQualityScore(checklist);
}

/**
 * Calculate ProTrend Entry Model efficiency score
 */
export function calculateProtrendEfficiency(data: {
  trendDirectionConfirmed: boolean;
  swingRangeMarked: boolean;
  protectedLowMarked: boolean;
  poiReactionDetected: boolean;
  initialMitigationSwept: boolean;
  liquiditySweepDetected: boolean;
  positionEntered: boolean;
}): number {
  const checklist = {
    trendDirectionConfirmed: data.trendDirectionConfirmed,
    swingRangeMarked: data.swingRangeMarked,
    protectedLowMarked: data.protectedLowMarked,
    poiReactionDetected: data.poiReactionDetected,
    initialMitigationSwept: data.initialMitigationSwept,
    liquiditySweepDetected: data.liquiditySweepDetected,
    positionEntered: data.positionEntered,
  };
  
  return calculateSetupQualityScore(checklist);
}

/**
 * Generate AI-powered journal entry for a trade
 */
export async function generateAIJournalEntry(tradeData: {
  pair: string;
  model: string;
  entryPrice: number;
  exitPrice?: number;
  result?: string;
  notes?: string;
  setupQualityScore?: number;
}): Promise<string> {
  const prompt = `You are a professional trading coach analyzing a trade. Generate a brief, insightful journal entry for the following trade:

Currency Pair: ${tradeData.pair}
Entry Model: ${tradeData.model}
Entry Price: ${tradeData.entryPrice}
Exit Price: ${tradeData.exitPrice || 'Pending'}
Result: ${tradeData.result || 'Pending'}
Setup Quality Score: ${tradeData.setupQualityScore || 'N/A'}%
Trader Notes: ${tradeData.notes || 'None'}

Provide constructive feedback on:
1. Setup quality and adherence to the model
2. Risk management
3. Key learnings or patterns
4. Suggestions for improvement

Keep the entry concise (2-3 sentences) and actionable.`;

  try {
    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content: "You are a professional trading coach and analyst. Provide insightful, constructive feedback on trades.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
    });

    const content = response.choices?.[0]?.message?.content;
    return typeof content === "string" ? content : "Unable to generate journal entry";
  } catch (error) {
    console.error("[AI] Failed to generate journal entry:", error);
    return "Unable to generate journal entry at this time";
  }
}

/**
 * Analyze screenshot with AI to detect trading patterns
 */
export async function analyzeScreenshotWithAI(imageUrl: string, pair?: string): Promise<{
  mssDetected: boolean;
  fvgDetected: boolean;
  liquiditySweeped: boolean;
  htfBiasAligned: boolean;
  analysis: string;
}> {
  const prompt = `Analyze this trading chart screenshot and identify the following patterns:
1. MSS (Market Structure Shift) - any break of previous highs/lows
2. FVG (Fair Value Gap) - any unfilled price gaps
3. Liquidity Sweeps - evidence of liquidity being swept
4. HTF Bias Alignment - overall trend direction alignment

${pair ? `Currency Pair: ${pair}` : ""}

Provide a brief analysis of what you observe and indicate whether each pattern is present.`;

  try {
    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content: "You are an expert technical analyst specializing in institutional trading patterns and price action. Analyze charts for MSS, FVG, liquidity sweeps, and bias alignment.",
        },
        {
          role: "user",
          content: [
            {
              type: "text",
              text: prompt,
            },
            {
              type: "image_url",
              image_url: {
                url: imageUrl,
                detail: "high",
              },
            },
          ],
        },
      ],
    });

    const analysisText = typeof response.choices?.[0]?.message?.content === "string" 
      ? response.choices[0].message.content 
      : "";

    // Parse the analysis to detect patterns (simple heuristic)
    const mssDetected = analysisText.toLowerCase().includes("mss") || analysisText.toLowerCase().includes("structure");
    const fvgDetected = analysisText.toLowerCase().includes("fvg") || analysisText.toLowerCase().includes("gap");
    const liquiditySweeped = analysisText.toLowerCase().includes("liquidity") || analysisText.toLowerCase().includes("sweep");
    const htfBiasAligned = analysisText.toLowerCase().includes("bias") || analysisText.toLowerCase().includes("trend");

    return {
      mssDetected,
      fvgDetected,
      liquiditySweeped,
      htfBiasAligned,
      analysis: analysisText,
    };
  } catch (error) {
    console.error("[AI] Failed to analyze screenshot:", error);
    return {
      mssDetected: false,
      fvgDetected: false,
      liquiditySweeped: false,
      htfBiasAligned: false,
      analysis: "Unable to analyze screenshot at this time",
    };
  }
}

/**
 * Check if user has exceeded daily trade limit (max 2 trades per day)
 */
export function checkOvertradingLimit(tradeCount: number): { isOvertrading: boolean; message: string } {
  const MAX_DAILY_TRADES = 2;
  
  if (tradeCount >= MAX_DAILY_TRADES) {
    return {
      isOvertrading: true,
      message: `You have reached the maximum of ${MAX_DAILY_TRADES} trades for today. Please wait until tomorrow to trade again.`,
    };
  }
  
  if (tradeCount === MAX_DAILY_TRADES - 1) {
    return {
      isOvertrading: false,
      message: `Warning: You have ${MAX_DAILY_TRADES - tradeCount} trade remaining for today. Trade wisely!`,
    };
  }
  
  return {
    isOvertrading: false,
    message: "",
  };
}

/**
 * Format date to YYYY-MM-DD
 */
export function formatDateToString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Format date to YYYY-MM for monthly reports
 */
export function formatDateToMonth(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}
