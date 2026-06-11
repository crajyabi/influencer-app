import React, { useState, useEffect, useRef } from "react";
import { 
  Film, 
  Video, 
  Plus, 
  Trash2, 
  Edit3, 
  Calendar as CalendarIcon, 
  ChevronLeft, 
  ChevronRight, 
  Sparkles, 
  Upload, 
  Music, 
  TrendingUp, 
  Clock, 
  Heart, 
  Eye, 
  Check, 
  Layers, 
  Activity, 
  AlertCircle,
  X,
  Play,
  FileVideo,
  CheckCircle2,
  Calendar,
  Tag,
  Monitor
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Reel } from "../types";

export default function ReelManager() {
  const [reels, setReels] = useState<Reel[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Filter States
  const [categoryFilter, setCategoryFilter] = useState<string>("All");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [searchTerm, setSearchTerm] = useState("");

  // Year/Month Calendar navigation
  const [currentDate, setCurrentDate] = useState(new Date(2026, 5, 3)); // June 2026 (0-indexed 5)

  // Editor Modal state
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingReel, setEditingReel] = useState<Partial<Reel> | null>(null);

  // Editor Fields
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<Reel["category"]>("Vlog");
  const [status, setStatus] = useState<Reel["status"]>("Draft");
  const [scheduledAt, setScheduledAt] = useState("");
  const [caption, setCaption] = useState("");
  const [hashtags, setHashtags] = useState("");
  const [audioTrack, setAudioTrack] = useState("");
  const [notes, setNotes] = useState("");
  
  // Media asset simulation
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoPreview, setVideoPreview] = useState<string | null>(null);
  const [videoName, setVideoName] = useState("");
  const [videoSize, setVideoSize] = useState("");
  const [videoDuration, setVideoDuration] = useState(15);
  const [aspectRatio, setAspectRatio] = useState<'9:16' | '16:9' | '1:1'>('9:16');
  const [dragActive, setDragActive] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchReels();
  }, []);

  const fetchReels = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/reels");
      if (res.ok) {
        const data = await res.json();
        setReels(data);
      } else {
        setErrorMessage("Failed to pull cinematic reel schedules.");
      }
    } catch (err) {
      console.error(err);
      setErrorMessage("Could not connect to reels database server.");
    } finally {
      setIsLoading(false);
    }
  };

  // Uploader Dropzone handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processVideoFile(file);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processVideoFile(file);
    }
  };

  const processVideoFile = (file: File) => {
    if (!file.type.startsWith("video/") && !file.type.startsWith("image/")) {
      setErrorMessage("Please upload a video file or visual placeholder frame (mp4, mov, webm).");
      return;
    }
    setErrorMessage(null);
    setVideoFile(file);
    setVideoName(file.name);
    // Rough size readout
    const sizeInMB = (file.size / (1024 * 1024)).toFixed(1);
    setVideoSize(`${sizeInMB} MB`);

    const reader = new FileReader();
    reader.onload = (e) => {
      setVideoPreview(e.target?.result as string);
    };
    reader.readAsDataURL(file);
    
    // Auto-fill some fields based on filename
    const cleanTitle = file.name.substring(0, file.name.lastIndexOf('.')) || file.name;
    const formattedTitle = cleanTitle.split('_').join(' ').split('-').join(' ');
    if (!title) {
      setTitle(formattedTitle.charAt(0).toUpperCase() + formattedTitle.slice(1));
    }
    
    // Simulate interactive aspects
    setVideoDuration(Math.floor(Math.random() * 20) + 10); // 10-30s
  };

  const handleOpenNewForm = (defaultDate?: Date) => {
    setEditingReel(null);
    setTitle("");
    setCategory("Vlog");
    setStatus("Draft");
    
    // set date
    const dateToUse = defaultDate || new Date(2026, 5, 3, 12, 0);
    const localISO = new Date(dateToUse.getTime() - dateToUse.getTimezoneOffset() * 60000)
      .toISOString().slice(0, 16);
    setScheduledAt(localISO);
    
    setCaption("");
    setHashtags("");
    setAudioTrack("");
    setNotes("");
    
    // Reset uploader
    setVideoFile(null);
    setVideoPreview(null);
    setVideoName("");
    setVideoSize("");
    setVideoDuration(15);
    setAspectRatio("9:16");
    
    setIsEditorOpen(true);
  };

  const handleOpenEditForm = (reelItem: Reel) => {
    setEditingReel(reelItem);
    setTitle(reelItem.title);
    setCategory(reelItem.category);
    setStatus(reelItem.status);
    
    const dateToUse = new Date(reelItem.scheduledAt);
    const localISO = new Date(dateToUse.getTime() - dateToUse.getTimezoneOffset() * 60000)
      .toISOString().slice(0, 16);
    setScheduledAt(localISO);
    
    setCaption(reelItem.caption);
    setHashtags(reelItem.hashtags);
    setAudioTrack(reelItem.audioTrack || "");
    setNotes(reelItem.notes || "");
    
    // Media previews cached
    setVideoFile(null);
    setVideoPreview(reelItem.videoUrl || null);
    setVideoName(reelItem.videoName || "");
    setVideoSize(reelItem.videoSize || "");
    setVideoDuration(reelItem.videoDuration || 15);
    setAspectRatio(reelItem.aspectRatio || "9:16");
    
    setIsEditorOpen(true);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setErrorMessage("Reel Title is required to draft structural scheduling.");
      return;
    }

    const payload = {
      title,
      category,
      status,
      scheduledAt: new Date(scheduledAt).toISOString(),
      caption,
      hashtags,
      audioTrack: audioTrack || "Original Sound",
      notes,
      videoUrl: videoPreview,
      videoName: videoName || "manual_reel_creation.mp4",
      videoSize: videoSize || "11.2 MB",
      videoDuration,
      aspectRatio
    };

    try {
      let response;
      if (editingReel?.id) {
        response = await fetch(`/api/reels/${editingReel.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
      } else {
        response = await fetch("/api/reels", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
      }

      if (response.ok) {
        setSuccessMessage(editingReel?.id ? "Your Reel was updated successfully!" : "Fantastic! A new Reel Draft was successfully created!");
        setIsEditorOpen(false);
        fetchReels();
        setTimeout(() => setSuccessMessage(null), 3000);
      } else {
        setErrorMessage("An issue occurred with updating the database storage.");
      }
    } catch (err) {
      console.error(err);
      setErrorMessage("Network error trying to process standard Reels transaction.");
    }
  };

  const handleDeleteReel = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm("Are you sure you want to delete this Reel from your queue and workspace?")) {
      return;
    }

    try {
      const res = await fetch(`/api/reels/${id}`, {
        method: "DELETE"
      });
      if (res.ok) {
        setSuccessMessage("Reel successfully dropped.");
        fetchReels();
        setTimeout(() => setSuccessMessage(null), 3000);
      } else {
        setErrorMessage("Could not eliminate reel entry.");
      }
    } catch (err) {
      console.error(err);
      setErrorMessage("A networking issue occurred while writing deletion configurations.");
    }
  };

  const promoteStatus = async (item: Reel, nextStatus: Reel["status"], e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const res = await fetch(`/api/reels/${item.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus })
      });
      if (res.ok) {
        setSuccessMessage(`Reel advanced to status '${nextStatus}'`);
        fetchReels();
        setTimeout(() => setSuccessMessage(null), 3000);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Calendar Engine Helper
  const getDaysInMonth = (year: number, month: number) => {
    const date = new Date(year, month, 1);
    const dayCells = [];

    // Find first day of week (0 is Sun, 1 is Mon...)
    // Adjust Mon to index 0, Sun to index 6
    let initialDayIndex = date.getDay();
    let padOffset = initialDayIndex === 0 ? 6 : initialDayIndex - 1;

    // Previous month spacer days
    const prevDate = new Date(year, month, 0);
    const prevDaysMax = prevDate.getDate();
    for (let i = padOffset - 1; i >= 0; i--) {
      dayCells.push({
        date: new Date(year, month - 1, prevDaysMax - i),
        isCurrentMonth: false,
      });
    }

    // Days in specified target month
    const currentDateCounter = new Date(year, month + 1, 0);
    const currentMonthMax = currentDateCounter.getDate();
    for (let i = 1; i <= currentMonthMax; i++) {
      dayCells.push({
        date: new Date(year, month, i),
        isCurrentMonth: true,
      });
    }

    // Next month suffix trailing pad cells to make full grids (multiples of 7)
    const absoluteGridElements = 42;
    const trailingNeed = absoluteGridElements - dayCells.length;
    for (let i = 1; i <= trailingNeed; i++) {
      dayCells.push({
        date: new Date(year, month + 1, i),
        isCurrentMonth: false,
      });
    }

    return dayCells;
  };

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  // Date comparators
  const areSameDay = (d1: Date, d2: Date) => {
    return (
      d1.getFullYear() === d2.getFullYear() &&
      d1.getMonth() === d2.getMonth() &&
      d1.getDate() === d2.getDate()
    );
  };

  const calendarDays = getDaysInMonth(currentDate.getFullYear(), currentDate.getMonth());

  // Filter & Search Implementation
  const filteredReelsList = reels.filter((item) => {
    const matchesCategory = categoryFilter === "All" || item.category === categoryFilter;
    const matchesStatus = statusFilter === "All" || item.status === statusFilter;
    const matchesSearch = 
      item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.caption.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.hashtags.toLowerCase().includes(searchTerm.toLowerCase());

    return matchesCategory && matchesStatus && matchesSearch;
  });

  // Calculate high-level workspace stats
  const totalDraftsCount = reels.filter(r => r.status === "Draft").length;
  const totalReadyCount = reels.filter(r => r.status === "Ready").length;
  const totalPublishedCount = reels.filter(r => r.status === "Published").length;
  
  const estimatedReach = reels.reduce((acc, curr) => {
    if (curr.status === "Published") {
      return acc + (curr.reelsViews || 0);
    } else {
      return acc + (curr.status === "Ready" ? 5000 : 800); // Simulated potential virality score
    }
  }, 0);

  // Status visual triggers
  const getStatusBadge = (statusVal: Reel["status"]) => {
    switch (statusVal) {
      case "Draft":
        return "text-amber-400 bg-amber-500/10 border-amber-500/20";
      case "Ready":
        return "text-indigo-400 bg-indigo-500/10 border-indigo-500/20";
      case "Published":
        return "text-emerald-400 bg-emerald-500/10 border-emerald-500/20";
      default:
        return "text-neutral-400 bg-neutral-500/10 border-neutral-500/20";
    }
  };

  return (
    <div className="space-y-8 select-none">
      
      {/* Dynamic Floating Toast Alerts */}
      <AnimatePresence>
        {successMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="fixed top-6 right-6 z-50 bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 px-5 py-3 rounded-2xl text-xs font-mono flex items-center gap-3 backdrop-blur-xl shadow-lg shadow-emerald-500/5"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 animate-bounce" />
            <span>{successMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Header with Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 id="reel-manager-header" className="text-2xl font-semibold text-white tracking-tight flex items-center gap-2.5">
            <Film className="text-amber-500 w-6 h-6" /> Reel Vault & Studio
          </h2>
          <p className="text-xs text-neutral-400 mt-1">
            Simulate uploads, organize drafts, categorize cinematic topics, and micro-track delivery statuses inside an elegant interactive content calendar.
          </p>
        </div>

        <button
          onClick={() => handleOpenNewForm()}
          className="flex items-center justify-center gap-2 px-5 py-3 text-xs font-semibold rounded-xl bg-amber-500 text-black hover:bg-amber-400 transition-all shadow-lg hover:scale-[1.02] cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Schedule New Reel
        </button>
      </div>

      {/* ERROR FEEDBACK */}
      {errorMessage && (
        <div className="bg-red-500/10 border border-red-500/20 px-5 py-4 rounded-2xl flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
          <div className="flex-1">
            <h4 className="text-xs font-mono uppercase tracking-widest text-red-300">Workspace Warning</h4>
            <p className="text-xs text-neutral-300 mt-1">{errorMessage}</p>
          </div>
          <button onClick={() => setErrorMessage(null)} className="text-zinc-500 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* METRIC ROW BENTO */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-neutral-900/30 backdrop-blur-xl border border-white/[0.04] p-5 rounded-2xl space-y-2">
          <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Active Reel Drafts</p>
          <div className="flex items-baseline justify-between">
            <h4 className="text-2xl font-semibold text-white font-mono">{totalDraftsCount}</h4>
            <span className="text-[10px] font-mono text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full">DRAFT STATUS</span>
          </div>
        </div>

        <div className="bg-neutral-900/30 backdrop-blur-xl border border-white/[0.04] p-5 rounded-2xl space-y-2">
          <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Awaiting Release</p>
          <div className="flex items-baseline justify-between">
            <h4 className="text-2xl font-semibold text-white font-mono">{totalReadyCount}</h4>
            <span className="text-[10px] font-mono text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded-full">READY TO POST</span>
          </div>
        </div>

        <div className="bg-neutral-900/30 backdrop-blur-xl border border-white/[0.04] p-5 rounded-2xl space-y-2">
          <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Published Clips</p>
          <div className="flex items-baseline justify-between">
            <h4 className="text-2xl font-semibold text-white font-mono">{totalPublishedCount}</h4>
            <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">LIVE FEED</span>
          </div>
        </div>

        <div className="bg-neutral-900/30 backdrop-blur-xl border border-white/[0.04] p-5 rounded-2xl space-y-2">
          <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Implied Campaign Reach</p>
          <div className="flex items-baseline justify-between">
            <h4 className="text-2xl font-semibold text-amber-500 font-mono">{(estimatedReach / 1000).toFixed(1)}k</h4>
            <span className="text-[10px] font-mono text-neutral-400 flex items-center gap-1">
              <Activity className="w-3 h-3 text-red-400 animate-pulse" /> TARGET EST
            </span>
          </div>
        </div>
      </div>

      {/* FILTER & SEARCH UTILITIES CONTROL */}
      <div className="bg-neutral-950/40 border border-white/[0.04] rounded-2xl p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          
          {/* Category Dropdown picker */}
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono text-zinc-500 uppercase">Category:</span>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="bg-black/40 border border-white/10 text-neutral-300 rounded-lg px-2 py-1.5 text-xs focus:outline-none focus:border-amber-500"
            >
              <option value="All">All Categories</option>
              <option value="Comedy">Comedy</option>
              <option value="Fashion">Fashion</option>
              <option value="Education">Education</option>
              <option value="Vlog">Vlog</option>
              <option value="Dance">Dance</option>
              <option value="Travel">Travel</option>
              <option value="Product">Product</option>
              <option value="Lifestyle">Lifestyle</option>
              <option value="Entertainment">Entertainment</option>
              <option value="Other">Other</option>
            </select>
          </div>

          {/* Status filter buttons */}
          <div className="flex items-center gap-1.5 bg-neutral-900/40 p-1 rounded-xl">
            {["All", "Draft", "Ready", "Published"].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1 text-[10px] font-mono rounded-lg transition-all cursor-pointer ${
                  statusFilter === st 
                    ? "bg-amber-500 text-black font-semibold" 
                    : "text-zinc-400 hover:text-white hover:bg-white/[0.03]"
                }`}
              >
                {st}
              </button>
            ))}
          </div>

        </div>

        {/* Text Search element */}
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search captions, tags, sound, titles..."
          className="bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500 w-full md:w-64"
        />
      </div>

      {/* CORE SPLIT SCREEN LAYOUT: 1. INTERACTIVE CONTENT CALENDAR, 2. REEL GRID LIST */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
        
        {/* CALENDAR BLOCK - 7 Columns */}
        <div className="xl:col-span-12 lg:col-span-12 bg-neutral-900/30 border border-white/[0.04] p-6 rounded-2xl space-y-6">
          
          {/* Calendar title and Month control bar */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-white/[0.04] pb-4">
            <div className="flex items-center gap-2">
              <CalendarIcon className="w-5 h-5 text-amber-500" />
              <div>
                <h3 className="text-sm font-semibold text-white">Reel Content Sync Calendar</h3>
                <p className="text-[10px] text-zinc-500 font-mono">Interactive schedule tracker for upcoming social campaigns</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={handlePrevMonth}
                className="p-1 px-2.5 bg-neutral-800 hover:bg-neutral-700 text-white rounded-lg transition-all"
                title="Previous Month"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              
              <span className="text-xs font-mono font-bold text-neutral-100 min-w-[120px] text-center uppercase tracking-widest bg-black/40 px-3 py-1.5 rounded-xl border border-white/[0.04]">
                {currentDate.toLocaleDateString(undefined, { month: "long", year: "numeric" })}
              </span>

              <button
                onClick={handleNextMonth}
                className="p-1 px-2.5 bg-neutral-800 hover:bg-neutral-700 text-white rounded-lg transition-all"
                title="Next Month"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Cal Grid headers to map week days */}
          <div className="grid grid-cols-7 gap-1 bg-black/20 p-1.5 rounded-xl text-center text-[10px] font-mono text-zinc-500 font-bold uppercase tracking-wider">
            <span>Mon</span>
            <span>Tue</span>
            <span>Wed</span>
            <span>Thu</span>
            <span>Fri</span>
            <span>Sat</span>
            <span>Sun</span>
          </div>

          {/* Dynamics Day Box Grid representation */}
          <div className="grid grid-cols-7 gap-2">
            {calendarDays.map((dayObj, index) => {
              const matchedReelsDay = reels.filter((r) => areSameDay(new Date(r.scheduledAt), dayObj.date));
              const isToday = areSameDay(new Date(), dayObj.date);

              return (
                <div
                  key={index}
                  onClick={() => handleOpenNewForm(dayObj.date)}
                  className={`min-h-[105px] border rounded-xl p-2 flex flex-col justify-between transition-all relative overflow-hidden group cursor-pointer ${
                    dayObj.isCurrentMonth
                      ? isToday
                        ? "bg-amber-500/10 border-amber-500/40 shadow-inner"
                        : "bg-black/40 border-white/[0.04] hover:bg-neutral-800/20 hover:border-white/10"
                      : "bg-black/10 border-transparent text-neutral-600 opacity-30 select-none cursor-not-allowed pointer-events-none"
                  }`}
                >
                  {/* Hover visual plus scheduler accent */}
                  {dayObj.isCurrentMonth && (
                    <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity p-0.5 bg-amber-500 rounded text-black text-[9px] font-extrabold">
                      <Plus className="w-2.5 h-2.5" />
                    </div>
                  )}

                  {/* Day Date Marker with Highlight circle */}
                  <div className="flex items-center justify-between">
                    <span className={`text-[10px] font-mono font-bold ${
                      isToday 
                        ? "text-amber-500 px-1.5 py-0.5 rounded bg-amber-500/10" 
                        : "text-neutral-400"
                    }`}>
                      {dayObj.date.getDate()}
                    </span>

                    {/* Quick counting summary if multiple reels exist */}
                    {matchedReelsDay.length > 1 && (
                      <span className="text-[8px] font-mono bg-white/10 text-neutral-300 px-1 rounded">
                        {matchedReelsDay.length} Clips
                      </span>
                    )}
                  </div>

                  {/* Inner Day Reel elements stack list */}
                  <div className="mt-1.5 space-y-1 overflow-y-auto max-h-[70px] scrollbar-none">
                    {matchedReelsDay.map((reelItem) => {
                      // pick color
                      let dotColor = "bg-amber-400";
                      if (reelItem.status === "Ready") dotColor = "bg-indigo-400";
                      if (reelItem.status === "Published") dotColor = "bg-emerald-400";

                      return (
                        <div
                          key={reelItem.id}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenEditForm(reelItem);
                          }}
                          className="text-[9px] font-sans font-medium px-1.5 py-0.5 rounded border border-white/[0.04] bg-neutral-950/60 hover:bg-neutral-900 text-neutral-200 transition-all truncate flex items-center gap-1 cursor-pointer"
                        >
                          <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotColor}`} />
                          <span className="truncate">{reelItem.title}</span>
                        </div>
                      );
                    })}
                  </div>

                </div>
              );
            })}
          </div>

        </div>

        {/* WORKSPACE DETAILED REEL CARDS MANAGER - 12 columns under calendar or inline */}
        <div className="xl:col-span-12 space-y-6">
          <div className="flex h-5 items-center justify-between">
            <h4 className="text-xs font-mono uppercase tracking-widest text-zinc-400 flex items-center gap-2">
              <Layers className="w-3.5 h-3.5 text-zinc-500" />
              <span>Curation Feed Output • {filteredReelsList.length} items matched</span>
            </h4>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredReelsList.map((item) => (
              <motion.div
                key={item.id}
                layoutId={`reel-card-${item.id}`}
                className="bg-neutral-900/30 backdrop-blur-xl border border-white/[0.05] hover:border-white/15 rounded-2xl overflow-hidden shadow-xl flex flex-col justify-between group"
              >
                
                {/* Media frame display */}
                <div className="relative h-48 bg-neutral-950 overflow-hidden flex items-center justify-center">
                  
                  {item.videoUrl ? (
                    <img
                      src={item.videoUrl}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-all duration-[1200ms] brightness-90"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    /* Elegant placeholder if no thumbnail exists */
                    <div className="w-full h-full bg-gradient-to-br from-neutral-950 via-[#0e1117] to-neutral-900 flex flex-col items-center justify-center text-center p-4">
                      <FileVideo className="w-8 h-8 text-neutral-600 animate-pulse mb-1" />
                      <span className="text-[10px] font-mono text-zinc-500">Draft Clip Placeholder</span>
                      <span className="text-[8px] font-mono text-zinc-600 mt-0.5">{item.videoName}</span>
                    </div>
                  )}

                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent" />

                  {/* Top-right Status badge / Content Channels Badge */}
                  <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                    <span className="p-1 px-2 text-[8px] font-mono uppercase font-bold bg-black/70 backdrop-blur-md rounded-lg text-amber-400 border border-amber-500/30">
                      {item.category}
                    </span>
                    <span className={`p-1 px-2 text-[8px] font-mono uppercase font-bold backdrop-blur-md rounded-lg border ${getStatusBadge(item.status)}`}>
                      {item.status}
                    </span>
                  </div>

                  {/* Top-right aspect ratio and size tracking specs */}
                  <div className="absolute top-3 right-3 flex items-center gap-1 bg-black/60 backdrop-blur-md px-1.5 py-0.5 rounded text-[8px] font-mono text-neutral-400 border border-white/[0.05]">
                    <Monitor className="w-2.5 h-2.5" />
                    <span>{item.aspectRatio} • {item.videoSize}</span>
                  </div>

                  {/* Floating duration and Sound overlay */}
                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-[10px] font-mono text-white/95">
                    <span className="flex items-center gap-1 bg-black/50 backdrop-blur px-2 py-0.5 rounded-lg">
                      <Clock className="w-3 h-3 text-amber-500" /> {item.videoDuration}s
                    </span>

                    <span className="flex items-center gap-1 bg-black/50 backdrop-blur px-2 py-0.5 rounded-lg max-w-[150px] truncate">
                      <Music className="w-3 h-3 text-indigo-400" /> {item.audioTrack || "Orig Audio"}
                    </span>
                  </div>

                </div>

                {/* Info Text details */}
                <div className="p-5 space-y-4 flex-1 flex flex-col justify-between">
                  <div className="space-y-2">
                    <h5 className="text-sm font-semibold text-white group-hover:text-amber-400 transition-colors line-clamp-1">{item.title}</h5>
                    
                    {item.caption ? (
                      <div className="bg-black/30 p-2.5 rounded-xl border border-white/[0.02] text-xs text-neutral-300 italic font-serif leading-relaxed line-clamp-3">
                        "{item.caption}"
                      </div>
                    ) : (
                      <span className="text-[10px] text-zinc-500 block italic">Metadata empty. Add aesthetic text block...</span>
                    )}

                    {item.hashtags && (
                      <p className="text-[9px] font-mono text-neutral-500 select-text leading-tight tracking-tight line-clamp-1">
                        {item.hashtags}
                      </p>
                    )}
                  </div>

                  {/* Control / Interactive Workflow Buttons */}
                  <div className="flex items-center justify-between pt-4 border-t border-white/[0.04]">
                    
                    {/* Promoting Triggers */}
                    <div className="flex gap-1.5">
                      {item.status === "Draft" && (
                        <button
                          onClick={(e) => promoteStatus(item, "Ready", e)}
                          className="p-1 px-2.5 text-[9px] font-mono font-bold rounded-lg bg-indigo-500/10 text-indigo-300 hover:bg-indigo-500/25 border border-indigo-500/20 transition-all cursor-pointer"
                        >
                          Mark Ready
                        </button>
                      )}
                      {item.status === "Ready" && (
                        <button
                          onClick={(e) => promoteStatus(item, "Published", e)}
                          className="p-1 px-2.5 text-[9px] font-mono font-bold rounded-lg bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/30 border border-emerald-500/20 transition-all cursor-pointer"
                        >
                          Publish Now
                        </button>
                      )}
                      {item.status === "Published" && (
                        <span className="text-[9px] font-mono text-neutral-500 flex items-center gap-1 bg-white/[0.02] px-2 rounded-lg">
                          <Check className="w-3 h-3 text-emerald-400" /> LIVE ON REELS
                        </span>
                      )}
                    </div>

                    {/* Operational action toggles */}
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleOpenEditForm(item)}
                        className="p-1.5 text-zinc-400 hover:text-white hover:bg-white/[0.03] rounded-lg transition-all cursor-pointer"
                        title="Edit Reel scheduling details"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      
                      <button
                        onClick={(e) => handleDeleteReel(item.id, e)}
                        className="p-1.5 text-zinc-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all cursor-pointer"
                        title="Discard from scheduler catalog"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                  </div>

                </div>

              </motion.div>
            ))}

            {filteredReelsList.length === 0 && (
              <div className="col-span-full py-16 text-center border border-dashed border-white/[0.04] rounded-3xl bg-neutral-900/10">
                <Film className="w-10 h-10 text-neutral-600 mx-auto mb-2" />
                <h4 className="text-zinc-400 text-sm font-semibold font-sans">No matching Reels found</h4>
                <p className="text-[11px] text-zinc-500 max-w-sm mx-auto leading-relaxed mt-1">
                  Try adjusting filters, modifying term queries, or scheduling a brand new video asset on your content planner.
                </p>
                <button
                  onClick={() => handleOpenNewForm()}
                  className="mt-4 px-4 py-2 font-semibold text-xs rounded-xl bg-amber-500 text-black hover:bg-amber-400 cursor-pointer pointer-events-auto"
                >
                  Create New Reel
                </button>
              </div>
            )}
          </div>

        </div>

      </div>

      {/* DETAILED EDITOR MODAL DIALOG DRAWER */}
      <AnimatePresence>
        {isEditorOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsEditorOpen(false)}
              className="absolute inset-0 bg-neutral-950/85 backdrop-blur-md"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="relative w-full max-w-3xl overflow-hidden backdrop-blur-2xl bg-neutral-900/95 border border-white/10 rounded-3xl shadow-2xl p-6 md:p-8 text-left max-h-[92vh] overflow-y-auto"
            >
              
              <button
                onClick={() => setIsEditorOpen(false)}
                className="absolute top-4 right-4 p-2 rounded-xl bg-neutral-800 text-zinc-400 hover:text-white transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-2 mb-6">
                <Video className="w-5 h-5 text-amber-500" />
                <h3 className="text-xl font-semibold text-white">
                  {editingReel ? "Configure Scheduled Reel Asset" : "Compose Strategic Studio Reel"}
                </h3>
              </div>

              <form onSubmit={handleFormSubmit} className="space-y-6">
                
                {/* 2-Column fields */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                  {/* Column Left: Textual details and settings */}
                  <div className="space-y-5">
                    
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest block">Reel Caption Header *</label>
                      <input
                        type="text"
                        required
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="e.g. Linen Overcoats styled 3 ways"
                        className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500 text-xs"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest block">Topic Category</label>
                        <select
                          value={category}
                          onChange={(e) => setCategory(e.target.value as any)}
                          className="w-full px-3 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white focus:outline-none focus:border-amber-500 text-xs"
                        >
                          <option value="Vlog">Vlog</option>
                          <option value="Fashion">Fashion</option>
                          <option value="Comedy">Comedy</option>
                          <option value="Education">Education</option>
                          <option value="Dance">Dance</option>
                          <option value="Travel">Travel</option>
                          <option value="Product">Product</option>
                          <option value="Lifestyle">Lifestyle</option>
                          <option value="Entertainment">Entertainment</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest block">Distribution Status</label>
                        <select
                          value={status}
                          onChange={(e) => setStatus(e.target.value as any)}
                          className="w-full px-3 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white focus:outline-none focus:border-amber-500 text-xs font-mono text-amber-300"
                        >
                          <option value="Draft">Draft (Internal)</option>
                          <option value="Ready">Ready (Queued)</option>
                          <option value="Published">Published (Live)</option>
                        </select>
                      </div>

                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest block">Scheduling Date/Time</label>
                        <input
                          type="datetime-local"
                          required
                          value={scheduledAt}
                          onChange={(e) => setScheduledAt(e.target.value)}
                          className="w-full px-3 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white focus:outline-none focus:border-amber-500 text-xs font-mono"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest block">Audio Track Synchronizer</label>
                        <input
                          type="text"
                          value={audioTrack}
                          onChange={(e) => setAudioTrack(e.target.value)}
                          placeholder="Billie Eilish - Ocean Eyes"
                          className="w-full px-3 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500 text-xs"
                        />
                      </div>

                    </div>

                    {/* Captions textarea */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest block">Cinematic Copy Caption</label>
                      <textarea
                        rows={3}
                        value={caption}
                        onChange={(e) => setCaption(e.target.value)}
                        placeholder="Draft your thoughts or what occurs in this cinematic short clip..."
                        className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500 text-xs leading-relaxed"
                      />
                    </div>

                    {/* Hashtags and creator notes */}
                    <div className="grid grid-cols-2 gap-4">
                      
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest block">Creator Notes</label>
                        <input
                          type="text"
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          placeholder="Add visual directions..."
                          className="w-full px-3 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500 text-xs"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest block">Hashtag Campaign</label>
                        <input
                          type="text"
                          value={hashtags}
                          onChange={(e) => setHashtags(e.target.value)}
                          placeholder="#shorts #foryou #style"
                          className="w-full px-3 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500 text-xs font-mono"
                        />
                      </div>

                    </div>

                  </div>

                  {/* Column Right: Cinematic Drag and Drop Upload Visualizers */}
                  <div className="space-y-5 bg-black/20 p-5 rounded-2xl border border-white/[0.04]">
                    <div className="space-y-2">
                      <label className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest block flex items-center gap-1">
                        <Upload className="w-3.5 h-3.5 text-zinc-500" />
                        <span>High Fidelity Cinematic Upload Asset</span>
                      </label>

                      {!videoPreview ? (
                        <div
                          onDragOver={handleDragOver}
                          onDragLeave={handleDragLeave}
                          onDrop={handleDrop}
                          onClick={() => fileInputRef.current?.click()}
                          className={`border-2 border-dashed rounded-2xl p-8 py-12 text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-2 relative overflow-hidden group ${
                            dragActive
                              ? "border-amber-500 bg-amber-500/5 animate-pulse"
                              : "border-white/10 bg-black/30 hover:bg-neutral-800/10 hover:border-white/20"
                          }`}
                        >
                          <FileVideo className="w-8 h-8 text-neutral-500 group-hover:text-amber-500 group-hover:scale-110 transition-all duration-300" />
                          <div>
                            <p className="text-xs font-semibold text-white">Drag raw footage here</p>
                            <p className="text-[9px] text-zinc-600 mt-0.5">MP4, MOV, WEBM etc.</p>
                          </div>
                          
                          <button
                            type="button"
                            className="mt-2 text-[9px] font-mono uppercase bg-neutral-800 hover:bg-neutral-700 text-zinc-300 px-3 py-1.5 rounded-lg font-bold"
                          >
                            Browse Files
                          </button>
                          
                          <input
                            ref={fileInputRef}
                            type="file"
                            accept="video/*,image/*"
                            className="hidden"
                            onChange={handleFileSelect}
                          />
                        </div>
                      ) : (
                        <div className="space-y-4">
                          <div className="relative rounded-2xl overflow-hidden border border-white/10 bg-black/60 aspect-[9/10] max-h-56 flex items-center justify-center">
                            
                            {/* Base64 mockup image or real video simulation */}
                            {videoPreview.startsWith("data:video/") ? (
                              <video src={videoPreview} className="w-full h-full object-cover" controls muted referrerPolicy="no-referrer" />
                            ) : (
                              <img src={videoPreview} alt="Cinematic reference keyframe" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                            )}

                            <div className="absolute inset-0 bg-neutral-950/70 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                              <button
                                type="button"
                                onClick={() => {
                                  setVideoFile(null);
                                  setVideoPreview(null);
                                  setVideoName("");
                                  setVideoSize("");
                                }}
                                className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white text-xs font-semibold rounded-xl flex items-center gap-1.5"
                              >
                                <Trash2 className="w-4 h-4" /> Remove Media
                              </button>
                            </div>

                            <div className="absolute top-2 left-2 bg-black/65 px-2 py-0.5 rounded text-[8px] font-mono text-amber-400">
                              ACTIVE FOOTAGE ATTACHED
                            </div>
                          </div>

                          {/* Interactive Mock slider properties configuration for uploaded content */}
                          <div className="space-y-3 bg-neutral-950/40 p-4 rounded-xl border border-white/[0.04]">
                            <h6 className="text-[9px] font-mono text-zinc-400 uppercase tracking-widest font-bold">Footage Transcoding Metadata</h6>
                            
                            <div className="grid grid-cols-2 gap-4">
                              <div className="space-y-1">
                                <span className="text-[8px] font-mono text-zinc-500 block">FILE FORMAT NAME</span>
                                <span className="text-[10px] text-zinc-300 font-mono block truncate">{videoName || "transcoded_vlog_clip.mp4"}</span>
                              </div>
                              <div className="space-y-1">
                                <span className="text-[8px] font-mono text-zinc-500 block">FILE SIZE</span>
                                <span className="text-[10px] text-zinc-300 font-mono block">{videoSize || "14.2 MB"}</span>
                              </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4 pt-1">
                              
                              <div className="space-y-1">
                                <label className="text-[8px] font-mono text-zinc-500 block">ASPECT RATIO FORMAT</label>
                                <div className="flex gap-1 mt-0.5">
                                  {['9:16', '16:9', '1:1'].map((ar) => (
                                    <button
                                      type="button"
                                      key={ar}
                                      onClick={() => setAspectRatio(ar as any)}
                                      className={`px-1.5 py-0.5 text-[9px] font-mono rounded ${
                                        aspectRatio === ar ? "bg-amber-500 text-black font-extrabold" : "bg-white/5 text-zinc-400"
                                      }`}
                                    >
                                      {ar}
                                    </button>
                                  ))}
                                </div>
                              </div>

                              <div className="space-y-1">
                                <label className="text-[8px] font-mono text-zinc-500 block flex justify-between">
                                  <span>DURATION</span>
                                  <span className="text-amber-400 font-bold">{videoDuration}s</span>
                                </label>
                                <input
                                  type="range"
                                  min={5}
                                  max={60}
                                  value={videoDuration}
                                  onChange={(e) => setVideoDuration(Number(e.target.value))}
                                  className="w-full accent-amber-500 h-1 bg-neutral-800 rounded-lg cursor-pointer"
                                />
                              </div>

                            </div>
                          </div>
                        </div>
                      )}

                    </div>
                  </div>

                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-white/[0.04]">
                  <button
                    type="button"
                    onClick={() => setIsEditorOpen(false)}
                    className="px-5 py-2.5 text-xs text-neutral-400 hover:text-white rounded-xl transition-all"
                  >
                    Cancel Selection
                  </button>
                  
                  <button
                    type="submit"
                    className="px-6 py-2.5 text-xs font-semibold rounded-xl bg-amber-500 text-black hover:bg-amber-400 transition-all shadow-lg shadow-amber-500/10"
                  >
                    {editingReel ? "Apply Reel Updates" : "Add Reel Draft to Hub"}
                  </button>
                </div>

              </form>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
