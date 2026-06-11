import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Calendar, Trash2, Edit3, Plus, Music, Sparkles, Filter, X, Image as ImageIcon } from "lucide-react";
import { PlannerPost } from "../types";

interface ContentPlannerProps {
  posts: PlannerPost[];
  onCreatePost: (post: Partial<PlannerPost>) => Promise<void>;
  onUpdatePost: (id: string, post: Partial<PlannerPost>) => Promise<void>;
  onDeletePost: (id: string) => Promise<void>;
  onNavigateToAI: (postTitle: string) => void;
}

export default function ContentPlanner({ posts, onCreatePost, onUpdatePost, onDeletePost, onNavigateToAI }: ContentPlannerProps) {
  const [filterType, setFilterType] = useState<string>("All");
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<Partial<PlannerPost> | null>(null);

  // Form Fields
  const [title, setTitle] = useState("");
  const [contentType, setContentType] = useState<"Reel" | "Post" | "Story" | "Carousel">("Reel");
  const [scheduledAt, setScheduledAt] = useState("");
  const [status, setStatus] = useState<"draft" | "scheduled" | "published">("draft");
  const [caption, setCaption] = useState("");
  const [hashtags, setHashtags] = useState("");
  const [soundRecommended, setSoundRecommended] = useState("");
  const [coverImage, setCoverImage] = useState("");
  const [audienceNotes, setAudienceNotes] = useState("");

  const handleOpenNewForm = () => {
    setEditingPost(null);
    setTitle("");
    setContentType("Reel");
    setScheduledAt(new Date(Date.now() + 86400000).toISOString().slice(0, 16)); // tomorrow
    setStatus("draft");
    setCaption("");
    setHashtags("");
    setSoundRecommended("");
    setCoverImage("https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?auto=format&fit=crop&w=400&q=80");
    setAudienceNotes("");
    setIsEditorOpen(true);
  };

  const handleOpenEditForm = (item: PlannerPost) => {
    setEditingPost(item);
    setTitle(item.title);
    setContentType(item.contentType);
    setScheduledAt(new Date(item.scheduledAt).toISOString().slice(0, 16));
    setStatus(item.status);
    setCaption(item.caption || "");
    setHashtags(item.hashtags || "");
    setSoundRecommended(item.soundRecommended || "");
    setCoverImage(item.coverImage || "");
    setAudienceNotes(item.audienceNotes || "");
    setIsEditorOpen(true);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      title,
      contentType,
      scheduledAt: new Date(scheduledAt).toISOString(),
      status,
      caption,
      hashtags,
      soundRecommended,
      coverImage: coverImage || "https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?auto=format&fit=crop&w=400&q=80",
      audienceNotes
    };

    if (editingPost?.id) {
      await onUpdatePost(editingPost.id, payload);
    } else {
      await onCreatePost(payload);
    }
    setIsEditorOpen(false);
  };

  const filteredPosts = posts.filter(p => {
    if (filterType === "All") return true;
    if (filterType === "Drafts") return p.status === "draft";
    if (filterType === "Scheduled") return p.status === "scheduled";
    if (filterType === "Published") return p.status === "published";
    return p.contentType === filterType;
  });

  return (
    <div className="space-y-6 relative">
      {/* Upper Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 id="planner-title" className="text-2xl font-semibold text-white tracking-tight flex items-center gap-2">
            <Calendar className="w-6 h-6 text-amber-500" /> Content Planner
          </h2>
          <p className="text-xs text-neutral-400">Map, draft, and schedule your multichannel campaign beats.</p>
        </div>

        <button
          id="add-post-btn"
          onClick={handleOpenNewForm}
          className="flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold rounded-xl bg-amber-500 text-black hover:bg-amber-400 transition-all shadow-lg hover:scale-[1.02] cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Schedule Content Draft
        </button>
      </div>

      {/* Filters Hub */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none border-b border-white/[0.04]">
        <span className="p-2 bg-neutral-800/40 text-neutral-400 rounded-lg text-xs border border-white/[0.04] flex items-center gap-1 shrink-0">
          <Filter className="w-3.5 h-3.5" /> Filter
        </span>
        {["All", "Reel", "Post", "Story", "Carousel", "Drafts", "Scheduled", "Published"].map((category) => (
          <button
            key={category}
            onClick={() => setFilterType(category)}
            className={`px-3 py-1.5 text-xs font-medium rounded-xl border transition-all cursor-pointer whitespace-nowrap ${
              filterType === category
                ? "bg-white text-black border-white"
                : "bg-white/[0.02] text-neutral-400 border-white/[0.06] hover:text-white hover:bg-white/[0.05]"
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      {/* Posts List Visual Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredPosts.map((item) => (
          <motion.div
            key={item.id}
            layoutId={`post-card-${item.id}`}
            className="backdrop-blur-md bg-neutral-900/30 border border-white/[0.06] rounded-2xl overflow-hidden flex flex-col justify-between group"
          >
            {/* Cover Visual with status pin */}
            <div className="relative h-44 overflow-hidden bg-neutral-950">
              <img
                src={item.coverImage}
                alt={item.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-all duration-700"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
              
              {/* Placement Badges */}
              <div className="absolute top-3 left-3 flex gap-2">
                <span className="text-[10px] uppercase font-mono font-bold bg-black/80 backdrop-blur-md text-amber-400 border border-amber-500/30 px-2 py-0.5 rounded-lg">
                  {item.contentType}
                </span>
                <span className={`text-[10px] uppercase font-mono px-2 py-0.5 rounded-lg border backdrop-blur-md ${
                  item.status === "published"
                    ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                    : item.status === "scheduled"
                    ? "bg-cyan-500/10 text-cyan-400 border-cyan-500/20"
                    : "bg-amber-500/10 text-amber-400 border-amber-500/20"
                }`}>
                  {item.status}
                </span>
              </div>

              {/* Timestamp projection */}
              <div className="absolute bottom-3 left-3 right-3 flex justify-between items-center text-xs font-mono text-white/90">
                <span>{new Date(item.scheduledAt).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</span>
                <span>{new Date(item.scheduledAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
              </div>
            </div>

            {/* Core Card Info */}
            <div className="p-5 space-y-4 flex-1 flex flex-col justify-between">
              <div className="space-y-2">
                <h3 className="text-base font-medium text-white group-hover:text-amber-400 transition-colors">{item.title}</h3>
                {item.caption ? (
                  <p className="text-xs text-neutral-400 line-clamp-3 bg-white/[0.01] p-2.5 rounded-xl border border-white/[0.02] italic font-serif">
                    "{item.caption}"
                  </p>
                ) : (
                  <div className="flex gap-2">
                    <button
                      onClick={() => onNavigateToAI(item.title)}
                      className="text-xs text-amber-500 font-mono flex items-center gap-1 hover:underline cursor-pointer"
                    >
                      <Sparkles className="w-3 h-3" /> Auto-Write Caption
                    </button>
                  </div>
                )}

                {item.hashtags && (
                  <p className="text-[10px] text-zinc-500 font-mono tracking-tight leading-relaxed truncate">{item.hashtags}</p>
                )}

                {item.soundRecommended && (
                  <div className="flex items-center gap-1.5 text-xs text-amber-400/90 font-mono bg-amber-500/[0.03] px-2 py-1 rounded-lg border border-amber-500/10 max-w-max">
                    <Music className="w-3 h-3" />
                    <span className="truncate max-w-[200px]">{item.soundRecommended}</span>
                  </div>
                )}
              </div>

              {/* Footer Panel buttons */}
              <div className="flex items-center justify-between pt-4 border-t border-white/[0.04]">
                <button
                  onClick={() => onNavigateToAI(item.title)}
                  className="text-[10px] font-mono text-neutral-400 hover:text-white flex items-center gap-1 cursor-pointer"
                  title="Generate copywriting drafts"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" /> Copy Desk
                </button>
                <div id="card-action-bar" className="flex items-center gap-1">
                  <button
                    onClick={() => handleOpenEditForm(item)}
                    className="p-1.5 hover:bg-white/[0.05] rounded-lg text-neutral-400 hover:text-white transition-all cursor-pointer"
                    title="Change scheduled configs"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => onDeletePost(item.id)}
                    className="p-1.5 hover:bg-red-500/10 rounded-lg text-neutral-400 hover:text-red-400 transition-all cursor-pointer"
                    title="Delete content record"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        ))}

        {filteredPosts.length === 0 && (
          <div className="col-span-full py-16 text-center backdrop-blur-xl bg-neutral-900/10 border border-white/[0.03] rounded-3xl p-6">
            <Calendar className="w-10 h-10 text-neutral-600 mx-auto mb-2" />
            <h4 className="text-sm font-semibold text-white">No content aligns here</h4>
            <p className="text-xs text-neutral-500 max-w-xs mx-auto mt-1">Set broad filters, create a new draft, or let Gemini advise your upcoming story campaign.</p>
            <button
              onClick={handleOpenNewForm}
              className="mt-4 px-4 py-2 text-xs font-semibold bg-white text-black hover:bg-neutral-200 rounded-xl pointer-events-auto cursor-pointer"
            >
              Add Your First Post
            </button>
          </div>
        )}
      </div>

      {/* Editor Modal Overlay (Apple Glassmorphic Style Slider) */}
      <AnimatePresence>
        {isEditorOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsEditorOpen(false)}
              className="absolute inset-0 bg-neutral-950/80 backdrop-blur-md"
            />
            
            <motion.div
              initial={{ scale: 0.95, y: 15, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.95, y: 15, opacity: 0 }}
              className="relative w-full max-w-2xl overflow-hidden backdrop-blur-2xl bg-neutral-900/90 border border-white/10 rounded-2xl shadow-2xl p-6 md:p-8 text-left max-h-[90vh] overflow-y-auto"
            >
              <button
                onClick={() => setIsEditorOpen(false)}
                className="absolute top-4 right-4 p-1.5 rounded-lg bg-neutral-800 text-neutral-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <h3 className="text-xl font-semibold text-white mb-6">
                {editingPost ? "Edit Campaign Post" : "Draft New Content Strategy"}
              </h3>

              <form onSubmit={handleFormSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5 col-span-full">
                    <label className="text-xs font-mono text-neutral-400 tracking-wider">POST TITLE / TOPIC *</label>
                    <input
                      required
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g., Summer Denim Collection Highlight"
                      className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500/80 text-sm"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-mono text-neutral-400 tracking-wider">CONTENT CHANNEL</label>
                    <select
                      value={contentType}
                      onChange={(e) => setContentType(e.target.value as any)}
                      className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white focus:outline-none focus:border-amber-500 text-sm"
                    >
                      <option value="Reel">Reel / Video Short</option>
                      <option value="Post">Static Post</option>
                      <option value="Story">Engaging Story</option>
                      <option value="Carousel">Carousel Slider</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-mono text-neutral-400 tracking-wider">SCHEDULE DATETIME</label>
                    <input
                      required
                      type="datetime-local"
                      value={scheduledAt}
                      onChange={(e) => setScheduledAt(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white focus:outline-none focus:border-amber-500 text-xs font-mono"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-mono text-neutral-400 tracking-wider">CREATIVE STATUS</label>
                    <select
                      value={status}
                      onChange={(e) => setStatus(e.target.value as any)}
                      className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white focus:outline-none focus:border-amber-500 text-xs font-mono"
                    >
                      <option value="draft">Draft Setup</option>
                      <option value="scheduled">Scheduled Live</option>
                      <option value="published">Already Published</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-mono text-neutral-400 tracking-wider">POST COVER URL</label>
                    <input
                      type="url"
                      value={coverImage}
                      onChange={(e) => setCoverImage(e.target.value)}
                      placeholder="https://images.unsplash.com/..."
                      className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500 text-sm"
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-mono text-neutral-400 tracking-wider flex justify-between">
                      {`CAPTION WRITING`}
                      <span className="text-[10px] text-amber-500">* Can be auto-written by Gemini assistant</span>
                    </label>
                    <textarea
                      rows={3}
                      value={caption}
                      onChange={(e) => setCaption(e.target.value)}
                      placeholder="Draft your thoughts here, or leave empty to write later with the AI copy assistant..."
                      className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white placeholder-neutral-500 focus:outline-none focus:focus:border-amber-500 text-sm"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-mono text-neutral-400 tracking-wider">HASHTAG STRATEGY</label>
                    <input
                      type="text"
                      value={hashtags}
                      onChange={(e) => setHashtags(e.target.value)}
                      placeholder="#summerfashion #stylevibe #ootd"
                      className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500 text-sm font-mono"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-mono text-neutral-400 tracking-wider">AUDIO TRACK / SPEED RECOMMENDED</label>
                      <input
                        type="text"
                        value={soundRecommended}
                        onChange={(e) => setSoundRecommended(e.target.value)}
                        placeholder="e.g. Midnight Beats - 110 BPM"
                        className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500 text-sm"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-mono text-neutral-400 tracking-wider">TEAM INTERACTIVE NOTES</label>
                      <input
                        type="text"
                        value={audienceNotes}
                        onChange={(e) => setAudienceNotes(e.target.value)}
                        placeholder="e.g. Add interactive poll: 'Yes vs No'"
                        className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500 text-sm"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-white/[0.04]">
                  <button
                    type="button"
                    onClick={() => setIsEditorOpen(false)}
                    className="px-4 py-2.5 text-xs text-neutral-400 hover:text-white rounded-xl transition-all cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 text-xs font-semibold rounded-xl bg-amber-500 text-black hover:bg-amber-400 transition-all shadow-lg cursor-pointer"
                  >
                    {editingPost ? "Update Content Record" : "Save Content Draft"}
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
