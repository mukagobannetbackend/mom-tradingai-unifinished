import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { getLoginUrl } from "@/const";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, BarChart3, Target, AlertCircle, CheckCircle2 } from "lucide-react";

export default function Home() {
  const { isAuthenticated } = useAuth();
  const loginUrl = getLoginUrl();

  if (isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950">
      {/* Navigation */}
      <nav className="border-b border-slate-800 bg-slate-900/50 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-white">MOM TRADING AI</h1>
          <a href={loginUrl} className="text-gray-300 hover:text-white transition-colors">
            Sign In
          </a>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center space-y-6 mb-16">
          <h2 className="text-5xl md:text-6xl font-bold text-white leading-tight">
            Master Your Trading Edge
          </h2>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto">
            AI-powered trade analysis, automated journaling, and intelligent insights for the Pullback and ProTrend entry models
          </p>
          <a href={loginUrl}>
            <Button className="bg-blue-600 hover:bg-blue-700 text-white text-lg px-8 py-6 h-auto">
              Get Started Free
            </Button>
          </a>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
          <Card className="bg-slate-900 border-slate-700 hover:border-slate-600 transition-colors">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Target className="w-5 h-5 text-blue-400" />
                Pullback Entry Model
              </CardTitle>
            </CardHeader>
            <CardContent className="text-gray-400">
              Complete checklist for HTF direction, swing range, BOS/MSS detection, and liquidity sweeps
            </CardContent>
          </Card>

          <Card className="bg-slate-900 border-slate-700 hover:border-slate-600 transition-colors">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-purple-400" />
                ProTrend Entry Model
              </CardTitle>
            </CardHeader>
            <CardContent className="text-gray-400">
              Trend confirmation, swing range markup, POI reaction detection, and entry targeting
            </CardContent>
          </Card>

          <Card className="bg-slate-900 border-slate-700 hover:border-slate-600 transition-colors">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-amber-400" />
                AI Screenshot Analysis
              </CardTitle>
            </CardHeader>
            <CardContent className="text-gray-400">
              Detect MSS, FVG, liquidity sweeps, and HTF bias alignment with AI-powered insights
            </CardContent>
          </Card>

          <Card className="bg-slate-900 border-slate-700 hover:border-slate-600 transition-colors">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-green-400" />
                Automated Journaling
              </CardTitle>
            </CardHeader>
            <CardContent className="text-gray-400">
              AI-generated trade insights, win rate tracking, and performance analytics
            </CardContent>
          </Card>

          <Card className="bg-slate-900 border-slate-700 hover:border-slate-600 transition-colors">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-red-400" />
                Overtrading Protection
              </CardTitle>
            </CardHeader>
            <CardContent className="text-gray-400">
              Max 2 trades per day limit with real-time warnings and accountability alerts
            </CardContent>
          </Card>

          <Card className="bg-slate-900 border-slate-700 hover:border-slate-600 transition-colors">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-cyan-400" />
                Monthly Report Cards
              </CardTitle>
            </CardHeader>
            <CardContent className="text-gray-400">
              Downloadable reports with trade quality, pair performance, and model comparison
            </CardContent>
          </Card>
        </div>

        {/* CTA Section */}
        <div className="bg-gradient-to-r from-blue-900 to-purple-900 rounded-lg p-12 text-center border border-blue-800">
          <h3 className="text-3xl font-bold text-white mb-4">Ready to Transform Your Trading?</h3>
          <p className="text-gray-300 mb-8 max-w-2xl mx-auto">
            Join traders who are using MOM TRADING AI to analyze setups, track performance, and master their edge
          </p>
          <a href={loginUrl}>
            <Button className="bg-white text-blue-600 hover:bg-gray-100 text-lg px-8 py-6 h-auto font-semibold">
              Sign In Now
            </Button>
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800 bg-slate-900/50 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-center text-gray-500">
          <p>MOM TRADING AI - Master Your Trading Edge</p>
        </div>
      </footer>
    </div>
  );
}
