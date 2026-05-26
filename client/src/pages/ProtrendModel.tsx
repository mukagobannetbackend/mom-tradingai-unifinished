import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { AlertCircle, CheckCircle2 } from "lucide-react";

export default function ProtrendModel() {
  const [pair, setPair] = useState("");
  const [checklist, setChecklist] = useState({
    trendDirectionConfirmed: false,
    swingRangeMarked: false,
    protectedLowMarked: false,
    poiReactionDetected: false,
    initialMitigationSwept: false,
    liquiditySweepDetected: false,
    positionEntered: false,
  });
  const [liquidityType, setLiquidityType] = useState("buyside");
  const [targetZone, setTargetZone] = useState("");
  const [notes, setNotes] = useState("");
  const [score, setScore] = useState<number | null>(null);

  const createMutation = trpc.protrend.create.useMutation();

  const handleCheckChange = (key: keyof typeof checklist) => {
    setChecklist(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const calculateScore = () => {
    const completed = Object.values(checklist).filter(v => v).length;
    const total = Object.keys(checklist).length;
    return Math.round((completed / total) * 100);
  };

  const handleSubmit = async () => {
    if (!pair.trim()) {
      toast.error("Please enter a currency pair");
      return;
    }

    const efficiency = calculateScore();
    setScore(efficiency);

    try {
      await createMutation.mutateAsync({
        currencyPair: pair,
        ...checklist,
        liquidityType,
        targetZone,
        notes,
      });

      toast.success(`Setup logged! Efficiency: ${efficiency}%`);
      
      // Reset form
      setPair("");
      setChecklist({
        trendDirectionConfirmed: false,
        swingRangeMarked: false,
        protectedLowMarked: false,
        poiReactionDetected: false,
        initialMitigationSwept: false,
        liquiditySweepDetected: false,
        positionEntered: false,
      });
      setLiquidityType("buyside");
      setTargetZone("");
      setNotes("");
      setScore(null);
    } catch (error) {
      toast.error("Failed to save setup");
    }
  };

  const completedItems = Object.values(checklist).filter(v => v).length;
  const totalItems = Object.keys(checklist).length;
  const progressPercent = (completedItems / totalItems) * 100;

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-white">ProTrend Entry Model</h1>
        <p className="text-gray-400">Complete the checklist for your pro-trend setup analysis</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Form */}
        <div className="lg:col-span-2 space-y-6">
          {/* Currency Pair */}
          <Card className="bg-slate-900 border-slate-700">
            <CardHeader>
              <CardTitle className="text-white">Currency Pair</CardTitle>
            </CardHeader>
            <CardContent>
              <Input
                placeholder="e.g., EURUSD, GBPUSD"
                value={pair}
                onChange={(e) => setPair(e.target.value)}
                className="bg-slate-800 border-slate-600 text-white"
              />
            </CardContent>
          </Card>

          {/* ProTrend Checklist */}
          <Card className="bg-slate-900 border-slate-700">
            <CardHeader>
              <CardTitle className="text-white">Setup Checklist</CardTitle>
              <CardDescription>Complete each step of the ProTrend Entry Model</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {[
                { key: "trendDirectionConfirmed", label: "1. Trend Direction Confirmed", desc: "Identify your trend direction" },
                { key: "swingRangeMarked", label: "2. Swing Range Marked (4H)", desc: "Markup your swing range on 4-hour timeframe" },
                { key: "protectedLowMarked", label: "3. Protected Low Marked", desc: "Mark your protected low level" },
                { key: "poiReactionDetected", label: "4. POI Reaction Detected", desc: "Price reacts to point of interest" },
                { key: "initialMitigationSwept", label: "5. Initial Mitigation Swept", desc: "Initial mitigation to POI is swept" },
                { key: "liquiditySweepDetected", label: "6. Liquidity Sweep Detected", desc: "All liquidity levels are swept" },
                { key: "positionEntered", label: "7. Position Entered", desc: "Entry targeting opposing institutional zone on 15min" },
              ].map(item => (
                <div key={item.key} className="flex items-start space-x-3 p-3 bg-slate-800 rounded-lg border border-slate-700">
                  <Checkbox
                    checked={checklist[item.key as keyof typeof checklist]}
                    onCheckedChange={() => handleCheckChange(item.key as keyof typeof checklist)}
                    className="mt-1"
                  />
                  <div className="flex-1">
                    <label className="text-white font-medium cursor-pointer">{item.label}</label>
                    <p className="text-sm text-gray-400">{item.desc}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Liquidity Type */}
          <Card className="bg-slate-900 border-slate-700">
            <CardHeader>
              <CardTitle className="text-white text-sm">Liquidity Type</CardTitle>
            </CardHeader>
            <CardContent className="flex gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  value="buyside"
                  checked={liquidityType === "buyside"}
                  onChange={(e) => setLiquidityType(e.target.value)}
                  className="w-4 h-4"
                />
                <span className="text-white">Buy Side Liquidity</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  value="sellside"
                  checked={liquidityType === "sellside"}
                  onChange={(e) => setLiquidityType(e.target.value)}
                  className="w-4 h-4"
                />
                <span className="text-white">Sell Side Liquidity</span>
              </label>
            </CardContent>
          </Card>

          {/* Target Zone & Notes */}
          <Card className="bg-slate-900 border-slate-700">
            <CardHeader>
              <CardTitle className="text-white text-sm">Additional Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label className="text-gray-300">Target Institutional Zone</Label>
                <Input
                  placeholder="e.g., 1.0850 - 1.0875"
                  value={targetZone}
                  onChange={(e) => setTargetZone(e.target.value)}
                  className="bg-slate-800 border-slate-600 text-white mt-2"
                />
              </div>
              <div>
                <Label className="text-gray-300">Notes</Label>
                <Textarea
                  placeholder="Any additional observations or context..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="bg-slate-800 border-slate-600 text-white mt-2"
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar - Progress & Score */}
        <div className="space-y-4">
          {/* Progress Card */}
          <Card className="bg-slate-900 border-slate-700 sticky top-4">
            <CardHeader>
              <CardTitle className="text-white text-sm">Checklist Progress</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-400">Completed</span>
                  <span className="text-white font-bold">{completedItems}/{totalItems}</span>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-2">
                  <div
                    className="bg-gradient-to-r from-purple-500 to-purple-400 h-2 rounded-full transition-all"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>

              {score !== null && (
                <div className="p-3 bg-purple-900 border border-purple-700 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    {score >= 70 ? (
                      <CheckCircle2 className="w-5 h-5 text-green-400" />
                    ) : (
                      <AlertCircle className="w-5 h-5 text-yellow-400" />
                    )}
                    <span className="text-white font-bold">Efficiency Score</span>
                  </div>
                  <p className="text-3xl font-bold text-purple-300">{score}%</p>
                  <p className="text-xs text-purple-200 mt-2">
                    {score >= 90 && "Excellent setup quality!"}
                    {score >= 70 && score < 90 && "Good setup, some items missing"}
                    {score < 70 && "Incomplete setup, review checklist"}
                  </p>
                </div>
              )}

              <Button
                onClick={handleSubmit}
                disabled={createMutation.isPending}
                className="w-full bg-purple-600 hover:bg-purple-700 text-white"
              >
                {createMutation.isPending ? "Saving..." : "Save Setup"}
              </Button>
            </CardContent>
          </Card>

          {/* Info Card */}
          <Card className="bg-slate-900 border-slate-700">
            <CardHeader>
              <CardTitle className="text-white text-sm">Model Overview</CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-gray-400 space-y-2">
              <p><strong className="text-white">Step 1:</strong> Confirm trend direction</p>
              <p><strong className="text-white">Step 2:</strong> Mark swing range (4H)</p>
              <p><strong className="text-white">Step 3:</strong> Mark protected low</p>
              <p><strong className="text-white">Step 4:</strong> Wait for POI reaction</p>
              <p><strong className="text-white">Step 5:</strong> Shift to 15min</p>
              <p><strong className="text-white">Step 6:</strong> Sweep liquidity levels</p>
              <p><strong className="text-white">Step 7:</strong> Enter at opposing zone</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
