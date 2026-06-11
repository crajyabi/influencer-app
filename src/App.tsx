import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Sparkles,
  BrainCircuit,
  Calendar, 
  Briefcase, 
  Users, 
  Sliders, 
  BarChart3, 
  Headphones, 
  LayoutDashboard, 
  LogOut, 
  Menu, 
  X, 
  Volume2,
  Lock,
  ChevronRight,
  ShieldCheck,
  Award,
  Hash,
  Film
} from "lucide-react";

// Components
import LoginScreen from "./components/LoginScreen";
import Dashboard from "./components/Dashboard";
import ContentPlanner from "./components/ContentPlanner";
import AIAssistants from "./components/AIAssistants";
import HashtagGenerator from "./components/HashtagGenerator";
import AISongRecommender from "./components/AISongRecommender";
import ReelManager from "./components/ReelManager";
import BrandCollaborationCRM from "./components/BrandCollaborationCRM";
import TeamWorkspace from "./components/TeamWorkspace";
import SettingsPanel from "./components/SettingsPanel";
import AnalyticsPanel from "./components/AnalyticsPanel";

// Types
import { PlannerPost, BrandDeal, TeamMember, CreatorSettings } from "./types";

import { useAuth } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";

export default function App() {
  const { user, loading, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<string>("dashboard");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Database lists
  const [planner, setPlanner] = useState<PlannerPost[]>([]);
  const [brands, setBrands] = useState<BrandDeal[]>([]);
  const [team, setTeam] = useState<TeamMember[]>([]);
  const [settings, setSettings] = useState<CreatorSettings>({
    niche: "Fashion & Lifestyle",
    instagramHandle: "@alex_vibe_creator",
    assistantTone: "Sophisticated / Professional",
    brandColors: "Amber & Silver Black",
    supabaseConnection: "Active",
    captionPreset: ""
  });

  // Flow context states
  const [aiTopicContext, setAiTopicContext] = useState("");

  // Fetch lists once certified
  useEffect(() => {
    if (user) {
      fetchAllData();
    }
  }, [user]);

  const fetchAllData = async () => {
    try {
      const [plannerRes, crmRes, workspaceRes, settingsRes] = await Promise.all([
        fetch("/api/planner"),
        fetch("/api/crm"),
        fetch("/api/workspace"),
        fetch("/api/settings")
      ]);

      const [plannerData, crmData, workspaceData, settingsData] = await Promise.all([
        plannerRes.json(),
        crmRes.json(),
        workspaceRes.json(),
        settingsRes.json()
      ]);

      setPlanner(plannerData);
      setBrands(crmData);
      setTeam(workspaceData);
      setSettings(settingsData);
    } catch (err) {
      console.error("Could not fetch server information:", err);
    }
  };

  const handleLogout = async () => {
    await logout();
  };


  // API Call bindings
  // 1. Planner handlers
  const handleCreatePost = async (post: Partial<PlannerPost>) => {
    try {
      const response = await fetch("/api/planner", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(post)
      });
      const data = await response.json();
      setPlanner(prev => [...prev, data]);
    } catch (err) {
      console.error("Could not record post draft:", err);
    }
  };

  const handleUpdatePost = async (id: string, postUpdates: Partial<PlannerPost>) => {
    try {
      const response = await fetch(`/api/planner/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(postUpdates)
      });
      const data = await response.json();
      setPlanner(prev => prev.map(item => item.id === id ? data : item));
    } catch (err) {
      console.error("Could not sync post update:", err);
    }
  };

  const handleDeletePost = async (id: string) => {
    try {
      await fetch(`/api/planner/${id}`, { method: "DELETE" });
      setPlanner(prev => prev.filter(item => item.id !== id));
    } catch (err) {
      console.error("Could not delete post draft:", err);
    }
  };

  // 2. CRM brand sponsorship handlers
  const handleCreateDeal = async (deal: Partial<BrandDeal>) => {
    try {
      const response = await fetch("/api/crm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(deal)
      });
      const data = await response.json();
      setBrands(prev => [...prev, data]);
    } catch (err) {
      console.error("Could not capture brand deal profile:", err);
    }
  };

  const handleUpdateDeal = async (id: string, dealUpdates: Partial<BrandDeal>) => {
    try {
      const response = await fetch(`/api/crm/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dealUpdates)
      });
      const data = await response.json();
      setBrands(prev => prev.map(item => item.id === id ? data : item));
    } catch (err) {
      console.error("Could not sync brand update:", err);
    }
  };

  const handleDeleteDeal = async (id: string) => {
    try {
      await fetch(`/api/crm/${id}`, { method: "DELETE" });
      setBrands(prev => prev.filter(item => item.id !== id));
    } catch (err) {
      console.error("Could not delete brand deal:", err);
    }
  };

  // 3. Workspace team members handlers
  const handleAddMember = async (member: Partial<TeamMember>) => {
    try {
      const response = await fetch("/api/workspace", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(member)
      });
      const data = await response.json();
      setTeam(prev => [...prev, data]);
    } catch (err) {
      console.error("Could not authorize team partner:", err);
    }
  };

  const handleDeleteMember = async (id: string) => {
    try {
      await fetch(`/api/workspace/${id}`, { method: "DELETE" });
      setTeam(prev => prev.filter(item => item.id !== id));
    } catch (err) {
      console.error("Could not delete team partner:", err);
    }
  };

  // 4. Matrix Settings handler
  const handleUpdateSettings = async (settingsUpdates: Partial<CreatorSettings>) => {
    try {
      const response = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settingsUpdates)
      });
      const data = await response.json();
      setSettings(data);
    } catch (err) {
      console.error("Could not update global config settings:", err);
    }
  };

  // Quick action: jump from Planner directly into AI Caption Generator
  const navigateToAI = (titleText: string) => {
    setAiTopicContext(titleText);
    setActiveTab("ai-caption");
  };

  // Sidebar item profiles
  const navItems = [
    { id: "dashboard", name: "Dashboard", icon: LayoutDashboard },
    { id: "reels", name: "Reels Studio", icon: Film },
    { id: "planner", name: "Content Planner", icon: Calendar },
    { id: "ai-caption", name: "AI Copywriter", icon: Sparkles },
    { id: "hashtags", name: "AI Hashtags", icon: Hash },
    { id: "audio-align", name: "Sonic Vision Aligner", icon: Headphones },
    { id: "crm", name: "Sponsor Pipeline", icon: Briefcase },
    { id: "team", name: "Team Workspace", icon: Users },
    { id: "analytics", name: "Algorithmic Stats", icon: BarChart3 },
    { id: "settings", name: "Terminal Settings", icon: Sliders },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-[#06080B] flex flex-col items-center justify-center space-y-4">
        <div className="relative flex items-center justify-center">
          <div className="w-12 h-12 rounded-full border-2 border-white/[0.05] border-t-amber-500 animate-spin" />
          <Sparkles className="absolute w-4 h-3.5 text-amber-500 animate-pulse" />
        </div>
        <p className="text-xs font-mono text-neutral-500 tracking-widest uppercase">
          Initializing Aura Platform...
        </p>
      </div>
    );
  }

  if (!user) {
    return <LoginScreen />;
  }

  const ActiveIcon = navItems.find(item => item.id === activeTab)?.icon || LayoutDashboard;

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-[#030407] text-neutral-200 flex select-none overflow-x-hidden relative">

      {/* Extreme liquid glassy visual blob layer */}
      <div className="liquid-ambient-wrapper">
        <div className="liquid-orb-indigo" />
        <div className="liquid-orb-cyan" />
        <div className="liquid-orb-magenta" />
      </div>

      {/* Subtle matrix dots grid backdrop */}
      <div className="absolute inset-0 tech-grid-mesh pointer-events-none opacity-40 z-0" />

      {/* 1. Left Sidebar Navigation (Desktop) */}
<aside className="hidden lg:flex flex-col justify-between w-72 h-screen border-r border-cyan-500/[0.08] bg-black/40 backdrop-blur-3xl sticky top-0 shrink-0 p-5 z-20">

  {/* Top Section */}
  <div className="space-y-8">

    {/* Brand Header */}
    <div className="flex items-center gap-2.5 px-2">
      <div className="relative p-2.5 bg-gradient-to-br from-cyan-400 via-blue-500 to-purple-600 rounded-xl flex items-center justify-center text-white shadow-[0_0_25px_rgba(59,130,246,0.7)] overflow-hidden shrink-0">
        <span className="logo-aura-glow" />
        <span className="logo-shine-overlay" />
        <BrainCircuit className="w-4 h-4 text-white relative z-10" />
      </div>

      <div>
        <span className="text-base font-bold tracking-tight text-white block uppercase">
          AI Command
        </span>

        <span className="text-[9px] text-cyan-400 tracking-[0.25em] font-bold uppercase font-mono block">
          Operations Center
        </span>
      </div>
    </div>

    {/* Creator Snapshot */}
    <div className="mx-2 rounded-2xl border border-cyan-500/10 bg-gradient-to-br from-cyan-500/[0.05] to-transparent p-4 backdrop-blur-xl">

      <div className="grid grid-cols-3 gap-2 text-center">

        <div>
          <p className="text-sm font-bold text-cyan-400">12</p>
          <p className="text-[10px] text-zinc-500 uppercase tracking-wider">
            Workflows
          </p>
        </div>

        <div>
          <p className="text-sm font-bold text-emerald-400">98.4%</p>
          <p className="text-[10px] text-zinc-500 uppercase tracking-wider">
            Success
          </p>
        </div>

        <div>
          <p className="text-sm font-bold text-violet-400">1.2M</p>
          <p className="text-[10px] text-zinc-500 uppercase tracking-wider">
            Ops
          </p>
        </div>

      </div>

    </div>

    {/* Navigation */}
    <nav className="space-y-1">

      {navItems.map((item) => {
        const Icon = item.icon;

        return (
          <button
            key={item.id}
            onClick={() => {
              setActiveTab(item.id);
              setMobileMenuOpen(false);

              if (item.id !== "ai-caption") {
                setAiTopicContext("");
              }
            }}
            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-all duration-200 cursor-pointer ${
              activeTab === item.id
                ? "bg-gradient-to-r from-cyan-400 to-sky-500 text-slate-950 font-semibold shadow-xl shadow-white/10 scale-[1.02] border border-white/40"
                : "text-neutral-400 hover:text-white hover:bg-cyan-500/[0.08]"
            }`}
            
          >
            <span className="flex items-center gap-3">
              <Icon
                className={`w-4 h-4 ${
                  activeTab === item.id
                    ? "text-black"
                    : "text-neutral-500"
                }`}
              />
              {item.name}
            </span>

            {activeTab === item.id && (
              <ChevronRight className="w-3.5 h-3.5 text-black" />
            )}
          </button>
        );
      })}

    </nav>

  </div>

  {/* Bottom User Section */}
  <div className="space-y-4 pt-4 border-t border-cyan-500/20 px-2 bg-white/[0.02] rounded-xl p-3 backdrop-blur-xl">

    <div className="flex items-center gap-3">

      <img
        src={user.avatarUrl}
        alt="Avatar"
        className="w-10 h-10 roundeDashboard.tsxd-full object-cover border border-white/10"
        referrerPolicy="no-referrer"
      />

      <div className="min-w-0">
        <span className="text-xs font-bold text-white block truncate">
          {user.name}
        </span>
        <div className="flex items-center gap-2 mt-1">
          <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></div>

          <span className="text-[10px] text-green-400 uppercase tracking-wider">
            System Online
          </span>
        </div>

        <span className="text-[10px] text-sky-400 font-mono tracking-wider block truncate">
          @
          {settings.instagramHandle
            ? settings.instagramHandle.replace("@", "")
            : "creator"}
        </span>
      </div>

    </div>

    <button
      onClick={handleLogout}
      className="w-full py-2 flex items-center justify-center gap-2 text-xs text-neutral-400 hover:text-red-400 bg-white/[0.02] border border-white/[0.05] rounded-lg transition-all cursor-pointer"
    >
      <LogOut className="w-3.5 h-3.5" />
      Close session
    </button>

  </div>

</aside>

      {/* 2. Main content viewport section */}
      <div className="flex-1 min-w-0 flex flex-col justify-between">
        
        {/* Top Navbar Header (Mobile only, or for notifications) */}
        <header className="flex lg:hidden justify-between items-center px-6 py-4 border-b border-white/[0.06] bg-neutral-950/50 backdrop-blur-md sticky top-0 z-30">
          <div className="flex items-center gap-2.5">
            <div className="relative p-2 bg-gradient-to-br from-sky-400 via-indigo-500 to-pink-500 rounded-lg flex items-center justify-center text-white overflow-hidden shrink-0">
              <span className="logo-aura-glow" />
              <span className="logo-shine-overlay" />
              <Sparkles className="w-4 h-4 text-white relative z-10" />
            </div>
            <span className="text-sm font-bold tracking-tight text-white block uppercase">AURA</span>
          </div>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-1.5 rounded-lg bg-neutral-900 border border-white/10 cursor-pointer text-neutral-300 hover:text-white transition-colors"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </header>

        {/* Mobile Navigation Drawer Overlay */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <>
              {/* Back curtain backdrop screen dim overlay */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.6 }}
                exit={{ opacity: 0 }}
                onClick={() => setMobileMenuOpen(false)}
                className="lg:hidden fixed inset-0 bg-black/80 backdrop-blur-sm z-40 cursor-pointer"
              />

              {/* Slider Drawer gliding in from the exact Right Side */}
              <motion.div
                initial={{ opacity: 0, x: "100%" }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: "100%" }}
                transition={{ type: "spring", damping: 28, stiffness: 240 }}
                className="lg:hidden fixed right-0 top-0 bottom-0 w-[290px] sm:w-[330px] bg-neutral-950 border-l border-white/[0.08] flex flex-col justify-between z-50 shadow-2xl overflow-hidden"
              >
                {/* Pinned top area with close button always locked in view */}
                <div className="flex items-center justify-between px-6 py-5 border-b border-white/[0.06] bg-neutral-900/20 backdrop-blur-md">
                  <div className="flex items-center gap-2.5">
                    <div className="relative p-2 bg-gradient-to-br from-sky-400 via-indigo-500 to-pink-500 rounded-lg flex items-center justify-center text-white overflow-hidden shrink-0">
                      <span className="logo-aura-glow" />
                      <Sparkles className="w-3.5 h-3.5 text-white relative z-10" />
                    </div>
                    <span className="text-sm font-bold tracking-tight text-white uppercase">Aura Studio</span>
                  </div>
                  <button
                    onClick={() => setMobileMenuOpen(false)}
                    className="p-1.5 rounded-lg bg-neutral-900 border border-white/10 hover:border-white/20 cursor-pointer text-neutral-300 hover:text-white transition-all"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Securely scrollable features tray */}
                <div className="flex-1 overflow-y-auto p-6 space-y-6">
                  <nav className="space-y-1.5">
                    {navItems.map((item) => {
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.id}
                          onClick={() => {
                            setActiveTab(item.id);
                            setMobileMenuOpen(false);
                            if (item.id !== "ai-caption") setAiTopicContext("");
                          }}
                          className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                            activeTab === item.id
                              ? "bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold shadow-xl shadow-cyan-500/40 border border-cyan-400/30 font-semibold shadow-xl shadow-white/5"
                              : "text-neutral-400 hover:text-white hover:bg-white/[0.02]"
                          }`}
                        >
                          <Icon className={`w-5 h-5 ${activeTab === item.id ? "text-black" : "text-neutral-500"}`} />
                          {item.name}
                        </button>
                      );
                    })}
                  </nav>
                </div>

                {/* Pinned bottom panel */}
                <div className="p-6 border-t border-white/[0.06] bg-neutral-900/10 space-y-4">
                  <div className="flex items-center gap-3">
                    <img
                      src={user.avatarUrl}
                      alt="Avatar"
                      className="w-10 h-10 rounded-full object-cover border border-white/10"
                      referrerPolicy="no-referrer"
                    />
                    <div>
                      <span className="text-xs font-bold text-white block truncate">{user.name}</span>
                      <span className="text-[10px] text-sky-400 font-mono block truncate">creator account</span>
                    </div>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="w-full py-3 flex items-center justify-center gap-2 text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl cursor-pointer hover:bg-red-500/15 transition-colors"
                  >
                    <LogOut className="w-4 h-4" /> Close session
                  </button>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* View Routing panel content wrapper */}
        <main className="flex-1 p-6 sm:p-8 lg:p-10 max-w-7xl mx-auto w-full relative z-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {activeTab === "dashboard" && (
                <Dashboard 
                  planner={planner} 
                  brands={brands} 
                  team={team} 
                  onNavigate={setActiveTab} 
                />
              )}
              {activeTab === "reels" && (
                <ReelManager />
              )}
              {activeTab === "planner" && (
                <ContentPlanner 
                  posts={planner} 
                  onCreatePost={handleCreatePost} 
                  onUpdatePost={handleUpdatePost} 
                  onDeletePost={handleDeletePost} 
                  onNavigateToAI={navigateToAI}
                />
              )}
              {activeTab === "ai-caption" && (
                <AIAssistants initialTopic={aiTopicContext} />
              )}
              {activeTab === "hashtags" && (
                <HashtagGenerator />
              )}
              {activeTab === "audio-align" && (
                <AISongRecommender />
              )}
              {activeTab === "crm" && (
                <BrandCollaborationCRM 
                  deals={brands} 
                  onCreateDeal={handleCreateDeal} 
                  onUpdateDeal={handleUpdateDeal} 
                  onDeleteDeal={handleDeleteDeal} 
                />
              )}
              {activeTab === "team" && (
                <TeamWorkspace 
                  members={team} 
                  onAddMember={handleAddMember} 
                  onDeleteMember={handleDeleteMember} 
                />
              )}
              {activeTab === "analytics" && (
                <AnalyticsPanel />
              )}
              {activeTab === "settings" && (
                <SettingsPanel 
                  settings={settings} 
                  onUpdateSettings={handleUpdateSettings} 
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Global Footer info line */}
        <footer className="px-8 py-6 border-t border-white/[0.03] text-center text-[11px] text-zinc-500 font-mono flex flex-col sm:flex-row items-center justify-between gap-4 max-w-7xl mx-auto w-full z-10 relative">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 pulsing-signal-ring inline-block" />
            <span>AURA terminal matrix sync • Secured connection verified</span>
          </div>
          <span>Version 1.0.4 • Running on Cloud Run</span>
        </footer>

      </div>
    </div>
  </ProtectedRoute>
  );
}
