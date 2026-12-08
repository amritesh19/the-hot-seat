# The Hot Seat — Can you pass your own guests' bar under a 45s VP pushback?

**Play live (instant, zero login/API keys):** https://the-hot-seat-eight.vercel.app/  
**Source code:** https://github.com/amritesh19/the-hot-seat

[![The Hot Seat — Studio Lobby and Candidate Dossier](https://raw.githubusercontent.com/amritesh19/the-hot-seat/main/public/assets/showcase-lobby.jpg)](https://the-hot-seat-eight.vercel.app/)

---

### First, try surviving 45 seconds in Room 01:

> *Your SVP interrupts the AI Evals review: "Engineering says Pass/Fail is too reductive. Put a single 1-to-5 quality score on the weekly dashboard." You have **45 seconds** left on the clock. What do you say back?*

With `/ask-the-pod` or ChatGPT, you can ask politely and browse a padded checklist (`"propose a phased scorecard"`). In a real `$350K–$750K+` loop, **the rubric is sealed until after you commit**—and folding under an executive's favorite shortcut triggers an instant red flag.

**The Hot Seat** turns the sharpest guest disagreements and red flags from `aakashg/growth-podcast-transcripts` into a **time-gated PM & AI PM interrogation simulator**—complete with live interruptions, behavioral seniority scoring, and exact `start → end` YouTube video receipts inside the app.

---

### Why a pressure simulator beats another podcast RAG wrapper

| Trap Scenario | What a Generic LLM Suggests | What Guests in This Repo Grade You On |
| :--- | :--- | :--- |
| **Scoring an AI beta** | *"Use a 1–5 LLM-as-judge scale to track weekly trend averages."* | **Hamel Husain & Shreya Shankar (`00:09:00`):** 1–5 averages (`3.2` vs `3.7`) cannot be calibrated—inspect traces and lock **binary Pass/Fail** tied to shipping. |
| **AI policy hallucinations** | *"Fine-tune an open-weights model on historical support tickets."* | **Aman Khan (`01:39:10`):** Never fine-tune mutable facts—fix context via **RAG**, shape behavior via **prompts**, save fine-tuning for latency/cost at scale. |
| **Title down-level (`Principal` vs `Director`)** | *"Titles don't matter in flat orgs—just prove impact first."* | **Collin Lernell (`01:41:28`):** Cross-org partners route around Principals—anchor authority on decisions and bring a written **30-60-90** plan. |

---

### UX & behavioral craft built into the studio (no AI slop)

Most hackathon/contest submissions bolt an LLM onto markdown and stop. We sweated the interaction design so every round feels like a real room:

- **Sealed rubrics + Heat Rail clock (`90s` / `45s`):** You never see the rubric until *after* Step 2 pushback. Stalling past `00:00` in timed mode triggers a **`-8 pts` hesitation penalty** (or pause the clock for untimed study).
- **Seniority altitude detection (`Candidate Dossier`):** Options explicitly separate IC habits (*"backlog waiter"*, rewriting team specs yourself, vanity 1–5 scores) from senior calls (*"pick one, not two"* CEO tension, `People / Process / Purpose` system fixes, `30-60-90` org alignment) to calibrate your rank from **`Senior IC`** → **`Staff / Director`** (`>= 68`) → **`VP Bar-Raiser`** (`>= 82` across `>= 3` rooms).
- **Sentence-chunked voice briefing (`Listen`):** Uses browser-native Web Speech (`0.9×` / `1×` / `1.15×`) chunked at sentence boundaries with an optional **+ Options A–C** toggle so you can run rounds eyes-free like a live interviewer.
- **Zero-spoiler `Key terms` decoder:** Jargon (*dogfooding*, *A/B interference*, *trace error analysis*) tucks into an on-demand drawer—so newer PMs aren't blocked and senior PMs aren't slowed down, without leaking the answer.
- **Bounded `SourceTheater` modal + Keyboard flow:** `A/B/C` → `1/2/3` → `Escape`. Every verdict opens the exact `start → end` YouTube clip beside the verbatim quote inside the modal—never kicking you into a 2-hour timeline hunt.
- **1-click `Copy Calibration Receipt` & Itemized Diagnostic (`Red flags` / `Missed signals` / `What to learn`):** Instead of hiding behind bare numbers like `2 Red flags` or `1/12 Signals`, clicking those counters opens an itemized **Diagnostic & Study Plan** on the home page—showing the exact red-flag habit triggered, which hiring signals you missed vs. unlocked, and what operator framework + timestamped clip (`start → end` + full episode) to learn next.

---

### Play any of the 4 rooms (`12` rounds)

- [**01 · FAANG AI Evals Loop (`$350K–$750K+`)**](https://the-hot-seat-eight.vercel.app/rooms/faang-ai-evals) — Binary Pass/Fail (*Hamel & Shreya*), RAG vs. fine-tuning (*Aman Khan*), trace grit (*Marily Nika*), 3-iteration AI taste (*Mahesh Yadav*).
- [**02 · Series B Growth Review (`$250K–$450K`)**](https://the-hot-seat-eight.vercel.app/rooms/series-b-growth) — Metric ownership vs. app surfaces (*Andre Nader*), `7km → 3km` 3-sided crunch & Free Delivery vs. coupons (*Anuj Rathi*).
- [**03 · Hostile Stakeholder Pushback (`$220K–$400K`)**](https://the-hot-seat-eight.vercel.app/rooms/hostile-stakeholder) — Escaping the "Waiter PM" trap & *"pick one, not two"* CEO tension (*David Pereira*), spotting 1-shot AI strategy slop (*Matthew Wensing*).
- [**04 · \$500K+ Leadership Screen (`$500K–$950K+`)**](https://the-hot-seat-eight.vercel.app/rooms/leadership-screen) — Complexity altitude (*Satish Mummareddy*), fixing systems over IC heroics (*Julie Zhuo*), `30-60-90` + title authority (*Collin Lernell*).

---

### Honest trade-offs

- **Zero-key static architecture:** 100% client-side (`Next.js` static export + `localStorage`) so anyone can start in 1 click without OpenAI keys or LLM sycophancy—trading off free-form essay judging for deterministic rubric + defense-keyword grading.
- **Depth over scraped breadth:** 4 bespoke rooms / 12 high-tension rounds rather than thin auto-generated trivia across all 166 episodes.
- **Metadata transparency:** All rubrics cite `episodes/*.md` and `index.json` directly (explicitly noting where `2024-12-07-how-to-get-a-product-leadership-job.md` carries `speaker_names: "inferred"` in the archive).

---

**Challenge for `@aakashg` & everyone here:** Take **Room 01 (AI Evals)** or **Room 04 ($500K+ Leadership)** with the clock ON, hit **Copy Calibration Receipt**, and reply with your scorecard. Curious if you clear **`VP Bar-Raiser`** on your own guests' rubrics—and which executive pushback felt the most authentic (or unfair).
