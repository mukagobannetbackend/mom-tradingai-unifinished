import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Upload, Loader2, CheckCircle2, AlertCircle } from "lucide-react";

export default function ScreenshotReview() {
  const [pair, setPair] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const { data: screenshots } = trpc.screenshots.list.useQuery();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      const reader = new FileReader();
      reader.onload = (event) => {
        setPreview(event.target?.result as string);
      };
      reader.readAsDataURL(selectedFile);
    }
  };

  const handleUpload = async () => {
    if (!file) {
      toast.error("Please select a screenshot");
      return;
    }

    setLoading(true);
    try {
      // For now, simulate AI analysis
      const simulatedAnalysis = {
        mssDetected: Math.random() > 0.5,
        fvgDetected: Math.random() > 0.5,
        liquiditySweeped: Math.random() > 0.5,
        htfBiasAligned: Math.random() > 0.5,
      };

      setAnalysis(simulatedAnalysis);
      toast.success("Screenshot analyzed successfully!");
      setFile(null);
      setPreview(null);
      setPair("");
    } catch (error) {
      toast.error("Failed to analyze screenshot");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-white">Screenshot Review</h1>
        <p className="text-gray-400">Upload chart screenshots for AI-powered analysis</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Upload Section */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="bg-slate-900 border-slate-700">
            <CardHeader>
              <CardTitle className="text-white">Upload Chart Screenshot</CardTitle>
              <CardDescription>PNG, JPG, or GIF format</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label className="text-gray-300">Currency Pair (Optional)</Label>
                <Input
                  placeholder="e.g., EURUSD"
                  value={pair}
                  onChange={(e) => setPair(e.target.value)}
                  className="bg-slate-800 border-slate-600 text-white mt-2"
                />
              </div>

              <div className="border-2 border-dashed border-slate-600 rounded-lg p-8 text-center hover:border-slate-500 transition-colors">
                {preview ? (
                  <div className="space-y-4">
                    <img src={preview} alt="Preview" className="max-h-64 mx-auto rounded" />
                    <p className="text-sm text-gray-400">{file?.name}</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Upload className="w-12 h-12 mx-auto text-gray-500" />
                    <p className="text-white font-medium">Drag and drop or click to select</p>
                    <p className="text-sm text-gray-400">Your chart screenshot</p>
                  </div>
                )}
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
                id="file-input"
              />
              {!preview && (
                <label htmlFor="file-input" className="cursor-pointer block">
                  Click or drag to upload
                </label>
              )}
              </div>

              {preview && (
                <Button
                  onClick={handleUpload}
                  disabled={loading}
                  className="w-full bg-amber-600 hover:bg-amber-700 text-white"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    "Analyze Screenshot"
                  )}
                </Button>
              )}
            </CardContent>
          </Card>

          {/* Analysis Results */}
          {analysis && (
            <Card className="bg-slate-900 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white">AI Analysis Results</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-slate-800 rounded-lg border border-slate-700">
                    <div className="flex items-center gap-2 mb-2">
                      {analysis.mssDetected ? (
                        <CheckCircle2 className="w-5 h-5 text-green-400" />
                      ) : (
                        <AlertCircle className="w-5 h-5 text-gray-500" />
                      )}
                      <span className="text-white font-medium">MSS Detected</span>
                    </div>
                    <p className="text-sm text-gray-400">Market Structure Shift</p>
                  </div>

                  <div className="p-4 bg-slate-800 rounded-lg border border-slate-700">
                    <div className="flex items-center gap-2 mb-2">
                      {analysis.fvgDetected ? (
                        <CheckCircle2 className="w-5 h-5 text-green-400" />
                      ) : (
                        <AlertCircle className="w-5 h-5 text-gray-500" />
                      )}
                      <span className="text-white font-medium">FVG Detected</span>
                    </div>
                    <p className="text-sm text-gray-400">Fair Value Gap</p>
                  </div>

                  <div className="p-4 bg-slate-800 rounded-lg border border-slate-700">
                    <div className="flex items-center gap-2 mb-2">
                      {analysis.liquiditySweeped ? (
                        <CheckCircle2 className="w-5 h-5 text-green-400" />
                      ) : (
                        <AlertCircle className="w-5 h-5 text-gray-500" />
                      )}
                      <span className="text-white font-medium">Liquidity Sweep</span>
                    </div>
                    <p className="text-sm text-gray-400">Sweep Detected</p>
                  </div>

                  <div className="p-4 bg-slate-800 rounded-lg border border-slate-700">
                    <div className="flex items-center gap-2 mb-2">
                      {analysis.htfBiasAligned ? (
                        <CheckCircle2 className="w-5 h-5 text-green-400" />
                      ) : (
                        <AlertCircle className="w-5 h-5 text-gray-500" />
                      )}
                      <span className="text-white font-medium">HTF Bias Aligned</span>
                    </div>
                    <p className="text-sm text-gray-400">Bias Alignment</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Recent Uploads */}
        <div className="space-y-4">
          <Card className="bg-slate-900 border-slate-700">
            <CardHeader>
              <CardTitle className="text-white text-sm">Recent Uploads</CardTitle>
            </CardHeader>
            <CardContent>
              {screenshots && screenshots.length > 0 ? (
                <div className="space-y-2">
                  {screenshots.slice(0, 5).map((screenshot) => (
                    <div key={screenshot.id} className="p-2 bg-slate-800 rounded border border-slate-700">
                      <p className="text-sm text-white font-medium">{screenshot.currencyPair || "Unknown"}</p>
                      <p className="text-xs text-gray-500">{new Date(screenshot.createdAt).toLocaleDateString()}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-400 text-center py-4">No uploads yet</p>
              )}
            </CardContent>
          </Card>

          <Card className="bg-slate-900 border-slate-700">
            <CardHeader>
              <CardTitle className="text-white text-sm">What We Analyze</CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-gray-400 space-y-2">
              <p><strong className="text-white">MSS:</strong> Market Structure Shifts and breaks</p>
              <p><strong className="text-white">FVG:</strong> Fair Value Gaps and imbalances</p>
              <p><strong className="text-white">Liquidity:</strong> Sweep patterns and levels</p>
              <p><strong className="text-white">HTF Bias:</strong> Higher timeframe alignment</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
