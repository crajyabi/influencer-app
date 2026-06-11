import React, { useState } from "react";
import { 
  Briefcase, 
  Mail, 
  Plus, 
  Trash2, 
  Calendar, 
  DollarSign, 
  X, 
  Search, 
  Phone, 
  MessageSquare, 
  Clock, 
  ArrowRight, 
  CheckCircle2, 
  Building2, 
  ExternalLink,
  Edit3,
  FileText,
  User,
  MapPin,
  TrendingUp,
  ShieldCheck,
  AlertCircle
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { BrandDeal } from "../types";

interface BrandCollaborationCRMProps {
  deals: BrandDeal[];
  onCreateDeal: (deal: Partial<BrandDeal>) => Promise<void>;
  onUpdateDeal: (id: string, deal: Partial<BrandDeal>) => Promise<void>;
  onDeleteDeal: (id: string) => Promise<void>;
}

export default function BrandCollaborationCRM({ 
  deals = [], 
  onCreateDeal, 
  onUpdateDeal, 
  onDeleteDeal 
}: BrandCollaborationCRMProps) {
  // Navigation / UI States
  const [currentTab, setCurrentTab] = useState<"pipeline" | "contacts">("pipeline");
  const [activeFilter, setActiveFilter] = useState<string>("All");
  const [searchTerm, setSearchTerm] = useState("");
  
  // Modals & Details Drawers
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingDeal, setEditingDeal] = useState<BrandDeal | null>(null);
  const [selectedDealForNotes, setSelectedDealForNotes] = useState<BrandDeal | null>(null);
  
  // Form input fields
  const [brandName, setBrandName] = useState("");
  const [contactPerson, setContactPerson] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [platform, setPlatform] = useState("Instagram");
  const [status, setStatus] = useState<"Lead" | "Negotiation" | "Active" | "Completed">("Lead");
  const [proposedValue, setProposedValue] = useState("");
  const [deliverables, setDeliverables] = useState("");
  const [nextFollowUp, setNextFollowUp] = useState("");
  const [notes, setNotes] = useState("");
  
  // Custom temporary notes state
  const [newTimelineComment, setNewTimelineComment] = useState("");
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Status lists
  const statuses: ("Lead" | "Negotiation" | "Active" | "Completed")[] = [
    "Lead",
    "Negotiation",
    "Active",
    "Completed"
  ];

  const handleOpenCreateModal = () => {
    setEditingDeal(null);
    setBrandName("");
    setContactPerson("");
    setEmail("");
    setPhone("");
    setPlatform("Instagram");
    setStatus("Lead");
    setProposedValue("");
    setDeliverables("");
    
    // Set follow up date to next week as standard fallback
    const nextWeek = new Date();
    nextWeek.setDate(nextWeek.getDate() + 7);
    setNextFollowUp(nextWeek.toISOString().split('T')[0]);
    
    setNotes("");
    setIsFormOpen(true);
  };

  const handleOpenEditModal = (deal: BrandDeal) => {
    setEditingDeal(deal);
    setBrandName(deal.brandName);
    setContactPerson(deal.contactPerson);
    setEmail(deal.email || "");
    setPhone(deal.phone || "");
    setPlatform(deal.platform || "Instagram");
    setStatus(deal.status);
    setProposedValue(deal.proposedValue.toString());
    setDeliverables(deal.deliverables);
    setNextFollowUp(deal.nextFollowUp || "");
    setNotes(deal.notes || "");
    setIsFormOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!brandName.trim()) return;

    const payload: Partial<BrandDeal> = {
      brandName,
      contactPerson,
      email,
      phone,
      platform,
      status,
      proposedValue: Number(proposedValue) || 0,
      deliverables,
      nextFollowUp,
      notes
    };

    try {
      if (editingDeal) {
        await onUpdateDeal(editingDeal.id, payload);
        showToast(`Successfully updated profile for ${brandName}`);
      } else {
        await onCreateDeal(payload);
        showToast(`Logged new collaboration opportunity with ${brandName}`);
      }
      setIsFormOpen(false);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (confirm(`Are you sure you want to delete the CRM log for ${name}?`)) {
      await onDeleteDeal(id);
      showToast(`Removed CRM profile for ${name}`);
      if (selectedDealForNotes?.id === id) {
        setSelectedDealForNotes(null);
      }
    }
  };

  const handleQuickStatusProgress = async (id: string, currentStatus: BrandDeal["status"], direction: "next" | "prev") => {
    const currentIndex = statuses.indexOf(currentStatus);
    let nextIndex = currentIndex + (direction === "next" ? 1 : -1);
    
    if (nextIndex >= 0 && nextIndex < statuses.length) {
      const nextStatus = statuses[nextIndex];
      await onUpdateDeal(id, { status: nextStatus });
      
      // Update local detailed drawer state if it matches
      if (selectedDealForNotes?.id === id) {
        setSelectedDealForNotes(prev => prev ? { ...prev, status: nextStatus } : null);
      }
      
      showToast(`Advanced deal state to '${nextStatus}'`);
    }
  };

  const handleAddTimelineNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDealForNotes || !newTimelineComment.trim()) return;

    const currentLogs = selectedDealForNotes.notesLog || [];
    const formattedDate = new Date().toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
    const newLogEntry = `[${formattedDate}] ${newTimelineComment}`;
    const updatedNotesLog = [newLogEntry, ...currentLogs];

    await onUpdateDeal(selectedDealForNotes.id, {
      notesLog: updatedNotesLog
    });

    // Sync drawer view state
    setSelectedDealForNotes({
      ...selectedDealForNotes,
      notesLog: updatedNotesLog
    });

    setNewTimelineComment("");
    showToast("Added chronologic deal tracking note.");
  };

  const showToast = (message: string) => {
    setSuccessMessage(message);
    setTimeout(() => setSuccessMessage(null), 3000);
  };

  // KPI calculations
  const totalPipelineValue = deals.reduce((sum, d) => sum + (d.proposedValue || 0), 0);
  const activeCount = deals.filter(d => d.status === "Active").length;
  const completedValue = deals.filter(d => d.status === "Completed").reduce((sum, d) => sum + (d.proposedValue || 0), 0);
  const leadCount = deals.filter(d => d.status === "Lead").length;

  // Filters logic
  const filteredDeals = deals.filter((deal) => {
    const matchesSearch = 
      deal.brandName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      deal.contactPerson.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (deal.email && deal.email.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (deal.deliverables && deal.deliverables.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (deal.notes && deal.notes.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesStatus = activeFilter === "All" || deal.status === activeFilter;

    return matchesSearch && matchesStatus;
  });

  // Color mappings
  const getStatusBadgeStyles = (dealStatus: BrandDeal["status"]) => {
    switch (dealStatus) {
      case "Lead":
        return "text-indigo-400 bg-indigo-500/10 border-indigo-500/20";
      case "Negotiation":
        return "text-amber-400 bg-amber-500/10 border-amber-500/20";
      case "Active":
        return "text-emerald-400 bg-emerald-500/10 border-emerald-500/20";
      case "Completed":
        return "text-zinc-400 bg-zinc-500/10 border-zinc-500/20";
    }
  };

  return (
    <div className="space-y-8 select-none">
      
      {/* Toast Alert Notification */}
      <AnimatePresence>
        {successMessage && (
          <motion.div
            initial={{ opacity: 0, y: -25, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -25, scale: 0.95 }}
            className="fixed top-6 right-6 z-50 bg-amber-500/15 border border-amber-500/30 text-amber-300 px-5 py-3 rounded-2xl text-xs font-mono flex items-center gap-2.5 backdrop-blur-xl shadow-lg"
          >
            <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
            <span>{successMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main CRM Title Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 id="crm-header-title" className="text-2xl font-semibold text-white tracking-tight flex items-center gap-2">
            <Briefcase className="text-amber-500 w-6 h-6 shrink-0" /> Sponsorship & Brand CRM
          </h2>
          <p className="text-xs text-neutral-400 mt-1">
            Maintain high-profile brand contact directories, track deal pricing pipelines, logs negotiation notes, and capture creator revenue.
          </p>
        </div>

        <button
          onClick={handleOpenCreateModal}
          className="flex items-center justify-center gap-2 px-5 py-3 text-xs font-semibold rounded-xl bg-amber-500 text-black hover:bg-amber-400 hover:scale-[1.01] transition-all shadow-md font-sans"
        >
          <Plus className="w-4 h-4" /> Log Collaboration
        </button>
      </div>

      {/* KPI METRIC HIGHLIGHT WIDGET BAR */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="bg-neutral-900/30 backdrop-blur-xl border border-white/[0.04] p-5 rounded-2xl space-y-1.5 hover:border-white/10 transition-all">
          <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Pipeline Valuation</p>
          <div className="flex items-baseline justify-between">
            <h4 className="text-2xl font-bold font-mono text-white">${totalPipelineValue.toLocaleString()}</h4>
            <span className="text-[10px] font-mono text-indigo-400 font-bold">TOTAL KPI</span>
          </div>
          <span className="text-[9px] text-zinc-500 font-mono block">Overall deal money in pipe</span>
        </div>

        <div className="bg-neutral-900/30 backdrop-blur-xl border border-white/[0.04] p-5 rounded-2xl space-y-1.5 hover:border-white/10 transition-all">
          <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Active Deliverables</p>
          <div className="flex items-baseline justify-between">
            <h4 className="text-2xl font-bold font-mono text-emerald-400">{activeCount} Campaigns</h4>
            <span className="text-[10px] font-mono text-emerald-400 font-bold">LIVE STATUS</span>
          </div>
          <span className="text-[9px] text-zinc-500 font-mono block">Unlocking sponsored microclips</span>
        </div>

        <div className="bg-neutral-900/30 backdrop-blur-xl border border-white/[0.04] p-5 rounded-2xl space-y-1.5 hover:border-white/10 transition-all">
          <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Win Yield Completed</p>
          <div className="flex items-baseline justify-between">
            <h4 className="text-2xl font-bold font-mono text-amber-500">${completedValue.toLocaleString()}</h4>
            <span className="text-[10px] font-mono text-amber-400/90 font-bold bg-amber-500/5 px-1.5 py-0.2 rounded border border-amber-500/10">CLOSED</span>
          </div>
          <span className="text-[9px] text-zinc-500 font-mono block">Secured client payout earnings</span>
        </div>

        <div className="bg-neutral-900/30 backdrop-blur-xl border border-white/[0.04] p-5 rounded-2xl space-y-1.5 hover:border-white/10 transition-all">
          <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Incoming Leads</p>
          <div className="flex items-baseline justify-between">
            <h4 className="text-2xl font-bold font-mono text-white">{leadCount} Contacts</h4>
            <span className="text-[10px] font-mono text-zinc-400">PROSPECT INDEX</span>
          </div>
          <span className="text-[9px] text-zinc-500 font-mono block">Awaiting pitch confirmation</span>
        </div>

      </div>

      {/* SEARCH, STATUS FILTER & TAB NAVIGATION UNIT */}
      <div className="bg-neutral-950/40 border border-white/[0.04] rounded-2xl p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        
        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 bg-neutral-900/40 p-1 rounded-xl self-start">
          <button
            onClick={() => setCurrentTab("pipeline")}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
              currentTab === "pipeline"
                ? "bg-amber-500 text-black shadow-md font-bold"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <Briefcase className="w-3.5 h-3.5" /> Deals Pipeline
          </button>
          
          <button
            onClick={() => setCurrentTab("contacts")}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
              currentTab === "contacts"
                ? "bg-amber-500 text-black shadow-md font-bold"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <User className="w-3.5 h-3.5" /> Contact Directory
          </button>
        </div>

        {/* Filters/Search block */}
        <div className="flex flex-wrap items-center gap-3">
          
          {/* Status dropdown if on pipeline tab */}
          {currentTab === "pipeline" && (
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono text-zinc-500 uppercase font-bold">Funnel Status:</span>
              <select
                value={activeFilter}
                onChange={(e) => setActiveFilter(e.target.value)}
                className="bg-black/40 border border-white/10 text-neutral-300 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:border-amber-500 font-mono"
              >
                <option value="All">All Statuses</option>
                {statuses.map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          )}

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search brands, contacts, deliverables..."
              className="bg-black/30 border border-white/10 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500 w-full md:w-64"
            />
          </div>

        </div>

      </div>

      {/* CORE ACTIVE TAB VIEW CONTENT */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
        
        {/* VIEW 1: DEAL PIPELINE (KANNAN LAYOUT OR SPREAD VIEW) */}
        {currentTab === "pipeline" && (
          <div className="xl:col-span-12 space-y-6">
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              
              {/* STATUS COLUMNS MAP */}
              {statuses.map((statusColumn) => {
                const columnDeals = filteredDeals.filter(d => d.status === statusColumn);
                const columnTotalAmount = columnDeals.reduce((sum, d) => sum + d.proposedValue, 0);

                let headerBg = "text-indigo-400";
                if (statusColumn === "Negotiation") headerBg = "text-amber-400";
                if (statusColumn === "Active") headerBg = "text-emerald-400";
                if (statusColumn === "Completed") headerBg = "text-zinc-500";

                return (
                  <div 
                    key={statusColumn} 
                    className="bg-black/15 border border-white/[0.03] rounded-2xl p-4 flex flex-col min-h-[480px] space-y-4"
                  >
                    
                    {/* Column metadata header */}
                    <div className="flex justify-between items-center border-b border-white/[0.04] pb-3">
                      <div className="flex items-center gap-1.5">
                        <span className={`w-2 h-2 rounded-full ${
                          statusColumn === 'Lead' ? 'bg-indigo-400' :
                          statusColumn === 'Negotiation' ? 'bg-amber-400' :
                          statusColumn === 'Active' ? 'bg-emerald-400' : 'bg-zinc-500'
                        }`} />
                        <h4 className={`text-xs font-mono font-bold uppercase tracking-wider ${headerBg}`}>
                          {statusColumn}
                        </h4>
                        <span className="text-[10px] font-mono text-zinc-500 bg-white/5 px-2 rounded-full">
                          {columnDeals.length}
                        </span>
                      </div>
                      <span className="text-xs font-mono text-zinc-400 font-semibold">
                        ${columnTotalAmount.toLocaleString()}
                      </span>
                    </div>

                    {/* Column Card Body */}
                    <div className="space-y-4 flex-1 overflow-y-auto max-h-[500px] scrollbar-none pr-0.5">
                      {columnDeals.map((deal) => (
                        <motion.div
                          key={deal.id}
                          layoutId={`deal-pipeline-${deal.id}`}
                          className="bg-neutral-900/35 border border-white/[0.05] hover:border-white/10 rounded-xl p-4 space-y-3 shadow-lg transition-all duration-300 relative group"
                        >
                          
                          {/* Card Content Top info */}
                          <div className="flex justify-between items-start">
                            <div>
                              <span className="text-[8px] font-mono bg-white/[0.03] text-zinc-400 px-1.5 py-0.5 rounded border border-white/[0.05] mb-1 inline-block">
                                {deal.platform || "Instagram"}
                              </span>
                              <h5 className="text-xs font-bold text-white group-hover:text-amber-400 transition-colors line-clamp-1">
                                {deal.brandName}
                              </h5>
                              <p className="text-[10px] text-zinc-500 font-mono mt-0.5">{deal.contactPerson}</p>
                            </div>
                            <span className="text-xs font-semibold text-amber-400 font-mono">
                              ${deal.proposedValue.toLocaleString()}
                            </span>
                          </div>

                          {/* Deliverables snippet */}
                          <div className="text-[11px] text-neutral-300 leading-normal bg-black/30 p-2.5 rounded-lg border border-white/[0.02]">
                            <span className="text-[8px] font-mono text-zinc-500 block uppercase mb-0.5">DELIVERABLES</span>
                            <span className="line-clamp-2">{deal.deliverables || "None declared"}</span>
                          </div>

                          {/* Quick note preview */}
                          {deal.notes && (
                            <p className="text-[10px] text-zinc-500 italic line-clamp-1">
                              "{deal.notes}"
                            </p>
                          )}

                          {/* Follow-up date tracker alert */}
                          <div className="flex items-center justify-between pt-2 border-t border-white/[0.04]">
                            <span className="text-[9px] font-mono text-zinc-500 flex items-center gap-1">
                              <Calendar className="w-2.5 h-2.5" />
                              Follow: {deal.nextFollowUp || "none"}
                            </span>

                            {/* Column action nodes */}
                            <div className="flex items-center gap-1.5">
                              {statuses.indexOf(deal.status) > 0 && (
                                <button
                                  type="button"
                                  onClick={() => handleQuickStatusProgress(deal.id, deal.status, "prev")}
                                  className="p-1 rounded bg-black/40 hover:bg-white/[0.05] text-zinc-500 hover:text-white transition-all cursor-pointer"
                                  title="Demote status"
                                >
                                  ←
                                </button>
                              )}
                              
                              <button
                                type="button"
                                onClick={() => handleOpenEditModal(deal)}
                                className="p-1 rounded bg-neutral-800 text-zinc-400 hover:text-white hover:bg-neutral-700 transition-all cursor-pointer"
                                title="Edit brand Deal"
                              >
                                <Edit3 className="w-2.5 h-2.5" />
                              </button>

                              <button
                                type="button"
                                onClick={() => setSelectedDealForNotes(deal)}
                                className="p-1 rounded bg-neutral-800 text-zinc-400 hover:text-amber-400 hover:bg-amber-500/10 transition-all cursor-pointer"
                                title="Open notes log timeline"
                              >
                                <MessageSquare className="w-2.5 h-2.5" />
                              </button>

                              {statuses.indexOf(deal.status) < statuses.length - 1 && (
                                <button
                                  type="button"
                                  onClick={() => handleQuickStatusProgress(deal.id, deal.status, "next")}
                                  className="p-1 rounded bg-amber-500 text-black font-extrabold hover:bg-amber-400 transition-all cursor-pointer"
                                  title="Advance status"
                                >
                                  →
                                </button>
                              )}
                            </div>
                          </div>

                        </motion.div>
                      ))}

                      {columnDeals.length === 0 && (
                        <div className="py-12 text-center text-zinc-600 rounded-xl border border-dashed border-white/[0.02]">
                          <span className="text-[10px] font-mono select-none block">Empty Column</span>
                        </div>
                      )}
                    </div>

                  </div>
                );
              })}

            </div>

          </div>
        )}

        {/* VIEW 2: CONTACTS REVENUE DIRECTORY */}
        {currentTab === "contacts" && (
          <div className="xl:col-span-12 space-y-6">
            
            <div className="bg-neutral-900/30 backdrop-blur-xl border border-white/[0.05] rounded-2xl overflow-hidden shadow-xl">
              <div className="p-5 border-b border-white/[0.04] bg-black/10">
                <h3 className="text-sm font-semibold text-white">Central Sponsor Brand Communications Address Book</h3>
                <p className="text-[10px] text-zinc-500 font-mono mt-1">Direct corporate email coordinates and interactive communication portals</p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-white/[0.04] text-[9px] font-mono uppercase text-zinc-400 font-bold bg-neutral-950/20">
                      <th className="p-4">Brand Entity & Platform</th>
                      <th className="p-4">Primary Contact person</th>
                      <th className="p-4">Email Channel Address</th>
                      <th className="p-4">Phone contact</th>
                      <th className="p-4">Current Sponsorship status</th>
                      <th className="p-4 text-right">Action handles</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.02] text-xs">
                    {filteredDeals.map((deal) => (
                      <tr key={deal.id} className="hover:bg-white/[0.01] transition-all">
                        
                        <td className="p-4">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-400 border border-amber-500/10 shrink-0">
                              <Building2 className="w-4 h-4" />
                            </div>
                            <div>
                              <span className="font-semibold text-white block">{deal.brandName}</span>
                              <span className="text-[9px] font-mono text-zinc-500 block uppercase">{deal.platform || "Instagram"}</span>
                            </div>
                          </div>
                        </td>

                        <td className="p-4 text-neutral-300 font-medium">
                          {deal.contactPerson || "No representative declared"}
                        </td>

                        <td className="p-4">
                          {deal.email ? (
                            <a 
                              href={`mailto:${deal.email}?subject=Collaboration Update - Creator Platform&body=Hi ${deal.contactPerson},`}
                              className="text-amber-400 hover:underline font-mono inline-flex items-center gap-1.5"
                            >
                              <Mail className="w-3.5 h-3.5" />
                              {deal.email}
                            </a>
                          ) : (
                            <span className="text-zinc-600 italic">No email defined</span>
                          )}
                        </td>

                        <td className="p-4 text-neutral-400 font-mono">
                          {deal.phone ? (
                            <span className="flex items-center gap-1">
                              <Phone className="w-3 h-3 text-zinc-500" />
                              {deal.phone}
                            </span>
                          ) : (
                            <span className="text-zinc-600 italic">No phone defined</span>
                          )}
                        </td>

                        <td className="p-4">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-mono leading-none border inline-block ${getStatusBadgeStyles(deal.status)}`}>
                            {deal.status}
                          </span>
                        </td>

                        <td className="p-4 text-right">
                          <div className="flex items-center justify-end gap-2 text-zinc-500">
                            
                            <button
                              onClick={() => handleOpenEditModal(deal)}
                              className="p-1 px-2.5 bg-neutral-800 hover:bg-neutral-600 text-zinc-200 rounded-lg transition-all text-[11px] font-mono cursor-pointer"
                            >
                              Modify Details
                            </button>

                            <button
                              onClick={() => handleDelete(deal.id, deal.brandName)}
                              className="p-1.5 hover:bg-red-500/10 rounded-lg text-zinc-500 hover:text-red-400 transition-all cursor-pointer"
                              title="Delete Deal profile"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>

                          </div>
                        </td>

                      </tr>
                    ))}

                    {filteredDeals.length === 0 && (
                      <tr>
                        <td colSpan={6} className="py-12 text-center text-zinc-500 italic text-xs font-mono">
                          No corporate brand contacts match search query criteria.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}

      </div>

      {/* DETAILED LOG NOTES TIMELINE CHRONOLOGICAL SIDE DIALOG DRAWER */}
      <AnimatePresence>
        {selectedDealForNotes && (
          <div className="fixed inset-0 z-50 flex items-center justify-end p-0">
            
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedDealForNotes(null)}
              className="absolute inset-0 bg-neutral-950/80 backdrop-blur-sm"
            />

            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 180 }}
              className="relative w-full max-w-md h-full bg-neutral-900 border-l border-white/10 shadow-2xl p-6 md:p-8 overflow-y-auto flex flex-col justify-between"
            >
              
              <div className="space-y-6">
                
                {/* Header info */}
                <div className="flex justify-between items-start border-b border-white/[0.04] pb-4">
                  <div>
                    <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest block font-bold">
                      DEAL HISTORIC CHRONOLOGY
                    </span>
                    <h3 className="text-lg font-bold text-white mt-1">
                      {selectedDealForNotes.brandName} Notes Log
                    </h3>
                    <p className="text-xs text-neutral-400 font-mono mt-0.5">
                      Rep: {selectedDealForNotes.contactPerson} • ${selectedDealForNotes.proposedValue.toLocaleString()}
                    </p>
                  </div>

                  <button
                    onClick={() => setSelectedDealForNotes(null)}
                    className="p-1.5 rounded-lg bg-neutral-800 text-zinc-400 hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Status indicator row */}
                <div className="bg-black/30 p-3.5 rounded-xl border border-white/[0.02] flex items-center justify-between">
                  <div>
                    <span className="text-[8px] font-mono text-zinc-500 uppercase block tracking-wider font-bold">CAMPAIGN FUNNEL</span>
                    <span className="text-sm text-neutral-200 mt-0.5 block font-semibold">{selectedDealForNotes.status} Stage</span>
                  </div>

                  <span className={`px-2 py-1 text-[10px] font-mono rounded-lg border ${getStatusBadgeStyles(selectedDealForNotes.status)}`}>
                    Active Area
                  </span>
                </div>

                {/* Form to log a new comment */}
                <form onSubmit={handleAddTimelineNote} className="space-y-2.5">
                  <label className="text-[10px] font-mono text-zinc-400 uppercase tracking-wider block font-bold">Append Chronological Note</label>
                  <textarea
                    rows={3}
                    required
                    value={newTimelineComment}
                    onChange={(e) => setNewTimelineComment(e.target.value)}
                    placeholder="e.g. Sent signed brief over email. Sarah confirmed review scheduled for tomorrow at 2 PM."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500 text-xs leading-relaxed"
                  />
                  <button
                    type="submit"
                    className="w-full py-2 bg-amber-500 text-black font-semibold text-xs rounded-lg hover:bg-amber-400 transition-all font-sans"
                  >
                    Append Log Update
                  </button>
                </form>

                {/* List logs */}
                <div className="space-y-4 pt-2">
                  <h4 className="text-[9px] font-mono text-zinc-400 uppercase tracking-widest font-bold">Historical Correspondence Stack</h4>
                  
                  <div className="space-y-3 max-h-[300px] overflow-y-auto scrollbar-none pr-1">
                    {selectedDealForNotes.notesLog && selectedDealForNotes.notesLog.length > 0 ? (
                      selectedDealForNotes.notesLog.map((log, index) => {
                        const datePart = log.match(/^\[(.*?)\]/)?.[1] || "Log Entry";
                        const textPart = log.replace(/^\[.*?\]\s*/, "");

                        return (
                          <div key={index} className="bg-white/[0.01] border border-white/[0.02] p-3 rounded-lg relative space-y-1">
                            <span className="text-[9px] font-mono text-amber-500 block font-bold">{datePart}</span>
                            <p className="text-xs text-neutral-300 font-sans leading-relaxed">{textPart}</p>
                          </div>
                        );
                      })
                    ) : (
                      <div className="py-12 border border-dashed border-white/[0.04] p-4 text-center rounded-xl text-xs text-zinc-600 font-mono italic">
                        No previous timeline logs. Append notes to trace correspondence.
                      </div>
                    )}
                  </div>
                </div>

              </div>

              <div className="pt-4 border-t border-white/[0.04] flex items-center justify-between text-[11px] font-mono text-zinc-500">
                <span>Unique ID: {selectedDealForNotes.id}</span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3 text-indigo-400" />
                  Realtime Active Trace
                </span>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* CRM FORM OVERLAY MODAL DIALOG */}
      <AnimatePresence>
        {isFormOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsFormOpen(false)}
              className="absolute inset-0 bg-neutral-950/80 backdrop-blur-md"
            />

            <motion.div
              initial={{ scale: 0.95, y: 15, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.95, y: 15, opacity: 0 }}
              className="relative w-full max-w-xl overflow-hidden backdrop-blur-2xl bg-neutral-900/95 border border-white/10 rounded-2xl shadow-2xl p-6 md:p-8 text-left max-h-[90vh] overflow-y-auto"
            >
              
              <button
                onClick={() => setIsFormOpen(false)}
                className="absolute top-4 right-4 p-1.5 rounded-lg bg-neutral-800 text-zinc-400 hover:text-white transition-all"
              >
                <X className="w-4 h-4" />
              </button>

              <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                <Building2 className="text-amber-500 w-5 h-5" />
                {editingDeal ? `Modify ${brandName} Deal Profile` : "Log New Brand Partnership Deal"}
              </h3>

              <form onSubmit={handleSubmit} className="space-y-5 text-sm">
                
                {/* Brand Name field */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest block font-bold">BRAND / CORPORATE ENTITY *</label>
                  <input
                    required
                    type="text"
                    value={brandName}
                    onChange={(e) => setBrandName(e.target.value)}
                    placeholder="e.g. Aura Wearables Inc."
                    className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500 text-xs"
                  />
                </div>

                {/* Contact Person and Platform */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest block font-bold">Representative Name</label>
                    <input
                      type="text"
                      value={contactPerson}
                      onChange={(e) => setContactPerson(e.target.value)}
                      placeholder="e.g. Sarah Jenkins"
                      className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500 text-xs"
                    />
                  </div>
                  
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest block font-bold">Focus Media Platform</label>
                    <select
                      value={platform}
                      onChange={(e) => setPlatform(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white focus:outline-none focus:border-amber-500 text-xs"
                    >
                      <option value="Instagram">Instagram Reels/Stories</option>
                      <option value="TikTok">TikTok Feed Reels</option>
                      <option value="YouTube">YouTube Dedicated Shorts</option>
                      <option value="Website">Direct Website Review</option>
                    </select>
                  </div>
                </div>

                {/* Email and Phone */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest block font-bold">Contact Email</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="e.g. collabs@aurathreads.com"
                      className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500 text-xs font-mono"
                    />
                  </div>
                  
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest block font-bold">Direct Call Phone/WhatsApp</label>
                    <input
                      type="text"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="e.g. +1 (555) 321-9876"
                      className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500 text-xs font-mono"
                    />
                  </div>
                </div>

                {/* Estimated Value and Status */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest block font-bold">Proposed Deal Value ($)</label>
                    <input
                      required
                      type="number"
                      value={proposedValue}
                      onChange={(e) => setProposedValue(e.target.value)}
                      placeholder="e.g. 2400"
                      className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500 text-xs font-mono"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest block font-bold">Funnel campaign status</label>
                    <select
                      value={status}
                      onChange={(e) => setStatus(e.target.value as any)}
                      className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white focus:outline-none focus:border-amber-500 text-xs font-mono text-amber-300 font-bold"
                    >
                      <option value="Lead">Lead Development</option>
                      <option value="Negotiation">Negotiation Pipeline</option>
                      <option value="Active">Active Live Campaign</option>
                      <option value="Completed">Completed and Paid</option>
                    </select>
                  </div>
                </div>

                {/* Deliverables detail */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest block font-bold">DELIVERABLE BRIEF RANGE</label>
                  <input
                    type="text"
                    value={deliverables}
                    onChange={(e) => setDeliverables(e.target.value)}
                    placeholder="e.g. 1x Live Reel, 2x Instagram Story sequences, link in bio"
                    className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500 text-xs"
                  />
                </div>

                {/* Follow up Date calendar picker */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest block font-mono font-bold">Next Follow-Up Agenda</label>
                    <input
                      type="date"
                      value={nextFollowUp}
                      onChange={(e) => setNextFollowUp(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white focus:outline-none focus:border-amber-500 text-xs font-mono"
                    />
                  </div>
                </div>

                {/* Notes box */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest block font-bold">Brief internal notes</label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Provide negotiables, talking points, guidelines..."
                    className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500 text-xs leading-relaxed"
                  />
                </div>

                {/* Buttons block */}
                <div className="flex justify-end gap-3 pt-4 border-t border-white/[0.04]">
                  <button
                    type="button"
                    onClick={() => setIsFormOpen(false)}
                    className="px-4 py-2.5 text-xs text-neutral-400 hover:text-white transition-all font-sans"
                  >
                    Discard Changes
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 text-xs font-semibold rounded-xl bg-amber-500 text-black hover:bg-amber-400 transition-all font-sans font-bold shadow-md"
                  >
                    Save Deal Profile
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
