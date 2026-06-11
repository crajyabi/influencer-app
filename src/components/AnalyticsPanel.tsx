import React, { useState, useEffect } from "react";
import { 
  BarChart3, 
  TrendingUp, 
  Award, 
  Clock, 
  Play, 
  Flame, 
  ArrowUpRight, 
  CheckCircle2, 
  Video, 
  Users, 
  Eye, 
  Heart, 
  Sparkles, 
  RefreshCw, 
  Share2, 
  Info, 
  Zap, 
  HelpCircle,
  TrendingDown,
  Activity
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface FollowerStat {
  date: string;
  count: number;
  change: number;
}

interface ReachImpressionStat {
  date: string;
  reach: number;
  impressions: number;
}

interface BestTimeStat {
  day: string;
  hour: string;
  score: number;
}

interface TopPerformedContent {
  id: string;
  title: string;
  views: number;
  likes: number;
  category: string;
  engagement: string;
}

interface AnalyticsSummary {
  totalFollowers: number;
  followersNetGrow: number;
  totalViews: number;
  totalLikes: number;
  engagementRate: number;
  impressionsMultiplier: number;
  liveClips: number;
}

interface AnalyticsData {
  followersTrend: FollowerStat[];
  reachTrend: ReachImpressionStat[];
  bestTimesHeatmap: BestTimeStat[];
  summary: AnalyticsSummary;
  topPerforming: TopPerformedContent[];
}

export default function AnalyticsPanel() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // View configurations
  const [activeChartTab, setActiveChartTab] = useState<"followers" | "reach">("followers");
  const [selectedReelToSimulate, setSelectedReelToSimulate] = useState<string>("");
  const [simulationIntensity, setSimulationIntensity] = useState<"mild" | "medium" | "extreme">("medium");
  const [isSimulating, setIsSimulating] = useState(false);
  const [hoveredDataPoint, setHoveredDataPoint] = useState<{ index: number; x: number; y: number; label: string; val1: string; val2?: string } | null>(null);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/analytics");
      if (res.ok) {
        const json = await res.json();
        setData(json);
        // Default select first top perform item if none set
        if (json.topPerforming && json.topPerforming.length > 0 && !selectedReelToSimulate) {
          setSelectedReelToSimulate(json.topPerforming[0].id);
        }
      } else {
        setErrorMsg("Failed to query central analytics database.");
      }
    } catch (err) {
      console.error("Analytics fetch issue:", err);
      setErrorMsg("Network failure trying to contact visual analytic structures.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSimulatePulse = async () => {
    setIsSimulating(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const res = await fetch("/api/analytics/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reelId: selectedReelToSimulate || null,
          intensity: simulationIntensity
        })
      });

      if (res.ok) {
        const result = await res.json();
        setSuccessMsg(result.message);
        
        // Re-pull and animate changes
        await refreshDataSilent();
        setTimeout(() => setSuccessMsg(null), 5000);
      } else {
        setErrorMsg("Simulator sequence failed to coordinate transponder variables.");
      }
    } catch (err) {
      setErrorMsg("Network connection drop during simulated virality blast.");
    } finally {
      setIsSimulating(false);
    }
  };

  const refreshDataSilent = async () => {
    try {
      const res = await fetch("/api/analytics");
      if (res.ok) {
        const json = await res.json();
        setData(json);
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (isLoading && !data) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[500px] space-y-4">
        <div className="relative w-12 h-12 flex items-center justify-center">
          <RefreshCw className="animate-spin text-amber-500 w-8 h-8" />
        </div>
        <p className="text-xs font-mono text-zinc-400">LOADING CENTRAL ALGORITHMIC METRICS...</p>
      </div>
    );
  }

  // Fallback structures if database failed or is resetting
  const summary = data?.summary || {
    totalFollowers: 13240,
    followersNetGrow: 870,
    totalViews: 145000,
    totalLikes: 12500,
    engagementRate: 9.2,
    impressionsMultiplier: 1.35,
    liveClips: 3
  };

  const followersTrend = data?.followersTrend || [];
  const reachTrend = data?.reachTrend || [];
  const bestTimesHeatmap = data?.bestTimesHeatmap || [];
  const topPerforming = data?.topPerforming || [];

  // Helper calculation for custom SVG Polylines
  const createPolylinePoints = (values: number[], width: number, height: number, padding: number) => {
    const maxVal = Math.max(...values, 1) * 1.05;
    const minVal = Math.min(...values, 0);
    const range = maxVal - minVal;

    return values.map((val, idx) => {
      const x = padding + (idx / (values.length - 1)) * (width - padding * 2);
      const y = height - padding - ((val - minVal) / range) * (height - padding * 2);
      return { x, y, value: val };
    });
  };

  // 1. Chart points for Followers Growth (Standard line)
  const followerCounts = followersTrend.map(f => f.count);
  const chartWidth = 600;
  const chartHeight = 220;
  const chartPadding = 30;
  const followerPointsUpdated = createPolylinePoints(followerCounts, chartWidth, chartHeight, chartPadding);

  // 2. Chart points for Reach & Impressions (Double area area lines)
  const reachCounts = reachTrend.map(r => r.reach);
  const impressionCounts = reachTrend.map(r => r.impressions);
  const reachPointsUpdated = createPolylinePoints(reachCounts, chartWidth, chartHeight, chartPadding);
  const impressionPointsUpdated = createPolylinePoints(impressionCounts, chartWidth, chartHeight, chartPadding);

  // Dynamic feedback formatting
  const compactNum = (val: number) => {
    if (val >= 1000000) return (val / 1000000).toFixed(1) + "M";
    if (val >= 1000) return (val / 1000).toFixed(1) + "K";
    return val.toString();
  };

  return (
    <div className="space-y-8 select-none">
      
      {/* Title Header with action button */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 id="analytics-panel-header" className="text-2xl font-semibold text-white tracking-tight flex items-center gap-2">
            <BarChart3 className="text-amber-500 w-6 h-6 animate-pulse" /> Content Performance Terminal
          </h2>
          <p className="text-xs text-neutral-400 mt-1">
            Examine follower momentum coordinates, reach multipliers, and short-form loop triggers driven by direct visual asset views updates.
          </p>
        </div>

        <button
          onClick={fetchAnalytics}
          className="self-start sm:self-auto flex items-center justify-center gap-2 px-3.5 py-2 text-[11px] font-mono rounded-xl bg-white/[0.03] border border-white/[0.08] text-neutral-300 hover:text-white hover:bg-white/[0.08] transition-all cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Re-index Engine
        </button>
      </div>

      {/* Floating alert prompts */}
      <AnimatePresence>
        {successMsg && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="fixed top-6 right-6 z-50 bg-amber-500/15 border border-amber-500/30 text-amber-300 px-5 py-3 rounded-2xl text-xs font-mono flex items-center gap-2.5 backdrop-blur-md shadow-xl"
          >
            <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
            <span>{successMsg}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {errorMsg && (
        <div className="bg-red-500/10 border border-red-500/20 px-5 py-4 rounded-xl flex items-start gap-2.5">
          <Info className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
          <p className="text-xs text-neutral-300 font-mono">{errorMsg}</p>
        </div>
      )}

      {/* BENTO NUMERICS HIGHLIGHT GRID */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Followers Total */}
        <div className="bg-neutral-900/30 backdrop-blur-xl border border-white/[0.05] p-5 rounded-2xl space-y-1.5 hover:border-white/10 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider">Follower Vault</span>
            <Users className="w-3.5 h-3.5 text-zinc-600" />
          </div>
          <div className="flex items-baseline justify-between">
            <h4 className="text-2xl font-bold font-mono text-white">{compactNum(summary.totalFollowers)}</h4>
            <span className="text-[10px] font-mono text-emerald-400">+{summary.followersNetGrow} net</span>
          </div>
          <span className="text-[9px] text-zinc-500 font-mono block">Syncing overall micro-gains</span>
        </div>

        {/* Reach Total */}
        <div className="bg-neutral-900/30 backdrop-blur-xl border border-white/[0.05] p-5 rounded-2xl space-y-1.5 hover:border-white/10 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider">Est Total Reach</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="flex items-baseline justify-between">
            <h4 className="text-2xl font-bold font-mono text-white">{compactNum(summary.totalViews)}</h4>
            <span className="text-[10px] font-mono text-zinc-400">⚡ microloops</span>
          </div>
          <span className="text-[9px] text-zinc-500 font-mono block">Direct video circulation stats</span>
        </div>

        {/* Dynamic Impressions estimated from Reach */}
        <div className="bg-neutral-900/30 backdrop-blur-xl border border-white/[0.05] p-5 rounded-2xl space-y-1.5 hover:border-white/10 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider">Average Impressions</span>
            <Eye className="w-3.5 h-3.5 text-indigo-400" />
          </div>
          <div className="flex items-baseline justify-between">
            <h4 className="text-2xl font-bold font-mono text-white">
              {compactNum(Math.floor(summary.totalViews * summary.impressionsMultiplier))}
            </h4>
            <span className="text-[10px] font-mono text-indigo-400">~1.38x scale</span>
          </div>
          <span className="text-[9px] text-zinc-500 font-mono block">Estimated view loop occurrences</span>
        </div>

        {/* Engagement average rate */}
        <div className="bg-neutral-900/30 backdrop-blur-xl border border-white/[0.05] p-5 rounded-2xl space-y-1.5 hover:border-white/10 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider">Sync Engagement</span>
            <Flame className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
          </div>
          <div className="flex items-baseline justify-between">
            <h4 className="text-2xl font-bold font-mono text-amber-500">{summary.engagementRate}%</h4>
            <span className="text-[10px] font-mono text-amber-400/90 font-bold bg-amber-500/5 px-1.5 py-0.5 rounded border border-amber-500/10">
              HIGH RATE
            </span>
          </div>
          <span className="text-[9px] text-zinc-500 font-mono block">Likes ratio vs total delivery</span>
        </div>

      </div>

      {/* TWO COLUMN SPLIT GRAPH & SIMULATOR CONSOLE */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* LEFT COLUMN - 7 COLUMNS (DYNAMIC HIGH-END INTERACTIVE TREND GRAPHS) */}
        <div className="lg:col-span-7 bg-neutral-900/30 backdrop-blur-xl border border-white/[0.05] p-6 rounded-2xl space-y-6">
          
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h3 className="text-sm font-semibold text-white">Dynamic Audience Progression Traces</h3>
              <p className="text-[10px] text-neutral-500 font-mono mt-0.5">Custom vector polylines rendering real-time performance curves</p>
            </div>

            {/* Selector Buttons */}
            <div className="flex items-center gap-1.5 bg-black/40 p-1 rounded-xl border border-white/[0.03]">
              <button
                onClick={() => {
                  setActiveChartTab("followers");
                  setHoveredDataPoint(null);
                }}
                className={`px-3 py-1 text-[10px] font-mono rounded-lg transition-all cursor-pointer ${
                  activeChartTab === "followers"
                    ? "bg-amber-500 text-black font-semibold"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                Follower Gains
              </button>
              <button
                onClick={() => {
                  setActiveChartTab("reach");
                  setHoveredDataPoint(null);
                }}
                className={`px-3 py-1 text-[10px] font-mono rounded-lg transition-all cursor-pointer ${
                  activeChartTab === "reach"
                    ? "bg-amber-500 text-black font-semibold"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                Reach & Impressions
              </button>
            </div>
          </div>

          {/* DYNAMIC INTERACTIVE CUSTOM SVG PLOT CANVAS */}
          <div className="relative bg-black/25 rounded-2xl border border-white/[0.03] p-4 group">
            
            <svg 
              viewBox={`0 0 ${chartWidth} ${chartHeight}`} 
              className="w-full h-auto overflow-visible select-none"
            >
              {/* Vertical / Horizontal Guide Grids */}
              {[0, 0.25, 0.5, 0.75, 1].map((ratio, index) => {
                const yPos = chartPadding + ratio * (chartHeight - chartPadding * 2);
                return (
                  <line
                    key={`grid-${index}`}
                    x1={chartPadding}
                    y1={yPos}
                    x2={chartWidth - chartPadding}
                    y2={yPos}
                    className="stroke-white/[0.04] stroke-dashed"
                    strokeWidth="1"
                  />
                );
              })}

              {/* Dynamic plot curves */}
              {activeChartTab === "followers" ? (
                <>
                  {/* Grid Def Glow Gradient */}
                  <defs>
                    <linearGradient id="followerGlow" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.25" />
                      <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>

                  {/* Gradient Fill under spline */}
                  <path
                    d={`M ${followerPointsUpdated[0].x} ${chartHeight - chartPadding} 
                       ${followerPointsUpdated.map(p => `L ${p.x} ${p.y}`).join(" ")} 
                       L ${followerPointsUpdated[followerPointsUpdated.length - 1].x} ${chartHeight - chartPadding} Z`}
                    fill="url(#followerGlow)"
                  />

                  {/* High fidelity line path curve */}
                  <path
                    d={followerPointsUpdated.map((p, idx) => `${idx === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ")}
                    fill="none"
                    className="stroke-amber-500"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  {/* Intersect Dots */}
                  {followerPointsUpdated.map((p, idx) => (
                    <circle
                      key={`dot-${idx}`}
                      cx={p.x}
                      cy={p.y}
                      r={6}
                      className="fill-zinc-950 stroke-amber-400 cursor-pointer transition-all duration-300 hover:r-8 hover:fill-amber-500"
                      strokeWidth="2"
                      onMouseEnter={(e) => {
                        setHoveredDataPoint({
                          index: idx,
                          x: p.x,
                          y: p.y,
                          label: followersTrend[idx].date,
                          val1: followersTrend[idx].count.toLocaleString() + " Follows",
                          val2: `Daily Growth: +${followersTrend[idx].change}`
                        });
                      }}
                    />
                  ))}
                </>
              ) : (
                <>
                  <defs>
                    <linearGradient id="reachGlowGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#818cf8" stopOpacity="0.2" />
                      <stop offset="100%" stopColor="#818cf8" stopOpacity="0.0" />
                    </linearGradient>
                    <linearGradient id="impGlowGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.1" />
                      <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>

                  {/* Back Area for Impressions */}
                  <path
                    d={`M ${impressionPointsUpdated[0].x} ${chartHeight - chartPadding} 
                       ${impressionPointsUpdated.map(p => `L ${p.x} ${p.y}`).join(" ")} 
                       L ${impressionPointsUpdated[impressionPointsUpdated.length - 1].x} ${chartHeight - chartPadding} Z`}
                    fill="url(#impGlowGradient)"
                  />

                  {/* Front Area for Reach */}
                  <path
                    d={`M ${reachPointsUpdated[0].x} ${chartHeight - chartPadding} 
                       ${reachPointsUpdated.map(p => `L ${p.x} ${p.y}`).join(" ")} 
                       L ${reachPointsUpdated[reachPointsUpdated.length - 1].x} ${chartHeight - chartPadding} Z`}
                    fill="url(#reachGlowGradient)"
                  />

                  {/* Polylines */}
                  <path
                    d={impressionPointsUpdated.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ")}
                    fill="none"
                    className="stroke-amber-500/40"
                    strokeWidth="1.5"
                    strokeDasharray="4 4"
                  />

                  <path
                    d={reachPointsUpdated.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ")}
                    fill="none"
                    className="stroke-indigo-400"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  {/* Intersect Dots Reach */}
                  {reachPointsUpdated.map((p, idx) => (
                    <circle
                      key={`dot-reach-${idx}`}
                      cx={p.x}
                      cy={p.y}
                      r={5}
                      className="fill-zinc-950 stroke-indigo-400 cursor-pointer transition-all duration-300 hover:r-7"
                      strokeWidth="2"
                      onMouseEnter={() => {
                        setHoveredDataPoint({
                          index: idx,
                          x: p.x,
                          y: p.y,
                          label: reachTrend[idx].date,
                          val1: `Reach: ${reachTrend[idx].reach.toLocaleString()}`,
                          val2: `Impressions: ${reachTrend[idx].impressions.toLocaleString()}`
                        });
                      }}
                    />
                  ))}
                </>
              )}

              {/* Bottom horizontal axis dates mapping */}
              {(activeChartTab === "followers" ? followersTrend : reachTrend).map((item, idx) => {
                const x = chartPadding + (idx / ((activeChartTab === "followers" ? followersTrend : reachTrend).length - 1)) * (chartWidth - chartPadding * 2);
                return (
                  <text
                    key={`label-${idx}`}
                    x={x}
                    y={chartHeight - 10}
                    textAnchor="middle"
                    className="text-[9px] font-mono fill-zinc-500 uppercase tracking-widest font-bold"
                  >
                    {item.date}
                  </text>
                );
              })}
            </svg>

            {/* Absolute positioning Floating Interactive details tooltip */}
            <div className="absolute top-3 left-4 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/[0.05] pointer-events-none">
              <span className="text-[10px] text-zinc-400 font-mono uppercase block">Hover points for detailed telemetry data:</span>
              {hoveredDataPoint ? (
                <div className="mt-1">
                  <span className="text-xs font-mono font-bold text-amber-500 block">{hoveredDataPoint.label}</span>
                  <span className="text-xs font-semibold text-white block">{hoveredDataPoint.val1}</span>
                  {hoveredDataPoint.val2 && (
                    <span className="text-[10px] text-zinc-400 font-mono block">{hoveredDataPoint.val2}</span>
                  )}
                </div>
              ) : (
                <span className="text-[10px] text-zinc-600 font-mono italic block mt-0.5">Move mouse over node points...</span>
              )}
            </div>

          </div>

          {/* TABLE MATRIX COMPARING INDIVIDUAL DAYS SPECIFICS */}
          <div className="space-y-3">
            <h4 className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-zinc-400" />
              <span>Historical Trend Analytics Table</span>
            </h4>

            <div className="bg-neutral-950/40 rounded-xl overflow-hidden border border-white/[0.04]">
              <div className="grid grid-cols-3 p-2.5 text-[9px] font-mono uppercase text-zinc-500 font-bold border-b border-white/[0.03] bg-black/10">
                <span>Timeline Axis</span>
                <span className="text-center">{activeChartTab === "followers" ? "Follower Count" : "Unique Reach"}</span>
                <span className="text-right">{activeChartTab === "followers" ? "Net Difference" : "Impressions Scale"}</span>
              </div>
              
              <div className="divide-y divide-white/[0.02] max-h-40 overflow-y-auto pr-1">
                {(activeChartTab === "followers" ? followersTrend : reachTrend).map((item: any, id) => (
                  <div key={id} className="grid grid-cols-3 p-2 text-[11px] font-mono hover:bg-white/[0.01]">
                    <span className="text-neutral-400 font-bold">{item.date}</span>
                    <span className="text-center text-neutral-200">
                      {(item.count || item.reach).toLocaleString()}
                    </span>
                    <span className={`text-right ${
                      activeChartTab === "followers" 
                        ? item.change >= 100 ? "text-emerald-400" : "text-amber-400"
                        : "text-indigo-400"
                    }`}>
                      {activeChartTab === "followers" 
                        ? `+${item.change}` 
                        : `${(item.impressions / item.reach).toFixed(2)}x`
                      }
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN - 5 COLUMNS (VIRAL BLASTER TOOLS & HEATMAP SCHEDULE OPTIMIZER) */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* VIRAL SIMULATOR PORT/SANDBOX PANEL */}
          <div className="bg-neutral-900/30 backdrop-blur-xl border border-white/[0.05] p-5 rounded-2xl relative overflow-hidden space-y-4">
            
            <div className="absolute -top-12 -right-12 w-28 h-28 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />
            
            <div className="space-y-1">
              <span className="text-[10px] font-mono bg-amber-500/10 border border-amber-500/20 text-amber-400 font-bold px-2 py-0.5 rounded-full inline-block">
                WORKSPACE PROVABLE SANDBOX
              </span>
              <h3 className="text-sm font-semibold text-white flex items-center gap-1.5 mt-1">
                <Zap className="w-4 h-4 text-amber-400 animate-bounce" /> Scenic Virality Loop Simulator
              </h3>
              <p className="text-[10px] text-zinc-500 leading-normal font-mono">
                Inject random dynamic view clusters into selected published Reels. Check coordinates change in real time on charts!
              </p>
            </div>

            <div className="space-y-3.5 pt-1.5">
              
              {/* Select target published reel */}
              <div className="space-y-1.5">
                <label className="text-[9px] font-mono text-zinc-400 uppercase tracking-wider block">Target Content Asset</label>
                <select
                  value={selectedReelToSimulate}
                  onChange={(e) => setSelectedReelToSimulate(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-amber-500 text-neutral-300"
                >
                  {topPerforming.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.title} ({compactNum(r.views)} views)
                    </option>
                  ))}
                  {topPerforming.length === 0 && (
                    <option value="">No Active Published Reels found (Simulate Default)</option>
                  )}
                </select>
              </div>

              {/* Simulation intensities option picker */}
              <div className="space-y-1.5">
                <label className="text-[9px] font-mono text-zinc-400 uppercase tracking-wider block">Loop Speed Velocity</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { key: "mild", label: "Mild Buzz", detail: "+1.2K views" },
                    { key: "medium", label: "Medium Trend", detail: "+8K views" },
                    { key: "extreme", label: "Extreme Spark", detail: "+50K views" }
                  ].map((intensityItem) => (
                    <button
                      key={intensityItem.key}
                      type="button"
                      onClick={() => setSimulationIntensity(intensityItem.key as any)}
                      className={`p-2.5 rounded-xl border transition-all text-left flex flex-col justify-between cursor-pointer ${
                        simulationIntensity === intensityItem.key
                          ? "bg-amber-500/15 border-amber-400 text-amber-200"
                          : "bg-black/20 border-white/[0.04] text-neutral-400 hover:border-white/10"
                      }`}
                    >
                      <span className="text-[10px] font-bold block">{intensityItem.label}</span>
                      <span className="text-[9px] font-mono text-zinc-500 block mt-0.5">{intensityItem.detail}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* SIMULATION TRIGGER BUTTON */}
              <button
                type="button"
                onClick={handleSimulatePulse}
                disabled={isSimulating}
                className={`w-full py-3 rounded-xl font-bold text-xs tracking-wider uppercase transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  isSimulating
                    ? "bg-neutral-800 text-neutral-500 cursor-not-allowed border border-white/[0.02]"
                    : "bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-400 hover:to-yellow-500 text-black shadow-lg shadow-amber-500/5 hover:scale-[1.01]"
                }`}
              >
                {isSimulating ? (
                  <span className="flex items-center gap-2 font-mono">
                    <span className="animate-spin rounded-full h-3 w-3 border-2 border-zinc-900 border-t-white" />
                    PULSING CHROMATIC VIEWS INDEX...
                  </span>
                ) : (
                  <>
                    <Flame className="w-4 h-4 text-black font-semibold fill-black" /> Stream Viral Spike
                  </>
                )}
              </button>

            </div>

          </div>

          {/* BEST POSTING TIMES MATRIX */}
          <div className="bg-neutral-900/30 backdrop-blur-xl border border-white/[0.05] p-5 rounded-2xl space-y-4">
            
            <div className="flex justify-between items-center border-b border-white/[0.03] pb-3">
              <div>
                <h3 className="text-sm font-semibold text-white flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-amber-500" /> Best Time matrix heatmap
                </h3>
                <p className="text-[10px] text-zinc-500 font-mono mt-0.5">Optimal engagement hours for media drops</p>
              </div>
              <span className="text-[9px] text-zinc-400 font-mono">UTC ZONE</span>
            </div>

            {/* Matrix Block visualizer */}
            <div className="space-y-2">
              <div className="grid grid-cols-8 gap-1 p-1 bg-black/40 rounded-xl">
                <span className="text-[8px] font-mono text-zinc-600" />
                {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
                  <span key={day} className="text-[8px] font-mono text-zinc-400 font-bold text-center">
                    {day}
                  </span>
                ))}
              </div>

              {/* Hours lists map rows */}
              {["9 AM", "12 PM", "3 PM", "6 PM", "8 PM"].map((hr) => (
                <div key={hr} className="grid grid-cols-8 gap-1 items-center">
                  <span className="text-[9px] font-mono text-zinc-500 block truncate">{hr}</span>
                  
                  {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => {
                    const matchedScore = bestTimesHeatmap.find((bt) => bt.day === day && bt.hour === hr)?.score || 55;
                    
                    // Determine dot size and color strength depending on score
                    let cellColor = "bg-zinc-800/60";
                    let glowStyles = "";
                    if (matchedScore >= 95) {
                      cellColor = "bg-amber-400";
                      glowStyles = "shadow-lg shadow-amber-400/20 ring-1 ring-amber-400";
                    } else if (matchedScore >= 90) {
                      cellColor = "bg-amber-500/80";
                    } else if (matchedScore >= 80) {
                      cellColor = "bg-indigo-500/70";
                    } else if (matchedScore >= 70) {
                      cellColor = "bg-indigo-600/40";
                    }

                    return (
                      <div
                        key={`${day}-${hr}`}
                        className={`h-5 rounded-md flex items-center justify-center relative group transition-all duration-300 ${cellColor} ${glowStyles}`}
                        title={`${day} @ ${hr} - Score: ${matchedScore}%`}
                      >
                        <span className="text-[7px] font-mono text-black font-extrabold opacity-0 group-hover:opacity-100 transition-opacity">
                          {matchedScore}
                        </span>

                        {/* Floating tooltip */}
                        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 bg-black border border-white/10 px-2 py-0.5 rounded text-[8px] font-mono text-white pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity z-10 whitespace-nowrap mb-1">
                          {day} @ {hr}: {matchedScore}% Strength
                        </div>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>

            <div className="flex gap-2 p-3 rounded-xl bg-amber-500/5 border border-amber-500/10 text-[10px] text-amber-200/95 font-mono">
              <Flame className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
              <span>
                <strong>Prime engagement:</strong> Fri 6 PM (98%) & Sun 7 PM (96%). Match high aesthetic cinematic uploads to these exact time windows.
              </span>
            </div>

          </div>

        </div>

      </div>

      {/* TOP PERFORMING CONTENT OVERVIEW LIST */}
      <div className="p-6 bg-neutral-900/30 backdrop-blur-xl border border-white/[0.05] rounded-3xl space-y-4">
        
        <div className="flex justify-between items-center border-b border-white/[0.04] pb-4">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-500" />
            <div>
              <h3 className="text-sm font-semibold text-white">Top Performing Media Content Catalyst</h3>
              <p className="text-[10px] text-zinc-500 font-mono">Ranked ordering of Reels based on active physical user engagement proportions</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {topPerforming.map((contentItem, idx) => (
            <div 
              key={contentItem.id} 
              className="p-4 bg-neutral-950/45 border border-white/[0.03] hover:border-white/10 transition-all rounded-2xl space-y-4 flex flex-col justify-between"
            >
              
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-[9px] font-mono text-amber-500 font-bold tracking-widest uppercase">
                    RANK #{idx + 1} • {contentItem.category}
                  </span>
                  <span className="text-[10px] font-mono text-amber-300 font-bold bg-amber-400/5 px-2 py-0.5 rounded border border-amber-500/10">
                    {contentItem.engagement} ER
                  </span>
                </div>

                <h4 className="text-xs font-semibold text-white line-clamp-1 select-text">{contentItem.title}</h4>
              </div>

              {/* Compact Views Stats row */}
              <div className="grid grid-cols-2 gap-4 bg-black/20 p-2.5 rounded-xl border border-white/[0.02]">
                <div className="space-y-0.5">
                  <span className="text-[8px] font-mono text-zinc-500 block">DELIVERED VIEWS</span>
                  <span className="text-xs font-mono font-bold text-neutral-100 block">
                    {contentItem.views.toLocaleString()}
                  </span>
                </div>
                <div className="space-y-0.5">
                  <span className="text-[8px] font-mono text-zinc-500 block">USER LIKES</span>
                  <span className="text-xs font-mono font-bold text-neutral-100 block">
                    {contentItem.likes.toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Simulator launcher hooks */}
              <button
                onClick={() => {
                  setSelectedReelToSimulate(contentItem.id);
                  // Scroll slightly to simulator
                  document.getElementById("analytics-panel-header")?.scrollIntoView({ behavior: "smooth" });
                }}
                className="w-full py-1.5 bg-white/[0.02] border border-white/[0.05] hover:bg-amber-500 hover:text-black font-semibold text-[10px] text-zinc-400 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Zap className="w-3 h-3" /> Target in Virality Simulator
              </button>

            </div>
          ))}

          {topPerforming.length === 0 && (
            <div className="col-span-full py-12 text-center text-zinc-500 italic text-xs font-mono">
              Metrics empty. Go to the Reels Studio, publish draft reels, and view growth metrics instantly!
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
