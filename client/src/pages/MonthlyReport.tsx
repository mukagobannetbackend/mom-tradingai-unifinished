import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { trpc } from "@/lib/trpc";
import { Download, FileText } from "lucide-react";
import { toast } from "sonner";

export default function MonthlyReport() {
  const [selectedMonth, setSelectedMonth] = useState(
    new Date().toISOString().slice(0, 7)
  );

  const { data: report } = trpc.reports.getMonthly.useQuery({
    month: selectedMonth,
  });

  const { data: trades } = trpc.journal.list.useQuery();

  const handleDownloadPDF = () => {
    if (!trades) {
      toast.error("No report data available");
      return;
    }

    const monthlyTrades = trades.filter((trade) => {
      const tradeMonth = new Date(trade.createdAt).toISOString().slice(0, 7);
      return tradeMonth === selectedMonth;
    });

    const content = `MOM TRADING AI - MONTHLY REPORT CARD\n${selectedMonth}\n\n=== PERFORMANCE SUMMARY ===\nTotal Trades: ${monthlyTrades.length}\nWinning Trades: ${monthlyTrades.filter((t) => t.result === "win").length}\nLosing Trades: ${monthlyTrades.filter((t) => t.result === "loss").length}\n\n`;

    const element = document.createElement("a");
    element.setAttribute(
      "href",
      "data:text/plain;charset=utf-8," + encodeURIComponent(content)
    );
    element.setAttribute("download", `MOM-Trading-Report-${selectedMonth}.txt`);
    element.style.display = "none";
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);

    toast.success("Report downloaded!");
  };

  const monthlyTrades = trades?.filter((trade) => {
    const tradeMonth = new Date(trade.createdAt).toISOString().slice(0, 7);
    return tradeMonth === selectedMonth;
  }) ?? [];

  const monthlyWins = monthlyTrades.filter((t) => t.result === "win").length;
  const monthlyLosses = monthlyTrades.filter((t) => t.result === "loss").length;
  const monthlyWinRate =
    monthlyTrades.length > 0
      ? Math.round((monthlyWins / monthlyTrades.length) * 100)
      : 0;

  const pullbackTrades = monthlyTrades.filter(
    (t) => t.modelUsed === "Pullback Entry Model"
  );
  const protrendTrades = monthlyTrades.filter(
    (t) => t.modelUsed === "ProTrend Entry Model"
  );

  const pairCounts: Record<string, number> = {};
  monthlyTrades.forEach((trade) => {
    pairCounts[trade.currencyPair] = (pairCounts[trade.currencyPair] || 0) + 1;
  });

  const topPairs = Object.entries(pairCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-white">Monthly Report Card</h1>
        <p className="text-gray-400">Review your monthly trading performance</p>
      </div>

      {/* Month Selector */}
      <Card className="bg-slate-900 border-slate-700">
        <CardHeader>
          <CardTitle className="text-white">Select Month</CardTitle>
        </CardHeader>
        <CardContent className="flex gap-4 items-end">
          <div>
            <Label className="text-gray-300">Month</Label>
            <Input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="bg-slate-800 border-slate-600 text-white mt-2"
            />
          </div>
          <Button
            onClick={handleDownloadPDF}
            className="bg-green-600 hover:bg-green-700 text-white"
          >
            <Download className="w-4 h-4 mr-2" />
            Download Report
          </Button>
        </CardContent>
      </Card>

      {/* Performance Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-slate-900 border-slate-700">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-400">
              Total Trades
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-white">
              {monthlyTrades.length}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-900 border-slate-700">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-400">
              Win Rate
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-400">
              {monthlyWinRate}%
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-900 border-slate-700">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-400">
              Wins
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-400">{monthlyWins}</div>
          </CardContent>
        </Card>

        <Card className="bg-slate-900 border-slate-700">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-400">
              Losses
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-red-400">{monthlyLosses}</div>
          </CardContent>
        </Card>
      </div>

      {/* Model Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-slate-900 border-slate-700">
          <CardHeader>
            <CardTitle className="text-white">Pullback Entry Model</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between items-center p-3 bg-slate-800 rounded">
              <span className="text-gray-400">Total Trades</span>
              <span className="text-white font-bold">{pullbackTrades.length}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-slate-800 rounded">
              <span className="text-gray-400">Wins</span>
              <span className="text-green-400 font-bold">
                {pullbackTrades.filter((t) => t.result === "win").length}
              </span>
            </div>
            <div className="flex justify-between items-center p-3 bg-slate-800 rounded">
              <span className="text-gray-400">Losses</span>
              <span className="text-red-400 font-bold">
                {pullbackTrades.filter((t) => t.result === "loss").length}
              </span>
            </div>
            <div className="flex justify-between items-center p-3 bg-blue-900 rounded border border-blue-700">
              <span className="text-blue-200">Win Rate</span>
              <span className="text-blue-300 font-bold">
                {pullbackTrades.length > 0
                  ? Math.round(
                      (pullbackTrades.filter((t) => t.result === "win").length /
                        pullbackTrades.length) *
                        100
                    )
                  : 0}
                %
              </span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-900 border-slate-700">
          <CardHeader>
            <CardTitle className="text-white">ProTrend Entry Model</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between items-center p-3 bg-slate-800 rounded">
              <span className="text-gray-400">Total Trades</span>
              <span className="text-white font-bold">{protrendTrades.length}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-slate-800 rounded">
              <span className="text-gray-400">Wins</span>
              <span className="text-green-400 font-bold">
                {protrendTrades.filter((t) => t.result === "win").length}
              </span>
            </div>
            <div className="flex justify-between items-center p-3 bg-slate-800 rounded">
              <span className="text-gray-400">Losses</span>
              <span className="text-red-400 font-bold">
                {protrendTrades.filter((t) => t.result === "loss").length}
              </span>
            </div>
            <div className="flex justify-between items-center p-3 bg-purple-900 rounded border border-purple-700">
              <span className="text-purple-200">Win Rate</span>
              <span className="text-purple-300 font-bold">
                {protrendTrades.length > 0
                  ? Math.round(
                      (protrendTrades.filter((t) => t.result === "win").length /
                        protrendTrades.length) *
                        100
                    )
                  : 0}
                %
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Top Trading Pairs */}
      <Card className="bg-slate-900 border-slate-700">
        <CardHeader>
          <CardTitle className="text-white">Most Traded Pairs</CardTitle>
          <CardDescription>Currency pairs traded this month</CardDescription>
        </CardHeader>
        <CardContent>
          {topPairs.length > 0 ? (
            <div className="space-y-2">
              {topPairs.map(([pair, count]) => (
                <div
                  key={pair}
                  className="flex items-center justify-between p-3 bg-slate-800 rounded border border-slate-700"
                >
                  <span className="text-white font-medium">{pair}</span>
                  <span className="text-gray-400">{count} trades</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-400 text-center py-8">No trades this month</p>
          )}
        </CardContent>
      </Card>

      {/* Summary */}
      <Card className="bg-gradient-to-r from-slate-900 to-slate-800 border-slate-700">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <FileText className="w-5 h-5" />
            Report Summary
          </CardTitle>
        </CardHeader>
        <CardContent className="text-gray-300 space-y-2">
          <p>
            <strong>Period:</strong> {selectedMonth}
          </p>
          <p>
            <strong>Total Trades:</strong> {monthlyTrades.length}
          </p>
          <p>
            <strong>Win Rate:</strong> {monthlyWinRate}%
          </p>
          <p>
            <strong>Best Model:</strong>{" "}
            {pullbackTrades.length > 0 && protrendTrades.length > 0
              ? pullbackTrades.filter((t) => t.result === "win").length /
                  pullbackTrades.length >
                protrendTrades.filter((t) => t.result === "win").length /
                  protrendTrades.length
                ? "Pullback Entry Model"
                : "ProTrend Entry Model"
              : "N/A"}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
