# The Hot Seat — Grounded PM & AI PM Interview Gauntlet

> Step into the chair, make high-stakes product calls under a clock, survive live VP & Bar-Raiser pushback, and unlock exact timestamped YouTube receipts from **The Growth Podcast**.

*(Live Demo: [`the-hot-seat`](the-hot-seat-eight.vercel.app) · Repo: [`amritesh19/the-hot-seat`](https://github.com/amritesh19/the-hot-seat))*

---

## Why This Exists

Most PM interview prep tools give generic framework advice (`CIRCLES`, `STAR`) or let an LLM praise vague answers. **The Hot Seat** turns real hiring-manager standards, red flags, and executive war stories from [`growth-podcast-transcripts`](https://github.com/aakashg/growth-podcast-transcripts) into an interactive 3-round gauntlet.

---

## The 4 High-Stakes Rooms (`12` Escalating Rounds)

| Room | Route | Target Band | Grounded Panelists & Episodes |
| :--- | :--- | :--- | :--- |
| **01 · FAANG AI Evals Loop** | `/rooms/faang-ai-evals` | `$350K–$750K+ Staff AI PM` | Hamel Husain & Shreya Shankar (*The PM's Role in AI Evals*), Aman Khan (*AI PM Crash Course 2026*), Marily Nika, Mahesh Yadav (*FAANG PM Reveals How to Build AI Agents*) |
| **02 · Series B Growth Review** | `/rooms/series-b-growth` | `$250K–$450K Head of Growth / GPM` | Andre Nader (*How Meta Does Product Growth*), Anuj Rathi (*How Swiggy Went From 30K to 1M Orders/Day*) |
| **03 · Hostile Stakeholder Pushback** | `/rooms/hostile-stakeholder` | `$220K–$400K Principal PM / Head of Product` | David Pereira (*PMs Are Screwed*), Matthew Wensing (*How a VP of Product Uses Claude Without Producing Slop*) |
| **04 · \$500K+ Product Leadership Screen** | `/rooms/leadership-screen` | `$500K–$950K+ Director / VP / IC7+` | Satish Mummareddy (*This PM Went From \$50k to \$750k/Year*), Collin Lernell (*How to Get a Product Leadership Job*), Julie Zhuo |

---

## How Each Round Works (3 Steps)

1. **Initial Call (`90s` clock · Press `A`, `B`, or `C`):**
   - Read the plain-English scenario or click **Listen** for built-in browser audio narration (`0.9×` / `1×` / `1.15×`, with optional `+ Options A–C`).
   - Expand **Explain key terms** anytime for clear definitions of jargon like *dogfooding*, *conversation traces*, *LLM-as-a-Judge*, *A/B interference*, or *IC7*.
   - Optionally add a **60-second written defense (`+15 pts`)** with live signal detection.
2. **Real-Time VP / Interviewer Pushback (`45s` clock · Press `1`, `2`, or `3`):**
   - The interviewer interrupts with a sharp follow-up objection tailored to the room's tension—hold your line or adapt without folding into red-flag traps.
3. **Unsealed Rubric & Bounded YouTube Receipt:**
   - Grades your call line-by-line (`Pass` / `Partial` / `Missed`) against timestamped podcast criteria, flags any trap triggered, shows **what top candidates say instead**, and opens the exact bounded clip (`start` → `end` seconds) inside `SourceTheater`.

---

## Features & Architecture

- **Next.js 15 App Router Static Export (`output: "export"`):** Dedicated routes (`/`, `/rooms/[roomId]`, `/404`) ready for Vercel or static hosting.
- **Persistent Candidate Dossier (`localStorage`):** Tracks readiness score (`0–100`), Candidate Rank (`Unranked` → `Senior IC` → `Staff / Director` → `VP Bar-Raiser`), hiring signals unlocked, and red flags across rooms.
- **`64px` Desktop Icon Rail + Responsive Header:** One-click room switching with per-room accent themes, custom SVG brand mark (`src/components/BrandAssets.tsx`), custom room emblems (`src/components/RoomEmblems.tsx`), and dark/light studio themes.
- **Zero External Audio/AI API Keys Required:** Uses browser `window.speechSynthesis` for case/pushback narration and deterministic rubric + keyword signal grading (`src/lib/grading.ts`).

---

## Run Locally

```bash
npm install
npm run dev
```

Typecheck and build static export (`out/`):

```bash
npm run typecheck
npm run build
```

---

## Credits

Grounded directly in transcripts and YouTube timestamps from **The Growth Podcast** by [Aakash Gupta](https://www.news.aakashg.com) ([`aakashg/growth-podcast-transcripts`](https://github.com/aakashg/growth-podcast-transcripts)).
