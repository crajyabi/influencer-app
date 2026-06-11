import React, { useState } from "react";
import { Users, Plus, ShieldAlert, Trash2, Mail, ExternalLink, X } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { TeamMember } from "../types";

interface TeamWorkspaceProps {
  members: TeamMember[];
  onAddMember: (member: Partial<TeamMember>) => Promise<void>;
  onDeleteMember: (id: string) => Promise<void>;
}

export default function TeamWorkspace({ members, onAddMember, onDeleteMember }: TeamWorkspaceProps) {
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [name, setName] = useState("");
  const [role, setRole] = useState("Video Editor");
  const [avatar, setAvatar] = useState("");

  const handleInviteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const payload = {
      name,
      role,
      avatar: avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80"
    };

    await onAddMember(payload);
    setIsInviteOpen(false);
    setName("");
    setRole("Video Editor");
    setAvatar("");
  };

  const predefinedRoles = [
    "Co-Creator / Partner",
    "Video Editor / Animator",
    "Growth & Brand Strategist",
    "Audiovisual Sound Producer",
    "Sponsorship Coordinator"
  ];

  return (
    <div className="space-y-6 relative">
      {/* Header Info */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 id="team-workspace-title" className="text-2xl font-semibold text-white tracking-tight flex items-center gap-2">
            <Users className="text-amber-500 w-6 h-6" /> Collaborative Team Workspace
          </h2>
          <p className="text-xs text-neutral-400">Co-manage content reviews, delegate sound selection, and optimize campaign launches together.</p>
        </div>

        <button
          id="invite-member-btn"
          onClick={() => setIsInviteOpen(true)}
          className="flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold rounded-xl bg-amber-500 text-black hover:bg-amber-400 hover:scale-[1.02] shadow-lg transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add Collaborator
        </button>
      </div>

      {/* Team grid dashboard */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {members.map((member) => (
          <motion.div
            key={member.id}
            layout
            className="backdrop-blur-md bg-neutral-900/30 border border-white/[0.06] p-5 rounded-2xl flex items-center justify-between"
          >
            <div className="flex items-center gap-4">
              <img
                src={member.avatar}
                alt={member.name}
                className="w-12 h-12 rounded-full object-cover border border-white/10"
                referrerPolicy="no-referrer"
              />
              <div>
                <h4 className="text-xs font-mono text-zinc-500 tracking-wider">CREATOR HANDLE</h4>
                <p className="text-sm font-semibold text-white">{member.name}</p>
                <span className="text-[10px] text-amber-400 font-mono mt-0.5 bg-amber-500/5 border border-amber-500/10 px-1.5 py-0.5 rounded-md inline-block">
                  {member.role}
                </span>
              </div>
            </div>

            {member.name !== "Abinash Sahoo" && (
              <button
                onClick={() => onDeleteMember(member.id)}
                className="p-1.5 hover:bg-red-500/10 rounded-lg text-neutral-400 hover:text-red-400 transition-all cursor-pointer"
                title="Revoke and remove member workspace clearance"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </motion.div>
        ))}
      </div>

      {/* Invite Member dialog form */}
      <AnimatePresence>
        {isInviteOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsInviteOpen(false)}
              className="absolute inset-0 bg-neutral-950/85 backdrop-blur-md"
            />

            <motion.div
              initial={{ scale: 0.95, y: 15, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.95, y: 15, opacity: 0 }}
              className="relative w-full max-w-md overflow-hidden backdrop-blur-2xl bg-neutral-900/95 border border-white/10 rounded-2xl shadow-2xl p-6 md:p-8 text-left"
            >
              <button
                onClick={() => setIsInviteOpen(false)}
                className="absolute top-4 right-4 p-1.5 rounded-lg bg-neutral-800 text-neutral-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>

              <h3 className="text-xl font-semibold text-white mb-6">Invite Team Member</h3>

              <form onSubmit={handleInviteSubmit} className="space-y-5">
                <div className="space-y-1.5">
                  <label className="text-xs font-mono text-neutral-400 tracking-wider">COLLABORATOR FULL NAME *</label>
                  <input
                    required
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. David Hassel"
                    className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500 text-sm"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-mono text-neutral-400 tracking-wider">CO-CREATIVE TEAM ROLE</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full px-4 py-2.5 bg-black/40 border border-white/10 text-neutral-200 focus:outline-none focus:border-amber-500 rounded-xl text-xs font-mono"
                  >
                    {predefinedRoles.map((r, i) => (
                      <option key={i} value={r}>{r}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-mono text-neutral-400 tracking-wider">AVATAR URL (OPTIONAL)</label>
                  <input
                    type="url"
                    value={avatar}
                    onChange={(e) => setAvatar(e.target.value)}
                    placeholder="https://images.unsplash.com/..."
                    className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500 text-sm"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-white/[0.04]">
                  <button
                    type="button"
                    onClick={() => setIsInviteOpen(false)}
                    className="px-4 py-2.5 text-xs text-neutral-400 hover:text-white transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 text-xs font-semibold rounded-xl bg-amber-500 text-black hover:bg-amber-400 transition-all shadow-lg"
                  >
                    Add and Verify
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
