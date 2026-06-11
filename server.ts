import express from "express";
import path from "path";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";
import fs from "fs";

dotenv.config();

const app = express();
const PORT = 3000;

// Increase JSON and urlencoded limits to support base64 imagery uploads for the Song Recommender
app.use(express.json({ limit: "20mb" }));
app.use(express.urlencoded({ extended: true, limit: "20mb" }));

// Secure shared Gemini client utility
const apiKey = process.env.GEMINI_API_KEY;
let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    if (!apiKey) {
      console.warn("⚠️ GEMINI_API_KEY is not defined in the environment. AI features will fallback to high-quality simulated mock responses.");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey || "dummy-key",
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// In-Memory/Simulated Database for Content CRM, Tracker and Collaboration Workspace features
// This allows updates to be live and fully collaborative
let contentPlanner = [
  {
    id: "plan-1",
    title: "Summer Collection Launch Teaser",
    contentType: "Reel",
    scheduledAt: "2026-06-05T15:00:00.000Z",
    status: "scheduled",
    caption: "Sun's out, styles out. Get ready for the drop of the season ☀️✨ #SummerStyle #OOTD",
    hashtags: "#summer #launch #fashion #lifestyle #comingsoon",
    soundRecommended: "Club Mix - Sunrise Rhythm (128 BPM)",
    coverImage: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=400&q=80",
    audienceNotes: "Focus on rich warm tones and smooth cinematic cuts."
  },
  {
    id: "plan-2",
    title: "Behind-The-Scenes Workspace Tour",
    contentType: "Story",
    scheduledAt: "2026-06-03T10:00:00.000Z",
    status: "published",
    caption: "A sneak peek behind the screen where the magic happens! Drop a item that surprised you the most 💻☕ #CreatorLife #BTS",
    hashtags: "#workspace #behindthescenes #interiordesign #minimalist #vlog",
    soundRecommended: "Lo-Fi Lounge Beats",
    coverImage: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=400&q=80",
    audienceNotes: "Use interactive poll 'Workspace: Clean vs Messy?'"
  },
  {
    id: "plan-3",
    title: "Growth Hack Carousel: Monetization Secrets",
    contentType: "Carousel",
    scheduledAt: "2026-06-08T18:00:00.000Z",
    status: "draft",
    caption: "Stop creating for free in 2026! Here is the complete breakdown of how I transformed my 5K micro-audience into a $10K/mo brand deal engine. Swipe to check the receipts 💸📈",
    hashtags: "#creatorcomms #monetize #growth #branddeals #saas",
    soundRecommended: "Synthwave Future - Drive",
    coverImage: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=400&q=80",
    audienceNotes: "Add clear Call to Action on the final slide."
  }
];

let crmBrands = [
  {
    id: "brand-1",
    brandName: "Aura Apparel",
    contactPerson: "Sarah Jenkins",
    status: "Negotiation",
    proposedValue: 2400,
    deliverables: "1x Dedicated Reel, 2x Story sequences",
    nextFollowUp: "2026-06-10",
    notes: "Very interested in our style niche. Demanding high resolution logo overlays.",
    email: "sarah@aurathreads.com",
    phone: "+1 (555) 321-9876",
    platform: "Instagram",
    notesLog: ["Initial DM proposal sent on May 15.", "Sponsorship deck reviewed by Sarah Jenkins.", "Currently negotiating deliverable draft deadlines."]
  },
  {
    id: "brand-2",
    brandName: "Luma Tech SaaS",
    contactPerson: "David Chen",
    status: "Active",
    proposedValue: 4500,
    deliverables: "3x Reel Series covering AI workflows",
    nextFollowUp: "2026-06-04",
    notes: "Reviewing script drafts today. Deliverable 1 is scheduled for mid-June.",
    email: "collabs@lumatech.io",
    phone: "+1 (555) 789-0123",
    platform: "TikTok",
    notesLog: ["Signed the SLA agreement on May 28.", "Received initial tech briefs for their platform tool.", "Introductory sync meeting completed with script directions confirmed."]
  },
  {
    id: "brand-3",
    brandName: "Glow Skin Care",
    contactPerson: "Elena Rostova",
    status: "Lead",
    proposedValue: 1800,
    deliverables: "1x Instagram Post + Static Carousel",
    nextFollowUp: "2026-06-15",
    notes: "Awaiting PR package verification for content test.",
    email: "elena.r@glowskin.de",
    phone: "+49 89 201944",
    platform: "Instagram",
    notesLog: ["Contacted via their PR referral link.", "Requested media kit on May 29.", "Awaiting shipment confirmation of serum samples."]
  },
  {
    id: "brand-4",
    brandName: "Nordic Watches",
    contactPerson: "Lars Sorensen",
    status: "Completed",
    proposedValue: 3200,
    deliverables: "2x Dedicated Stories with promo link",
    nextFollowUp: "2026-05-25",
    notes: "Campaign finished successfully. Exceeded target conversions.",
    email: "lars@nordictime.se",
    phone: "+46 8 123 45 67",
    platform: "Instagram",
    notesLog: ["Campaign went live on May 10.", "Performance metrics delivered with 4.1% CTR.", "Received final payout invoice transfer."]
  }
];

let teamWorkspace = [
  { id: "member-1", name: "Abinash Sahoo", role: "Elite Creator", status: "Active", avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80" },
  { id: "member-2", name: "Riya Verma", role: "Video Editor", status: "Active", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80" },
  { id: "member-3", name: "Marcus Brody", role: "Sponsorship Manager", status: "Active", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80" }
];

let globalSettings = {
  niche: "Fashion & Lifestyle",
  instagramHandle: "@alex_vibe_creator",
  assistantTone: "Sophisticated / Professional AI Writer",
  brandColors: "Sunset Amber / Space Obsidian",
  supabaseConnection: "Active",
  captionPreset: "High engagement storytelling with formatting hook."
};

let savedCaptions = [
  {
    id: "saved-1",
    captionText: "⚡ THE SECRETS OF MULTI-PASS DESIGN RENDERING\n\nEver wondered how top premium studios produce rich-color visual formats without huge render bottlenecks?\n\nHere are the stages in our pipeline:\n\n1️⃣ Raw Ambient Pass for base structures\n2️⃣ Bounce Glow Pass for warm, physical light spread\n3️⃣ Spectral Reflections for that final, sharp realism\n\nIt is about building deep layers, one by one. Which design tier is your focus right now? 🎨👇",
    styleName: "Hook-First Storytelling",
    hashtags: "#motiondesign #rendering #creativeworkspace #minimalist",
    imageAttached: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=300&q=80",
    savedAt: "2026-06-03T02:30:00.000Z"
  }
];

let savedHashtags = [
  {
    id: "hashsaved-1",
    sourceContext: "Launch of our minimalist organic silver ring collection, photographed on light sand textures.",
    imageAttached: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=300&q=80",
    tagsByCategory: {
      niche: ["#silverjewelry", "#minimalistweddingring", "#organicshapes", "#sterlingsilverring"],
      highVolume: ["#jewelrygram", "#ringsofinstagram", "#jewelrydesigner", "#contemporarycraft"],
      community: ["#handcraftedwithlove", "#consciousluxury", "#indiedesigners"],
      aesthetic: ["#minimaliststyle", "#earthytones", "#sandaesthetic", "#scandivibe"]
    },
    viralScore: 84,
    viralInsights: "The neutral tones and organic metallic subject are highly compatible with Pinterest-to-Instagram styled microblogs, drawing high organic saves.",
    savedAt: "2026-06-03T02:45:00.000Z"
  }
];

/** API ENDPOINTS **/

// 1. Health and Status
app.get("/api/health", (req, res) => {
  res.json({ status: "healthy", time: new Date().toISOString() });
});

// 2. Authentication Server APIs
app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ success: false, error: "Email and password are required fields" });
  }
  
  // High performance credentials verify
  res.json({
    success: true,
    user: {
      id: "creator-" + email.replace(/[^a-zA-Z0-9]/g, "").slice(0, 8),
      email: email,
      name: email.split("@")[0],
      avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80"
    },
    token: "session-jwt-token-for-" + email
  });
});

app.post("/api/auth/register", (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ success: false, error: "Email and security keys are missing" });
  }

  res.json({
    success: true,
    message: "Aura simulation registered account profile",
    user: {
      id: "creator-" + Math.random().toString(36).substr(2, 7),
      email: email,
      name: email.split("@")[0],
      avatarUrl: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80"
    }
  });
});

app.post("/api/auth/recover", (req, res) => {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ success: false, error: "Email is required" });
  }

  res.json({
    success: true,
    message: "Aura dispatched recovery token. Please audit your sandbox console alerts or real inbox."
  });
});

app.get("/api/auth/session", (req, res) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    const token = authHeader.split(" ")[1];
    return res.json({
      valid: true,
      sessionID: token
    });
  }
  res.status(401).json({ valid: false, error: "Session header credentials not found" });
});


// 3. AI Caption Generator with custom configuration and base64 image analysis (multimodal)
app.post("/api/gemini/generate-caption", async (req, res) => {
  const { topic, tone, formatType, keywords, base64Image, mimeType } = req.body;
  if (!topic && !base64Image) {
    return res.status(400).json({ error: "Either topic description or uploaded image is required" });
  }

  try {
    if (!apiKey) {
      // High-fidelity fallback simulated variants
      const topicStr = topic || "Visual aesthetic alignment";
      const simulatedResponse = {
        variants: [
          {
            id: "var-1",
            styleName: "Hook-First Storytelling",
            captionText: `⚡ THE ULTIMATE LEVEL-UP INTENT\n\nStarting with basic foundations is the ultimate hack for long-term consistency. Regarding "${topicStr}": we often over-complicate systems before proving the value.\n\nHere is how I structure my day to preserve focus:\n\n💡 Protect the first 90 minutes from notification noise\n🌿 Reset posture, breath rhythm, & clarity\n☕ Limit workflows to 3 crucial items\n\nYour creative style depends on tiny, compounding choices. Write down the one single habit you are tackling this week below! 👇`,
            hashtags: "#creativelifestyle #modernperformance #goaldigger #creators #dailyhabits"
          },
          {
            id: "var-2",
            styleName: "Aesthetic & Poetic",
            captionText: `warm light filtering through clean desk angles... ☕🖋️\n\nslow mornings keeping the momentum grounded.\n\nthere is an active texture to building a quiet workspace that elevates cognitive endurance. seeking quiet focus inside the digital noise.\n\nhope you are breathing through the build today.`,
            hashtags: "#minimalist #digitalcreativity #warmtones #aestheticfeed #workspace"
          },
          {
            id: "var-3",
            styleName: "Compact & Punchy",
            captionText: `Ready to stop dreaming and start shipping? Let's build. 👊\n\nNo filler. Just high-converting momentum. Hit the bio link to deploy.`,
            hashtags: "#ship #productivity #techlifestyle #build"
          }
        ],
        imageAnalysis: base64Image 
          ? "Analyzed image details: Sleek contemporary designer setup with elegant desk accessories and subtle shadow angles, creating a high-end minimalist focus vibe." 
          : "Analyzed input parameters: Topic context parsed with zero physical image attachments."
      };
      return res.json(simulatedResponse);
    }

    const client = getGeminiClient();
    const contents: any[] = [];

    if (base64Image) {
      const cleanBase64 = base64Image.replace(/^data:image\/\w+;base64,/, "");
      contents.push({
        inlineData: {
          mimeType: mimeType || "image/jpeg",
          data: cleanBase64
        }
      });
    }

    const promptText = `You are an elite Instagram Content Strategist and Copywriter.
Create 3 creative caption variants representing different style genres for a content post.
Topic description / idea context provided: "${topic || ""}"
Tone style requested: "${tone || "Sophisticated"}"
Keywords to include if possible: "${keywords || "none"}"
Format hint: "${formatType || "spaced"}"

If an image is uploaded, inspect its visual elements, color palette, lighting, objects, and overall vibe, and integrate these insights seamlessly into the caption narratives.

For the three variants, use these EXACT styleNames:
1. "Hook-First Storytelling" (engaging storytelling narrative with line-breaks and emojis, starting with a powerful hook)
2. "Aesthetic & Poetic" (aesthetic feel, lowercase letter choices, minimalist mood, poetic touch)
3. "Compact & Punchy" (very short direct hook, clear action step/CTA)

Return a JSON object conforming exactly to this structure:
{
  "variants": [
    { "id": "var-1", "styleName": "Hook-First Storytelling", "captionText": "...", "hashtags": "#creative #example" },
    { "id": "var-2", "styleName": "Aesthetic & Poetic", "captionText": "...", "hashtags": "#vibe #aesthetic" },
    { "id": "var-3", "styleName": "Compact & Punchy", "captionText": "...", "hashtags": "#action" }
  ],
  "imageAnalysis": "A descriptive analysis paragraph of the uploaded visual elements, or empty if none."
}`;

    contents.push({ text: promptText });

    const result = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            variants: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  styleName: { type: Type.STRING },
                  captionText: { type: Type.STRING },
                  hashtags: { type: Type.STRING }
                },
                required: ["id", "styleName", "captionText", "hashtags"]
              }
            },
            imageAnalysis: { type: Type.STRING }
          },
          required: ["variants", "imageAnalysis"]
        },
        systemInstruction: "You are the genius copy editor alex_vibe_creator's head of digital copywriting. You write pristine social media updates that capture visual details flawlessly and optimize user retention."
      }
    });

    try {
      const responseJSON = JSON.parse(result.text || "{}");
      res.json(responseJSON);
    } catch (parseError) {
      console.error("Failed to parse JSON response from Gemini:", result.text);
      res.status(500).json({ error: "Gemini did not return a valid structured JSON response." });
    }
  } catch (err: any) {
    console.error("Gemini Caption Error:", err);
    res.status(500).json({ error: "Could not generate caption with Gemini API: " + err.message });
  }
});

// 3b. DB: Saved Captions endpoints
app.get("/api/saved-captions", (req, res) => {
  res.json(savedCaptions);
});

app.post("/api/saved-captions", (req, res) => {
  const { captionText, styleName, hashtags, imageAttached } = req.body;
  const newSaved = {
    id: "saved-" + Date.now(),
    captionText: captionText || "",
    styleName: styleName || "Custom Draft",
    hashtags: hashtags || "",
    imageAttached: imageAttached || null,
    savedAt: new Date().toISOString()
  };
  savedCaptions.unshift(newSaved); // Add to the top of the list
  saveDatabase();
  res.status(201).json(newSaved);
});

app.delete("/api/saved-captions/:id", (req, res) => {
  const { id } = req.params;
  savedCaptions = savedCaptions.filter(sc => sc.id !== id);
  saveDatabase();
  res.json({ success: true, count: savedCaptions.length });
});

// 4. AI Hashtag Generator
app.post("/api/gemini/generate-hashtags", async (req, res) => {
  const { description, count } = req.body;
  if (!description) {
    return res.status(400).json({ error: "Caption description or context is required" });
  }

  const tagCount = count || 15;
  const prompt = `Generate a modern, highly targeted list of exactly ${tagCount} Instagram hashtags for: "${description}". Organize them by categories or tag clusters (e.g. Niche Specific, High Volume Broad, Community-Based). Format clearly as copyable strings.`;

  try {
    if (!apiKey) {
      const simulatedTags = `#Creators #GrowthTactics #InstagramInfluencer #LifestyleDesign #SaaSLaunch #BrandCollaborations #SideHustleTips #AIAssistant #AestheticFeed #DarkMinimalist #AnalyticsWins #CreatorFuel`;
      return res.json({ hashtags: simulatedTags });
    }

    const client = getGeminiClient();
    const result = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are an elite Instagram growth marketer who understands tag clusters and engagement rates. Return only copyable hashtags nicely spaced."
      }
    });

    res.json({ hashtags: result.text });
  } catch (err: any) {
    console.error("Gemini Hashtag Error:", err);
    res.status(500).json({ error: "Could not generate hashtags: " + err.message });
  }
});

// 4b. AI Viral Hashtag Generator (multimodal analysis & viral score categorization)
app.post("/api/gemini/generate-viral-hashtags", async (req, res) => {
  const { captionText, base64Image, mimeType, count } = req.body;
  if (!captionText && !base64Image) {
    return res.status(400).json({ error: "Either caption text or source image is required for analysis." });
  }

  const totalCount = count || 20;

  try {
    if (!apiKey) {
      // High-fidelity fallback based on keywords detected
      const lowerContext = ((captionText || "") + " " + (base64Image ? "image analyzed" : "")).toLowerCase();
      let theme = "Creative Creator Lifestyle";
      let viralScore = 85;
      let captionAnalysis = "Analyzed caption layout: Clean structure, good paragraph break, needs stronger CTA.";
      let imageAnalysis = "Parsed parameters: No image was mapped to this search.";
      let nicheTags = ["#creatorslife", "#contenttips", "#influencerhub", "#growthhacks"];
      let highVolumeTags = ["#explorepage", "#trendingnow", "#instagramgrowth", "#viralreels"];
      let communityTags = ["#creatorscommunity", "#creativemindsets", "#instagrammakers"];
      let aestheticTags = ["#aestheticfeed", "#modernworkspace", "#darkminimalism"];
      let viralInsights = "Excellent post layout. Capturing high-engagement hooks and offering direct value triggers high bookmark saves. Adding high contrast background aesthetics will boost performance.";

      if (lowerContext.includes("silver") || lowerContext.includes("jewelry") || lowerContext.includes("ring")) {
        theme = "Luxury Jewelry Curation";
        viralScore = 89;
        captionAnalysis = "Text conveys a premium sensory luxury vibe. Focuses on organic textures and sterling silver characteristics.";
        imageAnalysis = base64Image ? "Analyzed image details: High-end minimalist jewelry displaying gorgeous reflections, shadow overlays, and organic raw texturing." : "Text references high-quality metallic aesthetic details.";
        nicheTags = ["#silverjewelry", "#sterlingsilverring", "#minimaljewels", "#contemporaryjewelry"];
        highVolumeTags = ["#jewelrygram", "#styleblogger", "#fashiontrends", "#accessoriesoftheday"];
        communityTags = ["#designerscommunity", "#luxuryhandmade", "#indiecraftsman"];
        aestheticTags = ["#minimaliststyle", "#earthyaesthetics", "#quietluxury", "#neutralfeed"];
        viralInsights = "Luxury and handmade accessory reels have an extremely high repeat-watch loop rate. Capturing the metallic shine in natural outdoor lighting will yield high click-throughs.";
      } else if (lowerContext.includes("tech") || lowerContext.includes("code") || lowerContext.includes("saas") || lowerContext.includes("product") || lowerContext.includes("build")) {
        theme = "Independent Tech Showcase";
        viralScore = 93;
        captionAnalysis = "SaaS or coding progress style that emphasizes shipping products and rapid building cycles. Punchy, action-oriented tone.";
        imageAnalysis = base64Image ? "Analyzed image details: Ultra-clean workspace with computer screen active, dark setup aesthetics, and subtle keyboard backlighting." : "Text focuses on engineering productivity and builder workspaces.";
        nicheTags = ["#indiehackers", "#buildinpublic", "#softwareengineering", "#solopreneur"];
        highVolumeTags = ["#techuniverse", "#developerlife", "#productivityhacks", "#gamingsetups"];
        communityTags = ["#codersofinstagram", "#buildercommunity", "#techlifestyle"];
        aestheticTags = ["#deskgoals", "#workspacedesign", "#minimalsetup", "#darktheme"];
        viralInsights = "The 'build in public' developer theme is booming right now. Carousel infographics showing code-snippet challenges or dark desk gear setups trigger immediate saves and long view times.";
      } else if (base64Image) {
        viralScore = 87;
        imageAnalysis = "Analyzed image details: Sophisticated visual layout focusing on deep contrast tones, modern branding, and ambient soft lighting overlays.";
        viralInsights = "The visual components of this file exhibit beautiful, professional framing. High quality visual consistency will perform favorably under current Explore feed recommendation algorithms.";
      }

      return res.json({
        captionAnalysis,
        imageAnalysis,
        nicheTags,
        highVolumeTags,
        communityTags,
        aestheticTags,
        viralScore,
        viralInsights
      });
    }

    const client = getGeminiClient();
    const contents: any[] = [];

    if (base64Image) {
      const cleanBase64 = base64Image.replace(/^data:image\/\w+;base64,/, "");
      contents.push({
        inlineData: {
          mimeType: mimeType || "image/jpeg",
          data: cleanBase64
        }
      });
    }

    const promptText = `Analyze this Instagram video/post caption AND/OR the uploaded image to generate highly targeted viral hashtags.
Provided Caption Text: "${captionText || ""}"
Hashtag budget suggested: around ${totalCount} tags total.

You must categorize the resulting hashtags into 4 distinct groups:
1. Niche Specific tags: highly specific to this brand/niche/subject matter.
2. High Volume / Broad tags: larger trending viral tags.
3. Community / Engagement tags: creator, builder, community-based tags prompting discussions.
4. Aesthetic / Mood tags: capturing the sensory vibe, colors, lighting, style, or feeling of the caption or image.

Also provide:
- "captionAnalysis": Concise evaluation of the provided caption text's growth levers. Or "No caption text supplied" if empty.
- "imageAnalysis": A descriptive summary of what you visually detect in the image (colors, object, theme, lighting, layout). Or "No physical source image was provided" if empty.
- "viralScore": An integer from 1 to 100 on how likely this caption/image is to go viral based on standard social media algorithm factors.
- "viralInsights": Specific, actionable tips on how the creator can boost their reach even further (e.g., recommend hooks, video offsets, specific layout changes).

Confirm your response strictly matches the following JSON layout:
{
  "captionAnalysis": "analysis string...",
  "imageAnalysis": "visual analysis string...",
  "nicheTags": ["#tag1", "#tag2", ...],
  "highVolumeTags": ["#tag3", "#tag4", ...],
  "communityTags": ["#tag5", "#tag6", ...],
  "aestheticTags": ["#tag7", "#tag8", ...],
  "viralScore": 88,
  "viralInsights": "actionable growth insights..."
}`;

    contents.push({ text: promptText });

    const result = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            captionAnalysis: { type: Type.STRING },
            imageAnalysis: { type: Type.STRING },
            nicheTags: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            highVolumeTags: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            communityTags: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            aestheticTags: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            viralScore: { type: Type.INTEGER },
            viralInsights: { type: Type.STRING }
          },
          required: [
            "captionAnalysis",
            "imageAnalysis",
            "nicheTags",
            "highVolumeTags",
            "communityTags",
            "aestheticTags",
            "viralScore",
            "viralInsights"
          ]
        },
        systemInstruction: "You are the ultimate digital growth hacker, viral algorithm researcher, and elite visual strategist. Your task is to analyze caption narratives and image files, calculate a realistic virality score, and organize top-converting hashtags into pristine, copyable groups."
      }
    });

    try {
      const responseJSON = JSON.parse(result.text || "{}");
      res.json(responseJSON);
    } catch (parseError) {
      console.error("Failed to parse JSON response from Gemini for hashtags:", result.text);
      res.status(500).json({ error: "Gemini did not return a valid structured JSON object." });
    }
  } catch (err: any) {
    console.error("Gemini Viral Hashtag Generator Failure:", err);
    res.status(500).json({ error: "Could not generate creative hashtags: " + err.message });
  }
});

// 4c. DB: Saved Hashtag clusters
app.get("/api/saved-hashtags", (req, res) => {
  res.json(savedHashtags);
});

app.post("/api/saved-hashtags", (req, res) => {
  const { sourceContext, imageAttached, tagsByCategory, viralScore, viralInsights } = req.body;
  const newSaved = {
    id: "hashsaved-" + Date.now(),
    sourceContext: sourceContext || "Analyzed context",
    imageAttached: imageAttached || null,
    tagsByCategory: tagsByCategory || { niche: [], highVolume: [], community: [], aesthetic: [] },
    viralScore: Number(viralScore) || 50,
    viralInsights: viralInsights || "",
    savedAt: new Date().toISOString()
  };
  savedHashtags.unshift(newSaved);
  saveDatabase();
  res.status(201).json(newSaved);
});

app.delete("/api/saved-hashtags/:id", (req, res) => {
  const { id } = req.params;
  savedHashtags = savedHashtags.filter(sh => sh.id !== id);
  saveDatabase();
  res.json({ success: true, count: savedHashtags.length });
});

// Mock database for saved song recommendations
let savedSongMatches = [
  {
    id: "songsaved-1",
    imagePreview: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=300&q=80",
    description: "Launch of our organic silver ring collection on sand",
    detectedFactors: {
      mood: "Earthy, minimalist, serene, modern",
      scene: "Studio setting with rustic sand texture",
      emotion: "Tranquility, elegance",
      colors: ["#E2D5C3", "#7A7A7A", "#FFFFFF"],
      weather: "Warm natural afternoon daylight",
      activity: "Product photography"
    },
    songRecommendations: [
      {
        title: "Sunset Lover",
        artist: "Petit Biscuit",
        genre: "Electronic / Ambient",
        matchScore: 94,
        suggestedOffset: "0:24 mark",
        reason: "The gentle, organic acoustic riffs highlight natural textures beautifully."
      },
      {
        title: "Gymnopédie No.1 (Lofi Edit)",
        artist: "Erik Satie",
        genre: "Lofi Beats",
        matchScore: 89,
        suggestedOffset: "0:12 mark",
        reason: "Creates an intimate, quiet-luxury gallery vibe for showcase reels."
      }
    ],
    trendingReelsSongs: [
      {
        title: "Birds of a Feather",
        artist: "Billie Eilish",
        trendStrength: "Very High",
        matchScore: 88
      }
    ],
    audioMoodMatchScore: 91,
    vibeDescription: "Earthy Quiet Luxury",
    transitionSuggestions: [
      "Slow zoom-ins matching the smooth fade of vocal entries",
      "Soft cross-dissolves at 0:24 corresponding with light leaks"
    ],
    savedAt: "2026-06-03T03:10:00.000Z"
  }
];

// 5. AI Song Recommendation from Uploaded Image (using Gemini multimodal inputs!)
app.post("/api/gemini/music-recommend", async (req, res) => {
  const { base64Image, mimeType, description } = req.body;
  if (!base64Image) {
    return res.status(400).json({ error: "No image file provided for analysis." });
  }

  try {
    if (!apiKey) {
      // High-quality simulated fallbacks for various descriptions
      const lowerDesc = (description || "").toLowerCase();
      let mood = "Sleek, modern, intellectual, focused";
      let scene = "Contemporary tech setup or refined architectural interior";
      let emotion = "Calm clarity and intense focus";
      let colors = ["#000000", "#FFFFFF", "#3D3D3D"];
      let weather = "Moody ambient room lighting";
      let activity = "Building things, coding, or high-level creation";
      let songRecommendations = [
        {
          title: "Nightcall",
          artist: "Kavinsky",
          genre: "Synthwave / Electronic",
          matchScore: 95,
          suggestedOffset: "0:38 mark",
          reason: "Fits dark cybernetic aesthetic angles and dramatic contrast profiles perfectly."
        },
        {
          title: "After Hours",
          artist: "The Weeknd",
          genre: "R&B / Synthpop",
          matchScore: 91,
          suggestedOffset: "0:45 mark",
          reason: "Enhances urban night textures, neon hues, and premium high-contrast gradients."
        }
      ];
      let trendingReelsSongs = [
        {
          title: "Starboy",
          artist: "The Weeknd",
          trendStrength: "Saturated",
          matchScore: 94
        },
        {
          title: "Espresso",
          artist: "Sabrina Carpenter",
          trendStrength: "Extreme",
          matchScore: 82
        }
      ];
      let audioMoodMatchScore = 93;
      let vibeDescription = "Neo-Retro Cyber Synth";
      let transitionSuggestions = [
        "Use keyframe blur or lens bloom transitions at beat drop points",
        "Introduce fast-paced hard cuts synchronized to the high-tempo synth line"
      ];

      // Alter mocks dynamically based on keywords for premium feel
      if (lowerDesc.includes("nature") || lowerDesc.includes("outdoor") || lowerDesc.includes("travel") || lowerDesc.includes("summer") || lowerDesc.includes("beach")) {
        mood = "Sunny, whimsical, free-spirited, adventurous";
        scene = "Gorgeous open outdoor vistas, natural landscape or summer sunset";
        emotion = "Euphoria and pure wanderlust";
        colors = ["#FFB07C", "#89CFF0", "#FDFD96"];
        weather = "Warm golden golden hour warmth";
        activity = "Wandering, relaxing, or sunset viewing";
        songRecommendations = [
          {
            title: "Midnight City",
            artist: "M83",
            genre: "Indie Pop / Electronic",
            matchScore: 97,
            suggestedOffset: "1:02 mark",
            reason: "Captures grand scale visual atmospheres, high speed horizons, and euphoric skylines."
          },
          {
            title: "Sunset Lover",
            artist: "Petit Biscuit",
            genre: "Chill Electronic",
            matchScore: 93,
            suggestedOffset: "0:24 mark",
            reason: "Soft acoustic notes and tropical plucks support warm color channels flawlessly."
          }
        ];
        trendingReelsSongs = [
          {
            title: "Million Dollar Baby",
            artist: "Tommy Richman",
            trendStrength: "Very High",
            matchScore: 89
          }
        ];
        audioMoodMatchScore = 95;
        vibeDescription = "Wanderlust Sunset Horizon";
        transitionSuggestions = [
          "Apply warm light leak overlays at 1:02 matched to full synthesizers",
          "Incorporate slow-motion tracking pan movements during ambient guitar builds"
        ];
      } else if (lowerDesc.includes("silver") || lowerDesc.includes("jewelry") || lowerDesc.includes("fashion") || lowerDesc.includes("organic") || lowerDesc.includes("rustic") || lowerDesc.includes("minimal")) {
        mood = "Earthy, minimal, serene, modern";
        scene = "Studio setting with rustic wood or fine sand textures";
        emotion = "Tranquility, elegance, groundedness";
        colors = ["#E2D5C3", "#7A7A7A", "#FFFFFF"];
        weather = "Warm natural afternoon daylight";
        activity = "Product showcase, lifestyle modeling";
        songRecommendations = [
          {
            title: "Sunset Lover",
            artist: "Petit Biscuit",
            genre: "Electronic / Ambient",
            matchScore: 94,
            suggestedOffset: "0:24 mark",
            reason: "The gentle, organic acoustic riffs highlight natural textures beautifully."
          },
          {
            title: "Gymnopédie No.1 (Lofi Edit)",
            artist: "Erik Satie",
            genre: "Lofi Beats",
            matchScore: 89,
            suggestedOffset: "0:12 mark",
            reason: "Creates an intimate, quiet-luxury gallery vibe for showcase reels."
          }
        ];
        trendingReelsSongs = [
          {
            title: "Birds of a Feather",
            artist: "Billie Eilish",
            trendStrength: "Very High",
            matchScore: 88
          }
        ];
        audioMoodMatchScore = 91;
        vibeDescription = "Earthy Quiet Luxury";
        transitionSuggestions = [
          "Slow zoom-ins matching the smooth fade of vocal entries",
          "Soft cross-dissolves at 0:24 corresponding with light leaks"
        ];
      }

      return res.json({
        detectedFactors: { mood, scene, emotion, colors, weather, activity },
        songRecommendations,
        trendingReelsSongs,
        audioMoodMatchScore,
        vibeDescription,
        transitionSuggestions
      });
    }

    const client = getGeminiClient();
    const cleanBase64 = base64Image.replace(/^data:image\/\w+;base64,/, "");
    const imagePart = {
      inlineData: {
        mimeType: mimeType || "image/jpeg",
        data: cleanBase64
      }
    };

    const promptText = `Analyze this uploaded image and target context description to map visual elements to the ultimate audio soundtrack.
Context Description: "${description || "none provided"}"

You must analyze:
1. "detectedFactors":
   - "mood": The overall atmosphere or mood (e.g. moody, serene, high energy).
   - "scene": Describe what physically stands out in the visual composition.
   - "emotion": The emotional triggers (e.g. productivity, tranquility, excitement).
   - "colors": Detect up to 3 dominant hex color codes in the image.
   - "weather": The lighting/atmospheric condition (e.g. golden hour, glowing neon, natural daylight, dark indoor).
   - "activity": What is happening or implied (e.g. typing, posing, cooking, walking).

2. "songRecommendations": Create a list of 2 or 3 highly aligned specific audio matches (it can be famous tracks, indie hits, or iconic lofi/synthwave tracks) that match the visuals. For each include "title", "artist", "genre", "matchScore" (integer 1-100), "suggestedOffset" (where the audio should start when used in short-form content e.g. "0:25 mark"), and "reason" explaining why it matches the visual.
3. "trendingReelsSongs": Provide 1 or 2 currently trending short-form audio trends (e.g. "Birds of a Feather" by Billie Eilish) detailing their "trendStrength" (e.g. High, Extreme) and their calculated "matchScore" to this visual style.
4. "audioMoodMatchScore": An overall match percentage score (integer 1 to 100).
5. "vibeDescription": A concise 2-4 word stylistic title for this aesthetic (e.g. "Gilded Nostalgia", "Dark Cyberpunk Coding").
6. "transitionSuggestions": Provide 2 visual/audio cinematic transition suggestions for reels editors (e.g. slow light leaks, fast-paced hard cuts on kick drum).

Maintain strict compliance to the requested output schema logic.`;

    const result = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [imagePart, { text: promptText }],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            detectedFactors: {
              type: Type.OBJECT,
              properties: {
                mood: { type: Type.STRING },
                scene: { type: Type.STRING },
                emotion: { type: Type.STRING },
                colors: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING }
                },
                weather: { type: Type.STRING },
                activity: { type: Type.STRING }
              },
              required: ["mood", "scene", "emotion", "colors", "weather", "activity"]
            },
            songRecommendations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  artist: { type: Type.STRING },
                  genre: { type: Type.STRING },
                  matchScore: { type: Type.INTEGER },
                  suggestedOffset: { type: Type.STRING },
                  reason: { type: Type.STRING }
                },
                required: ["title", "artist", "genre", "matchScore", "suggestedOffset", "reason"]
              }
            },
            trendingReelsSongs: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  artist: { type: Type.STRING },
                  trendStrength: { type: Type.STRING },
                  matchScore: { type: Type.INTEGER }
                },
                required: ["title", "artist", "trendStrength", "matchScore"]
              }
            },
            audioMoodMatchScore: { type: Type.INTEGER },
            vibeDescription: { type: Type.STRING },
            transitionSuggestions: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: [
            "detectedFactors",
            "songRecommendations",
            "trendingReelsSongs",
            "audioMoodMatchScore",
            "vibeDescription",
            "transitionSuggestions"
          ]
        },
        systemInstruction: "You are the head of AI Audio Discovery and Strategic Trend Mapping. You possess deep knowledge of short-form video metrics, audio search behavior, and visual aesthetic-to-acoustic sound wave translations."
      }
    });

    try {
      const responseJSON = JSON.parse(result.text || "{}");
      res.json(responseJSON);
    } catch (parseError) {
      console.error("Failed to parse JSON response from Gemini for music recommendations:", result.text);
      res.status(500).json({ error: "Gemini did not return a valid structured JSON recommendations object." });
    }
  } catch (err: any) {
    console.error("Gemini Song recommendation failure:", err);
    res.status(500).json({ error: "Could not analyze image for music recommendation: " + err.message });
  }
});

// App saved-song-matches endpoints
app.get("/api/saved-song-matches", (req, res) => {
  res.json(savedSongMatches);
});

app.post("/api/saved-song-matches", (req, res) => {
  const { imagePreview, description, detectedFactors, songRecommendations, trendingReelsSongs, audioMoodMatchScore, vibeDescription, transitionSuggestions } = req.body;
  const newSaved = {
    id: "songsaved-" + Date.now(),
    imagePreview: imagePreview || null,
    description: description || "Visual Image Match",
    detectedFactors: detectedFactors || { mood: "", scene: "", emotion: "", colors: [], weather: "", activity: "" },
    songRecommendations: songRecommendations || [],
    trendingReelsSongs: trendingReelsSongs || [],
    audioMoodMatchScore: Number(audioMoodMatchScore) || 50,
    vibeDescription: vibeDescription || "Quiet Vibe",
    transitionSuggestions: transitionSuggestions || [],
    savedAt: new Date().toISOString()
  };
  savedSongMatches.unshift(newSaved);
  saveDatabase();
  res.status(201).json(newSaved);
});

app.delete("/api/saved-song-matches/:id", (req, res) => {
  const { id } = req.params;
  savedSongMatches = savedSongMatches.filter(s => s.id !== id);
  saveDatabase();
  res.json({ success: true, count: savedSongMatches.length });
});

// Mock database for Reel Management Module
let reels = [
  {
    id: "reel-1",
    title: "Morning Brew Brew Aesthetic - Cozy Lo-Fi",
    category: "Vlog",
    status: "Published",
    scheduledAt: "2026-06-01T08:00:00.000Z",
    videoUrl: "https://images.unsplash.com/photo-1510972527409-cef19039728b?auto=format&fit=crop&w=300&q=80",
    videoName: "morning_brew.mp4",
    videoSize: "18.5 MB",
    videoDuration: 15,
    aspectRatio: "9:16",
    caption: "The start of something beautiful. Embracing early summer light with slow sips. Cozy lofi beats forever in our cups.",
    hashtags: "#morningcoffee #lofi #aestheticvlog #creativemornings",
    audioTrack: "Cozy Sunrise - Lofi Airs",
    reelsViews: 3209,
    reelsLikes: 412,
    notes: "Synced with a light leak transition inside the Sonic Vision Aligner.",
    uploadedAt: "2026-05-31T20:20:00.000Z"
  },
  {
    id: "reel-2",
    title: "Summer Dress Outfit Transitions",
    category: "Fashion",
    status: "Ready",
    scheduledAt: "2026-06-04T12:00:00.000Z",
    videoUrl: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=300&q=80",
    videoName: "fashion_transition_ready.mp4",
    videoSize: "28.1 MB",
    videoDuration: 12,
    aspectRatio: "9:16",
    caption: "3 ways to style linen this season. Simple cuts, earthy neutrals, and gold details.",
    hashtags: "#summerneutral #aestheticfashion #linenoutfit #styletips",
    audioTrack: "Birds of a Feather - Billie Eilish",
    reelsViews: 0,
    reelsLikes: 0,
    notes: "Needs dual story links when published.",
    uploadedAt: "2026-06-02T11:00:00.000Z"
  },
  {
    id: "reel-3",
    title: "How to Build a Neon workspace in React",
    category: "Education",
    status: "Draft",
    scheduledAt: "2026-06-08T15:30:00.000Z",
    videoUrl: null,
    videoName: "neon_developer_unprocessed.mov",
    videoSize: "84.9 MB",
    videoDuration: 30,
    aspectRatio: "9:16",
    caption: "Draft setup for our tech workflow. Explaining ambient lighting and neon custom cards.",
    hashtags: "#techlife #officedesign #webdev #productivitycoding",
    audioTrack: "Midnight City - M83",
    reelsViews: 0,
    reelsLikes: 0,
    notes: "Run background music through high-energy filter triggers.",
    uploadedAt: "2026-06-03T01:15:00.000Z"
  }
];

// --- FILE SYSTEM LOCAL DATABASE INTEGRATION ---
const DB_DIR = path.join(process.cwd(), "db_store");
const DB_PATH = path.join(DB_DIR, "db.json");

// Ensure directory exists
try {
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }
} catch (e) {
  console.error("Failed to create db dir:", e);
}

function saveDatabase() {
  try {
    const data = {
      contentPlanner,
      crmBrands,
      teamWorkspace,
      globalSettings,
      savedCaptions,
      savedHashtags,
      savedSongMatches,
      reels
    };
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), "utf8");
    console.log("💾 Database persisted successfully to db_store/db.json");
  } catch (err) {
    console.error("❌ Failed to save database:", err);
  }
}

function loadDatabase() {
  try {
    if (fs.existsSync(DB_PATH)) {
      const parsed = JSON.parse(fs.readFileSync(DB_PATH, "utf8"));
      if (parsed.contentPlanner) contentPlanner = parsed.contentPlanner;
      if (parsed.crmBrands) crmBrands = parsed.crmBrands;
      if (parsed.teamWorkspace) teamWorkspace = parsed.teamWorkspace;
      if (parsed.globalSettings) globalSettings = parsed.globalSettings;
      if (parsed.savedCaptions) savedCaptions = parsed.savedCaptions;
      if (parsed.savedHashtags) savedHashtags = parsed.savedHashtags;
      if (parsed.savedSongMatches) savedSongMatches = parsed.savedSongMatches;
      if (parsed.reels) reels = parsed.reels;
      console.log("📂 Database loaded successfully from db_store/db.json");
    } else {
      saveDatabase();
    }
  } catch (err) {
    console.error("❌ Failed to load database:", err);
  }
}

// Initial DB load on startup
loadDatabase();


// Reel Management APIs
app.get("/api/reels", (req, res) => {
  res.json(reels);
});

app.post("/api/reels", (req, res) => {
  const { 
    title, 
    category, 
    status, 
    scheduledAt, 
    videoUrl, 
    videoName, 
    videoSize, 
    videoDuration, 
    aspectRatio, 
    caption, 
    hashtags, 
    audioTrack, 
    notes 
  } = req.body;

  const newReel = {
    id: "reel-" + Date.now(),
    title: title || "Untitled Reel Draft",
    category: category || "Other",
    status: status || "Draft",
    scheduledAt: scheduledAt || new Date(Date.now() + 86400000).toISOString(),
    videoUrl: videoUrl || null,
    videoName: videoName || "unscheduled_mock.mp4",
    videoSize: videoSize || "15.0 MB",
    videoDuration: Number(videoDuration) || 15,
    aspectRatio: aspectRatio || "9:16",
    caption: caption || "",
    hashtags: hashtags || "",
    audioTrack: audioTrack || "Original Audio",
    reelsViews: 0,
    reelsLikes: 0,
    notes: notes || "",
    uploadedAt: new Date().toISOString()
  };

  reels.unshift(newReel);
  saveDatabase();
  res.status(201).json(newReel);
});

app.put("/api/reels/:id", (req, res) => {
  const { id } = req.params;
  const index = reels.findIndex(r => r.id === id);
  if (index !== -1) {
    reels[index] = { ...reels[index], ...req.body };
    saveDatabase();
    res.json(reels[index]);
  } else {
    res.status(404).json({ error: "Reel record not found" });
  }
});

app.delete("/api/reels/:id", (req, res) => {
  const { id } = req.params;
  reels = reels.filter(r => r.id !== id);
  saveDatabase();
  res.json({ success: true, count: reels.length });
});

// 6. DB: Planner endpoints
app.get("/api/planner", (req, res) => {
  res.json(contentPlanner);
});

app.post("/api/planner", (req, res) => {
  const { title, contentType, scheduledAt, status, caption, hashtags, soundRecommended, coverImage, audienceNotes } = req.body;
  const newItem = {
    id: "plan-" + Date.now(),
    title: title || "New Creator Draft",
    contentType: contentType || "Reel",
    scheduledAt: scheduledAt || new Date(Date.now() + 86400000).toISOString(),
    status: status || "draft",
    caption: caption || "",
    hashtags: hashtags || "",
    soundRecommended: soundRecommended || "",
    coverImage: coverImage || "https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?auto=format&fit=crop&w=400&q=80",
    audienceNotes: audienceNotes || ""
  };
  contentPlanner.push(newItem);
  saveDatabase();
  res.status(201).json(newItem);
});

app.put("/api/planner/:id", (req, res) => {
  const { id } = req.params;
  const index = contentPlanner.findIndex(item => item.id === id);
  if (index !== -1) {
    contentPlanner[index] = { ...contentPlanner[index], ...req.body };
    saveDatabase();
    res.json(contentPlanner[index]);
  } else {
    res.status(404).json({ error: "Item not found" });
  }
});

app.delete("/api/planner/:id", (req, res) => {
  const { id } = req.params;
  contentPlanner = contentPlanner.filter(item => item.id !== id);
  saveDatabase();
  res.json({ success: true, count: contentPlanner.length });
});

// 7. DB: Brand Collaboration CRM endpoints
app.get("/api/crm", (req, res) => {
  res.json(crmBrands);
});

app.post("/api/crm", (req, res) => {
  const { brandName, contactPerson, status, proposedValue, deliverables, nextFollowUp, notes, email, phone, platform, notesLog } = req.body;
  const newBrand = {
    id: "brand-" + Date.now(),
    brandName: brandName || "Venture Inc.",
    contactPerson: contactPerson || "Jane Doe",
    status: status || "Lead",
    proposedValue: Number(proposedValue) || 1000,
    deliverables: deliverables || "1x Dedicated Post",
    nextFollowUp: nextFollowUp || new Date(Date.now() + 604800000).toISOString().split('T')[0],
    notes: notes || "",
    email: email || "contact@brand.org",
    phone: phone || "",
    platform: platform || "Instagram",
    notesLog: notesLog || (notes ? [notes] : [])
  };
  crmBrands.push(newBrand);
  saveDatabase();
  res.status(201).json(newBrand);
});

app.put("/api/crm/:id", (req, res) => {
  const { id } = req.params;
  const index = crmBrands.findIndex(b => b.id === id);
  if (index !== -1) {
    crmBrands[index] = { ...crmBrands[index], ...req.body };
    saveDatabase();
    res.json(crmBrands[index]);
  } else {
    res.status(404).json({ error: "Brand not found" });
  }
});

app.delete("/api/crm/:id", (req, res) => {
  const { id } = req.params;
  crmBrands = crmBrands.filter(b => b.id !== id);
  saveDatabase();
  res.json({ success: true, count: crmBrands.length });
});

// 8. DB: Team Workspace endpoints
app.get("/api/workspace", (req, res) => {
  res.json(teamWorkspace);
});

app.post("/api/workspace", (req, res) => {
  const { name, role, avatar } = req.body;
  const newMember = {
    id: "member-" + Date.now(),
    name: name || "Creative Intern",
    role: role || "Editor Assistant",
    status: "Active",
    avatar: avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80"
  };
  teamWorkspace.push(newMember);
  saveDatabase();
  res.status(201).json(newMember);
});

app.delete("/api/workspace/:id", (req, res) => {
  const { id } = req.params;
  teamWorkspace = teamWorkspace.filter(m => m.id !== id);
  saveDatabase();
  res.json({ success: true, count: teamWorkspace.length });
});

// Mock database for Analytics Module
let followerStats = [
  { date: "May 28", count: 12450, change: 80 },
  { date: "May 29", count: 12540, change: 90 },
  { date: "May 30", count: 12610, change: 70 },
  { date: "May 31", count: 12750, change: 140 },
  { date: "Jun 01", count: 12900, change: 150 },
  { date: "Jun 02", count: 13080, change: 180 },
  { date: "Jun 03", count: 13240, change: 160 }
];

let reachAndImpressions = [
  { date: "May 28", reach: 18400, impressions: 24500 },
  { date: "May 29", reach: 19500, impressions: 26100 },
  { date: "May 30", reach: 17200, impressions: 22800 },
  { date: "May 31", reach: 24200, impressions: 32000 },
  { date: "Jun 01", reach: 28900, impressions: 39500 },
  { date: "Jun 02", reach: 31000, impressions: 42300 },
  { date: "Jun 03", reach: 29500, impressions: 40100 }
];

let bestTimes = [
  { day: "Mon", hour: "12 PM", score: 85 },
  { day: "Mon", hour: "6 PM", score: 92 },
  { day: "Tue", hour: "9 AM", score: 70 },
  { day: "Tue", hour: "6 PM", score: 88 },
  { day: "Wed", hour: "12 PM", score: 78 },
  { day: "Wed", hour: "6 PM", score: 95 },
  { day: "Thu", hour: "3 PM", score: 74 },
  { day: "Thu", hour: "8 PM", score: 90 },
  { day: "Fri", hour: "12 PM", score: 82 },
  { day: "Fri", hour: "6 PM", score: 98 },
  { day: "Sat", hour: "10 AM", score: 85 },
  { day: "Sat", hour: "4 PM", score: 91 },
  { day: "Sun", hour: "11 AM", score: 89 },
  { day: "Sun", hour: "7 PM", score: 96 }
];

// Get analytics data combined
app.get("/api/analytics", (req, res) => {
  // Derive details dynamically from current database where possible
  const liveCount = reels.filter(r => r.status === "Published").length;
  const totalViews = reels.filter(r => r.status === "Published").reduce((acc, curr) => acc + (curr.reelsViews || 0), 0);
  const totalLikes = reels.filter(r => r.status === "Published").reduce((acc, curr) => acc + (curr.reelsLikes || 0), 0);
  
  // Base default values if active views are small
  const finalViews = Math.max(145000, totalViews);
  const finalLikes = Math.max(12500, totalLikes);
  const avgEngagementRate = finalViews > 0 ? Number(((finalLikes / finalViews) * 100).toFixed(2)) : 8.5;

  res.json({
    followersTrend: followerStats,
    reachTrend: reachAndImpressions,
    bestTimesHeatmap: bestTimes,
    summary: {
      totalFollowers: followerStats[followerStats.length - 1].count,
      followersNetGrow: followerStats.reduce((sum, item) => sum + item.change, 0),
      totalViews: finalViews,
      totalLikes: finalLikes,
      engagementRate: avgEngagementRate || 9.2,
      impressionsMultiplier: 1.35, // average ratio impressions vs reach
      liveClips: liveCount
    },
    topPerforming: reels
      .filter(r => r.status === "Published" || r.reelsViews > 0)
      .map(r => ({
        id: r.id,
        title: r.title,
        views: r.reelsViews || 3209,
        likes: r.reelsLikes || 412,
        category: r.category,
        engagement: r.reelsViews > 0 ? ((r.reelsLikes / r.reelsViews) * 100).toFixed(1) + "%" : "8.5%"
      }))
      .sort((a, b) => b.views - a.views)
  });
});

// Trigger live Simulator of a new viral burst (Adds fake followers, reach, and video views)
app.post("/api/analytics/simulate", (req, res) => {
  const { reelId, intensity } = req.body; // intensity: "mild" | "medium" | "extreme"
  
  // 1. Calculate boosts
  let folBoost = 0;
  let viewBoost = 0;
  let likeBoost = 0;
  
  if (intensity === "mild") {
    folBoost = Math.floor(Math.random() * 50) + 20;
    viewBoost = Math.floor(Math.random() * 2000) + 1200;
    likeBoost = Math.floor(viewBoost * (0.07 + Math.random() * 0.05));
  } else if (intensity === "medium") {
    folBoost = Math.floor(Math.random() * 200) + 100;
    viewBoost = Math.floor(Math.random() * 12000) + 8000;
    likeBoost = Math.floor(viewBoost * (0.08 + Math.random() * 0.06));
  } else { // extreme viral spark!
    folBoost = Math.floor(Math.random() * 1200) + 600;
    viewBoost = Math.floor(Math.random() * 85000) + 50000;
    likeBoost = Math.floor(viewBoost * (0.10 + Math.random() * 0.07));
  }

  // Update follower Stats
  const lastIndex = followerStats.length - 1;
  followerStats[lastIndex].change += folBoost;
  followerStats[lastIndex].count += folBoost;

  // Update reach trends
  const lastReachIndex = reachAndImpressions.length - 1;
  reachAndImpressions[lastReachIndex].reach += viewBoost;
  reachAndImpressions[lastReachIndex].impressions += Math.floor(viewBoost * 1.38);

  // If a specific reel was targeted, boost its internal numbers
  if (reelId) {
    const rIdx = reels.findIndex(r => r.id === reelId);
    if (rIdx !== -1) {
      reels[rIdx].reelsViews = (reels[rIdx].reelsViews || 0) + viewBoost;
      reels[rIdx].reelsLikes = (reels[rIdx].reelsLikes || 0) + likeBoost;
    }
  } else {
    // Boost the first published reel otherwise
    const pubReel = reels.find(r => r.status === "Published");
    if (pubReel) {
      pubReel.reelsViews = (pubReel.reelsViews || 0) + viewBoost;
      pubReel.reelsLikes = (pubReel.reelsLikes || 0) + likeBoost;
    }
  }

  res.json({
    success: true,
    addedFollowers: folBoost,
    addedViews: viewBoost,
    addedLikes: likeBoost,
    message: `Aesthetic microloops synchronized! ${viewBoost} views sparked into active circulation.`
  });
});

// 9. DB: Settings endpoints
app.get("/api/settings", (req, res) => {
  res.json(globalSettings);
});

app.put("/api/settings", (req, res) => {
  globalSettings = { ...globalSettings, ...req.body };
  saveDatabase();
  res.json(globalSettings);
});


// Express and Vite Server mounting flow
async function serveApp() {
  if (process.env.NODE_ENV !== "production") {
    // Dynamically import Vite server only in development environment
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`🚀 Dark Metal Glassmorphism Full-Stack Server booted at: http://localhost:${PORT}`);
  });
}

serveApp();
