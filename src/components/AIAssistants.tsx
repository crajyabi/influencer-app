import React, { useState, useEffect, useRef } from "react";
import { 
  Sparkles, 
  Copy, 
  Check, 
  MessageSquare, 
  Hash, 
  BookOpen, 
  Clock, 
  Heart, 
  Volume2, 
  UploadCloud, 
  Image as ImageIcon, 
  Trash2, 
  Bookmark, 
  BookmarkCheck, 
  AlertCircle,
  Sparkle,
  Layers,
  ChevronRight,
  TrendingUp,
  FileText,
  BookmarkMinus
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface AIAssistantsProps {
  initialTopic?: string;
}

interface CaptionVariant {
  id: string;
  styleName: string;
  captionText: string;
  hashtags: string;
}

interface SavedCaption {
  id: string;
  captionText: string;
  styleName: string;
  hashtags: string;
  imageAttached?: string | null;
  savedAt: string;
}

export default function AIAssistants({ initialTopic = "" }: AIAssistantsProps) {
  const [activeTab, setActiveTab] = useState<"caption" | "saved" | "hashtags">("caption");
  
  // Caption generator states
  const [topic, setTopic] = useState(initialTopic);
  const [tone, setTone] = useState("High Energy / Viral");
  const [formatType, setFormatType] = useState("Line-breaks with bullet points and emojis");
  const [keywords, setKeywords] = useState("");
  const [base64Image, setBase64Image] = useState<string | null>(null);
  const [imageMimeType, setImageMimeType] = useState<string>("image/jpeg");
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  
  // Output states
  const [variants, setVariants] = useState<CaptionVariant[]>([]);
  const [imageAnalysis, setImageAnalysis] = useState<string | null>(null);
  const [isCaptionLoading, setIsCaptionLoading] = useState(false);
  const [activeVariantId, setActiveVariantId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Saved library states
  const [savedCaptions, setSavedCaptions] = useState<SavedCaption[]>([]);
  const [isSavedLoading, setIsSavedLoading] = useState(false);
  const [savedSuccessMessage, setSavedSuccessMessage] = useState<string | null>(null);

  // Copy indicator states
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [tagsCopied, setTagsCopied] = useState(false);

  // Hashtag generator states
  const [hashtagContext, setHashtagContext] = useState("");
  const [tagCount, setTagCount] = useState(15);
  const [generatedTags, setGeneratedTags] = useState("");
  const [isTagsLoading, setIsTagsLoading] = useState(false);
  const [tagsCopiedState, setTagsCopiedState] = useState(false);

  // Drag and drop states
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (initialTopic) {
      setTopic(initialTopic);
      setHashtagContext(initialTopic);
    }
    fetchSavedCaptions();
  }, [initialTopic]);

  const fetchSavedCaptions = async () => {
    setIsSavedLoading(true);
    try {
      const response = await fetch("/api/saved-captions");
      const data = await response.json();
      setSavedCaptions(data);
    } catch (err) {
      console.error("Could not fetch saved captions:", err);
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
      setErrorMessage("Please drop or select a valid image file (PNG, JPG, WEBP).");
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

  const handleGenerateCaption = async () => {
    if (!topic.trim() && !base64Image) {
      setErrorMessage("Please provide either a topic description or upload an image to analyze.");
      return;
    }

    setIsCaptionLoading(true);
    setErrorMessage(null);
    setVariants([]);
    setImageAnalysis(null);
    setActiveVariantId(null);

    try {
      const response = await fetch("/api/gemini/generate-caption", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic,
          tone,
          formatType,
          keywords,
          base64Image,
          mimeType: imageMimeType
        })
      });

      const data = await response.json();
      
      if (data.variants && data.variants.length > 0) {
        setVariants(data.variants);
        setImageAnalysis(data.imageAnalysis || null);
        setActiveVariantId(data.variants[0].id); // default to first variant
      } else if (data.error) {
        setErrorMessage(data.error);
      } else {
        setErrorMessage("Unexpected structure returned from Gemini Content Engine.");
      }
    } catch (err: any) {
      setErrorMessage("Could not reach service: " + err.message);
    } finally {
      setIsCaptionLoading(false);
    }
  };

  const handleSaveCaption = async (variant: CaptionVariant) => {
    try {
      const response = await fetch("/api/saved-captions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          captionText: variant.captionText,
          styleName: variant.styleName,
          hashtags: variant.hashtags,
          imageAttached: imagePreview || null
        })
      });

      if (response.ok) {
        setSavedSuccessMessage(`Saved: "${variant.styleName}" successfully posted to Saved Desk!`);
        fetchSavedCaptions();
        setTimeout(() => setSavedSuccessMessage(null), 3000);
      } else {
        setErrorMessage("Failed to store caption to persistent desk.");
      }
    } catch (err: any) {
      setErrorMessage("Error saving: " + err.message);
    }
  };

  const handleDeleteSavedCaption = async (id: string) => {
    try {
      const response = await fetch(`/api/saved-captions/${id}`, {
        method: "DELETE"
      });
      if (response.ok) {
        setSavedCaptions(prev => prev.filter(item => item.id !== id));
      }
    } catch (err: any) {
      console.error("Could not delete saved item:", err);
    }
  };

  const handleGenerateHashtags = async () => {
    if (!hashtagContext.trim()) return;
    setIsTagsLoading(true);
    setGeneratedTags("");
    try {
      const response = await fetch("/api/gemini/generate-hashtags", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description: hashtagContext, count: tagCount })
      });
      const data = await response.json();
      if (data.hashtags) {
        setGeneratedTags(data.hashtags);
      } else if (data.error) {
        setErrorMessage(data.error);
      }
    } catch (err: any) {
      setErrorMessage("Could not contact server: " + err.message);
    } finally {
      setIsTagsLoading(false);
    }
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const tones = [
    { name: "High Energy / Viral", icon: Volume2, desc: "Perfect for fast reels and trendy hacks." },
    { name: "Elegant / Aesthetic", icon: Heart, desc: "Graceful, poetic, minimalism vibes." },
    { name: "Insightful / Educational", icon: BookOpen, desc: "Great storytelling for carousel slides." },
    { name: "Witty & Sarcastic", icon: Sparkles, desc: "Funny, meme-inspired text with high replies." },
    { name: "Direct & Minimal", icon: Clock, desc: "Clean, short, single sentence hooks." }
  ];

  const activeVariant = variants.find(v => v.id === activeVariantId);

  return (
    <div className="space-y-8">
      {/* Header Info */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 id="ai-copy-title" className="text-2xl font-semibold text-white tracking-tight flex items-center gap-2">
            <Sparkles className="text-amber-500 w-6 h-6 animate-pulse" /> Gemini Copywriter Desk
          </h2>
          <p className="text-xs text-neutral-400 mt-1">
            Harness multimodal high-intelligence reasoning to extract visual styles and compose high-engagement caption templates.
          </p>
        </div>

        {/* Saved Success Banner */}
        <AnimatePresence>
          {savedSuccessMessage && (
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 px-4 py-2 rounded-xl text-xs font-mono flex items-center gap-2 self-start"
            >
              <Check className="w-4 h-4 text-emerald-400" />
              {savedSuccessMessage}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Tabs Layout */}
      <div className="flex border-b border-white/[0.04] p-1.5 bg-neutral-950/60 rounded-xl backdrop-blur-md max-w-md">
        <button
          onClick={() => setActiveTab("caption")}
          className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer ${
            activeTab === "caption" ? "bg-white text-black shadow" : "text-neutral-400 hover:text-white"
          }`}
        >
          <MessageSquare className="w-4 h-4" /> Caption Engine
        </button>
        <button
          onClick={() => {
            setActiveTab("saved");
            fetchSavedCaptions();
          }}
          className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all flex items-center justify-center gap-2 relative cursor-pointer ${
            activeTab === "saved" ? "bg-white text-black shadow" : "text-neutral-400 hover:text-white"
          }`}
        >
          <Bookmark className="w-4 h-4" /> Saved Desk
          {savedCaptions.length > 0 && (
            <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-amber-500 text-[9px] font-bold text-black font-mono">
              {savedCaptions.length}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveTab("hashtags")}
          className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer ${
            activeTab === "hashtags" ? "bg-white text-black shadow" : "text-neutral-400 hover:text-white"
          }`}
        >
          <Hash className="w-4 h-4" /> Smart Hashtags
        </button>
      </div>

      {/* Error feedback card */}
      {errorMessage && (
        <div className="bg-red-500/10 border border-red-500/20 p-4 rounded-xl flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
          <div>
            <h4 className="text-xs font-mono uppercase tracking-widest text-red-300">Desk Error Notification</h4>
            <p className="text-xs text-neutral-300 mt-1">{errorMessage}</p>
          </div>
        </div>
      )}

      {/* Main Container Sections based on tabs */}
      <AnimatePresence mode="wait">
        {activeTab === "caption" && (
          <motion.div
            key="caption-tab"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
          >
            {/* INPUT PANEL: Column Span 5 */}
            <div className="lg:col-span-5 space-y-6">
              {/* Media dropzone */}
              <div className="space-y-2">
                <label className="text-xs font-mono text-neutral-400 uppercase tracking-widest flex items-center gap-2">
                  <ImageIcon className="w-3.5 h-3.5 text-neutral-500" /> Upload Source Image (Optional)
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
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                    title="Upload source image"
                  />

                  {imagePreview ? (
                    <div className="space-y-4 w-full relative z-20">
                      <div className="relative mx-auto w-32 h-32 rounded-lg overflow-hidden border border-white/10 shadow-lg group-hover:scale-[1.02] transition-transform">
                        <img 
                          src={imagePreview} 
                          alt="Upload preview" 
                          className="w-full h-full object-cover" 
                          referrerPolicy="no-referrer"
                        />
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRemoveImage();
                          }}
                          className="absolute top-1 right-1 p-1 bg-black/60 hover:bg-red-500 text-white rounded-full transition-colors cursor-pointer"
                          title="Remove image"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div>
                        <p className="text-xs text-neutral-300 font-medium">Image attached successfully</p>
                        <p className="text-[10px] text-zinc-500 font-mono mt-0.5">Gemini will extract its color palettes & styled moods</p>
                      </div>
                    </div>
                  ) : (
                    <div className="py-4 space-y-3 pointer-events-none">
                      <div className="p-3 bg-white/[0.02] border border-white/[0.05] rounded-xl inline-block group-hover:scale-110 transition-transform">
                        <UploadCloud className="w-6 h-6 text-neutral-400 group-hover:text-amber-500 transition-colors" />
                      </div>
                      <div>
                        <p className="text-xs text-neutral-300 font-semibold">Drag & drop visual file here</p>
                        <p className="text-[11px] text-zinc-500 mt-1">or click to browse local files (PNG, JPG, WEBP)</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Topic text box */}
              <div className="space-y-2">
                <label className="text-xs font-mono text-neutral-400 uppercase tracking-widest flex justify-between">
                  <span>POST DESCRIPTION / BRIEF</span>
                  <span className={topic.length > 0 ? "text-amber-400" : "text-neutral-600"}>{topic.length} chars</span>
                </label>
                <textarea
                  rows={4}
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="e.g. My three tips to stop burnout and stay highly creative as a content designer..."
                  className="w-full px-4 py-3 rounded-xl bg-black/40 border border-white/10 text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500 text-sm focus:ring-1 focus:ring-amber-500/30 transition-all font-sans"
                />
              </div>

              {/* Tone selectors */}
              <div className="space-y-2">
                <label className="text-xs font-mono text-neutral-400 uppercase tracking-widest">Brand Voice Tone</label>
                <div className="space-y-2 max-h-48 overflow-y-auto scrollbar-none pr-1">
                  {tones.map((t) => (
                    <button
                      type="button"
                      key={t.name}
                      onClick={() => setTone(t.name)}
                      className={`w-full p-2.5 rounded-lg border text-left flex items-start gap-2.5 transition-all cursor-pointer ${
                        tone === t.name
                          ? "bg-amber-500/10 border-amber-500/50 text-amber-300"
                          : "bg-black/20 border-white/[0.05] text-neutral-400 hover:text-white"
                      }`}
                    >
                      <t.icon className={`w-4 h-4 shrink-0 mt-0.5 ${tone === t.name ? 'text-amber-400' : 'text-neutral-500'}`} />
                      <div>
                        <p className="text-xs font-semibold">{t.name}</p>
                        <p className="text-[10px] text-neutral-500 font-normal mt-0.5 leading-relaxed">{t.desc}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Advanced keyword inputs */}
              <div className="space-y-2">
                <label className="text-xs font-mono text-neutral-400 uppercase tracking-widest">Target Keywords (Optional)</label>
                <input
                  type="text"
                  value={keywords}
                  onChange={(e) => setKeywords(e.target.value)}
                  placeholder="e.g. workspace aesthetics, minimal, design streak"
                  className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500 text-sm font-mono focus:ring-1 focus:ring-amber-500/35 transition-all"
                />
              </div>

              {/* Action Button */}
              <button
                id="generate-caption-btn"
                onClick={handleGenerateCaption}
                disabled={isCaptionLoading || (!topic.trim() && !base64Image)}
                className={`w-full py-3.5 rounded-xl font-semibold text-xs tracking-widest uppercase transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  isCaptionLoading || (!topic.trim() && !base64Image)
                    ? "bg-neutral-900 border border-white/[0.03] text-neutral-500 cursor-not-allowed"
                    : "bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-400 hover:to-yellow-500 text-black shadow-xl shadow-amber-500/10 active:scale-[0.98]"
                }`}
              >
                {isCaptionLoading ? (
                  <span className="flex items-center gap-2">
                    <span className="animate-spin rounded-full h-3.5 w-3.5 border-2 border-neutral-900 border-t-white" />
                    Assembling Creative Variants...
                  </span>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 fill-current text-current" /> Draft Caption Blueprint
                  </>
                )}
              </button>
            </div>

            {/* RESPONSE PORT DESK: Column Span 7 */}
            <div className="lg:col-span-7 space-y-6">
              <div className="bg-neutral-900/30 backdrop-blur-xl border border-white/[0.06] p-6 rounded-2xl min-h-[500px] flex flex-col justify-between">
                
                <div className="space-y-6">
                  {/* Visual Analysis Banner from Gemini if image parsed */}
                  {imageAnalysis && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      className="bg-amber-500/5 border border-amber-500/20 p-3.5 rounded-xl text-neutral-300 text-xs leading-relaxed flex items-start gap-2.5"
                    >
                      <Sparkle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5 animate-spin" style={{ animationDuration: '3s' }} />
                      <div>
                        <span className="font-mono text-[10px] text-amber-400 uppercase tracking-widest font-bold block mb-0.5">Gemini Visual Eye Extract</span>
                        {imageAnalysis}
                      </div>
                    </motion.div>
                  )}

                  {/* Header Title bar for Output */}
                  <div className="flex justify-between items-center border-b border-white/[0.05] pb-3 text-xs font-mono text-neutral-400 tracking-wider">
                    <span>DRAFT OUTLET TERMINAL</span>
                    {variants.length > 0 && (
                      <span className="text-amber-500 font-bold bg-amber-500/10 px-2 py-0.5 rounded-md text-[10px]">
                        3 Variants Generated
                      </span>
                    )}
                  </div>

                  {/* Loading skeleton or empty state */}
                  {isCaptionLoading ? (
                    <div className="space-y-4 py-8">
                      <div className="flex gap-2">
                        <div className="h-7 w-24 bg-white/[0.03] rounded-lg animate-pulse" />
                        <div className="h-7 w-24 bg-white/[0.03] rounded-lg animate-pulse" />
                        <div className="h-7 w-24 bg-white/[0.03] rounded-lg animate-pulse" />
                      </div>
                      <div className="space-y-3 pt-4">
                        <div className="h-4 bg-white/[0.02] rounded-md animate-pulse w-3/4" />
                        <div className="h-4 bg-white/[0.02] rounded-md animate-pulse w-full" />
                        <div className="h-4 bg-white/[0.02] rounded-md animate-pulse w-5/6" />
                        <div className="h-4 bg-white/[0.02] rounded-md animate-pulse w-2/3" />
                      </div>
                    </div>
                  ) : variants.length > 0 && activeVariant ? (
                    <div className="space-y-5">
                      {/* Slick pill selector for visual variants switching */}
                      <div className="flex flex-wrap gap-2">
                        {variants.map((v) => (
                          <button
                            key={v.id}
                            onClick={() => setActiveVariantId(v.id)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold font-mono tracking-wide transition-all border cursor-pointer ${
                              activeVariantId === v.id
                                ? "bg-white text-black border-white"
                                : "bg-neutral-900/60 text-neutral-400 border-white/[0.04] hover:text-white"
                            }`}
                          >
                            {v.styleName}
                          </button>
                        ))}
                      </div>

                      {/* Code Sheet Card View */}
                      <div className="relative">
                        <div className="whitespace-pre-wrap p-5 bg-neutral-950/60 rounded-xl border border-white/[0.04] text-[13px] text-neutral-200 font-serif leading-relaxed font-normal p-6 selection:bg-amber-500 selection:text-black">
                          {activeVariant.captionText}
                        </div>
                      </div>

                      {/* Dynamic Hashtag Cluster display container */}
                      <div className="space-y-2">
                        <span className="text-[10px] font-mono text-neutral-500 uppercase tracking-widest block">Associated Hashtags</span>
                        <div className="p-3 bg-neutral-950/25 rounded-lg border border-white/[0.03] flex flex-wrap gap-1.5">
                          {activeVariant.hashtags && activeVariant.hashtags.split(/\s+/).filter(t => t.startsWith("#")).map((tag, i) => (
                            <span key={i} className="text-[10px] font-mono text-zinc-400 bg-white/[0.02] border border-white/[0.04] px-2 py-0.5 rounded-md hover:text-white transition-colors">
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Segment with controls for active variant: COPY and SAVE */}
                      <div className="flex flex-wrap gap-3 pt-2">
                        <button
                          onClick={() => handleCopy(activeVariant.captionText + "\n\n" + activeVariant.hashtags, activeVariant.id)}
                          className="flex-1 py-3 px-4 bg-white text-black font-semibold text-xs rounded-xl flex items-center justify-center gap-2 hover:bg-neutral-200 transition-colors cursor-pointer"
                        >
                          {copiedId === activeVariant.id ? (
                            <>
                              <Check className="w-4 h-4 text-emerald-600" /> Copied Draft
                            </>
                          ) : (
                            <>
                              <Copy className="w-4 h-4" /> Copy Entire Copy
                            </>
                          )}
                        </button>
                        <button
                          onClick={() => handleSaveCaption(activeVariant)}
                          className="py-3 px-5 bg-white/[0.03] border border-white/[0.06] hover:bg-white/[0.06] text-neutral-300 hover:text-white transition-all text-xs rounded-xl flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <Bookmark className="w-4 h-4 text-amber-500" /> Save to Desk Hub
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-24 text-neutral-500 space-y-4">
                      <div className="w-12 h-12 rounded-full bg-white/[0.02] border border-white/[0.05] flex items-center justify-center mx-auto text-neutral-600">
                        <FileText className="w-5 h-5" />
                      </div>
                      <div className="max-w-sm mx-auto">
                        <p className="text-sm font-semibold text-neutral-400">Pristine Creator Sheet Pending</p>
                        <p className="text-xs text-neutral-500 mt-1.5 leading-relaxed">
                          Provide descriptions, keyword parameters, or upload target mockup shots and click **Draft Caption Blueprint**.
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Desk Footer metrics label */}
                <div className="pt-5 border-t border-white/[0.04] text-[10px] font-mono text-neutral-500 flex items-center justify-between">
                  <span>Engine: gemini-3.5-flash context matching</span>
                  <span>Safety level: custom creator filtering active</span>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* SAVED DESK TAB: Persistent curation */}
        {activeTab === "saved" && (
          <motion.div
            key="saved-tab"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-6"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-semibold text-white tracking-tight flex items-center gap-2">
                  <Bookmark className="text-amber-500 w-4 h-4" /> Saved Copy Desk Library
                </h3>
                <p className="text-xs text-neutral-400">Access, curate, copy, or delete captions tailored to your social grids.</p>
              </div>
              <span className="text-xs font-mono font-semibold bg-neutral-900 border border-white/[0.04] px-3 py-1 rounded-full text-neutral-400">
                {savedCaptions.length} captions archived
              </span>
            </div>

            {isSavedLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[1, 2].map((i) => (
                  <div key={i} className="bg-neutral-900/30 border border-white/[0.04] p-5 rounded-2xl space-y-4 animate-pulse">
                    <div className="h-4 bg-white/5 rounded-md w-1/3" />
                    <div className="h-10 bg-white/5 rounded-md w-full" />
                    <div className="h-6 bg-white/5 rounded-md w-2/3" />
                  </div>
                ))}
              </div>
            ) : savedCaptions.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {savedCaptions.map((sc) => (
                  <motion.div
                    key={sc.id}
                    layoutId={`saved-card-${sc.id}`}
                    className="bg-neutral-950/40 backdrop-blur-xl border border-white/[0.06] hover:border-white/12 p-5 rounded-2xl flex flex-col justify-between space-y-4 transition-all hover:scale-[1.01]"
                  >
                    <div className="space-y-4">
                      {/* Image Preview attachment overlay in card if present */}
                      {sc.imageAttached && (
                        <div className="h-28 w-full rounded-xl overflow-hidden border border-white/[0.04] shadow-inner mb-2 relative">
                          <img 
                            src={sc.imageAttached} 
                            alt="Curation reference attachment" 
                            className="w-full h-full object-cover brightness-[0.85]"
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute top-2 left-2 bg-black/60 backdrop-blur-md border border-white/10 px-2 py-0.5 rounded-md text-[8px] font-mono text-amber-400 tracking-wider font-bold">
                            REFERENCE WORK
                          </div>
                        </div>
                      )}

                      {/* Header bar */}
                      <div className="flex justify-between items-start gap-1">
                        <div>
                          <span className="px-2 py-0.5 bg-white/[0.04] border border-white/[0.06] rounded font-mono text-[9px] text-zinc-400 font-bold">
                            {sc.styleName}
                          </span>
                          <span className="text-[10px] text-neutral-500 font-mono block mt-1">
                            Saved {new Date(sc.savedAt).toLocaleDateString()}
                          </span>
                        </div>
                        <button
                          onClick={() => handleDeleteSavedCaption(sc.id)}
                          className="p-1.5 text-neutral-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors cursor-pointer"
                          title="Delete saved item"
                        >
                          <BookmarkMinus className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Main Scrollable Body context */}
                      <div className="whitespace-pre-wrap font-serif text-sm max-h-44 overflow-y-auto pr-1 text-neutral-300 selection:bg-amber-500 selection:text-black leading-relaxed">
                        {sc.captionText}
                      </div>

                      {/* Tag Cluster */}
                      {sc.hashtags && (
                        <div className="text-[10px] font-mono text-amber-300/80 line-clamp-3 leading-relaxed border-t border-white/[0.04] pt-2">
                          {sc.hashtags}
                        </div>
                      )}
                    </div>

                    {/* Quick copy command bar */}
                    <button
                      onClick={() => handleCopy(sc.captionText + "\n\n" + sc.hashtags, sc.id)}
                      className="w-full py-2 bg-white/[0.02] border border-white/[0.05] hover:bg-white text-neutral-400 hover:text-black transition-all rounded-xl flex items-center justify-center gap-2 font-semibold text-xs cursor-pointer"
                    >
                      {copiedId === sc.id ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-500 group-hover:text-black" /> Copied out
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" /> Copy to clipboard
                        </>
                      )}
                    </button>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="border border-dashed border-white/[0.05] p-16 rounded-2xl text-center space-y-3 bg-neutral-900/10 max-w-lg mx-auto">
                <Bookmark className="w-10 h-10 text-neutral-600 mx-auto" />
                <p className="text-neutral-400 text-sm font-semibold">Saved Desk is Unpopulated</p>
                <p className="text-xs text-neutral-500 leading-relaxed">
                  Go to the **Caption Engine**, configure your parameters, click Assemble, and choose your favorite copy variant to save here.
                </p>
              </div>
            )}
          </motion.div>
        )}

        {/* HASHTAG CLUSTERS DETAILED BUILD TAB */}
        {activeTab === "hashtags" && (
          <motion.div
            key="hashtags-tab"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
          >
            {/* Input params sidebar left */}
            <div className="lg:col-span-5 space-y-6 bg-neutral-900/30 backdrop-blur-xl border border-white/[0.06] p-6 rounded-2xl">
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-mono text-neutral-400 uppercase tracking-widest flex justify-between">
                    <span>POST CONTEXT & FOCUS</span>
                    <span className="text-neutral-600 font-mono text-[10px]">{hashtagContext.length} chars</span>
                  </label>
                  <textarea
                    rows={4}
                    value={hashtagContext}
                    onChange={(e) => setHashtagContext(e.target.value)}
                    placeholder="e.g. Minimalist silver jewelry stack campaign photography and modeling shoot details..."
                    className="w-full px-4 py-3 rounded-xl bg-black/40 border border-white/10 text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500 text-sm font-sans"
                  />
                </div>

                <div className="space-y-3 pt-2">
                  <div className="flex justify-between items-center text-xs font-mono">
                    <label className="text-neutral-400 uppercase tracking-widest">HASHTAG CAPACITY</label>
                    <span className="text-amber-500 font-bold">{tagCount} tags</span>
                  </div>
                  <input
                    type="range"
                    min="5"
                    max="30"
                    value={tagCount}
                    onChange={(e) => setTagCount(Number(e.target.value))}
                    className="w-full accent-amber-500 cursor-pointer h-1 bg-neutral-800 rounded-lg"
                    title="Hashtag count slider"
                  />
                  <div className="flex justify-between text-[9px] text-zinc-500 font-mono">
                    <span>5 (Niche focus)</span>
                    <span>15 (Ideal reach)</span>
                    <span>30 (Wide capture)</span>
                  </div>
                </div>

                <button
                  id="generate-tags-btn"
                  onClick={handleGenerateHashtags}
                  disabled={isTagsLoading || !hashtagContext.trim()}
                  className={`w-full py-3 rounded-xl font-semibold text-xs tracking-widest uppercase transition-all flex items-center justify-center gap-2 cursor-pointer ${
                    isTagsLoading || !hashtagContext.trim()
                      ? "bg-neutral-800 text-neutral-500 cursor-not-allowed"
                      : "bg-white text-black hover:bg-neutral-200 shadow-xl active:scale-[0.98]"
                  }`}
                >
                  {isTagsLoading ? (
                    <span className="flex items-center gap-2">
                      <span className="animate-spin rounded-full h-3.5 w-3.5 border-2 border-neutral-500 border-t-white" />
                      Analyzing Clusters...
                    </span>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 text-amber-500" /> Compile Smart Tags
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Smart tags display window right */}
            <div className="lg:col-span-7">
              <div className="bg-neutral-900/10 border border-white/[0.04] p-6 rounded-2xl min-h-[400px] flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="flex justify-between items-center border-b border-white/[0.04] pb-3">
                    <span className="text-xs font-mono text-zinc-400 tracking-wider">COMPILED CLUSTER OUTLET</span>
                    {generatedTags && (
                      <button
                        onClick={() => handleCopy(generatedTags, "hashtags")}
                        className="flex items-center gap-1.5 text-xs text-amber-400 hover:text-amber-300 font-medium cursor-pointer"
                      >
                        {copiedId === "hashtags" ? (
                          <span className="flex items-center gap-1 text-emerald-400"><Check className="w-4 h-4" /> Copied tags!</span>
                        ) : (
                          <span className="flex items-center gap-1"><Copy className="w-4 h-4" /> Copy Tags Block</span>
                        )}
                      </button>
                    )}
                  </div>

                  {isTagsLoading ? (
                    <div className="space-y-3 py-6 animate-pulse">
                      <div className="h-4 bg-white/5 rounded-md w-full" />
                      <div className="h-4 bg-white/5 rounded-md w-5/6" />
                      <div className="h-4 bg-white/5 rounded-md w-4/5" />
                    </div>
                  ) : generatedTags ? (
                    <div className="space-y-5">
                      {/* Copyable code block */}
                      <div className="p-5 bg-neutral-950/60 rounded-xl border border-white/[0.04] font-mono text-xs text-amber-100/95 leading-relaxed tracking-wide select-text">
                        {generatedTags}
                      </div>

                      {/* Styled pills rendering */}
                      <div className="space-y-2">
                        <span className="text-[10px] font-mono text-neutral-500 uppercase tracking-widest block">Individual Pill Breakdown</span>
                        <div className="flex flex-wrap gap-2">
                          {generatedTags.split(/\s+/).filter(t => t.startsWith("#")).map((tag, i) => (
                            <span key={i} className="text-[10px] font-mono text-zinc-400 bg-white/[0.02] border border-white/[0.05] px-3.5 py-1.5 rounded-lg hover:text-white hover:bg-white/[0.05] transition-all cursor-default">
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-20 text-neutral-500 space-y-3">
                      <Hash className="w-10 h-10 mx-auto text-neutral-700" />
                      <div>
                        <p className="text-sm font-semibold text-neutral-400">Smart Tag Engine Idle</p>
                        <p className="text-xs text-neutral-600 mt-1 max-w-xs mx-auto">
                          Specify target topics or key imagery moods and tap **Compile Smart Tags** to trigger growth-focused tag categories.
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="pt-4 border-t border-white/[0.02] text-[10px] text-zinc-500 font-mono flex items-center justify-between">
                  <span>Relevance score: optimized mapping active</span>
                  <span>Safety score: brand safe algorithms</span>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
