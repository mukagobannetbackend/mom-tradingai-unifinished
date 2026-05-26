import { useAuth } from "@/_core/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { TrendingUp, Target, BarChart3, FileText } from "lucide-react";
import { useLocation } from "wouter";

export default function Dashboard() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  
  const { data: winRate } = trpc.analytics.winRate.useQuery();
  const { data: modelComparison } = trpc.analytics.modelComparison.useQuery();
  const { data: trades } = trpc.journal.list.useQuery();

  const totalTrades = trades?.length ?? 0;
  const pullbackTrades = trades?.filter(t => t.modelUsed === "Pullback Entry Model").length ?? 0;
  const protrendTrades = trades?.filter(t => t.modelUsed === "ProTrend Entry Model").length ?? 0;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-4xl font-bold text-white">Welcome, {user?.name || "Trader"}</h1>
        <p className="text-gray-400">Track your trades, analyze your setups, and master your edge</p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-slate-900 border-slate-700">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-400">Total Trades</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-white">{totalTrades}</div>
            <p className="text-xs text-gray-500 mt-1">All time</p>
          </CardContent>
        </Card>

        <Card className="bg-slate-900 border-slate-700">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-400">Win Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-400">{winRate?.toFixed(1) ?? 0}%</div>
            <p className="text-xs text-gray-500 mt-1">Overall</p>
          </CardContent>
        </Card>

        <Card className="bg-slate-900 border-slate-700">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-400">Pullback Trades</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-400">{pullbackTrades}</div>
            <p className="text-xs text-gray-500 mt-1">Entry Model</p>
          </CardContent>
        </Card>

        <Card className="bg-slate-900 border-slate-700">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-400">ProTrend Trades</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-purple-400">{protrendTrades}</div>
            <p className="text-xs text-gray-500 mt-1">Entry Model</p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="bg-gradient-to-br from-blue-900 to-blue-800 border-blue-700 hover:border-blue-600 transition-colors cursor-pointer" onClick={() => navigate("/pullback")}>
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <Target className="w-5 h-5" />
              Pullback Entry Model
            </CardTitle>
            <CardDescription className="text-blue-100">HTF direction → Swing range → BOS/MSS → Liquidity sweep</CardDescription>
          </CardHeader>
          <CardContent>
            <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white">Start Checklist</Button>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-900 to-purple-800 border-purple-700 hover:border-purple-600 transition-colors cursor-pointer" onClick={() => navigate("/protrend")}>
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              ProTrend Entry Model
            </CardTitle>
            <CardDescription className="text-purple-100">Trend direction → Swing range → POI reaction → Entry</CardDescription>
          </CardHeader>
          <CardContent>
            <Button className="w-full bg-purple-600 hover:bg-purple-700 text-white">Start Checklist</Button>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-amber-900 to-amber-800 border-amber-700 hover:border-amber-600 transition-colors cursor-pointer" onClick={() => navigate("/screenshot")}>
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <BarChart3 className="w-5 h-5" />
              Screenshot Review
            </CardTitle>
            <CardDescription className="text-amber-100">AI-powered analysis of MSS, FVG, liquidity sweeps</CardDescription>
          </CardHeader>
          <CardContent>
            <Button className="w-full bg-amber-600 hover:bg-amber-700 text-white">Upload Chart</Button>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-900 to-green-800 border-green-700 hover:border-green-600 transition-colors cursor-pointer" onClick={() => navigate("/journal")}>
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Trade Journal
            </CardTitle>
            <CardDescription className="text-green-100">Log trades with AI-generated insights</CardDescription>
          </CardHeader>
          <CardContent>
            <Button className="w-full bg-green-600 hover:bg-green-700 text-white">View Journal</Button>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card className="bg-slate-900 border-slate-700">
        <CardHeader>
          <CardTitle className="text-white">Recent Trades</CardTitle>
          <CardDescription>Your last 5 logged trades</CardDescription>
        </CardHeader>
        <CardContent>
          {trades && trades.length > 0 ? (
            <div className="space-y-3">
              {trades.slice(0, 5).map((trade) => (
                <div key={trade.id} className="flex items-center justify-between p-3 bg-slate-800 rounded-lg border border-slate-700">
                  <div>
                    <p className="text-white font-medium">{trade.currencyPair}</p>
                    <p className="text-sm text-gray-400">{trade.modelUsed}</p>
                  </div>
                  <div className="text-right">
                    <p className={`font-semibold ${trade.result === 'win' ? 'text-green-400' : trade.result === 'loss' ? 'text-red-400' : 'text-gray-400'}`}>
                      {trade.result?.toUpperCase()}
                    </p>
                    <p className="text-sm text-gray-500">{new Date(trade.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-400 text-center py-8">No trades logged yet. Start by completing a checklist!</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
