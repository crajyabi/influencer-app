import React, { useState, useEffect, useRef } from "react";
import { 
  Sparkles, 
  Copy, 
  Check, 
  Hash, 
  Bookmark, 
  BookmarkMinus, 
  AlertCircle, 
  UploadCloud, 
  Trash2, 
  Image as ImageIcon, 
  TrendingUp, 
  Award, 
  Cpu, 
  FileText, 
  Layers, 
  Sliders, 
  Flame, 
  CheckCircle2, 
  HelpCircle,
  Eye
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface SavedHashtagCluster {
  id: string;
  sourceContext: string;
  imageAttached?: string | null;
  tagsByCategory: {
    niche: string[];
    highVolume: string[];
    community: string[];
    aesthetic: string[];
  };
  viralScore: number;
  viralInsights: string;
  savedAt: string;
}

interface HashtagsResponse {
  captionAnalysis: string;
  imageAnalysis: string;
  nicheTags: string[];
  highVolumeTags: string[];
  communityTags: string[];
  aestheticTags: string[];
  viralScore: number;
  viralInsights: string;
}

export default function HashtagGenerator() {
  const [activeTab, setActiveTab] = useState<"workspace" | "saved">("workspace");
  
  // Inputs
  const [captionText, setCaptionText] = useState("");
  const [base64Image, setBase64Image] = useState<string | null>(null);
  const [imageMimeType, setImageMimeType] = useState("image/jpeg");
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [tagCount, setTagCount] = useState(20);

  // States
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Outputs
  const [analysisResult, setAnalysisResult] = useState<HashtagsResponse | null>(null);

  // Database Curation
  const [savedClusters, setSavedClusters] = useState<SavedHashtagCluster[]>([]);
  const [isSavedLoading, setIsSavedLoading] = useState(false);

  // UI Drag / Drop
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchSavedClusters();
  }, []);

  const fetchSavedClusters = async () => {
    setIsSavedLoading(true);
    try {
      const res = await fetch("/api/saved-hashtags");
      const data = await res.json();
      setSavedClusters(data);
    } catch (err) {
      console.error("Could not fetch saved hashtag clusters:", err);
    } finally {
      setIsSavedLoading(false);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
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
      setErrorMessage("Please supply a valid image file format (PNG, JPG, WEBP).");
      return;
    }
    setErrorMessage(null);
    const reader = new FileReader();
    reader.onload = (event) => {
      const base64Str = event.target?.result as string;
      setImagePreview(base64Str);
      setBase64Image(base64Str);
      setImageMimeType(file.type);
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = () => {
    setImagePreview(null);
    setBase64Image(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleAnalyzeAndGenerate = async () => {
    if (!captionText.trim() && !base64Image) {
      setErrorMessage("Please input sample caption text or drag in an image file to analyze.");
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);
    setAnalysisResult(null);

    try {
      const res = await fetch("/api/gemini/generate-viral-hashtags", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          captionText,
          base64Image,
          mimeType: imageMimeType,
          count: tagCount
        })
      });

      const data = await res.json();
      if (res.ok) {
        setAnalysisResult(data);
      } else {
        setErrorMessage(data.error || "Failed to process viral algorithm mapping.");
      }
    } catch (err: any) {
      setErrorMessage("Network error connecting to Gemini growth agent: " + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveCluster = async () => {
    if (!analysisResult) return;

    try {
      const response = await fetch("/api/saved-hashtags", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sourceContext: captionText || "Visual Image Cluster Analysis",
          imageAttached: imagePreview || null,
          tagsByCategory: {
            niche: analysisResult.nicheTags,
            highVolume: analysisResult.highVolumeTags,
            community: analysisResult.communityTags,
            aesthetic: analysisResult.aestheticTags
          },
          viralScore: analysisResult.viralScore,
          viralInsights: analysisResult.viralInsights
        })
      });

      if (response.ok) {
        setSuccessMessage("Hashtag cluster saved successfully to persistent archives!");
        fetchSavedClusters();
        setTimeout(() => setSuccessMessage(null), 3000);
      } else {
        setErrorMessage("Failed to persist creative hashtag cluster in DB.");
      }
    } catch (err: any) {
      setErrorMessage("Database write error: " + err.message);
    }
  };

  const handleDeleteCluster = async (id: string) => {
    try {
      const response = await fetch(`/api/saved-hashtags/${id}`, {
        method: "DELETE"
      });
      if (response.ok) {
        setSavedClusters(prev => prev.filter(item => item.id !== id));
      }
    } catch (err: any) {
      console.error("Could not delete saved cluster:", err);
    }
  };

  const handleCopyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleCopyAllTags = (tags: string[], id: string) => {
    const textToCopy = tags.join(" ");
    handleCopyText(textToCopy, id);
  };

  const getCombinedAllTags = (result: HashtagsResponse) => {
    return [
      ...result.nicheTags,
      ...result.highVolumeTags,
      ...result.communityTags,
      ...result.aestheticTags
    ];
  };

  const getViralScoreColor = (score: number) => {
    if (score >= 90) return "text-emerald-400 border-emerald-500/30 bg-emerald-500/5";
    if (score >= 75) return "text-amber-400 border-amber-500/30 bg-amber-500/5";
    return "text-indigo-400 border-indigo-500/30 bg-indigo-500/5";
  };

  return (
    <div className="space-y-8 select-none">
      {/* Header Profile section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 id="hasher-title" className="text-2xl font-semibold text-white tracking-tight flex items-center gap-2">
            <Hash className="text-amber-500 w-6 h-6 animate-pulse" /> AI Hashtag Growth Index
          </h2>
          <p className="text-xs text-neutral-400 mt-1">
            Conduct multimodal hashtag optimization. Leverage Gemini to evaluate virality scores, dissect visual tones, and construct categorized tag packages.
          </p>
        </div>

        {/* Success toast overlay */}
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

      {/* Segment switcher */}
      <div className="flex border-b border-white/[0.04] p-1.5 bg-neutral-950/60 rounded-xl backdrop-blur-md max-w-sm">
        <button
          onClick={() => setActiveTab("workspace")}
          className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer ${
            activeTab === "workspace" ? "bg-white text-black shadow" : "text-neutral-400 hover:text-white"
          }`}
        >
          <Cpu className="w-4 h-4" /> Hasher Workspace
        </button>
        <button
          onClick={() => {
            setActiveTab("saved");
            fetchSavedClusters();
          }}
          className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all flex items-center justify-center gap-2 relative cursor-pointer ${
            activeTab === "saved" ? "bg-white text-black shadow" : "text-neutral-400 hover:text-white"
          }`}
        >
          <Bookmark className="w-4 h-4" /> Saved Clusters
          {savedClusters.length > 0 && (
            <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-amber-500 text-[10px] font-bold text-black font-mono">
              {savedClusters.length}
            </span>
          )}
        </button>
      </div>

      {/* Error layout */}
      {errorMessage && (
        <div className="bg-red-500/10 border border-red-500/20 p-4 rounded-xl flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
          <div>
            <h4 className="text-xs font-mono uppercase tracking-widest text-red-300">Workspace Diagnostic</h4>
            <p className="text-xs text-neutral-300 mt-1">{errorMessage}</p>
          </div>
        </div>
      )}

      {/* Main workspaces */}
      <AnimatePresence mode="wait">
        {activeTab === "workspace" && (
          <motion.div
            key="workspace-panel"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
          >
            {/* INPUT PANEL - 5 Columns */}
            <div className="lg:col-span-5 space-y-6">
              
              {/* Media drag drop target container */}
              <div className="space-y-2">
                <label className="text-[11px] font-mono text-neutral-400 uppercase tracking-widest flex items-center gap-2">
                  <ImageIcon className="w-3.5 h-3.5 text-neutral-500" /> Upload Image source File
                </label>

                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  className={`relative border-2 border-dashed rounded-2xl p-6 transition-all duration-300 flex flex-col items-center justify-center text-center group ${
                    isDragOver 
                      ? "border-amber-500 bg-amber-500/10" 
                      : imagePreview 
                        ? "border-white/10 bg-neutral-900/60" 
                        : "border-white/[0.06] hover:border-white/15 bg-neutral-900/20"
                  }`}
                >
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileSelect}
                    accept="image/*"
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-15"
                    title="Upload visual context image"
                  />

                  {imagePreview ? (
                    <div className="space-y-4 w-full relative z-20">
                      <div className="relative mx-auto w-36 h-36 rounded-xl overflow-hidden border border-white/10 shadow-lg group-hover:scale-[1.02] transition-transform">
                        <img 
                          src={imagePreview} 
                          alt="Post mockup" 
                          className="w-full h-full object-cover" 
                          referrerPolicy="no-referrer"
                        />
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRemoveImage();
                          }}
                          className="absolute top-1.5 right-1.5 p-1 bg-black/60 hover:bg-red-500 text-white rounded-full transition-colors cursor-pointer"
                          title="Remove image"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div>
                        <p className="text-xs text-neutral-300 font-semibold select-text">Image Loaded</p>
                        <p className="text-[10px] text-zinc-500 font-mono mt-0.5">Multimodal analysis will map textures, colors, and subject matter</p>
                      </div>
                    </div>
                  ) : (
                    <div className="py-4 space-y-3 pointer-events-none">
                      <div className="p-3 bg-white/[0.02] border border-white/[0.05] rounded-xl inline-block group-hover:scale-110 transition-transform">
                        <UploadCloud className="w-6 h-6 text-neutral-400 group-hover:text-amber-500 transition-colors" />
                      </div>
                      <div>
                        <p className="text-xs text-neutral-300 font-semibold">Drop draft post mockup here</p>
                        <p className="text-[10px] text-zinc-500 mt-1">or browse in library (PNG, JPG, WEBP)</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Caption or brief context */}
              <div className="space-y-2">
                <label className="text-[11px] font-mono text-neutral-400 uppercase tracking-widest flex justify-between">
                  <span>POST CAPTION OR SEMANTIC BRIEF</span>
                  <span className={captionText.length > 0 ? "text-amber-400 font-mono" : "text-neutral-600 font-mono"}>{captionText.length} chars</span>
                </label>
                <textarea
                  rows={5}
                  value={captionText}
                  onChange={(e) => setCaptionText(e.target.value)}
                  placeholder="Insert your video description, draft caption lines, or brand core focus tags..."
                  className="w-full px-4 py-3 rounded-xl bg-black/40 border border-white/10 text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500 text-sm focus:ring-1 focus:ring-amber-500/30 transition-all font-sans"
                />
              </div>

              {/* Count parameter sliders */}
              <div className="space-y-3 bg-neutral-900/30 border border-white/[0.05] p-4 rounded-xl">
                <div className="flex justify-between items-center text-xs font-mono">
                  <label className="text-neutral-400 uppercase tracking-widest">TAG QUANTITY FOCUS</label>
                  <span className="text-amber-500 font-bold">{tagCount} target tags</span>
                </div>
                <input
                  type="range"
                  min="8"
                  max="35"
                  value={tagCount}
                  onChange={(e) => setTagCount(Number(e.target.value))}
                  className="w-full h-1 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
                  title="Target hashtag count"
                />
                <div className="flex justify-between text-[9px] text-zinc-500 font-mono">
                  <span>8 Minimalist</span>
                  <span>20 Optimized</span>
                  <span>35 Saturated</span>
                </div>
              </div>

              {/* Fire prompt button */}
              <button
                id="generate-viral-btn"
                onClick={handleAnalyzeAndGenerate}
                disabled={isLoading || (!captionText.trim() && !base64Image)}
                className={`w-full py-3 rounded-xl font-semibold text-xs tracking-widest uppercase transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  isLoading || (!captionText.trim() && !base64Image)
                    ? "bg-neutral-900 border border-white/[0.03] text-neutral-500 cursor-not-allowed"
                    : "bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-400 hover:to-yellow-500 text-black shadow-lg shadow-amber-500/10 active:scale-[0.98]"
                }`}
              >
                {isLoading ? (
                  <span className="flex items-center gap-2 font-mono">
                    <span className="animate-spin rounded-full h-3.5 w-3.5 border-2 border-neutral-900 border-t-white" />
                    COMPILING INSTAGRAM VIRAL ALGORITHMS...
                  </span>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-black fill-black" /> CALCULATE GROWTH FACTORS
                  </>
                )}
              </button>

            </div>

            {/* RESPONSE ANALYSIS SUITE - 7 Columns */}
            <div className="lg:col-span-7 space-y-6">
              <div className="bg-neutral-900/30 backdrop-blur-xl border border-white/[0.06] p-6 rounded-2xl min-h-[500px] flex flex-col justify-between">
                
                {isLoading ? (
                  <div className="space-y-6 py-12 animate-pulse">
                    <div className="h-6 bg-white/5 rounded-md w-1/4" />
                    <div className="flex gap-4">
                      <div className="h-24 w-24 bg-white/5 rounded-full" />
                      <div className="flex-1 space-y-3">
                        <div className="h-4 bg-white/5 rounded-md w-3/4" />
                        <div className="h-4 bg-white/5 rounded-md w-full" />
                      </div>
                    </div>
                    <div className="space-y-3 py-4 border-t border-white/[0.05]">
                      <div className="h-10 bg-white/5 rounded-lg w-full" />
                      <div className="h-10 bg-white/5 rounded-lg w-full" />
                    </div>
                  </div>
                ) : analysisResult ? (
                  <div className="space-y-6">
                    
                    {/* Top Stats Banner: Viral Indicator Dial */}
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 bg-neutral-950/40 p-4 rounded-xl border border-white/[0.04]">
                      <div className="flex items-center gap-4">
                        {/* Circular progress loader style score representation */}
                        <div className="relative h-16 w-16 flex items-center justify-center shrink-0">
                          <svg className="w-full h-full transform -rotate-90">
                            <circle
                              cx="32"
                              cy="32"
                              r="28"
                              className="stroke-neutral-800"
                              strokeWidth="4"
                              fill="transparent"
                            />
                            <circle
                              cx="32"
                              cy="32"
                              r="28"
                              className="stroke-amber-500"
                              strokeWidth="4"
                              fill="transparent"
                              strokeDasharray={175}
                              strokeDashoffset={175 - (175 * analysisResult.viralScore) / 100}
                            />
                          </svg>
                          <span className="absolute text-sm font-extrabold text-white font-mono">{analysisResult.viralScore}%</span>
                        </div>

                        <div>
                          <span className="text-[10px] font-mono text-amber-500 uppercase tracking-widest font-bold flex items-center gap-1">
                            <Flame className="w-3.5 h-3.5 fill-current animate-bounce" /> VIRAL PROBABILITY SCORE
                          </span>
                          <h4 className="text-sm font-semibold text-white tracking-tight mt-0.5">Optimized Feed Performance Grade</h4>
                          <p className="text-[10px] text-zinc-400 font-mono mt-0.5">Algorithm computed based on keyword matching & visual contrast levels.</p>
                        </div>
                      </div>

                      {/* Quick Curation controls */}
                      <button
                        onClick={handleSaveCluster}
                        className="py-2.5 px-4 bg-white/[0.03] border border-white/[0.06] hover:bg-amber-500/10 hover:border-amber-500/30 text-neutral-300 hover:text-amber-300 font-semibold transition-all text-xs rounded-xl flex items-center gap-2 self-stretch sm:self-auto justify-center cursor-pointer"
                      >
                        <Bookmark className="w-4 h-4 text-amber-500" /> Archive Cluster
                      </button>
                    </div>

                    {/* Insights Block */}
                    <div className="space-y-3 grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Left: Growth leverages / Text Analysis */}
                      <div className="p-4 bg-neutral-950/20 border border-white/[0.04] rounded-xl space-y-1">
                        <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest font-extrabold flex items-center gap-1">
                          <FileText className="w-3 h-3 text-neutral-400" /> Text Growth Leverage
                        </span>
                        <p className="text-xs text-neutral-300 leading-relaxed font-sans mt-1.5">{analysisResult.captionAnalysis}</p>
                      </div>

                      {/* Right: Vision Eye Extraction */}
                      <div className="p-4 bg-neutral-950/20 border border-white/[0.04] rounded-xl space-y-1">
                        <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest font-extrabold flex items-center gap-1">
                          <Eye className="w-3 h-3 text-neutral-400" /> Vision Eye Analysis
                        </span>
                        <p className="text-xs text-neutral-300 leading-relaxed font-sans mt-1.5">{analysisResult.imageAnalysis}</p>
                      </div>
                    </div>

                    {/* Viral insights bullet */}
                    <div className="p-3.5 bg-amber-500/5 border border-amber-500/10 rounded-xl leading-relaxed text-xs text-amber-100/90 flex items-start gap-2">
                      <Award className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                      <div>
                        <strong className="font-mono text-[9px] uppercase tracking-wider text-amber-400 block mb-0.5">Tactical Algorithm Insights</strong>
                        {analysisResult.viralInsights}
                      </div>
                    </div>

                    {/* CATEGORIZED HASHTAGS MAIN RESULTS VIEW */}
                    <div className="space-y-4">
                      
                      <div className="flex justify-between items-center text-[10px] font-mono text-zinc-500 tracking-wider">
                        <span>COMPILED GRID BREAKDOWN</span>
                        <button
                          onClick={() => handleCopyAllTags(getCombinedAllTags(analysisResult), "combined")}
                          className="text-amber-500 hover:text-amber-400 flex items-center gap-1 cursor-pointer"
                        >
                          {copiedId === "combined" ? (
                            <span className="text-emerald-400 flex items-center gap-1 font-bold">
                              <Check className="w-3.5 h-3.5" /> Copied all {getCombinedAllTags(analysisResult).length} tags!
                            </span>
                          ) : (
                            <span className="flex items-center gap-1"><Copy className="w-3.5 h-3.5" /> Copy Entire Package</span>
                          )}
                        </button>
                      </div>

                      {/* 4 Cards representation of hashtags categorized */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        
                        {/* 1. Niche tags */}
                        <div className="p-4 bg-neutral-950/50 border border-white/[0.03] hover:border-white/[0.08] rounded-xl space-y-2.5 transition-colors">
                          <div className="flex justify-between items-center">
                            <span className="text-[10px] font-mono text-indigo-400 uppercase tracking-widest font-extrabold flex items-center gap-1.5">
                              <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" /> Niche Specific
                            </span>
                            <button
                              onClick={() => handleCopyAllTags(analysisResult.nicheTags, "niche")}
                              className="text-neutral-500 hover:text-neutral-300 p-0.5 cursor-pointer"
                              title="Copy niche tags"
                            >
                              {copiedId === "niche" ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                            </button>
                          </div>
                          
                          <div className="flex flex-wrap gap-1.5">
                            {analysisResult.nicheTags.map((tag, i) => (
                              <span key={i} className="text-[10px] font-mono text-zinc-400 bg-white/[0.01] border border-white/[0.03] px-2 py-0.5 rounded-md hover:text-white transition-colors">
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>

                        {/* 2. High volume */}
                        <div className="p-4 bg-neutral-950/50 border border-white/[0.03] hover:border-white/[0.08] rounded-xl space-y-2.5 transition-colors">
                          <div className="flex justify-between items-center">
                            <span className="text-[10px] font-mono text-amber-400 uppercase tracking-widest font-extrabold flex items-center gap-1.5">
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" /> Trending / Broad
                            </span>
                            <button
                              onClick={() => handleCopyAllTags(analysisResult.highVolumeTags, "highVolume")}
                              className="text-neutral-500 hover:text-neutral-300 p-0.5 cursor-pointer"
                              title="Copy general tags"
                            >
                              {copiedId === "highVolume" ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                            </button>
                          </div>
                          
                          <div className="flex flex-wrap gap-1.5">
                            {analysisResult.highVolumeTags.map((tag, i) => (
                              <span key={i} className="text-[10px] font-mono text-zinc-400 bg-white/[0.01] border border-white/[0.03] px-2 py-0.5 rounded-md hover:text-white transition-colors">
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>

                        {/* 3. Community based */}
                        <div className="p-4 bg-neutral-950/50 border border-white/[0.03] hover:border-white/[0.08] rounded-xl space-y-2.5 transition-colors">
                          <div className="flex justify-between items-center">
                            <span className="text-[10px] font-mono text-teal-400 uppercase tracking-widest font-extrabold flex items-center gap-1.5">
                              <span className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-pulse" /> Community Reach
                            </span>
                            <button
                              onClick={() => handleCopyAllTags(analysisResult.communityTags, "community")}
                              className="text-neutral-500 hover:text-neutral-300 p-0.5 cursor-pointer"
                              title="Copy community tags"
                            >
                              {copiedId === "community" ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                            </button>
                          </div>
                          
                          <div className="flex flex-wrap gap-1.5">
                            {analysisResult.communityTags.map((tag, i) => (
                              <span key={i} className="text-[10px] font-mono text-zinc-400 bg-white/[0.01] border border-white/[0.03] px-2 py-0.5 rounded-md hover:text-white transition-colors">
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>

                        {/* 4. Aesthetic mood */}
                        <div className="p-4 bg-neutral-950/50 border border-white/[0.03] hover:border-white/[0.08] rounded-xl space-y-2.5 transition-colors">
                          <div className="flex justify-between items-center">
                            <span className="text-[10px] font-mono text-purple-400 uppercase tracking-widest font-extrabold flex items-center gap-1.5">
                              <span className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-pulse" /> Sensory Mood
                            </span>
                            <button
                              onClick={() => handleCopyAllTags(analysisResult.aestheticTags, "aesthetic")}
                              className="text-neutral-500 hover:text-neutral-300 p-0.5 cursor-pointer"
                              title="Copy mood tags"
                            >
                              {copiedId === "aesthetic" ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                            </button>
                          </div>
                          
                          <div className="flex flex-wrap gap-1.5">
                            {analysisResult.aestheticTags.map((tag, i) => (
                              <span key={i} className="text-[10px] font-mono text-zinc-400 bg-white/[0.01] border border-white/[0.03] px-2 py-0.5 rounded-md hover:text-white transition-colors">
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>

                      </div>

                    </div>

                  </div>
                ) : (
                  <div className="text-center py-28 text-neutral-500 space-y-4">
                    <div className="w-12 h-12 rounded-full bg-white/[0.02] border border-white/[0.05] flex items-center justify-center mx-auto text-neutral-600">
                      <Hash className="w-5 h-5" />
                    </div>
                    <div className="max-w-xs mx-auto">
                      <p className="text-sm font-semibold text-neutral-400">Growth Suite Waiting</p>
                      <p className="text-xs text-neutral-500 mt-1.5 leading-relaxed">
                        Input caption copy drafts, upload grid visual mockups, set tag weights, and trigger **Calculate Growth Factors**.
                      </p>
                    </div>
                  </div>
                )}

                {/* Footer specs details */}
                <div className="pt-4 border-t border-white/[0.04] text-[10px] font-mono text-neutral-500 flex items-center justify-between mt-6">
                  <span>Power: gemini-3.5-flash vision alignment</span>
                  <span>Parameters: customized creator cluster filters</span>
                </div>

              </div>
            </div>

          </motion.div>
        )}

        {/* SAVED DIRECTORY ARCHIVES */}
        {activeTab === "saved" && (
          <motion.div
            key="saved-panel"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-6"
          >
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-base font-semibold text-white flex items-center gap-2">
                  <Bookmark className="text-amber-500 w-4 h-4" /> Curation Library Archives
                </h3>
                <p className="text-xs text-neutral-400">Deploy high efficacy tag modules instantly to feed grids or team planners.</p>
              </div>
              <span className="text-xs font-mono font-bold bg-neutral-900 border border-white/[0.04] px-3 py-1 rounded-full text-zinc-400">
                {savedClusters.length} clusters preserved
              </span>
            </div>

            {isSavedLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[1, 2].map((k) => (
                  <div key={k} className="bg-neutral-900/30 border border-white/[0.04] p-5 rounded-2xl space-y-3 animate-pulse">
                    <div className="h-4 bg-white/5 rounded-md w-1/4" />
                    <div className="h-12 bg-white/5 rounded-md w-full" />
                    <div className="h-6 bg-white/5 rounded-md w-2/3" />
                  </div>
                ))}
              </div>
            ) : savedClusters.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {savedClusters.map((cluster) => {
                  const combinedTags = [
                    ...cluster.tagsByCategory.niche,
                    ...cluster.tagsByCategory.highVolume,
                    ...cluster.tagsByCategory.community,
                    ...cluster.tagsByCategory.aesthetic
                  ];
                  
                  return (
                    <motion.div
                      key={cluster.id}
                      layoutId={`cluster-${cluster.id}`}
                      className="bg-neutral-950/40 border border-white/[0.05] hover:border-white/12 p-5 rounded-2xl flex flex-col justify-between space-y-4 transition-all hover:scale-[1.01]"
                    >
                      <div className="space-y-3">
                        {/* Image attachment of cluster */}
                        {cluster.imageAttached && (
                          <div className="h-28 w-full rounded-xl overflow-hidden border border-white/[0.04] shadow-inner mb-1 relative">
                            <img 
                              src={cluster.imageAttached} 
                              alt="Mock reference banner" 
                              className="w-full h-full object-cover brightness-[0.75]"
                              referrerPolicy="no-referrer"
                            />
                            <div className="absolute top-2 left-2 bg-black/60 border border-white/5 px-2 py-0.5 rounded text-[8px] font-mono text-amber-400 tracking-wider font-bold uppercase">
                              Analyzed Vibe Target
                            </div>
                          </div>
                        )}

                        {/* Top bar details */}
                        <div className="flex justify-between items-start gap-1">
                          <div>
                            <span className="text-[10px] uppercase font-mono text-neutral-500 block leading-none">Context Description</span>
                            <p className="text-xs text-neutral-300 font-semibold line-clamp-2 mt-1 italic font-sans">
                              "{cluster.sourceContext}"
                            </p>
                          </div>
                          
                          <button
                            onClick={() => handleDeleteCluster(cluster.id)}
                            className="p-1.5 text-neutral-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all cursor-pointer"
                            title="Discard archive cluster"
                          >
                            <BookmarkMinus className="w-4 h-4" />
                          </button>
                        </div>

                        {/* Viral dial representation */}
                        <div className="flex items-center gap-2 py-1.5 px-2.5 rounded-lg border border-white/[0.02] bg-white/[0.01]">
                          <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest font-extrabold flex items-center gap-1">
                            <Flame className={`w-3.5 h-3.5 ${getViralScoreColor(cluster.viralScore)} fill-current`} /> Viral Rank:
                          </span>
                          <span className={`text-xs font-mono font-bold ${getViralScoreColor(cluster.viralScore)}`}>
                            {cluster.viralScore}%
                          </span>
                        </div>

                        {/* Text box breakdown */}
                        <div className="space-y-2 border-t border-white/[0.03] pt-2 max-h-32 overflow-y-auto pr-1">
                          
                          {/* Niche display */}
                          {cluster.tagsByCategory.niche.length > 0 && (
                            <div className="space-y-1">
                              <span className="text-[8px] font-mono text-indigo-400 uppercase tracking-wider block">Niche Specific:</span>
                              <div className="flex flex-wrap gap-1">
                                {cluster.tagsByCategory.niche.map((t, idx) => (
                                  <span key={idx} className="text-[9px] font-mono text-neutral-400">
                                    {t}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* High volume display */}
                          {cluster.tagsByCategory.highVolume.length > 0 && (
                            <div className="space-y-1 pt-1.5">
                              <span className="text-[8px] font-mono text-amber-400 uppercase tracking-wider block">Broad / Trending:</span>
                              <div className="flex flex-wrap gap-1">
                                {cluster.tagsByCategory.highVolume.map((t, idx) => (
                                  <span key={idx} className="text-[9px] font-mono text-neutral-400">
                                    {t}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}

                        </div>

                        {/* Insights card inside saved cluster */}
                        {cluster.viralInsights && (
                          <p className="text-[10px] text-zinc-400 font-sans border-t border-white/[0.03] pt-2 line-clamp-2 leading-relaxed">
                            {cluster.viralInsights}
                          </p>
                        )}

                      </div>

                      {/* Unified COPY button */}
                      <button
                        onClick={() => handleCopyAllTags(combinedTags, cluster.id)}
                        className="w-full py-2 bg-white/[0.02] border border-white/[0.05] hover:bg-white text-neutral-400 hover:text-black font-semibold text-xs transition-all rounded-xl flex items-center justify-center gap-2 cursor-pointer"
                      >
                        {copiedId === cluster.id ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-500" /> Copied {combinedTags.length} tags
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" /> Copy Hashtag Bundle
                          </>
                        )}
                      </button>

                    </motion.div>
                  );
                })}
              </div>
            ) : (
              <div className="border border-dashed border-white/[0.05] p-16 rounded-2xl text-center space-y-3 bg-neutral-900/10 max-w-lg mx-auto">
                <Bookmark className="w-10 h-10 text-neutral-600 mx-auto" />
                <p className="text-neutral-400 text-sm font-semibold">Archives are Empty</p>
                <p className="text-xs text-neutral-500 leading-relaxed">
                  Head over to the **Hasher Workspace** to specify details, perform structural calculations, and click **Archive Cluster** to preserve profiles here.
                </p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
