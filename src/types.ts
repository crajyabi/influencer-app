export interface PlannerPost {
  id: string;
  title: string;
  contentType: 'Reel' | 'Post' | 'Story' | 'Carousel';
  scheduledAt: string;
  status: 'draft' | 'scheduled' | 'published';
  caption: string;
  hashtags: string;
  soundRecommended?: string;
  coverImage?: string;
  audienceNotes?: string;
}

export interface BrandDeal {
  id: string;
  brandName: string;
  contactPerson: string;
  status: 'Lead' | 'Negotiation' | 'Active' | 'Completed';
  proposedValue: number;
  deliverables: string;
  nextFollowUp: string;
  notes: string;
  email: string;
  phone?: string;
  platform?: string; // Instagram, YouTube, TikTok etc
  notesLog?: string[]; // Historic negotiation notes
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  status: 'Active' | 'Pending';
  avatar: string;
}

export interface CreatorSettings {
  niche: string;
  instagramHandle: string;
  assistantTone: string;
  brandColors: string;
  supabaseConnection: string;
  captionPreset: string;
}

export interface InstagramMetric {
  date: string;
  followers: number;
  reach: number;
  engagementRate: number;
  likes: number;
  views: number;
}

export interface Reel {
  id: string;
  title: string;
  category: 'Comedy' | 'Fashion' | 'Education' | 'Vlog' | 'Dance' | 'Travel' | 'Product' | 'Lifestyle' | 'Entertainment' | 'Other';
  status: 'Draft' | 'Ready' | 'Published';
  scheduledAt: string; // ISO String
  videoUrl?: string | null; // base64 source or placeholder cover
  videoName?: string;
  videoSize?: string;
  videoDuration?: number; // duration in seconds
  aspectRatio?: '9:16' | '16:9' | '1:1';
  caption: string;
  hashtags: string;
  audioTrack?: string;
  reelsViews?: number;
  reelsLikes?: number;
  notes?: string;
  uploadedAt: string;
}
