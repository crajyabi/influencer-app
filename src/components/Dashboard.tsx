import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import CountUp from "react-countup";
import { 
  TrendingUp, 
  Users, 
  Eye, 
  Target, 
  Award, 
  ArrowUpRight, 
  Calendar, 
  Clock, 
  Share2, 
  Bookmark, 
  Heart, 
  MessageSquare, 
  Flame, 
  Sparkles, 
  Video, 
  Layers, 
  Radio, 
  Smartphone, 
  ExternalLink, 
  Compass, 
  PieChart, 
  ChevronRight,
  TrendingDown,
  Lock,
  Globe,
  Sliders,
  Play
} from "lucide-react";
import { PlannerPost, BrandDeal, TeamMember } from "../types";
import { 
  getFollowersTrend, 
  getAgeDemographics, 
  getGeographics, 
  getFollowerMilestones, 
  getContentTypePerformance, 
  getHourlyPostingHeatmap, 
  getRecentPosts, 
  getEnrichedUpcomingPosts, 
  computeDashboardState,
  ContentTypePerformance,
  RecentContentPerformance
} from "../services/mockDataService";

interface DashboardProps {
  planner: PlannerPost[];
  brands: BrandDeal[];
  team: TeamMember[];
  onNavigate: (tab: string) => void;
}

type FollowersSubTab = "growth" | "demography" | "regions";

export default function Dashboard({ planner, brands, team, onNavigate }: DashboardProps) {
  // Pull current metrics aggregate
  const metrics = computeDashboardState(brands);
  
  // States for interactive sub-views
  const [followerTab, setFollowerTab] = useState<FollowersSubTab>("growth");
  const [contentMetricFilter, setContentMetricFilter] = useState<"views" | "engagement">("views");
  const [hoveredTrendIndex, setHoveredTrendIndex] = useState<number | null>(null);
  const [selectedPostDetail, setSelectedPostDetail] = useState<RecentContentPerformance | null>(null);

  // Mock data layers
  const followersTrend = getFollowersTrend();
  const demographics = getAgeDemographics();
  const geographics = getGeographics();
  const milestones = getFollowerMilestones();
  const contentPerformance = getContentTypePerformance();
  const heatmap = getHourlyPostingHeatmap();
  const recentPosts = getRecentPosts();
  const upcomingPosts = getEnrichedUpcomingPosts(planner);

  // Dynamic values
  const activeTrendDay = hoveredTrendIndex !== null ? followersTrend[hoveredTrendIndex] : followersTrend[followersTrend.length - 1];

  return (
    <div id="aura-dashboard-viewport" className="space-y-8 select-none relative pb-12">
      
      {/* Background ambient spotlight circles representing elegant canvas glassmorphism */}
      <div className="absolute top-[-5%] right-[-5%] w-[450px] h-[450px] bg-amber-500/[0.04] rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-[20%] left-[-5%] w-[450px] h-[450px] bg-purple-600/[0.03] rounded-full blur-[140px] pointer-events-none" />

      {/* Brand Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5 border-b border-white/[0.03] pb-6">
        <div>
          <div className="flex items-center gap-2 mb-1.5 flex-wrap">
            <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-amber-400 bg-amber-500/5 px-2.5 py-1 rounded-full border border-amber-500/10">
              ⚡ PLATFORM CONTROL MODULE
            </span>
          </div>
          <h1 id="dashboard-title-heading" className="text-3xl sm:text-4xl font-semibold font-sans tracking-tight text-white mb-1.5 bg-gradient-to-r from-white via-neutral-100 to-neutral-500 bg-clip-text text-transparent">
            Aura Creative Hub
          </h1>
        </div>
        
        <div className="flex items-center gap-2.5">
          <button
            id="nav-to-copy-btn"
            onClick={() => onNavigate("ai-caption")}
            className="px-4.5 py-2.5 text-xs font-semibold rounded-xl bg-white text-black hover:bg-neutral-200 hover:scale-[1.01] tracking-wider transition-all cursor-pointer shadow-lg shadow-white/5 uppercase flex items-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Launch AI Copywriter</span>
          </button>
          <button
            id="nav-to-calendar-btn"
            onClick={() => onNavigate("planner")}
            className="px-4.5 py-2.5 text-xs font-semibold rounded-xl backdrop-blur-md bg-white/[0.03] border border-white/10 text-white hover:bg-white/[0.06] hover:scale-[1.01] transition-all cursor-pointer flex items-center gap-1.5"
          >
            <Calendar className="w-3.5 h-3.5 text-neutral-400" />
            <span>Content Calendar</span>
          </button>
        </div>
      </div>

      {/* 🚀 OVERVIEW METRIC CARDS (Apple Glassmorphic Floating Grid) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Card 1: Active Audience Followers */}
        <motion.div
          id="overview-card-followers"
          whileHover={{
            y: -12,
            scale: 1.05,
            rotateX: 2,
            rotateY: 2
          }}
          transition={{ duration: 0.15,ease: "easeout"}}
          className="relative overflow-hidden premium-glass-card rounded-3xl p-5 group cursor-pointer border border-white/10 backdrop-blur-2xl hover:border-amber-400/40 transition-all duration-300"
        >
          <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-cyan-400 via-purple-500 to-pink-500" />
          <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-all duration-500" />
          <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-amber-500/[0.03] to-transparent rounded-bl-3xl group-hover:from-amber-500/5 transition-all" />
          <div className="flex justify-between items-start mb-4">
            <span className="p-2.5 bg-amber-500/10 rounded-xl border border-amber-500/10 text-amber-400 group-hover:bg-amber-500/20 transition-all">
              <Users className="w-5 h-5" />
            </span>
            <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/10 px-2.5 py-0.5 rounded-full font-mono font-medium flex items-center gap-1">
              <TrendingUp className="w-3 h-3" /> {metrics.followersGrowthRate}
            </span>
          </div>
          <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-widest block font-medium">Active Audience</span>
          <p className="text-5xl font-black text-cyan-300 mt-2 drop-shadow-[0_0_20px_rgba(34,211,238,0.4)]"><CountUp
                                                                              end={metrics.totalFollowers}
                                                                              duration={2}
                                                                              separator=","
                                                                            /></p>
          <div className="mt-3 flex items-center justify-between text-[11px] text-zinc-500">
            <span>Weekly gain +330 followers</span>
            <span className="text-amber-500 font-mono text-[10px] group-hover:underline">Explore →</span>
          </div>
        </motion.div>

        {/* Card 2: Engagement Index */}
        <motion.div
          id="overview-card-engagement"
          whileHover={{
            y: -12,
            scale: 1.05,
            rotateX: 2,
            rotateY: 2
          }}
          transition={{ duration: 0.2 }}
          className="relative overflow-hidden premium-glass-card rounded-2x1 p-5 group cursor-pointer"
        >
          <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-emerald-400 via-cyan-400 to-blue-500" />
          <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-all duration-500" />
          <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-purple-500/[0.03] to-transparent rounded-bl-3xl group-hover:from-purple-500/5 transition-all" />
          <div className="flex justify-between items-start mb-4">
            <span className="p-2.5 bg-purple-500/10 rounded-xl border border-purple-500/10 text-purple-400 group-hover:bg-purple-500/20 transition-all">
              <Target className="w-5 h-5" />
            </span>
            <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/10 px-2.5 py-0.5 rounded-full font-mono font-medium">
              {metrics.averageEngagementChange}
            </span>
          </div>
          <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-widest block font-medium">Average Engagement</span>
          <p className="text-5xl font-black text-emerald-300 mt-2 drop-shadow-[0_0_20px_rgba(16,185,129,0.4)]"><>
                                                                         <CountUp
                                                                           end={metrics.averageEngagementRate}
                                                                           decimals={2}
                                                                           duration={2}
                                                                         />
                                                                         %
                                                                       </></p>
          <div className="mt-3 flex items-center justify-between text-[11px] text-zinc-500">
            <span>Industry avg: 2.14%</span>
            <span className="text-purple-400 font-mono text-[10px]">Top 4% tier</span>
          </div>
        </motion.div>

        {/* Card 3: 30-Day Impressions/Reach */}
        <motion.div
          id="overview-card-reach"
          whileHover={{
            y: -12,
            scale: 1.05,
            rotateX: 2,
            rotateY: 2
          }}
          transition={{ duration: 0.2,ease:"easeout" }}
          className="relative overflow-hidden premium-glass-card rounded-3xl p-5 group cursor-pointer border border-white/10 backdrop-blur-2xl hover:border-cyan-400/40 transition-all duration-300"
        >
          <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-cyan-400 via-sky-400 to-indigo-500" />
          <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-cyan-500/[0.03] to-transparent rounded-bl-3xl group-hover:from-cyan-500/5 transition-all" />
          <div className="flex justify-between items-start mb-4">
            <span className="p-2.5 bg-cyan-500/10 rounded-xl border border-cyan-500/10 text-cyan-400 group-hover:bg-cyan-500/20 transition-all">
              <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-all duration-500" />
            </span>
            <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/10 px-2.5 py-0.5 rounded-full font-mono font-medium flex items-center gap-1">
              <TrendingUp className="w-3 h-3" /> {metrics.reachGrowthRate}
            </span>
          </div>
          <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-widest block font-medium">30-Day Impressions</span>
          <p className="text-5xl font-black text-cyan-300 mt-2 drop-shadow-[0_0_20px_rgba(34,211,238,0.4)]"><>
                                                                        <CountUp
                                                                          end={metrics.totalReach30Days / 1000000}
                                                                          decimals={2}
                                                                          duration={2}
                                                                        />
                                                                        M
                                                                      </></p>
          <div className="mt-3 flex items-center justify-between text-[11px] text-zinc-500">
            <span>Reels delivery rate 72.5%</span>
            <span className="text-cyan-400 font-mono text-[10px]">Viral index high</span>
          </div>
        </motion.div>

        {/* Card 4: Sponsorship Pipeline Valuation */}
        <motion.div
          id="overview-card-revenue"
          whileHover={{
            y: -12,
            scale: 1.05,
            rotateX: 2,
            rotateY: 2
          }}
          transition={{ duration: 0.2, ease: "easeout" }}
          className="relative overflow-hidden premium-glass-card rounded-3xl p-5 group cursor-pointer border border-white/10 backdrop-blur-2xl hover:border-emerald-400/40 transition-all duration-300"
        >
          <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-purple-400 via-pink-500 to-amber-400" />hover
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-all duration-500" />
          <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-emerald-500/[0.03] to-transparent rounded-bl-3xl group-hover:from-emerald-500/5 transition-all" />
          <div className="flex justify-between items-start mb-4">
            <span className="p-2.5 bg-emerald-500/10 rounded-xl border border-emerald-500/10 text-emerald-400 group-hover:bg-emerald-500/20 transition-all">
              <Award className="w-5 h-5" />
            </span>
            <span className="text-[10px] bg-amber-500/10 text-amber-400 border border-amber-500/15 px-2.5 py-0.5 rounded-full font-mono">
              {metrics.activeBrandDealsCount} pipeline active
            </span>
          </div>
          <p className="text-5xl font-black text-purple-300 mt-2 drop-shadow-[0_0_20px_rgba(168,85,247,0.4)]">$
                                                                       <CountUp
                                                                         end={metrics.projectedRevenue}
                                                                         separator=","
                                                                         duration={2}
                                                                       /></p>
          <div className="mt-3 flex items-center justify-between text-[11px] text-zinc-500">
            <span>Collected: <strong className="text-white">${metrics.completedRevenue.toLocaleString()}</strong></span>
            <span className="text-emerald-400 font-mono font-medium text-[10px]" onClick={(e) => { e.stopPropagation(); onNavigate("crm"); }}>CRM Board →</span>
          </div>
        </motion.div>
      </div>

      {/* 📊 MIDDLE GRIDS: FOLLOWERS STATISTICS vs ENGAGEMENT PANEL */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        
        {/* Left Grid: Followers Statistics Detail Board */}
        <div className="lg:col-span-7 premium-glass-card rounded-2xl p-6 flex flex-col justify-between space-y-6">
          <div className="flex flex-col sm:flex-rowbg-white sm:items-center sm:justify-between gap-3 border-b border-white/[0.04] pb-4">
            <div>
              <h3 className="text-sm font-sans font-medium text-white flex items-center gap-2">
                <Users className="w-4 h-4 text-amber-400" />
                <span>Audience & Followers Statistics</span>
              </h3>
              <p className="text-[11px] text-neutral-400 mt-0.5">Demographics clusters, historic curve trends, and spatial distribution.</p>
            </div>
            
            {/* Horizontal sub-tabs for high performance statistics switcher */}
            <div className="flex items-center rounded-lg bg-neutral-950/60 p-1 border border-white/[0.04]">
              {(["growth", "demography", "regions"] as FollowersSubTab[]).map(tab => (
                <button
                  key={tab}
                  onClick={() => setFollowerTab(tab)}
                  className={`px-3 py-1 text-[10px] uppercase font-mono tracking-wider rounded-md transition-all cursor-pointer ${
                    followerTab === tab 
                      ? "bg-white/10 text-white font-medium" 
                      : "text-neutral-500 hover:text-white"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-grow min-h-[220px] flex items-center justify-center">
            <AnimatePresence mode="wait">
              
              {/* SUB TAB 1: FOLLOWERS DYNAMIC GROWTH GRAPH */}
              {followerTab === "growth" && (
                <motion.div
                  key="follower-tab-growth"
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  className="w-full flex flex-col justify-between h-full"
                >
                  {/* Summary overlay above chart */}
                  <div className="flex justify-between items-center bg-white/[0.01] border border-white/[0.03] rounded-xl p-3 mb-4">
                    <div className="space-y-0.5">
                      <span className="text-[10px] font-mono text-zinc-500 capitalize">Coordinate date Focus:</span>
                      <p className="text-xs font-bold text-white">{activeTrendDay.date}, 2026</p>
                    </div>
                    <div className="space-y-0.5 text-right">
                      <span className="text-[10px] font-mono text-zinc-500">Live Followers count:</span>
                      <p className="text-xs font-bold text-amber-400 font-mono">{activeTrendDay.followers.toLocaleString()}</p>
                    </div>
                    <div className="space-y-0.5 text-right hidden sm:block">
                      <span className="text-[10px] font-mono text-zinc-500">Day View Velocity:</span>
                      <p className="text-xs font-bold text-purple-400 font-mono">{activeTrendDay.views.toLocaleString()} loops</p>
                    </div>
                  </div>

                  {/* Interactive Custom SVG Chart */}
                  <div className="relative w-full h-[150px] bg-neutral-950/20 rounded-xl border border-white/[0.02] p-2 flex items-end">
                    
                    {/* SVG Curve with gradient fill */}
                    <svg className="w-full h-[85%] absolute inset-0 text-white" viewBox="0 0 1000 150" preserveAspectRatio="none">
                      <defs>
                        <linearGradient id="followerGlowArea" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.18" />
                          <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
                        </linearGradient>
                        <linearGradient id="followerGlowStroke" x1="0" y1="0" x2="1" y2="0">
                          <stop offset="0%" stopColor="#b45309" />
                          <stop offset="50%" stopColor="#f59e0b" />
                          <stop offset="100%" stopColor="#ec4899" />
                        </linearGradient>
                        <filter id="svgShadow" x="-10%" y="-10%" width="120%" height="120%">
                          <feDropShadow dx="0" dy="8" stdDeviation="6" floodColor="#f59e0b" floodOpacity="0.12" />
                        </filter>
                      </defs>

                      {/* Horizontal Helper grid coordinates */}
                      <line x1="0" y1="35" x2="1000" y2="35" stroke="rgba(255,255,255,0.02)" strokeWidth="1" />
                      <line x1="0" y1="75" x2="1000" y2="75" stroke="rgba(255,255,255,0.02)" strokeWidth="1" />
                      <line x1="0" y1="115" x2="1000" y2="115" stroke="rgba(255,255,255,0.02)" strokeWidth="1" />

                      {/* Continuous Curve formula */}
                      <path 
                        d="M 50 135 C 150 120, 200 115, 300 95 C 400 100, 480 82, 580 55 C 680 70, 750 48, 850 25 C 900 15, 930 20, 950 15 Q 1000 10, 1000 10" 
                        fill="none" 
                        stroke="url(#followerGlowStroke)" 
                        strokeWidth="3.5" 
                        strokeLinecap="round" 
                        filter="url(#svgShadow)"
                      />

                      {/* Area Fill closed path */}
                      <path 
                        d="M 50 135 C 150 120, 200 115, 300 95 C 400 100, 480 82, 580 55 C 680 70, 750 48, 850 25 C 900 15, 930 20, 950 15 Q 1000 10, 1000 10 L 1000 150 L 50 150 Z" 
                        fill="url(#followerGlowArea)"
                        stroke="none"
                      />

                      {/* Draw interactive hovering coordinate indicators */}
                      {followersTrend.map((t, idx) => {
                        const step = 900 / (followersTrend.length - 1);
                        const cx = 50 + idx * step;
                        // Approximate scaling y parameter
                        const minFollower = 81000;
                        const maxFollower = 85500;
                        const cy = 135 - ((t.followers - minFollower) / (maxFollower - minFollower)) * 110;

                        return (
                          <g key={t.date}>
                            {/* Hit detector column */}
                            <rect
                              x={cx - step/2}
                              y="0"
                              width={step}
                              height="150"
                              fill="transparent"
                              className="cursor-pointer"
                              onMouseEnter={() => setHoveredTrendIndex(idx)}
                              onMouseLeave={() => setHoveredTrendIndex(null)}
                            />
                            
                            {/* Hover highlighted circle dot nodes */}
                            {hoveredTrendIndex === idx && (
                              <g>
                                <line x1={cx} y1="0" x2={cx} y2="150" stroke="rgba(245, 158, 11, 0.2)" strokeWidth="1" strokeDasharray="3,3" />
                                <circle cx={cx} cy={cy} r="7" fill="#f59e0b" stroke="#ffffff" strokeWidth="2" />
                              </g>
                            )}
                          </g>
                        );
                      })}
                    </svg>

                    {/* Bottom Day Tick markers axis */}
                    <div className="w-full flex justify-between text-[9px] font-mono text-neutral-500 pt-1.5 relative z-10 px-2">
                      {followersTrend.map((t, idx) => {
                        // Sparse label distribution for mobile formatting cleanliness
                        const isEven = idx % 2 === 0;
                        return (
                          <span key={t.date} className={isEven ? "text-neutral-400 font-medium" : "text-neutral-600"}>
                            {t.date}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                </motion.div>
              )}

              {/* SUB TAB 2: AUDIENCE AGE DEMOGRAPHICS */}
              {followerTab === "demography" && (
                <motion.div
                  key="follower-tab-demography"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="w-full space-y-4"
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                    
                    {/* Ring SVG displaying majority share */}
                    <div className="flex bg-neutral-950/25 p-4 rounded-xl border border-white/[0.03] justify-center items-center gap-6">
                      <div className="relative w-28 h-28 flex items-center justify-center">
                        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                          {/* Inner dark metal ring */}
                          <circle cx="50" cy="50" r="40" fill="transparent" stroke="rgba(255,255,255,0.03)" strokeWidth="10" />
                          {/* Segment 1: age 25-34 majority segment color amber */}
                          <circle cx="50" cy="50" r="40" fill="transparent" stroke="#f59e0b" strokeWidth="10" strokeDasharray="251" strokeDashoffset="116" strokeLinecap="round" />
                          {/* Segment 2: age 18-24 minority segment color purple */}
                          <circle cx="50" cy="50" r="40" fill="transparent" stroke="#8b5cf6" strokeWidth="10" strokeDasharray="251" strokeDashoffset="81" strokeLinecap="round" className="opacity-80" />
                        </svg>
                        <div className="absolute text-center">
                          <span className="text-xl font-bold text-white font-mono block">46.2%</span>
                          <span className="text-[8px] text-zinc-500 font-mono tracking-wider uppercase">core cohort</span>
                        </div>
                      </div>
                      
                      <div className="space-y-2 text-xs">
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded bg-amber-500 block" />
                          <span className="text-zinc-300">25-34 Years (Core Group)</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded bg-purple-500 block" />
                          <span className="text-zinc-300">18-24 Years (Next cohort)</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded bg-neutral-700 block" />
                          <span className="text-zinc-500">Other age splits</span>
                        </div>
                      </div>
                    </div>

                    {/* Progress bars of precise levels */}
                    <div className="space-y-3">
                      {demographics.map((demo) => (
                        <div key={demo.range} className="space-y-1 text-xs">
                          <div className="flex justify-between items-center text-[10px] font-mono">
                            <span className="font-bold text-white">{demo.range} years</span>
                            <span className="text-neutral-400 font-semibold">{demo.percentage}%</span>
                          </div>
                          <div className="w-full bg-white/[0.03] h-1.5 rounded-full overflow-hidden border border-white/[0.04]">
                            <div 
                              className="bg-gradient-to-r from-amber-500 to-yellow-500 h-full rounded-full transition-all duration-1000" 
                              style={{ width: `${demo.percentage}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>

                  </div>
                </motion.div>
              )}

              {/* SUB TAB 3: SPATIAL REACH GEOGRAPHICS */}
              {followerTab === "regions" && (
                <motion.div
                  key="follower-tab-regions"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="w-full space-y-4"
                >
                  <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-stretch">
                    
                    {/* World highlight graphic placeholder representing global reach */}
                    <div className="md:col-span-2 bg-neutral-950/20 border border-white/[0.03] p-4 rounded-xl flex flex-col justify-between items-center text-center">
                      <Globe className="w-12 h-12 text-zinc-500 animate-pulse mt-2" />
                      <div className="space-y-1">
                        <span className="text-[10px] uppercase tracking-widest text-[#A3A3A3] font-mono font-bold block">International scope</span>
                        <p className="text-[11px] text-zinc-300">38.5% followers clustered in the US across key coastal hubs.</p>
                      </div>
                      <span className="text-[9px] font-mono text-emerald-400 bg-emerald-500/5 px-2 py-0.5 rounded border border-emerald-500/10">
                        GLOBAL AUDIENCE RATIO CHECK
                      </span>
                    </div>

                    {/* Geographical breakdown bars */}
                    <div className="md:col-span-3 space-y-3.5">
                      {geographics.slice(0, 4).map((geo) => (
                        <div key={geo.country} className="space-y-1 text-xs">
                          <div className="flex justify-between items-center text-[10px] font-mono">
                            <div className="flex items-center gap-1.5">
                              <span className="text-zinc-300">{geo.country}</span>
                              <span className="text-[9px] text-[#A3A3A3]">({geo.city})</span>
                            </div>
                            <span className="text-amber-500 font-semibold">{geo.percentage}%</span>
                          </div>
                          <div className="w-full bg-white/[0.03] h-1.5 rounded-full overflow-hidden border border-white/[0.04]">
                            <div 
                              className="bg-gradient-to-r from-amber-500 to-purple-500 h-full rounded-full transition-all duration-700" 
                              style={{ width: `${geo.percentage * 2.2}%` }} 
                            />
                          </div>
                        </div>
                      ))}
                    </div>

                  </div>
                </motion.div>
              )}

            </AnimatePresence>
          </div>

          {/* Quarterly target milestones overview widget block */}
          <div className="border-t border-white/[0.04] pt-4 mt-2">
            <h4 className="text-[10px] font-mono text-neutral-400 uppercase tracking-widest mb-3.5 font-bold">Follower Milestone Target Progress:</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {milestones.slice(0, 2).map((ms) => (
                <div key={ms.label} className="bg-neutral-950/30 border border-white/[0.03] p-3 rounded-xl flex flex-col justify-between space-y-2">
                  <div className="flex justify-between items-start">
                    <div className="space-y-0.5">
                      <p className="text-xs text-white font-medium truncate max-w-[150px]">{ms.label}</p>
                      <span className="text-[10px] text-zinc-500 font-mono">Due: {ms.date}</span>
                    </div>
                    <span className="text-[10px] font-mono font-bold text-amber-500">{ms.progress}%</span>
                  </div>
                  <div className="w-full bg-white/[0.02] h-1.5 rounded-full overflow-hidden">
                    <div 
                      className="bg-gradient-to-r from-amber-500 to-emerald-500 h-full rounded-full transition-all" 
                      style={{ width: `${ms.progress}%` }} 
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Right Grid: Engagement Analytics Heatmap optimal timings */}
        <div className="lg:col-span-5 premium-glass-card rounded-2xl p-6 flex flex-col justify-between space-y-6">
          <div className="border-b border-white/[0.04] pb-4">
            <div className="flex justify-between items-center mb-0.5">
              <h3 className="text-sm font-sans font-medium text-white flex items-center gap-2">
                <Flame className="w-4 h-4 text-purple-400" />
                <span>Engagement Hourly Analytics</span>
              </h3>
              <Radio className="w-3.5 h-3.5 text-zinc-500 animate-pulse" />
            </div>
            <p className="text-[11px] text-neutral-400">Heatmap distribution of audience response velocity by Hour.</p>
          </div>

          {/* Engagement Heatmap grid matrix display */}
          <div className="space-y-2.5 py-2">
            <div className="grid grid-cols-12 text-center text-[9px] font-mono text-neutral-500 uppercase tracking-widest font-bold">
              <div className="col-span-2 text-left">Day</div>
              <div className="col-span-2">08am</div>
              <div className="col-span-2">12pm</div>
              <div className="col-span-2">03pm</div>
              <div className="col-span-2">06pm</div>
              <div className="col-span-2">09pm</div>
            </div>

            <div className="space-y-1.5">
              {heatmap.map((dayPerformance) => (
                <div key={dayPerformance.day} className="grid grid-cols-12 items-center text-center text-xs">
                  <div className="col-span-2 text-left font-mono text-[10px] text-zinc-400 font-black">{dayPerformance.day}</div>
                  
                  {dayPerformance.slots.map((slot, i) => {
                    // Determine backing score color
                    // Score range 1-10
                    let bgCol = "bg-neutral-950/40 text-neutral-600";
                    if (slot.score >= 9) bgCol = "bg-amber-500 text-black font-extrabold";
                    else if (slot.score >= 7.5) bgCol = "bg-purple-500/80 text-white font-semibold";
                    else if (slot.score >= 6) bgCol = "bg-purple-950/40 text-purple-300 border border-purple-500/20";
                    else if (slot.score >= 4) bgCol = "bg-zinc-900/40 text-zinc-500";
                    
                    return (
                      <div key={i} className="col-span-2 px-1">
                        <div 
                          className={`py-1.5 rounded-lg text-[9px] font-mono select-none transition-all cursor-pointer ${bgCol} flex items-center justify-center`}
                          title={`Score: ${slot.score}/10 at ${slot.hour} slots`}
                        >
                          {slot.score.toFixed(0)}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>

          {/* Explanatory legend guidelines */}
          <div className="p-3.5 bg-purple-500/[0.02] border border-purple-500/10 rounded-xl space-y-1">
            <div className="flex items-center gap-1.5 text-[10px] font-mono text-purple-300 font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-purple-400" />
              <span>Optimized Post Target Schedule</span>
            </div>
            <p className="text-[10px] text-zinc-400 leading-normal">
              Your highest algorithmic loop retention triggers around <strong className="text-white">Friday & Saturday 18:00 UTC</strong>. Queue reels containing high aesthetic video frames at this block.
            </p>
          </div>

        </div>

      </div>

      {/* 🔮 LOWER SECTION: CONTENT STATISTICS CARD LISTINGS (Grid 3 cols) */}
      <div className="premium-glass-card rounded-3xl p-6 space-y-6">
        
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/[0.04] pb-5">
          <div>
            <h3 className="text-base font-sans font-medium text-white flex items-center gap-2">
              <Layers className="w-5 h-5 text-cyan-400" />
              <span>Format-Specific Content Statistics</span>
            </h3>
            <p className="text-xs text-neutral-400 mt-0.5">Statistical breakdown of conversions, impression reach, and audience loop trends by post format.</p>
          </div>

          <div className="flex bg-neutral-950/60 p-1 rounded-xl border border-white/[0.04]">
            <button 
              onClick={() => setContentMetricFilter("views")}
              className={`px-3 py-1.5 text-[10px] uppercase font-mono tracking-wider rounded-lg transition-all cursor-pointer ${
                contentMetricFilter === "views" ? "bg-cyan-500 text-black font-semibold shadow-lg shadow-cyan-500/10" : "text-neutral-500 hover:text-white"
              }`}
            >
              Order by Views
            </button>
            <button 
              onClick={() => setContentMetricFilter("engagement")}
              className={`px-3 py-1.5 text-[10px] uppercase font-mono tracking-wider rounded-lg transition-all cursor-pointer ${
                contentMetricFilter === "engagement" ? "bg-cyan-500 text-black font-semibold shadow-lg shadow-cyan-500/10" : "text-neutral-500 hover:text-white"
              }`}
            >
              Order by Engagement
            </button>
          </div>
        </div>

        {/* Dynamic Card Rows for multi format statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {contentPerformance
            .sort((a, b) => {
              if (contentMetricFilter === "views") return b.views - a.views;
              return b.engagementRate - a.engagementRate;
            })
            .map((perf, i) => {
              const formatIcons: Record<string, any> = {
                Reel: Video,
                Post: Layers,
                Story: Radio,
                Carousel: Smartphone
              };
              const CoreIcon = formatIcons[perf.type] || Layers;

              return (
                <div 
                  key={perf.type} 
                  className="bg-[#0b0e13]/80 border border-white/[0.04] p-5 rounded-2xl relative overflow-hidden transition-all duration-300 hover:border-white/15 hover:shadow-xl space-y-4 group cursor-pointer"
                >
                  {/* Backdrop colored subtle glow matching the item styling */}
                  <div className="absolute top-0 right-0 w-20 h-20 rounded-full blur-2xl opacity-10 pointer-events-none" style={{ backgroundColor: perf.color }} />
                  
                  <div className="flex justify-between items-center">
                    <span className="p-2.5 bg-white/[0.02] border border-white/[0.05] rounded-xl text-neutral-300 group-hover:text-white transition-all">
                      <CoreIcon className="w-4 h-4" style={{ color: perf.color }} />
                    </span>
                    <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest font-semibold font-mono">
                      {perf.count} entries
                    </span>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[10px] uppercase font-mono tracking-widest text-[#A3A3A3] font-bold block">{perf.type} Format</span>
                    <h4 className="text-xl font-bold text-white tracking-tight">
                      {contentMetricFilter === "views" ? `${(perf.views / 1000).toFixed(0)}K views` : `${perf.engagementRate}% engagement`}
                    </h4>
                  </div>

                  <div className="pt-2 border-t border-white/[0.02] grid grid-cols-2 gap-2 text-[10px] font-mono">
                    <div>
                      <span className="text-zinc-500 block">Growth Trend</span>
                      <span className="text-emerald-400 font-bold block">+{perf.growthPct}% MoM</span>
                    </div>
                    <div className="text-right">
                      <span className="text-zinc-500 block">User Score</span>
                      <span className="text-white font-bold block">{perf.satisfactionPct}% positive</span>
                    </div>
                  </div>
                </div>
              );
            })}
        </div>

      </div>

      {/* 🚀 LOWER GRID SECTION: RECENT PUBLISHED CONTENT vs UPCOMING SCHEDULED TIMELINE */}
      <div id="re-and-upcoming-section" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        
        {/* Recent Published Content Feed (7 cols) */}
        <div className="
        lg:col-span-7
        premium-glass-card
        rounded-3xl
        p-6
        flex
        flex-col
        justify-between
        space-y-6
        relative
        overflow-hidden
        group
        ">
        <div className="
        absolute
        top-0
        right-0
        w-40
        h-40
        bg-purple-500/10
        blur-[80px]
        rounded-full
        pointer-events-none
        " />
          <div className="flex justify-between items-center border-b border-white/[0.04] pb-4">
            <div>
              <h3 className="text-sm font-sans font-medium text-white flex items-center gap-1.5">
                <Video className="w-4 h-4 text-amber-500 animate-pulse" />
                <span>Recent Content Matrix Performance</span>
              </h3>
              <p className="text-[11px] text-neutral-400 mt-0.5">Micro details of views, absolute engagement loops, and post saves.</p>
            </div>
            
            <button 
              id="view-all-published-btn"
              onClick={() => onNavigate("analytics")} 
              className="px-3 py-1 bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.06] text-white hover:text-white transition-all text-[10px] font-mono uppercase tracking-wider rounded-lg"
            >
              Full report
            </button>
          </div>

          {/* Physical list of post statistics */}
          <div className="space-y-4 flex-grow py-1">
            {recentPosts.map((post) => (
              <div 
                key={post.id} 
                className="
                relative
                overflow-hidden
                pl-6
                pr-4
                py-4
                bg-white/[0.02]
                backdrop-blur-2x1
                border
                border-white/[0.06]
                rounded-2xl
                transition-all
                duration-300
                hover:-translate-y-1
                hover:scale-[1.01]
                hover:border-cyan-400/60
                hover:shadow-[0_0_40px_rgba(34,211,238,0.25)]
                group
                cursor-pointer
                "
                onClick={() => setSelectedPostDetail(selectedPostDetail?.id === post.id ? null : post)}
              >
              <div
              className="
              absolute
              left-0
              top-0
              h-full
              w-[3px]
              bg-gradient-to-b
              from-cyan-400
              via-purple-400
              to-pink-400
              "
              />
              <div
               className="
               absolute
               inset-0
               bg-gradient-to-r
               from-cyan-500/[0.02]
               via-transparent
               to-purple-500/[0.02]
               pointer-events-none
               "
              />
              <div
              className="
              absolute
              inset-0
              bg-gradient-to-br
              from-cyan-500/[0.03]
              via-transparent
              to-purple-500/[0.03]
              pointer-events-none
              "
              />
                <div className="flex items-center gap-6 min-w-0 flex-1">
                  <div className="relative shrink-0">
                    <img 
                      src={post.thumbnail} 
                      alt={post.title} 
                      className="
                      w-14
                      h-14
                      rounded-xl
                      object-cover
                      border
                      border-white/10
                      shadow-[0_0_20px_rgba(34,211,238,0.12)]
                      "
                      referrerPolicy="no-referrer"
                    />
                    <span className="absolute -bottom-1.5 -right-1 py-0.5 px-1 bg-neutral-950 text-[8px] font-mono rounded text-neutral-300 border border-white/15">
                      {post.contentType}
                    </span>
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-white group-hover:text-amber-400 transition-colors truncate max-w-[340px]">
                      {post.title}
                    </p>
                    <span className="text-[10px] text-zinc-500 font-mono block mt-0.5">
                      Published: {new Date(post.publishedAt).toLocaleDateString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-6 text-right shrink-0">
                  <div className="hidden sm:block">
                    <span className="text-[10px] text-zinc-500 font-mono block">Views</span>
                    <span className="text-xs font-bold text-white font-mono">{(post.views / 1000).toFixed(1)}K</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-zinc-500 font-mono block">Engagement</span>
                    <span className="text-xs font-bold text-amber-500 font-mono">{post.engagementRate}%</span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-zinc-500 group-hover:text-white transition-colors" />
                </div>
              </div>
            ))}
          </div>

          {/* Custom expandable drawer overlay summary for post detailing analysis */}
          <AnimatePresence>
            {selectedPostDetail && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="p-4 bg-amber-500/[0.01] border border-amber-500/10 rounded-2xl space-y-3.5">
                  <div className="flex justify-between items-center border-b border-white/[0.04] pb-2">
                    <p className="text-xs font-mono font-bold text-amber-400 uppercase tracking-widest">
                      🔍 Performance Breakdown: {selectedPostDetail.title.slice(0, 40)}...
                    </p>
                    <button 
                      onClick={() => setSelectedPostDetail(null)}
                      className="text-neutral-400 hover:text-white text-xs font-mono"
                    >
                      [close]
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
                    <div className="bg-neutral-950/40 p-2.5 rounded-xl border border-white/[0.03]">
                      <span className="text-[10px] text-zinc-500 font-mono block flex items-center justify-center gap-1">
                        <Heart className="w-3 h-3 text-red-500" /> Likes
                      </span>
                      <strong className="text-xs text-white font-mono block mt-1">{selectedPostDetail.likes.toLocaleString()}</strong>
                    </div>
                    <div className="bg-neutral-950/40 p-2.5 rounded-xl border border-white/[0.03]">
                      <span className="text-[10px] text-zinc-500 font-mono block flex items-center justify-center gap-1">
                        <MessageSquare className="w-3 h-3 text-cyan-400" /> Comments
                      </span>
                      <strong className="text-xs text-white font-mono block mt-1">{selectedPostDetail.comments.toLocaleString()}</strong>
                    </div>
                    <div className="bg-neutral-950/40 p-2.5 rounded-xl border border-white/[0.03]">
                      <span className="text-[10px] text-zinc-500 font-mono block flex items-center justify-center gap-1">
                        <Share2 className="w-3 h-3 text-purple-400" /> Shares
                      </span>
                      <strong className="text-xs text-white font-mono block mt-1">{selectedPostDetail.shares.toLocaleString()}</strong>
                    </div>
                    <div className="bg-neutral-950/40 p-2.5 rounded-xl border border-white/[0.03]">
                      <span className="text-[10px] text-zinc-500 font-mono block flex items-center justify-center gap-1">
                        <Bookmark className="w-3 h-3 text-yellow-500" /> Saves
                      </span>
                      <strong className="text-xs text-white font-mono block mt-1">{selectedPostDetail.saves.toLocaleString()}</strong>
                    </div>
                  </div>

                  <p className="text-[11px] text-zinc-500 leading-normal font-mono text-center pt-1">
                    Est. retention threshold: <strong className="text-emerald-400">74.2% viewers</strong> finished looping the first 3 seconds. Ideal for sponsorships!
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

        </div>

        {/* Upcoming Scheduled Posts Timeline Feed (5 cols) */}
        <div className="lg:col-span-5 backdrop-blur-3xl bg-neutral-900/[0.15] border border-white/[0.05] rounded-3xl p-6 flex flex-col justify-between space-y-6">
          <div className="flex justify-between items-center border-b border-white/[0.04] pb-4">
            <div>
              <h3 className="text-sm font-sans font-medium text-white flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-purple-400" />
                <span>Upcoming Scheduled Posts</span>
              </h3>
              <p className="text-[11px] text-neutral-400 mt-0.5">Content timeline queued for algorithmic distribution.</p>
            </div>

            <button 
              id="view-all-upcoming-btn"
              onClick={() => onNavigate("planner")} 
              className="text-xs text-amber-500 hover:underline font-mono"
            >
              All events
            </button>
          </div>

          {/* Timeline of cards scheduled */}
          <div className="space-y-4 flex-grow">
            {upcomingPosts.slice(0, 3).map((post, idx) => {
              const diffDays = Math.max(1, Math.round((new Date(post.scheduledAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24)));
              
              return (
                <div key={post.id} className="relative pl-6 border-l border-white/5 pb-2.5 space-y-2 last:pb-0">
                  {/* Absolute positioning glowing point dot timeline marker */}
                  <div className="absolute -left-1.5 top-1.5 w-3 h-3 rounded-full bg-neutral-950 border border-amber-500 flex items-center justify-center">
                    <div className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                  </div>

                  <div className="p-3 bg-white/[0.01] border border-white/[0.03] hover:border-white/10 transition-all rounded-xl space-y-2">
                    <div className="flex justify-between items-start gap-4">
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-mono text-amber-400 bg-amber-400/5 px-2 py-0.2 rounded uppercase">
                            In {diffDays} {diffDays === 1 ? "day" : "days"}
                          </span>
                          <span className="text-[9px] font-mono text-zinc-500 uppercase">{post.contentType}</span>
                        </div>
                        <h4 className="text-xs font-bold text-white truncate max-w-[190px]">{post.title}</h4>
                      </div>
                      
                      {post.coverImage && (
                        <img 
                          src={post.coverImage} 
                          alt="cover preview" 
                          className="w-10 h-10 object-cover rounded-lg border border-white/10 shrink-0"
                          referrerPolicy="no-referrer"
                        />
                      )}
                    </div>

                    <p className="text-[11px] text-zinc-400 tracking-wide line-clamp-1 italic px-1 font-mono">
                      "{post.caption}"
                    </p>

                    {post.soundRecommended && (
                      <div className="flex justify-between items-center text-[10px] font-mono text-zinc-500 bg-white/[0.01] p-1.5 rounded border border-white/[0.02]">
                        <span className="text-[9.5px]">Audio: {post.soundRecommended}</span>
                        <span className="text-amber-500 text-[9px] hover:underline cursor-pointer" onClick={() => onNavigate("audio-align")}>Recommend →</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {upcomingPosts.length === 0 && (
              <div className="text-center py-10 bg-white/[0.01] border border-white/[0.02] rounded-2xl">
                <p className="text-xs text-neutral-500">Your content calendar is clean.</p>
                <button 
                  onClick={() => onNavigate("planner")}
                  className="mt-3 px-3 py-1.5 text-[10px] bg-amber-500 text-black font-semibold rounded-lg hover:bg-amber-400 font-mono uppercase"
                >
                  Create slot
                </button>
              </div>
            )}
          </div>

          <div className="pt-2">
            <button
              onClick={() => onNavigate("planner")}
              className="w-full py-2.5 text-xs font-mono tracking-widest text-[#A3A3A3] hover:text-white bg-white/[0.01] hover:bg-white/[0.04] border border-white/[0.05] rounded-xl transition-all uppercase flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Verify Pipeline Distribution calendar</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-neutral-500" />
            </button>
          </div>

        </div>

      </div>

      {/* 🔮 FULL BOTTOM METRIC EXPLANATION ALERT ROW */}
      <div className="backdrop-blur-3xl bg-gradient-to-r from-amber-500/5 via-neutral-900/40 to-transparent border border-amber-500/10 rounded-2xl p-6 relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-1 text-left">
          <span className="text-[9px] bg-amber-500/10 text-amber-400 border border-amber-500/30 px-2.5 py-0.5 rounded-full font-mono font-bold tracking-widest uppercase">
            Aura Algorithmic Insights Ready
          </span>
          <h4 className="text-sm font-semibold text-white">
            Your Content Velocity points to a 14% growth multiplier
          </h4>
          <p className="text-xs text-neutral-400 max-w-xl">
            Leverage custom iPad screen aspect templates, auto sound recommending matching beats and micro loops to maximize user interactions.
          </p>
        </div>
        
        <div className="flex gap-2.5 self-start md:self-center">
          <button 
            id="launch-alignment-btn"
            onClick={() => onNavigate("audio-align")} 
            className="px-4 py-2 text-xs font-mono font-bold uppercase rounded-xl bg-amber-500 text-black hover:bg-amber-400 transition-all cursor-pointer shadow-lg shadow-amber-500/5 min-w-[120px]"
          >
            Align Audio
          </button>
          <button 
            id="launch-workspace-cta"
            onClick={() => onNavigate("team")} 
            className="px-4 py-2 text-xs font-mono font-semibold rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-white/5 transition-all cursor-pointer min-w-[120px]"
          >
            Invite Co-Creators
          </button>
        </div>
      </div>

    </div>
  );
}
