<p align="center">
  <img src="public/assets/hero-stage.jpg" alt="The Hot Seat — PM and AI PM interview practice studio" width="100%" />
</p>

# The Hot Seat

**Practice high-stakes PM & AI PM calls before the real room.**  
Pick a room, make a call under pressure, survive a live VP or Bar-Raiser interruption, and unseal the exact hiring-manager rubric and YouTube clip from [**The Growth Podcast**](https://github.com/aakashg/growth-podcast-transcripts).

- **Live Demo:** [the-hot-seat-eight.vercel.app](https://the-hot-seat-eight.vercel.app/) · **No sign-up, no API keys**
- **Source Repo:** [`amritesh19/the-hot-seat`](https://github.com/amritesh19/the-hot-seat)

---

## Why Plain AI Mock Interviews Fall Short

Ask a generic chatbot how to run an AI eval review, handle a CEO demanding two P0 bets, or counter a Principal-vs.-Director offer, and it gives polite, padded advice (`"use a 1–5 scorecard"`, `"align with stakeholders"`, `"show scope"`).

Hiring managers on *The Growth Podcast* explicitly reject those answers:

| Scenario | What a Generic LLM Suggests | What Operators Actually Grade On (Grounded in the Pod) |
| :--- | :--- | :--- |
| **Scoring an AI beta** | *"Score replies 1–5 with an LLM judge for a clean weekly average."* | **Hamel Husain & Shreya Shankar (`00:09:00`):** 1–5 averages (`3.2` vs `3.7`) cannot be calibrated—start with error analysis on traces and lock **binary Pass/Fail** rubrics tied to shipping. |
| **AI policy hallucinations** | *"Fine-tune an open model on historical support tickets."* | **Aman Khan (`01:39:10`):** Never fine-tune for mutable facts—fix context with **RAG**, sculpt tone/length via **prompt engineering**, and reserve fine-tuning for latency/cost at scale. |
| **Title down-level (`Principal` vs `Director`)** | *"Focus on impact; titles don't matter in flat orgs."* | **Collin Lernell (`01:41:28`):** Partners go above a Principal's head—anchor title on cross-org decision authority and bring a written **30-60-90** plan so the hiring manager voices your ROI. |

---

## How a Round Plays Out

Each of the **4 rooms** runs **3 escalating rounds** (~4 minutes per room):

1. **Initial Call (`90s` clock · `A` / `B` / `C`):** Read the brief—or click **Listen** to hear it read aloud—check the **Explain key terms** decoder for jargon like *dogfooding* or *A/B interference*, pick your call, and optionally type a 60-second defense (`+15 pts` with live signal checks).
2. **Real-Time Interruption (`45s` clock · `1` / `2` / `3`):** A VP, CFO, CEO, or Bar-Raiser cuts in with a pointed follow-up objection tailored to the room's politics.
3. **Unsealed Rubric & Bounded Video Receipt:** The hiring-manager rubric unseals (`Pass` / `Partial` / `Missed`), surfaces any red flag triggered, shows **what top candidates say instead**, and opens the exact bounded YouTube clip (`start` → `end`) inside the app.

---

## The 4 Rooms (`12` Rounds)

| Room | Route | Target Band | Grounded Guests & Episodes |
| :--- | :--- | :--- | :--- |
| **01 · FAANG AI Evals Loop** | `/rooms/faang-ai-evals` | `$350K–$750K+ Staff AI PM` | Hamel Husain & Shreya Shankar (*The PM's Role in AI Evals*), Aman Khan (*AI PM Crash Course 2026*), Marily Nika, Mahesh Yadav (*FAANG PM Reveals How to Build AI Agents*) |
| **02 · Series B Growth Review** | `/rooms/series-b-growth` | `$250K–$450K Head of Growth / GPM` | Andre Nader (*How Meta Does Product Growth*), Anuj Rathi (*How Swiggy Went From 30K to 1M Orders/Day*) |
| **03 · Hostile Stakeholder Pushback** | `/rooms/hostile-stakeholder` | `$220K–$400K Principal PM / Head of Product` | David Pereira (*PMs Are Screwed*), Matthew Wensing (*How a VP of Product Uses Claude Without Producing Slop*) |
| **04 · \$500K+ Product Leadership Screen** | `/rooms/leadership-screen` | `$500K–$950K+ Director / VP / IC7+` | Satish Mummareddy (*This PM Went From \$50k to \$750k/Year*), Collin Lernell (*How to Get a Product Leadership Job*), Julie Zhuo |

---

## How Grounding, Time-Gating & Seniority Signals Work

- **Time-Gated Pressure + Sealed Rubrics:** Every round runs on a live countdown (**`90s`** for Step 1 Initial Call, **`45s`** for Step 2 Real-Time VP Pushback, pauseable for untimed study) with a top-edge Heat Rail; letting the timed clock hit `00:00` applies a **`-8 pts` hesitation penalty**. Unlike flashcards, the hiring-manager rubric stays **sealed until after you survive the pushback**, preventing you from reverse-engineering the answer before committing.
- **How It Detects Senior vs. Junior Altitude (`Candidate Dossier`):** Each round is designed to separate tactical IC habits (e.g., relying on 1–5 average scores, taking stakeholder orders like a backlog waiter, rewriting sloppy specs yourself, or skipping title calibration) from Staff/Director/VP signals (error analysis + binary Pass/Fail, RAG vs. fine-tuning unit economics, *"pick one, not two"* CEO trade-offs, `People / Process / Purpose` system fixes, and `30-60-90` org-authority negotiation). Across all 4 rooms, your Dossier tracks **Hiring Signals Unlocked (`0–12`)**, **Red Flags Triggered**, and composite score (`0–100`), calibrating your rank from **`Unranked`** → **`Senior IC`** → **`Staff / Director`** (`>= 68`) → **`VP Bar-Raiser`** (`>= 82` across `>= 3` rooms).
- **Transcript Provenance:** Every rubric criterion, red flag, quote, and timestamp comes directly from [`growth-podcast-transcripts`](https://github.com/aakashg/growth-podcast-transcripts) (`episodes/*.md` and `index.json`). Note: `2024-12-07-how-to-get-a-product-leadership-job.md` uses `speaker_names: "inferred"` in the archive metadata; all other cited episodes carry `substack` speaker maps.
- **Closed-Loop Study & Diagnostic Drawer (`Candidate Dossier`):** Clicking **`Red flags`**, **`Signals`**, or **`Open drawer →`** inside your Dossier (or **`Study plan`** on mobile) opens a fixed-height, internally scrollable slide-over drawer with room filters (`All` / `01`–`04`) showing *which exact red flags* you triggered, *which hiring signals* you missed vs. unlocked, and *what operator framework / podcast clip* (`start → end` + full episode) to study next—without cluttering the lobby or pushing room cards down.
- **Deterministic Scoring (`src/lib/grading.ts`) & Shareable Receipts:** Combines your initial call (`50 pts`), pushback counter-move (`35 pts`), and optional written-defense signals (`15 pts`) minus any timed hesitation penalty (`-8 pts`), with **1-click Copy Calibration Receipt / Copy Dossier** buttons and per-room Open Graph previews.
- **Audio & Accessibility:** Uses native browser `window.speechSynthesis` for case/pushback narration (`0.9×` / `1×` / `1.15×`), supports keyboard shortcuts (`A`/`B`/`C`, `1`/`2`/`3`, `Escape`), dark/light studio themes, and persists your Candidate Dossier in `localStorage`.

---

## Project Structure & Running Locally

```text
src/
├── app/
│   ├── page.tsx                  # Lobby (/)
│   ├── rooms/[roomId]/page.tsx   # Statically generated room routes
│   └── not-found.tsx             # Static 404 fallback
├── components/
│   ├── HotSeatApp.tsx            # 3-step round loop, 64px nav rail, Candidate Dossier
│   ├── AudioBriefingButton.tsx   # Web Speech case/pushback/receipt player
│   ├── SourceTheater.tsx         # Bounded YouTube clip modal (start -> end)
│   ├── BrandAssets.tsx           # Custom SVG studio logo & reticle
│   └── RoomEmblems.tsx           # Per-room SVG emblems
├── data/rooms.ts                 # 4 rooms, 12 rounds, rubrics, jargon notes, clips
└── lib/
    ├── grading.ts                # Deterministic rubric + defense signal grader
    └── youtube.ts                # Timestamp -> bounded YouTube embed/watch URLs
```

```bash
npm install
npm run dev        # local dev server
npm run typecheck  # tsc --noEmit
npm run build      # static export to out/
```

---

## Credits

Built on transcripts and YouTube timestamps from **The Growth Podcast** by [Aakash Gupta](https://www.news.aakashg.com) ([`aakashg/growth-podcast-transcripts`](https://github.com/aakashg/growth-podcast-transcripts)).
