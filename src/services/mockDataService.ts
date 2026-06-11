import { PlannerPost, BrandDeal, InstagramMetric } from "../types";

export interface FollowerMilestone {
  label: string;
  count: number;
  date: string;
  progress: number; // percentage
}

export interface AgeDemographic {
  range: string;
  percentage: number;
}

export interface Geographics {
  country: string;
  percentage: number;
  city: string;
}

export interface RecentContentPerformance {
  id: string;
  title: string;
  contentType: "Reel" | "Post" | "Story" | "Carousel";
  publishedAt: string;
  views: number;
  likes: number;
  comments: number;
  shares: number;
  saves: number;
  engagementRate: number;
  thumbnail: string;
}

export interface DashboardMetrics {
  totalFollowers: number;
  followersGrowthRate: string; // "+14.8%"
  averageEngagementRate: number; // e.g. 5.82
  averageEngagementChange: string; // "+0.45%"
  totalReach30Days: number;
  reachGrowthRate: string; // "+24.2%"
  projectedRevenue: number;
  completedRevenue: number;
  activeBrandDealsCount: number;
}

// 1. Follower trend mock data over last 12 days
export const getFollowersTrend = (): InstagramMetric[] => [
  { date: "May 22", followers: 81200, reach: 35000, engagementRate: 5.12, likes: 2100, views: 18000 },
  { date: "May 23", followers: 81450, reach: 38000, engagementRate: 5.25, likes: 2300, views: 20000 },
  { date: "May 24", followers: 81900, reach: 41000, engagementRate: 5.48, likes: 2450, views: 22500 },
  { date: "May 25", followers: 82120, reach: 36000, engagementRate: 5.30, likes: 2200, views: 19500 },
  { date: "May 26", followers: 82500, reach: 45000, engagementRate: 5.62, likes: 2800, views: 25000 },
  { date: "May 27", followers: 82950, reach: 48000, engagementRate: 5.75, likes: 3100, views: 28400 },
  { date: "May 28", followers: 83200, reach: 42000, engagementRate: 5.45, likes: 2600, views: 24000 },
  { date: "May 29", followers: 83450, reach: 43500, engagementRate: 5.50, likes: 2750, views: 25500 },
  { date: "May 30", followers: 83800, reach: 52000, engagementRate: 5.92, likes: 3400, views: 31000 },
  { date: "May 31", followers: 84010, reach: 49000, engagementRate: 5.70, likes: 3000, views: 29000 },
  { date: "Jun 01", followers: 84150, reach: 47000, engagementRate: 5.65, likes: 2900, views: 27500 },
  { date: "Jun 02", followers: 84250, reach: 55000, engagementRate: 6.15, likes: 3750, views: 34500 },
  { date: "Jun 03", followers: 84580, reach: 58200, engagementRate: 6.34, likes: 3980, views: 38200 },
];

// 2. Audience Demographics mock details
export const getAgeDemographics = (): AgeDemographic[] => [
  { range: "13-17", percentage: 4.8 },
  { range: "18-24", percentage: 32.4 },
  { range: "25-34", percentage: 46.2 },
  { range: "35-44", percentage: 11.5 },
  { range: "45+", percentage: 5.1 },
];

export const getGeographics = (): Geographics[] => [
  { country: "United States", percentage: 38.5, city: "New York" },
  { country: "United Kingdom", percentage: 14.2, city: "London" },
  { country: "Germany", percentage: 9.8, city: "Berlin" },
  { country: "India", percentage: 18.6, city: "Mumbai" },
  { country: "Canada", percentage: 8.4, city: "Toronto" },
  { country: "Australia", percentage: 6.5, city: "Sydney" },
];

// 3. Follower progress toward quarterly target milestones
export const getFollowerMilestones = (): FollowerMilestone[] => [
  { label: "Summer Niche Expansion Goal", count: 85000, date: "June 15, 2026", progress: 99.2 },
  { label: "Aura Certified Influencer Tier", count: 100000, date: "August 01, 2026", progress: 84.5 },
  { label: "Enterprise Sponsorship Bracket", count: 150000, date: "December 30, 2026", progress: 56.4 }
];

// 4. Content Performance metrics by type
export interface ContentTypePerformance {
  type: string;
  views: number;
  engagementRate: number;
  count: number;
  satisfactionPct: number;
  growthPct: number;
  color: string;
}

export const getContentTypePerformance = (): ContentTypePerformance[] => [
  { type: "Reel", views: 924500, engagementRate: 8.45, count: 24, satisfactionPct: 94, growthPct: 22.4, color: "#f59e0b" },
  { type: "Post", views: 184200, engagementRate: 5.12, count: 18, satisfactionPct: 88, growthPct: 8.5, color: "#8b5cf6" },
  { type: "Story", views: 64200, engagementRate: 11.80, count: 85, satisfactionPct: 96, growthPct: 14.1, color: "#ec4899" },
  { type: "Carousel", views: 112500, engagementRate: 6.92, count: 14, satisfactionPct: 91, growthPct: 11.8, color: "#06b6d4" },
];

// 5. Hourly posting heatmap values (optimal engagement output by hour of slot)
export interface HourlyHeatmap {
  day: string;
  slots: { hour: string; score: number }[]; // score representing engagement potential on a scale of 1-10
}

export const getHourlyPostingHeatmap = (): HourlyHeatmap[] => {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const hours = ["08:00", "12:00", "15:00", "18:00", "21:00"];
  
  return days.map(day => {
    return {
      day,
      slots: hours.map(hour => {
        let score = Math.floor(Math.random() * 6) + 4; // Base score 4-9
        // Overrides for optimal times
        if ((day === "Sat" || day === "Sun") && hour === "18:00") score = 10;
        if (day === "Fri" && hour === "18:00") score = 9.8;
        if (hour === "12:00" || hour === "18:00") score = Math.min(10, score + 2);
        return { hour, score };
      })
    };
  });
};

// 6. Recent Published Content (with actual rich mock video loop statistics)
export const getRecentPosts = (): RecentContentPerformance[] => [
  {
    id: "post-1",
    title: "✨ Micro-Branding Frameworks to Double Client Retainers",
    contentType: "Reel",
    publishedAt: "2026-06-02T18:30:00Z",
    views: 148500,
    likes: 12450,
    comments: 842,
    shares: 4230,
    saves: 3120,
    engagementRate: 11.2,
    thumbnail: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "post-2",
    title: "⚡ 5 Visual Styling Rules for Seamless iPad Filming & Audio Alignment",
    contentType: "Carousel",
    publishedAt: "2026-05-30T15:00:00Z",
    views: 92400,
    likes: 8120,
    comments: 412,
    shares: 1890,
    saves: 2450,
    engagementRate: 7.8,
    thumbnail: "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "post-3",
    title: "🎨 Inside my $15K Designer Home Studio Setup Tour & Cable Routing",
    contentType: "Reel",
    publishedAt: "2026-05-28T19:00:00Z",
    views: 215400,
    likes: 18950,
    comments: 1120,
    shares: 6890,
    saves: 9540,
    engagementRate: 13.4,
    thumbnail: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "post-4",
    title: "🎙️ Secrets to Getting High-Ticket Sponsors Without 100K Followers",
    contentType: "Post",
    publishedAt: "2026-05-25T14:30:00Z",
    views: 65100,
    likes: 4210,
    comments: 310,
    shares: 890,
    saves: 1120,
    engagementRate: 6.9,
    thumbnail: "https://images.unsplash.com/photo-1590608897129-79da98d15969?auto=format&fit=crop&w=600&q=80",
  }
];

// 7. Enriched planned/upcoming content helper, incorporating custom images
export const getEnrichedUpcomingPosts = (currentPlanner: PlannerPost[]): PlannerPost[] => {
  const defaults: PlannerPost[] = [
    {
      id: "demo-plan-1",
      title: "🎨 Summer Retro Aesthetic Moodboard Compilation & Grading",
      contentType: "Reel",
      scheduledAt: new Date(Date.now() + 86400000 * 1.5).toISOString(), // 1.5 days from now
      status: "scheduled",
      caption: "Retro designs are dominating the charts right now. Here's a complete framework on how to match typography to analog noise filters on iPad.",
      hashtags: "#vintagevibes #typography #creativegrowth #ipadproduction",
      soundRecommended: "Lo-Fi Dusk Chill Track",
      coverImage: "https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=600&q=80",
      audienceNotes: "Push specifically to creatives and UI visual editors."
    },
    {
      id: "demo-plan-2",
      title: "🎙️ High-Density Sponsorship Pitch Script Live Walkthrough",
      contentType: "Carousel",
      scheduledAt: new Date(Date.now() + 86400000 * 3.2).toISOString(), // 3.2 days from now
      status: "scheduled",
      caption: "Stop sending 40-page PDF media kits. Send a clean, high-impact notion link instead. Audit the single page that converts 40% of leads.",
      hashtags: "#sponsor #creatoreconomy #influencertips #marketing101",
      soundRecommended: "Kavinsky - Synth Ambience",
      coverImage: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=600&q=80",
      audienceNotes: "Focus on distribution at Thursday noon."
    }
  ];

  // Filter current scheduled posts from the custom user state so they match
  const scheduledOnes = currentPlanner.filter(p => p.status === "scheduled");
  return [...scheduledOnes, ...defaults].slice(0, 4);
};

// Compute aggregation state across brand deals and content
export const computeDashboardState = (brands: BrandDeal[]): DashboardMetrics => {
  const signedDeals = brands.filter(b => b.status === "Active" || b.status === "Completed");
  const completedDeals = brands.filter(b => b.status === "Completed");
  
  const projectedRevenue = brands.reduce((total, b) => {
    if (b.status === "Active" || b.status === "Negotiation") {
      return total + (b.proposedValue || 0);
    }
    return total;
  }, 0);

  const completedRevenue = completedDeals.reduce((total, b) => total + (b.proposedValue || 0), 0);
  const activeBrandDealsCount = brands.filter(b => b.status === "Active" || b.status === "Negotiation").length;

  return {
    totalFollowers: 84580,
    followersGrowthRate: "+15.2%",
    averageEngagementRate: 6.34,
    averageEngagementChange: "+0.52%",
    totalReach30Days: 1245000,
    reachGrowthRate: "+28.4%",
    projectedRevenue: projectedRevenue || 14500, // Default fallback if zero deals
    completedRevenue: completedRevenue || 4800,
    activeBrandDealsCount: activeBrandDealsCount || 3
  };
};
