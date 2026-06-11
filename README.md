# Aura Studio: AI Influencer Management Platform

Aura Studio is an upscale, dark-metal styled, glassmorphism-designed SaaS platform tailored for modern content creators and AI influencers. It orchestrates everything a creative business needs into a unified workspace.

## 🌟 Core Modules & Features

-   **Dashboard (Aura Creative Hub)**: Tracks active status, multi-channel audiences, sponsor pipelines, and displays historical progress.
-   **Reel Manager (Reels Studio)**: Video catalog draft creation, details editing, publication status sync, and metadata indexing.
-   **Content Planner**: Editorial scheduler with visual cards, multiple post formats (Reel, Story, Carousel), caption hooks, and inline fast navigation directly into AI helpers.
-   **AI Copywriter (Caption Generator)**: Multilingual creative caption variant generator powered by Gemini, featuring style presets and instant clip saves.
-   **AI Hashtags Generator**: Analyzes text contexts, or processes base64-encoded visual imagery, grouping and scoring hashtags by niche relevance and virality metrics.
-   **Sonic Vision Aligner (Song Recommendation)**: Recommends royalty-free or trending audio tracks, detecting moods, colors, and activity factors inside image elements, complete with sync offset timestamps.
-   **Sponsor Pipeline (CRM)**: Fully interactive campaign pipeline, tracking contracts, deliverable listings, payout rates, and granular contact notes logs.
-   **Team Workspace**: Connect and reference multiple creator roles, video editor assistants, and sponsorship managers in real time.
-   **Algorithmic Stats (Performance Terminal)**: Metric telemetry charts powered by D3/SVG representing reach and impressions, with an active data simulation boost engine.
-   **Terminal Settings**: Configure master handles, assist tones, color presets, or check connection signals dynamically.

---

## 🛠️ Architecture & Tech Stack

Aura Studio is built using a unified full-stack architecture that combines **React** on the frontend and **Express** on the backend inside a single running Node process.

-   **Frontend**: React 19, Vite, Tailwind CSS (v4), Motion (Framer Motion animations), and Lucide React Icons.
-   **Backend**: Express.js server, bundled into a single file during compilation using `esbuild` to support blazing-fast runtime and flawless container execution.
-   **Authentication**: Built-in credential state managers with full, ready-to-run **Supabase Auth** cloud clients, paired with a local, zero-config sandboxed session fallback.
-   **AI Intelligence**: Integration with the modern `@google/genai` SDK using `gemini-2.5` models for high-speed caption writing, caption analysis, multimodal imagery analysis, and music scoring.
-   **Database Storage**: Self-healing local JSON-file filesystem database (under `db_store/db.json`), preserving and loading changes across container restarts and sessions without third-party dependencies.

---

## ⚙️ Environment Configuration

Define a `.env` file in the root directory. You can use `.env.example` as a template:

```env
# GEMINI_API_KEY: Required for Gemini AI API calls. Automatically injected in AI Studio.
GEMINI_API_KEY="your-gemini-api-key"

# APP_URL: The hosting location of this application.
APP_URL="http://localhost:3000"

# Optional: Supabase Auth Integration Config (Allows real user registration/login)
VITE_SUPABASE_URL="your-supabase-project-url"
VITE_SUPABASE_ANON_KEY="your-supabase-anon-key"
```

---

## 🚀 Commands & Development Flow

Ensure all dependencies are installed, then run the command that matches your need:

### 1. Install Dependencies
```bash
npm install
```

### 2. Run Development Server
Spins up both the Express server and Vite middleware concurrently on port `3000`:
```bash
npm run dev
```

### 3. Build for Production
Compiles frontend assets via Vite, then bundles the TypeScript backend server into a single CommonJS export (`dist/server.cjs`) using `esbuild` for maximum container efficiency:
```bash
npm run build
```

### 4. Start Production Server
Runs the standalone production bundle:
```bash
npm run start
```

---

## 🐋 Container & Docker Deployment

Aura Studio includes optimized multi-stage Docker support. It builds the production bundle and runs on a lightweight Alpine environment.

### Build the Docker Image
```bash
docker build -t aura-studio .
```

### Run the Container
```bash
docker run -p 3000:3000 --env-file .env aura-studio
```
