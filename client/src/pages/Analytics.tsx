import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

export default function Analytics() {
  const { data: winRate } = trpc.analytics.winRate.useQuery();
  const { data: pairPerformance } = trpc.analytics.pairPerformance.useQuery();
  const { data: modelComparison } = trpc.analytics.modelComparison.useQuery();
  const { data: trades } = trpc.journal.list.useQuery();

  const pairData = pairPerformance
    ? Object.entries(pairPerformance).map(([pair, stats]) => ({
        name: pair,
        wins: stats.wins,
        losses: stats.losses,
        total: stats.total,
        winRate: stats.total > 0 ? Math.round((stats.wins / stats.total) * 100) : 0,
      }))
    : [];

  const modelData = modelComparison
    ? [
        {
          name: "Pullback Entry Model",
          wins: modelComparison.pullback.wins,
          losses: modelComparison.pullback.losses,
          total: modelComparison.pullback.total,
        },
        {
          name: "ProTrend Entry Model",
          wins: modelComparison.protrend.wins,
          losses: modelComparison.protrend.losses,
          total: modelComparison.protrend.total,
        },
      ]
    : [];

  const COLORS = ["#22c55e", "#ef4444"];

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-white">Analytics Dashboard</h1>
        <p className="text-gray-400">Track your performance and identify patterns</p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-slate-900 border-slate-700">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-400">Total Trades</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-white">{trades?.length ?? 0}</div>
          </CardContent>
        </Card>

        <Card className="bg-slate-900 border-slate-700">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-400">Win Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-400">{winRate?.toFixed(1) ?? 0}%</div>
          </CardContent>
        </Card>

        <Card className="bg-slate-900 border-slate-700">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-400">Winning Trades</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-400">
              {trades?.filter(t => t.result === "win").length ?? 0}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-900 border-slate-700">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-400">Losing Trades</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-red-400">
              {trades?.filter(t => t.result === "loss").length ?? 0}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pair Performance */}
        <Card className="bg-slate-900 border-slate-700">
          <CardHeader>
            <CardTitle className="text-white">Currency Pair Performance</CardTitle>
            <CardDescription>Win rate by trading pair</CardDescription>
          </CardHeader>
          <CardContent>
            {pairData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={pairData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
                  <XAxis dataKey="name" stroke="#9ca3af" />
                  <YAxis stroke="#9ca3af" />
                  <Tooltip
                    contentStyle={{ backgroundColor: "#1e293b", border: "1px solid #475569" }}
                    labelStyle={{ color: "#fff" }}
                  />
                  <Bar dataKey="wins" stackId="a" fill="#22c55e" />
                  <Bar dataKey="losses" stackId="a" fill="#ef4444" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-64 flex items-center justify-center text-gray-400">
                No data available
              </div>
            )}
          </CardContent>
        </Card>

        {/* Model Comparison */}
        <Card className="bg-slate-900 border-slate-700">
          <CardHeader>
            <CardTitle className="text-white">Entry Model Comparison</CardTitle>
            <CardDescription>Pullback vs ProTrend performance</CardDescription>
          </CardHeader>
          <CardContent>
            {modelData.length > 0 && modelData.some(m => m.total > 0) ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={modelData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
                  <XAxis dataKey="name" stroke="#9ca3af" />
                  <YAxis stroke="#9ca3af" />
                  <Tooltip
                    contentStyle={{ backgroundColor: "#1e293b", border: "1px solid #475569" }}
                    labelStyle={{ color: "#fff" }}
                  />
                  <Bar dataKey="wins" stackId="a" fill="#22c55e" />
                  <Bar dataKey="losses" stackId="a" fill="#ef4444" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-64 flex items-center justify-center text-gray-400">
                No data available
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Detailed Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pair Details */}
        <Card className="bg-slate-900 border-slate-700">
          <CardHeader>
            <CardTitle className="text-white">Pair Statistics</CardTitle>
          </CardHeader>
          <CardContent>
            {pairData.length > 0 ? (
              <div className="space-y-3">
                {pairData.map((pair) => (
                  <div key={pair.name} className="p-3 bg-slate-800 rounded border border-slate-700">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-white font-medium">{pair.name}</span>
                      <span className="text-green-400 font-bold">{pair.winRate}%</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <span className="text-green-400">{pair.wins}W</span>
                      <span className="text-red-400">{pair.losses}L</span>
                      <span className="text-gray-500">({pair.total} total)</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-400 text-center py-8">No pair data available</p>
            )}
          </CardContent>
        </Card>

        {/* Model Details */}
        <Card className="bg-slate-900 border-slate-700">
          <CardHeader>
            <CardTitle className="text-white">Model Performance</CardTitle>
          </CardHeader>
          <CardContent>
            {modelData.length > 0 ? (
              <div className="space-y-3">
                {modelData.map((model) => {
                  const winRate = model.total > 0 ? Math.round((model.wins / model.total) * 100) : 0;
                  return (
                    <div key={model.name} className="p-3 bg-slate-800 rounded border border-slate-700">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-white font-medium text-sm">{model.name}</span>
                        <span className="text-blue-400 font-bold">{winRate}%</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <span className="text-green-400">{model.wins}W</span>
                        <span className="text-red-400">{model.losses}L</span>
                        <span className="text-gray-500">({model.total} total)</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-gray-400 text-center py-8">No model data available</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Trades Summary */}
      <Card className="bg-slate-900 border-slate-700">
        <CardHeader>
          <CardTitle className="text-white">Recent Trades</CardTitle>
        </CardHeader>
        <CardContent>
          {trades && trades.length > 0 ? (
            <div className="space-y-2">
              {trades.slice(0, 10).map((trade) => (
                <div key={trade.id} className="flex items-center justify-between p-2 bg-slate-800 rounded text-sm">
                  <div>
                    <span className="text-white font-medium">{trade.currencyPair}</span>
                    <span className="text-gray-500 ml-2">{trade.modelUsed}</span>
                  </div>
                  <span
                    className={`font-semibold ${
                      trade.result === "win"
                        ? "text-green-400"
                        : trade.result === "loss"
                        ? "text-red-400"
                        : "text-gray-400"
                    }`}
                  >
                    {trade.result?.toUpperCase()}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-400 text-center py-8">No trades available</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
