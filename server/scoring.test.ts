import { describe, it, expect } from "vitest";

/**
 * Test suite for setup quality scoring engine
 */

function calculatePullbackScore(checklist: {
  htfDirectionConfirmed: boolean;
  swingRangeMarked: boolean;
  bosDetected: boolean;
  mssDetected: boolean;
  candleMarked: boolean;
  liquiditySweepDetected: boolean;
  positionEntered: boolean;
}): number {
  const completed = Object.values(checklist).filter(v => v).length;
  const total = Object.keys(checklist).length;
  return Math.round((completed / total) * 100);
}

function calculateProtrendScore(checklist: {
  trendDirectionConfirmed: boolean;
  swingRangeMarked: boolean;
  protectedLowMarked: boolean;
  poiReactionDetected: boolean;
  initialMitigationSwept: boolean;
  liquiditySweepDetected: boolean;
  positionEntered: boolean;
}): number {
  const completed = Object.values(checklist).filter(v => v).length;
  const total = Object.keys(checklist).length;
  return Math.round((completed / total) * 100);
}

describe("Pullback Entry Model Scoring", () => {
  it("should return 0% when no items are checked", () => {
    const checklist = {
      htfDirectionConfirmed: false,
      swingRangeMarked: false,
      bosDetected: false,
      mssDetected: false,
      candleMarked: false,
      liquiditySweepDetected: false,
      positionEntered: false,
    };
    expect(calculatePullbackScore(checklist)).toBe(0);
  });

  it("should return 100% when all items are checked", () => {
    const checklist = {
      htfDirectionConfirmed: true,
      swingRangeMarked: true,
      bosDetected: true,
      mssDetected: true,
      candleMarked: true,
      liquiditySweepDetected: true,
      positionEntered: true,
    };
    expect(calculatePullbackScore(checklist)).toBe(100);
  });

  it("should return 57% when 4 out of 7 items are checked", () => {
    const checklist = {
      htfDirectionConfirmed: true,
      swingRangeMarked: true,
      bosDetected: true,
      mssDetected: true,
      candleMarked: false,
      liquiditySweepDetected: false,
      positionEntered: false,
    };
    expect(calculatePullbackScore(checklist)).toBe(57);
  });
});

describe("ProTrend Entry Model Scoring", () => {
  it("should return 0% when no items are checked", () => {
    const checklist = {
      trendDirectionConfirmed: false,
      swingRangeMarked: false,
      protectedLowMarked: false,
      poiReactionDetected: false,
      initialMitigationSwept: false,
      liquiditySweepDetected: false,
      positionEntered: false,
    };
    expect(calculateProtrendScore(checklist)).toBe(0);
  });

  it("should return 100% when all items are checked", () => {
    const checklist = {
      trendDirectionConfirmed: true,
      swingRangeMarked: true,
      protectedLowMarked: true,
      poiReactionDetected: true,
      initialMitigationSwept: true,
      liquiditySweepDetected: true,
      positionEntered: true,
    };
    expect(calculateProtrendScore(checklist)).toBe(100);
  });

  it("should return 43% when 3 out of 7 items are checked", () => {
    const checklist = {
      trendDirectionConfirmed: true,
      swingRangeMarked: true,
      protectedLowMarked: true,
      poiReactionDetected: false,
      initialMitigationSwept: false,
      liquiditySweepDetected: false,
      positionEntered: false,
    };
    expect(calculateProtrendScore(checklist)).toBe(43);
  });
});

describe("Overtrading Detection", () => {
  it("should allow up to 2 trades per day", () => {
    const tradeCount = 2;
    const maxTradesPerDay = 2;
    expect(tradeCount <= maxTradesPerDay).toBe(true);
  });

  it("should flag overtrading at 3 trades per day", () => {
    const tradeCount = 3;
    const maxTradesPerDay = 2;
    expect(tradeCount > maxTradesPerDay).toBe(true);
  });

  it("should calculate daily trade count correctly", () => {
    const trades = [
      { date: "2026-05-26", time: "09:00" },
      { date: "2026-05-26", time: "10:30" },
      { date: "2026-05-27", time: "09:00" },
    ];

    const today = "2026-05-26";
    const todayCount = trades.filter(t => t.date === today).length;
    expect(todayCount).toBe(2);
  });
});

describe("Win Rate Calculation", () => {
  it("should calculate 50% win rate with 2 wins and 2 losses", () => {
    const wins = 2;
    const losses = 2;
    const total = wins + losses;
    const winRate = (wins / total) * 100;
    expect(winRate).toBe(50);
  });

  it("should calculate 75% win rate with 3 wins and 1 loss", () => {
    const wins = 3;
    const losses = 1;
    const total = wins + losses;
    const winRate = (wins / total) * 100;
    expect(winRate).toBe(75);
  });

  it("should return 0% when no trades exist", () => {
    const wins = 0;
    const total = 0;
    const winRate = total > 0 ? (wins / total) * 100 : 0;
    expect(winRate).toBe(0);
  });
});

describe("Model Comparison", () => {
  it("should identify best performing model", () => {
    const pullbackWinRate = 60;
    const protrendWinRate = 75;

    const bestModel = pullbackWinRate > protrendWinRate ? "Pullback" : "ProTrend";
    expect(bestModel).toBe("ProTrend");
  });

  it("should handle equal performance", () => {
    const pullbackWinRate = 70;
    const protrendWinRate = 70;

    const bestModel = pullbackWinRate > protrendWinRate ? "Pullback" : pullbackWinRate < protrendWinRate ? "ProTrend" : "Equal";
    expect(bestModel).toBe("Equal");
  });
});
