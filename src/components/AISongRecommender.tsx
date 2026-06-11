import React, { useState, useEffect, useRef } from "react";
import { 
  Music, 
  Upload, 
  Play, 
  Image as ImageIcon, 
  Sparkles, 
  AlertCircle, 
  Headphones, 
  Copy, 
  Check, 
  Bookmark, 
  BookmarkMinus, 
  TrendingUp, 
  Award, 
  Sliders, 
  Activity, 
  Sun, 
  Compass, 
  RotateCcw,
  CheckCircle2,
  Trash2,
  Heart,
  Palette
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface SongRecommendation {
  title: string;
  artist: string;
  genre: string;
  matchScore: number;
  suggestedOffset: string;
  reason: string;
}

interface TrendingReelsSong {
  title: string;
  artist: string;
  trendStrength: string;
  matchScore: number;
}

interface DetectedFactors {
  mood: string;
  scene: string;
  emotion: string;
  colors: string[];
  weather: string;
  activity: string;
}

interface MusicRecommendationResponse {
  detectedFactors: DetectedFactors;
  songRecommendations: SongRecommendation[];
  trendingReelsSongs: TrendingReelsSong[];
  audioMoodMatchScore: number;
  vibeDescription: string;
  transitionSuggestions: string[];
}

interface SavedSongMatch {
  id: string;
  imagePreview: string | null;
  description: string;
  detectedFactors: DetectedFactors;
  songRecommendations: SongRecommendation[];
  trendingReelsSongs: TrendingReelsSong[];
  audioMoodMatchScore: number;
  vibeDescription: string;
  transitionSuggestions: string[];
  savedAt: string;
}

export default function AISongRecommender() {
  const [activeTab, setActiveTab] = useState<"analyze" | "vault">("analyze");
  
  // Input parameters
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>("");
  const [imageMimeType, setImageMimeType] = useState("image/jpeg");
  const [description, setDescription] = useState("");

  // Running status
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Computed results
  const [analysisResult, setAnalysisResult] = useState<MusicRecommendationResponse | null>(null);

  // Stateful archive curation
  const [savedMatches, setSavedMatches] = useState<SavedSongMatch[]>([]);
  const [isVaultLoading, setIsVaultLoading] = useState(false);

  // File dropzone styles
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchSavedMatches();
  }, []);

  const fetchSavedMatches = async () => {
    setIsVaultLoading(true);
    try {
      const res = await fetch("/api/saved-song-matches");
      if (res.ok) {
        const data = await res.json();
        setSavedMatches(data);
      }
    } catch (err) {
      console.error("Could not fetch cached songs:", err);
    } finally {
      setIsVaultLoading(false);
    }
  };

  // Drag-and-drop mechanics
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
      processFile(file);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const processFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      setErrorMessage("Please drop a valid visual format image file (PNG, JPG, WEBP).");
      return;
    }
    setErrorMessage(null);
    setImageFile(file);
    setImageMimeType(file.type);
    
    const reader = new FileReader();
    reader.onload = (event) => {
      setImagePreview(event.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const clearImage = () => {
    setImageFile(null);
    setImagePreview("");
    setAnalysisResult(null);
    setErrorMessage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleRecommendSongs = async () => {
    if (!imagePreview) {
      setErrorMessage("An uploaded visual reference is required for AI mood extraction.");
      return;
    }

    setIsAnalyzing(true);
    setErrorMessage(null);
    setAnalysisResult(null);

    try {
      const res = await fetch("/api/gemini/music-recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          base64Image: imagePreview,
          mimeType: imageMimeType,
          description: description
        })
      });

      const data = await res.json();
      if (res.ok) {
        setAnalysisResult(data);
      } else {
        setErrorMessage(data.error || "Failed to process visual audio analysis.");
      }
    } catch (err: any) {
      setErrorMessage("Sensor alignment failed to connect: " + err.message);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSaveToVault = async () => {
    if (!analysisResult) return;

    try {
      const response = await fetch("/api/saved-song-matches", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imagePreview: imagePreview || null,
          description: description || "Interactive Creative Alignment",
          detectedFactors: analysisResult.detectedFactors,
          songRecommendations: analysisResult.songRecommendations,
          trendingReelsSongs: analysisResult.trendingReelsSongs,
          audioMoodMatchScore: analysisResult.audioMoodMatchScore,
          vibeDescription: analysisResult.vibeDescription,
          transitionSuggestions: analysisResult.transitionSuggestions
        })
      });

      if (response.ok) {
        setSuccessMessage("Soundtrack recommendation successfully archived in the Vault!");
        fetchSavedMatches();
        setTimeout(() => setSuccessMessage(null), 3000);
      } else {
        setErrorMessage("Failed to write sound config file to DB archive.");
      }
    } catch (err: any) {
      setErrorMessage("Archive storage error: " + err.message);
    }
  };

  const handleDeleteFromVault = async (id: string) => {
    try {
      const res = await fetch(`/api/saved-song-matches/${id}`, {
        method: "DELETE"
      });
      if (res.ok) {
        setSavedMatches(prev => prev.filter(item => item.id !== id));
      }
    } catch (err) {
      console.error("Could not drop match cluster:", err);
    }
  };

  const copyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const getMatchScoreBadgeColor = (score: number) => {
    if (score >= 90) return "text-emerald-400 bg-emerald-500/10 border-emerald-500/20";
    if (score >= 80) return "text-amber-400 bg-amber-500/10 border-amber-500/20";
    return "text-indigo-400 bg-indigo-500/10 border-indigo-500/20";
  };

  return (
    <div className="space-y-8 select-none">
      
      {/* Top Section Headers */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 id="sound-recommender-header" className="text-2xl font-semibold text-white tracking-tight flex items-center gap-2">
            <Headphones className="text-amber-500 w-6 h-6 animate-pulse" /> AI Sonic Vision Aligner
          </h2>
          <p className="text-xs text-neutral-400 mt-1">
            Harness multimodal high-dimensional Gemini Vision models to analyze imagery palettes, weather tones, and emotions to pick perfect Reels background soundtracks.
          </p>
        </div>

        {/* Dynamic feedback messages */}
        <AnimatePresence>
          {successMessage && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 px-4 py-2.5 rounded-xl text-xs font-mono flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              {successMessage}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Tabs configuration */}
      <div className="flex border-b border-white/[0.04] p-1.5 bg-neutral-950/60 rounded-xl backdrop-blur-md max-w-sm">
        <button
          onClick={() => setActiveTab("analyze")}
          className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer ${
            activeTab === "analyze" ? "bg-white text-black shadow" : "text-neutral-400 hover:text-white"
          }`}
        >
          <Compass className="w-4 h-4" /> Aligner Workspace
        </button>
        <button
          onClick={() => {
            setActiveTab("vault");
            fetchSavedMatches();
          }}
          className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center justify-center gap-2 relative cursor-pointer ${
            activeTab === "vault" ? "bg-white text-black shadow" : "text-neutral-400 hover:text-white"
          }`}
        >
          <Heart className="w-4 h-4" /> Audio Curation Vault
          {savedMatches.length > 0 && (
            <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-amber-500 text-[10px] font-bold text-black font-mono">
              {savedMatches.length}
            </span>
          )}
        </button>
      </div>

      {/* Diagnostic view */}
      {errorMessage && (
        <div className="bg-red-500/10 border border-red-500/20 p-4 rounded-xl flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
          <div>
            <h4 className="text-xs font-mono uppercase tracking-widest text-red-300">Acoustic Diagnostic</h4>
            <p className="text-xs text-neutral-300 mt-1">{errorMessage}</p>
          </div>
        </div>
      )}

      {/* Content panes */}
      <AnimatePresence mode="wait">
        {activeTab === "analyze" && (
          <motion.div
            key="analyze-workspace-panel"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
          >
            {/* INPUT CONTROLS - 5 Columns */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-neutral-900/40 backdrop-blur-xl border border-white/[0.06] p-6 rounded-2xl space-y-5">
                
                {/* Upload Section */}
                <div className="space-y-2">
                  <label className="text-[11px] font-mono text-neutral-400 uppercase tracking-widest flex items-center gap-1.5">
                    <ImageIcon className="w-3.5 h-3.5 text-neutral-500" /> Reference Image upload
                  </label>

                  {/* Drag drop slot style container */}
                  {!imagePreview ? (
                    <div
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDrop}
                      onClick={() => fileInputRef.current?.click()}
                      className={`border-2 border-dashed rounded-2xl p-8 py-14 text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-3 relative overflow-hidden group ${
                        dragActive
                          ? "border-amber-500 bg-amber-500/5 animate-pulse"
                          : "border-white/10 bg-black/30 hover:bg-neutral-800/10 hover:border-white/20"
                      }`}
                    >
                      <Upload className="w-9 h-9 text-neutral-500 group-hover:text-amber-500 group-hover:scale-110 transition-all" />
                      <div>
                        <p className="text-xs font-semibold text-white">Drag photoshoot mockup inside</p>
                        <p className="text-[10px] text-zinc-500 mt-1">Accepts PNG, JPG or WEBP formats</p>
                      </div>
                      <button
                        type="button"
                        className="mt-2 px-3 py-1 font-semibold text-[9px] rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-300"
                      >
                        Choose File
                      </button>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleFileSelect}
                        className="hidden"
                      />
                    </div>
                  ) : (
                    /* Image preview is set up, show beautiful placeholder frame */
                    <div className="relative rounded-2xl overflow-hidden border border-white/10 bg-black/50 h-64 flex items-center justify-center group">
                      <img
                        src={imagePreview}
                        alt="Photoshoot reference canvas"
                        className="w-full h-full object-contain max-h-[250px]"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-neutral-950/70 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                        <button
                          type="button"
                          onClick={clearImage}
                          className="px-4 py-2 bg-red-600/90 text-white rounded-xl text-xs font-semibold hover:bg-red-500 transition-all flex items-center gap-1.5 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Remove Image
                        </button>
                      </div>

                      {/* Floating Indicator details */}
                      <div className="absolute top-3 left-3 bg-black/60 border border-white/[0.05] px-2 py-0.5 rounded text-[8px] font-mono text-zinc-400">
                        IMAGE LOADED
                      </div>
                    </div>
                  )}
                </div>

                {/* Additional Campaign Descriptions optional notes */}
                <div className="space-y-2">
                  <label className="text-[11px] font-mono text-neutral-400 uppercase tracking-widest flex justify-between">
                    <span>Campaign Vibe Target / Context</span>
                    <span className="text-zinc-600">Optional</span>
                  </label>
                  <textarea
                    rows={4}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="e.g. Cinematic cozy lo-fi winter vibe, slow focus adjustments, warm light streams, looking for mellow jazz or acoustic tracks..."
                    className="w-full px-4 py-3 rounded-xl bg-black/40 border border-white/10 text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500 text-xs text-neutral-200"
                  />
                </div>

                {/* Trigger recommend block */}
                <button
                  id="sound-recommender-trigger"
                  onClick={handleRecommendSongs}
                  disabled={isAnalyzing || !imagePreview}
                  className={`w-full py-3.5 rounded-xl font-semibold text-xs tracking-widest uppercase transition-all flex items-center justify-center gap-2 cursor-pointer ${
                    isAnalyzing || !imagePreview
                      ? "bg-neutral-900 border border-white/[0.03] text-neutral-500 cursor-not-allowed"
                      : "bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-400 hover:to-yellow-500 text-black shadow-lg shadow-amber-500/10 active:scale-[0.98]"
                  }`}
                >
                  {isAnalyzing ? (
                    <span className="flex items-center gap-2 font-mono">
                      <span className="animate-spin rounded-full h-3.5 w-3.5 border-2 border-neutral-900 border-t-white" />
                      EXTRACTING HIGH-DIMENSIONAL CHROMATIC SOUNDWAVES...
                    </span>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 text-black fill-black" /> CHOOSE HIGHEST ENGAGEMENT SOUNDS
                    </>
                  )}
                </button>

              </div>

              {/* Informational warning */}
              <div className="flex gap-3 p-4 rounded-xl bg-white/[0.01] border border-white/[0.04]">
                <AlertCircle className="w-4 h-4 text-neutral-500 shrink-0 mt-0.5" />
                <p className="text-[10px] text-zinc-500 leading-normal font-mono">
                  The audio discovery algorithm matches core color values, physical weather characteristics, activities, and facial expressions with current microloop music frequencies.
                </p>
              </div>
            </div>

            {/* RESULTS SCREEN - 7 Columns */}
            <div className="lg:col-span-7">
              <div className="bg-neutral-900/30 backdrop-blur-xl border border-white/[0.06] p-6 rounded-2xl min-h-[500px] flex flex-col justify-between">
                
                {isAnalyzing ? (
                  <div className="space-y-6 py-10 animate-pulse">
                    <div className="h-6 bg-white/5 rounded-md w-1/3" />
                    <div className="flex gap-4">
                      <div className="h-20 w-24 bg-white/5 rounded-xl" />
                      <div className="flex-1 space-y-3">
                        <div className="h-4 bg-white/5 rounded-md w-2/3" />
                        <div className="h-4 bg-white/5 rounded-md w-1/2" />
                      </div>
                    </div>
                    <div className="space-y-3 pt-6 border-t border-white/[0.04]">
                      <div className="h-12 bg-white/5 rounded-lg w-full" />
                      <div className="h-12 bg-white/5 rounded-lg w-full" />
                    </div>
                  </div>
                ) : analysisResult ? (
                  <div className="space-y-6">
                    
                    {/* Header Dial section presenting mood match score */}
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-neutral-950/40 p-4 rounded-xl border border-white/[0.04]">
                      <div className="flex items-center gap-3.5">
                        <div className="relative h-14 w-14 flex items-center justify-center shrink-0">
                          <svg className="w-full h-full transform -rotate-90">
                            <circle
                              cx="28"
                              cy="28"
                              r="24"
                              className="stroke-neutral-800"
                              strokeWidth="3.5"
                              fill="transparent"
                            />
                            <circle
                              cx="28"
                              cy="28"
                              r="24"
                              className="stroke-amber-500"
                              strokeWidth="3.5"
                              fill="transparent"
                              strokeDasharray={150}
                              strokeDashoffset={150 - (150 * analysisResult.audioMoodMatchScore) / 100}
                            />
                          </svg>
                          <span className="absolute text-xs font-bold text-white font-mono">{analysisResult.audioMoodMatchScore}%</span>
                        </div>

                        <div>
                          <span className="text-[9px] font-mono text-amber-500 uppercase tracking-widest font-bold">Acoustic Consistency index</span>
                          <h4 className="text-sm font-semibold text-white tracking-tight mt-0.5">{analysisResult.vibeDescription}</h4>
                          <p className="text-[10px] text-zinc-500 font-mono">Multimodal confidence rating for these trend tracks.</p>
                        </div>
                      </div>

                      <button
                        onClick={handleSaveToVault}
                        className="py-2.5 px-4 bg-white/[0.03] border border-white/[0.06] hover:bg-amber-500/10 hover:border-amber-500/30 text-neutral-300 hover:text-amber-300 font-semibold transition-all text-xs rounded-xl flex items-center gap-2 self-stretch sm:self-auto justify-center cursor-pointer"
                      >
                        <Bookmark className="w-4 h-4 text-amber-500" /> Save Curation
                      </button>
                    </div>

                    {/* DETECTED FACTORS GROUP GRID */}
                    <div className="p-4 bg-neutral-950/40 border border-white/[0.03] rounded-xl space-y-3">
                      <h5 className="text-[10px] font-mono font-bold text-zinc-400 tracking-wider flex items-center gap-1.5 uppercase">
                        <Activity className="w-3.5 h-3.5 text-neutral-400" /> Detected Aesthetic Channels
                      </h5>
                      
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                        <div className="bg-white/[0.01] border border-white/[0.03] p-2.5 rounded-lg">
                          <span className="text-[8px] font-mono text-zinc-500 uppercase block">Atmospheric Mood</span>
                          <span className="text-xs text-neutral-200 mt-1 block font-medium capitalize truncate" title={analysisResult.detectedFactors.mood}>
                            {analysisResult.detectedFactors.mood}
                          </span>
                        </div>
                        <div className="bg-white/[0.01] border border-white/[0.03] p-2.5 rounded-lg">
                          <span className="text-[8px] font-mono text-zinc-500 uppercase block">Scene Detail</span>
                          <span className="text-xs text-neutral-200 mt-1 block font-medium capitalize truncate" title={analysisResult.detectedFactors.scene}>
                            {analysisResult.detectedFactors.scene}
                          </span>
                        </div>
                        <div className="bg-white/[0.01] border border-white/[0.03] p-2.5 rounded-lg">
                          <span className="text-[8px] font-mono text-zinc-500 uppercase block">Emotion Implied</span>
                          <span className="text-xs text-neutral-200 mt-1 block font-medium capitalize truncate" title={analysisResult.detectedFactors.emotion}>
                            {analysisResult.detectedFactors.emotion}
                          </span>
                        </div>
                        <div className="bg-white/[0.01] border border-white/[0.03] p-2.5 rounded-lg">
                          <span className="text-[8px] font-mono text-zinc-500 uppercase block">Weather / Light</span>
                          <span className="text-xs text-neutral-200 mt-1 block font-medium capitalize truncate" title={analysisResult.detectedFactors.weather}>
                            {analysisResult.detectedFactors.weather}
                          </span>
                        </div>
                        <div className="bg-white/[0.01] border border-white/[0.03] p-2.5 rounded-lg">
                          <span className="text-[8px] font-mono text-zinc-500 uppercase block">Activity</span>
                          <span className="text-xs text-neutral-200 mt-1 block font-medium capitalize truncate" title={analysisResult.detectedFactors.activity}>
                            {analysisResult.detectedFactors.activity}
                          </span>
                        </div>

                        {/* Colors presentation */}
                        <div className="bg-white/[0.01] border border-white/[0.03] p-2 rounded-lg flex flex-col justify-between">
                          <span className="text-[8px] font-mono text-zinc-500 uppercase block">Detected Colors</span>
                          <div className="flex items-center gap-1.5 mt-1">
                            {analysisResult.detectedFactors.colors.map((color, idx) => (
                              <div
                                key={idx}
                                className="w-5 h-5 rounded-full border border-white/10 relative group"
                                style={{ backgroundColor: color }}
                                title={color}
                              >
                                <span className="absolute bottom-full left-1/2 transform -translate-x-1/2 bg-black text-[8px] px-1 rounded opacity-0 group-hover:opacity-100 transition-opacity font-mono text-white">
                                  {color}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* RECOMMENDED SONGS */}
                    <div className="space-y-3">
                      <div className="flex justify-between items-center text-[10px] font-mono text-zinc-400">
                        <span>RECOMMENDED SOUNDTRACK ALIGNMENTS</span>
                        <span>{analysisResult.songRecommendations.length} potential matches</span>
                      </div>

                      <div className="space-y-3">
                        {analysisResult.songRecommendations.map((song, i) => (
                          <div 
                            key={i} 
                            className="p-4 bg-neutral-950/40 border border-white/[0.03] hover:border-white/[0.08] rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-all hover:scale-[1.005]"
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-lg bg-amber-500/5 border border-amber-500/10 flex items-center justify-center text-amber-500 shrink-0">
                                <Play className="w-4 h-4 text-amber-400 fill-current" />
                              </div>
                              <div>
                                <h6 className="text-xs font-semibold text-white select-text">{song.title}</h6>
                                <p className="text-[10px] text-zinc-400 mt-0.5 select-text">
                                  {song.artist} <span className="text-zinc-600 font-mono">•</span> {song.genre}
                                </p>
                                <p className="text-[10px] text-amber-300/80 italic font-mono mt-1">
                                  "{song.reason}"
                                </p>
                              </div>
                            </div>

                            <div className="flex sm:flex-col items-end gap-3 sm:gap-1.5 w-full sm:w-auto justify-between sm:justify-start border-t sm:border-t-0 border-white/[0.04] pt-2 sm:pt-0">
                              <div className="flex items-center gap-2">
                                <span className="text-[9px] font-mono text-zinc-400 uppercase">Suggested Offset:</span>
                                <span className="text-[10px] font-mono font-bold text-amber-400 bg-amber-500/5 px-2 py-0.5 rounded border border-amber-500/10">
                                  {song.suggestedOffset}
                                </span>
                              </div>

                              <button
                                onClick={() => copyText(`${song.title} - ${song.artist}`, `song-${i}`)}
                                className="text-neutral-500 hover:text-white flex items-center gap-1 text-[10px] cursor-pointer"
                              >
                                {copiedId === `song-${i}` ? (
                                  <span className="text-emerald-400 flex items-center gap-1 font-mono"><Check className="w-3 h-3" /> Copied!</span>
                                ) : (
                                  <span className="flex items-center gap-1 font-mono"><Copy className="w-3 h-3" /> Copy Title</span>
                                )}
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* TRENDING REELS SOUNDS */}
                    <div className="space-y-3">
                      <div className="flex items-center gap-1.5 text-[10px] font-mono text-zinc-400">
                        <TrendingUp className="w-3.5 h-3.5 text-amber-500" />
                        <span>CURRENT ACCELERATING TREND SONGS (REELS ALGORITHMS)</span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {analysisResult.trendingReelsSongs.map((trend, idx) => (
                          <div key={idx} className="p-3 bg-neutral-950/20 border border-white/[0.03] rounded-xl flex items-center justify-between gap-3">
                            <div>
                              <p className="text-xs font-semibold text-white select-text">{trend.title}</p>
                              <p className="text-[10px] text-neutral-400 select-text">{trend.artist}</p>
                              <span className="inline-block mt-1 text-[8px] font-mono uppercase bg-red-500/10 text-red-400 border border-red-500/20 px-1.5 py-0.5 rounded-md font-bold">
                                {trend.trendStrength} Trend
                              </span>
                            </div>
                            <div className="text-right">
                              <span className="text-[9px] text-zinc-500 font-mono uppercase block">Match</span>
                              <span className="text-xs font-mono font-bold text-neutral-100">{trend.matchScore}%</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* transition suggestions */}
                    <div className="p-4 bg-amber-500/5 border border-amber-500/10 rounded-xl space-y-1.5 leading-relaxed text-xs text-amber-100/90">
                      <strong className="font-mono text-[9px] uppercase tracking-wider text-amber-400 block">Cinematic Editing Transitions suggested</strong>
                      <ul className="list-disc list-inside space-y-1 text-zinc-300 text-[11px] font-sans">
                        {analysisResult.transitionSuggestions.map((transition, i) => (
                          <li key={i}>{transition}</li>
                        ))}
                      </ul>
                    </div>

                  </div>
                ) : (
                  <div className="text-center py-24 text-neutral-500 space-y-4">
                    <div className="w-12 h-12 rounded-full bg-white/[0.01] border border-white/[0.05] flex items-center justify-center mx-auto text-neutral-600">
                      <Music className="w-5 h-5" />
                    </div>
                    <div className="max-w-xs mx-auto">
                      <p className="text-sm font-semibold text-neutral-400">Discover Background Audio</p>
                      <p className="text-xs text-neutral-500 mt-1 leading-relaxed">
                        Drag inside high visual media layouts, configure optional vibes, and let Gemini construct acoustic alignments.
                      </p>
                    </div>
                  </div>
                )}

                {/* footer specifications */}
                <div className="pt-4 border-t border-white/[0.04] text-[10px] font-mono text-neutral-500 flex items-center justify-between mt-6">
                  <span>Audiosync Engine: Gemini 1.5/3.5 Vision Pipeline</span>
                  <span>Parameters: Short-form viral matchers</span>
                </div>

              </div>
            </div>

          </motion.div>
        )}

        {/* VAULT SPACE SECTION */}
        {activeTab === "vault" && (
          <motion.div
            key="vault-vault-panel"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-6"
          >
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-base font-semibold text-white flex items-center gap-2">
                  <Heart className="text-amber-500 w-4 h-4 fill-amber-500" /> Preserved Audio Soundscapes
                </h3>
                <p className="text-xs text-neutral-400">Recall custom curated video soundtracks and cross-fade parameters instantly.</p>
              </div>
              <span className="text-xs font-mono font-bold bg-neutral-900 border border-white/[0.04] px-3 py-1 rounded-full text-zinc-400">
                {savedMatches.length} soundtracks archived
              </span>
            </div>

            {isVaultLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[1, 2].map((k) => (
                  <div key={k} className="bg-neutral-900/30 border border-white/[0.04] p-5 rounded-2xl space-y-3 animate-pulse">
                    <div className="h-4 bg-white/5 rounded-md w-1/3" />
                    <div className="h-20 bg-white/5 rounded-md w-full" />
                    <div className="h-4 bg-white/5 rounded-md w-1/2" />
                  </div>
                ))}
              </div>
            ) : savedMatches.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {savedMatches.map((saved) => (
                  <motion.div
                    key={saved.id}
                    layoutId={`vault-song-${saved.id}`}
                    className="bg-neutral-950/40 border border-white/[0.05] hover:border-white/12 p-5 rounded-2xl flex flex-col justify-between space-y-4 transition-all"
                  >
                    <div className="space-y-3">
                      
                      {/* Image Preview slot */}
                      {saved.imagePreview && (
                        <div className="h-24 w-full rounded-xl overflow-hidden border border-white/[0.04] shadow-inner mb-1 relative">
                          <img 
                            src={saved.imagePreview} 
                            alt="Mock preview" 
                            className="w-full h-full object-cover brightness-[0.70]"
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute top-2 left-2 bg-black/60 border border-white/5 px-2 py-0.5 rounded text-[8px] font-mono text-amber-400 tracking-wider font-bold">
                            {saved.vibeDescription}
                          </div>
                        </div>
                      )}

                      <div className="flex justify-between items-start gap-1">
                        <div>
                          <span className="text-[10px] uppercase font-mono text-zinc-500 block">Context description</span>
                          <p className="text-xs text-neutral-300 font-semibold line-clamp-2 italic mt-1 font-sans">
                            "{saved.description}"
                          </p>
                        </div>

                        <button
                          onClick={() => handleDeleteFromVault(saved.id)}
                          className="p-1.5 text-neutral-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all cursor-pointer"
                          title="Delete soundtrack"
                        >
                          <BookmarkMinus className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Display factors tags */}
                      <div className="flex flex-wrap gap-1.5 pt-1.5 border-t border-white/[0.03]">
                        <span className="text-[9px] font-mono bg-indigo-500/5 text-indigo-400 border border-indigo-500/10 px-1.5 py-0.5 rounded">
                          {saved.detectedFactors.mood}
                        </span>
                        <span className="text-[9px] font-mono bg-emerald-500/5 text-emerald-400 border border-emerald-500/10 px-1.5 py-0.5 rounded">
                          {saved.detectedFactors.activity}
                        </span>
                        <span className="text-[9px] font-mono bg-purple-500/5 text-purple-400 border border-purple-500/10 px-1.5 py-0.5 rounded">
                          {saved.detectedFactors.emotion}
                        </span>
                      </div>

                      {/* Recommended Songs Block inside Vault Item */}
                      <div className="space-y-2 border-t border-white/[0.03] pt-3">
                        <span className="text-[8px] font-mono text-neutral-500 uppercase tracking-wider block">Soundtrack recommendations:</span>
                        
                        <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
                          {saved.songRecommendations.map((song, i) => (
                            <div key={i} className="p-2 bg-white/[0.01] border border-white/[0.03] rounded-lg">
                              <div className="flex justify-between items-start">
                                <div>
                                  <p className="text-[11px] font-bold text-white select-text">{song.title}</p>
                                  <p className="text-[9px] text-zinc-400 select-text">{song.artist}</p>
                                </div>
                                <span className="text-[9px] font-mono text-amber-400 bg-amber-500/5 px-1.5 rounded">
                                  {song.suggestedOffset}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>

                      </div>

                    </div>

                    <button
                      onClick={() => {
                        const totalSongsText = saved.songRecommendations.map(s => `${s.title} by ${s.artist} (offset: ${s.suggestedOffset})`).join("\n");
                        copyText(totalSongsText, saved.id);
                      }}
                      className="w-full py-2 bg-white/[0.02] border border-white/[0.05] hover:bg-white text-neutral-400 hover:text-black font-semibold text-xs transition-all rounded-xl flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {copiedId === saved.id ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-500" /> Copied Track List
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" /> Copy Entire Audio Pack
                        </>
                      )}
                    </button>

                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="border border-dashed border-white/[0.05] p-16 rounded-2xl text-center space-y-3 bg-neutral-900/10 max-w-lg mx-auto">
                <Music className="w-10 h-10 text-neutral-600 mx-auto" />
                <p className="text-neutral-400 text-sm font-semibold">Vault is Silent</p>
                <p className="text-xs text-neutral-500 leading-relaxed">
                  Go to the **Aligner Workspace**, configure visual imagery, extract acoustic recommendations, and save your favourite mixes to record them safely here.
                </p>
              </div>
            )}

          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
