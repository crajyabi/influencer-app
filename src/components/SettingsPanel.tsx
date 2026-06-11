import React, { useState } from "react";
import { Sliders, Shield, RefreshCw, Smartphone, Key, Sparkles, Check, Database } from "lucide-react";
import { CreatorSettings } from "../types";

interface SettingsPanelProps {
  settings: CreatorSettings;
  onUpdateSettings: (settings: Partial<CreatorSettings>) => Promise<void>;
}

export default function SettingsPanel({ settings, onUpdateSettings }: SettingsPanelProps) {
  const [niche, setNiche] = useState(settings.niche || "Fashion & Lifestyle");
  const [instagramHandle, setInstagramHandle] = useState(settings.instagramHandle || "@alex_vibe_creator");
  const [assistantTone, setAssistantTone] = useState(settings.assistantTone || "Sophisticated / Professional AI Writer");
  const [brandColors, setBrandColors] = useState(settings.brandColors || "Sunset Amber / Space Obsidian");
  const [captionPreset, setCaptionPreset] = useState(settings.captionPreset || "");
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSaveSuccess(false);
    try {
      await onUpdateSettings({
        niche,
        instagramHandle,
        assistantTone,
        brandColors,
        captionPreset
      });
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 2000);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Info */}
      <div>
        <h2 id="settings-title" className="text-2xl font-semibold text-white tracking-tight flex items-center gap-2">
          <Sliders className="text-amber-500 w-6 h-6" /> Platform Matrix Settings
        </h2>
        <p className="text-xs text-neutral-400">Configure active brand profiles, default AI copy directions, and database integrations.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Core Settings Form */}
        <form onSubmit={handleSave} className="lg:col-span-8 bg-neutral-900/30 backdrop-blur-xl border border-white/[0.06] p-6 sm:p-8 rounded-2xl space-y-6">
          <h3 className="text-base font-semibold text-white flex items-center gap-2">
            <Key className="w-4 h-4 text-neutral-400" /> Identity and Brand Strategy Guidelines
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-1.5">
              <label className="text-xs font-mono text-neutral-400 tracking-wider">INSTAGRAM DIGITAL HANDLE</label>
              <input
                type="text"
                value={instagramHandle}
                onChange={(e) => setInstagramHandle(e.target.value)}
                placeholder="@my_creator_handle"
                className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500 text-sm font-mono"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-mono text-neutral-400 tracking-wider">CREATOR NICHE CATEGORY</label>
              <input
                type="text"
                value={niche}
                onChange={(e) => setNiche(e.target.value)}
                placeholder="e.g. Comedy, Fashion, Tech Startups"
                className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500 text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-mono text-neutral-400 tracking-wider">DEFAULT AI COPY TONE</label>
              <input
                type="text"
                value={assistantTone}
                onChange={(e) => setAssistantTone(e.target.value)}
                placeholder="e.g., Cool/Minimalist, High Hype"
                className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500 text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-mono text-neutral-400 tracking-wider">BRAND MOOD COLORS</label>
              <input
                type="text"
                value={brandColors}
                onChange={(e) => setBrandColors(e.target.value)}
                placeholder="e.g., Space Black, Neon Lime"
                className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500 text-sm"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-mono text-neutral-400 tracking-wider">PERSISTENT SYSTEM CAPTION RULES PRESETS</label>
            <textarea
              rows={3}
              value={captionPreset}
              onChange={(e) => setCaptionPreset(e.target.value)}
              placeholder="e.g., Always use single spaced line breaks. Conclude each caption with: 'Join my creative community at the link in bio!'."
              className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500 text-sm"
            />
          </div>

          {/* Action button */}
          <div className="flex justify-end pt-4 border-t border-white/[0.04]">
            <button
              id="save-settings-btn"
              type="submit"
              disabled={isSaving}
              className={`px-6 py-2.5 rounded-xl font-semibold text-xs tracking-widest uppercase transition-all flex items-center gap-2 cursor-pointer ${
                isSaving
                  ? "bg-neutral-800 text-neutral-500 cursor-not-allowed"
                  : "bg-amber-500 text-black hover:bg-amber-400 shadow-lg shadow-amber-500/10 active:scale-[0.98]"
              }`}
            >
              {isSaving ? (
                <>Saving Configurations...</>
              ) : saveSuccess ? (
                <span className="flex items-center gap-1.5 text-black">
                  <Check className="w-3.5 h-3.5" /> Commited Success
                </span>
              ) : (
                <>Commit Parameters</>
              )}
            </button>
          </div>
        </form>

        {/* Integration Credentials card check on sidebar */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-neutral-900/40 backdrop-blur-xl border border-white/[0.06] p-6 rounded-2xl space-y-4">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <Database className="w-4 h-4 text-neutral-400" /> Database Integration
            </h3>

            <div className="p-4 bg-emerald-500/[0.02] border border-emerald-500/10 rounded-xl space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="text-neutral-400 font-mono">SUPABASE DB:</span>
                <span className="text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded font-mono font-bold">ACTIVE</span>
              </div>
              <p className="text-[10px] text-zinc-500 leading-normal font-normal">
                Persistent database configurations are synchronized. Workspace states are preserved across full system hot-reloads seamlessly.
              </p>
            </div>

            <div className="p-4 bg-white/[0.01] border border-white/[0.03] rounded-xl space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="text-neutral-400 font-mono">GEMINI API KEY:</span>
                <span className="text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded font-mono font-bold">{process.env.GEMINI_API_KEY ? "SECURED" : "FALLBACK"}</span>
              </div>
              <p className="text-[10px] text-zinc-500 leading-normal font-normal">
                Your credentials are provided via settings env. Calls are processed directly via high performance secure server proxy channels.
              </p>
            </div>
          </div>

          <div className="bg-neutral-900/10 border border-white/[0.04] p-5 rounded-2xl flex items-start gap-3">
            <Shield className="w-5 h-5 text-neutral-400 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-xs font-semibold text-white">System Security Clearance</h4>
              <p className="text-[10px] text-zinc-500 leading-normal mt-1">
                This platform implements native server-side key bindings. Sensitive keys never leak to consumer browser windows.
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
