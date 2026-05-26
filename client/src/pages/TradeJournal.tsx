import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Plus, TrendingUp, TrendingDown } from "lucide-react";

export default function TradeJournal() {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    currencyPair: "",
    modelUsed: "Pullback Entry Model" as const,
    entryPrice: "",
    exitPrice: "",
    result: "pending" as const,
    notes: "",
  });

  const { data: trades, refetch } = trpc.journal.list.useQuery();
  const createMutation = trpc.journal.create.useMutation();

  const handleSubmit = async () => {
    if (!formData.currencyPair || !formData.entryPrice) {
      toast.error("Please fill in required fields");
      return;
    }

    try {
      await createMutation.mutateAsync({
        currencyPair: formData.currencyPair,
        modelUsed: formData.modelUsed,
        entryPrice: parseFloat(formData.entryPrice),
        exitPrice: formData.exitPrice ? parseFloat(formData.exitPrice) : undefined,
        result: formData.result,
        notes: formData.notes,
      });

      toast.success("Trade logged successfully!");
      setFormData({
        currencyPair: "",
        modelUsed: "Pullback Entry Model",
        entryPrice: "",
        exitPrice: "",
        result: "pending",
        notes: "",
      });
      setShowForm(false);
      refetch();
    } catch (error) {
      toast.error("Failed to log trade");
    }
  };

  const getResultColor = (result?: string | null) => {
    switch (result) {
      case "win":
        return "text-green-400 bg-green-900/20";
      case "loss":
        return "text-red-400 bg-red-900/20";
      case "breakeven":
        return "text-yellow-400 bg-yellow-900/20";
      default:
        return "text-gray-400 bg-gray-900/20";
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-white">Trade Journal</h1>
          <p className="text-gray-400">Log and review all your trades with AI insights</p>
        </div>
        <Button
          onClick={() => setShowForm(!showForm)}
          className="bg-green-600 hover:bg-green-700 text-white"
        >
          <Plus className="w-4 h-4 mr-2" />
          Log Trade
        </Button>
      </div>

      {/* New Trade Form */}
      {showForm && (
        <Card className="bg-slate-900 border-slate-700">
          <CardHeader>
            <CardTitle className="text-white">Log New Trade</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label className="text-gray-300">Currency Pair</Label>
                <Input
                  placeholder="e.g., EURUSD"
                  value={formData.currencyPair}
                  onChange={(e) => setFormData({ ...formData, currencyPair: e.target.value })}
                  className="bg-slate-800 border-slate-600 text-white mt-2"
                />
              </div>

              <div>
                <Label className="text-gray-300">Entry Model</Label>
                <select
                  value={formData.modelUsed}
                  onChange={(e) => setFormData({ ...formData, modelUsed: e.target.value as any })}
                  className="w-full bg-slate-800 border border-slate-600 text-white rounded px-3 py-2 mt-2"
                >
                  <option value="Pullback Entry Model">Pullback Entry Model</option>
                  <option value="ProTrend Entry Model">ProTrend Entry Model</option>
                </select>
              </div>

              <div>
                <Label className="text-gray-300">Entry Price</Label>
                <Input
                  type="number"
                  step="0.00001"
                  placeholder="1.0850"
                  value={formData.entryPrice}
                  onChange={(e) => setFormData({ ...formData, entryPrice: e.target.value })}
                  className="bg-slate-800 border-slate-600 text-white mt-2"
                />
              </div>

              <div>
                <Label className="text-gray-300">Exit Price</Label>
                <Input
                  type="number"
                  step="0.00001"
                  placeholder="1.0875"
                  value={formData.exitPrice}
                  onChange={(e) => setFormData({ ...formData, exitPrice: e.target.value })}
                  className="bg-slate-800 border-slate-600 text-white mt-2"
                />
              </div>

              <div>
                <Label className="text-gray-300">Result</Label>
                <select
                  value={formData.result}
                  onChange={(e) => setFormData({ ...formData, result: e.target.value as any })}
                  className="w-full bg-slate-800 border border-slate-600 text-white rounded px-3 py-2 mt-2"
                >
                  <option value="pending">Pending</option>
                  <option value="win">Win</option>
                  <option value="loss">Loss</option>
                  <option value="breakeven">Breakeven</option>
                </select>
              </div>
            </div>

            <div>
              <Label className="text-gray-300">Notes</Label>
              <Textarea
                placeholder="Trade observations, lessons learned..."
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                className="bg-slate-800 border-slate-600 text-white mt-2"
              />
            </div>

            <div className="flex gap-2">
              <Button
                onClick={handleSubmit}
                disabled={createMutation.isPending}
                className="flex-1 bg-green-600 hover:bg-green-700 text-white"
              >
                {createMutation.isPending ? "Saving..." : "Save Trade"}
              </Button>
              <Button
                onClick={() => setShowForm(false)}
                variant="outline"
                className="flex-1"
              >
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Trades List */}
      <div className="space-y-4">
        {trades && trades.length > 0 ? (
          trades.map((trade) => (
            <Card key={trade.id} className="bg-slate-900 border-slate-700 hover:border-slate-600 transition-colors">
              <CardContent className="pt-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-bold text-white">{trade.currencyPair}</h3>
                      <span className={`px-2 py-1 rounded text-xs font-medium ${getResultColor(trade.result)}`}>
                        {trade.result?.toUpperCase() || "PENDING"}
                      </span>
                    </div>
                    <p className="text-sm text-gray-400 mb-3">{trade.modelUsed}</p>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-3">
                      <div>
                        <p className="text-xs text-gray-500">Entry Price</p>
                        <p className="text-white font-mono">{trade.entryPrice}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Exit Price</p>
                        <p className="text-white font-mono">{trade.exitPrice || "—"}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">P&L</p>
                        <p className={`font-mono ${trade.profitLoss && parseFloat(trade.profitLoss as any) > 0 ? "text-green-400" : "text-red-400"}`}>
                          {trade.profitLoss ? `${parseFloat(trade.profitLoss as any) > 0 ? "+" : ""}${trade.profitLoss}` : "—"}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Date</p>
                        <p className="text-white text-sm">{new Date(trade.createdAt).toLocaleDateString()}</p>
                      </div>
                    </div>

                    {trade.aiJournalEntry && (
                      <div className="p-3 bg-slate-800 rounded border border-slate-700 mb-3">
                        <p className="text-xs text-gray-400 font-medium mb-1">AI Insights</p>
                        <p className="text-sm text-gray-300">{trade.aiJournalEntry}</p>
                      </div>
                    )}

                    {trade.notes && (
                      <div className="text-sm text-gray-400">
                        <p className="font-medium mb-1">Notes:</p>
                        <p>{trade.notes}</p>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <Card className="bg-slate-900 border-slate-700">
            <CardContent className="py-12 text-center">
              <p className="text-gray-400">No trades logged yet. Start by logging your first trade!</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
