# The Hot Seat — Survive VP pushbacks grounded in 166 Growth Podcast transcripts (playable in-browser)

**Play live (no sign-up, no API keys):** https://the-hot-seat-eight.vercel.app/  
**Source code:** https://github.com/amritesh19/the-hot-seat

[![The Hot Seat — Studio Lobby and Candidate Dossier](https://raw.githubusercontent.com/amritesh19/the-hot-seat/main/public/assets/showcase-lobby.jpg)](https://the-hot-seat-eight.vercel.app/)

---

### Quick test before you scroll:

> *Your SVP walks into the AI Evals review: "Engineering says binary Pass/Fail is too reductive. Put a single 1-to-5 quality score on the weekly dashboard." You have **45 seconds** on the clock. What do you say back?*

Ask `/ask-the-pod` or ChatGPT and you can browse polite advice at your own pace (`"explain pros and cons"`, `"suggest a phased scorecard"`). In a real `$350K–$750K+` loop, **you don't get to peek at the rubric first**—and folding under a polite VP interruption triggers an instant red flag.

**The Hot Seat** turns the real hiring rubrics, contrarian calls, and red flags from `aakashg/growth-podcast-transcripts` into a **time-gated, sealed-rubric pushback simulator** with timestamped YouTube clip receipts.

---

### Why build a simulator instead of another podcast RAG chatbot?

| Trap Scenario | What a Generic Chatbot Advises | What Podcast Hiring Managers Actually Grade On |
| :--- | :--- | :--- |
| **Scoring an AI beta** | *"Use a 1–5 LLM-as-judge scale to track weekly trend averages."* | **Hamel Husain & Shreya Shankar (`00:09:00`):** 1–5 averages (`3.2` vs `3.7`) cannot be calibrated—inspect traces and lock **binary Pass/Fail** criteria tied to shipping. |
| **AI policy hallucinations** | *"Fine-tune an open-weights model on your past support tickets."* | **Aman Khan (`01:39:10`):** Never fine-tune mutable facts—fix retrieval with **RAG**, sculpt behavior via **prompts**, and save fine-tuning for latency/cost at scale. |
| **Down-level (`Principal` vs `Director`)** | *"Titles don't matter in flat orgs—focus on impact first."* | **Collin Lernell (`01:41:28`):** Cross-org partners route around Principals—anchor authority on decisions and hand the VP a written **30-60-90** plan. |

---

### How it tests seniority under pressure (not product trivia)

1. **Step 1 · Initial Call (`90s` clock):** Pick `A`, `B`, or `C` (or click **Listen** for Web Speech narration + toggle **Key terms** for plain-English definitions of *dogfooding*, *A/B interference*, etc.). Optionally add a 60s written defense (`+15 pts`) checked against live signal keywords.
2. **Step 2 · Live Interruption (`45s` clock):** Before seeing any score, an interviewer cuts in (`"This deal is $250K ARR and the CEO is CC'd—are you blocking revenue?"`). Stalling past `00:00` in timed mode triggers a **`-8 pts` hesitation penalty**.
3. **Step 3 · Unsealed Rubric, Seniority Calibration & Video Receipt:** Only now does the rubric unseal (`50` call + `35` pushback + `15` defense). You see which **Hiring Signals** vs. **IC Red Flags** you triggered, plus a bounded YouTube clip (`start → end`) embedded inside the app.
4. **Candidate Dossier & Shareable Receipt:** Tracks your composite rank across all 4 rooms (**`Senior IC`** → **`Staff / Director`** `>= 68` → **`VP Bar-Raiser`** `>= 82` across `>= 3` rooms) with a **1-click Copy Calibration Receipt** button.

---

### Jump straight into any of the 4 rooms (`12` rounds)

- [**01 · FAANG AI Evals Loop (`$350K–$750K+`)**](https://the-hot-seat-eight.vercel.app/rooms/faang-ai-evals) — Binary Pass/Fail vs. 1–5 scales (*Hamel & Shreya*), RAG vs. fine-tuning (*Aman Khan*), trace grit (*Marily Nika*), 3-iteration AI taste (*Mahesh Yadav*).
- [**02 · Series B Growth Review (`$250K–$450K`)**](https://the-hot-seat-eight.vercel.app/rooms/series-b-growth) — Metric ownership vs. app surfaces (*Andre Nader*), `7km → 3km` 3-sided marketplace crunch & Free Delivery vs. coupons (*Anuj Rathi*).
- [**03 · Hostile Stakeholder Pushback (`$220K–$400K`)**](https://the-hot-seat-eight.vercel.app/rooms/hostile-stakeholder) — Escaping the "Waiter PM" trap & *"pick one, not two"* CEO tension (*David Pereira*), spotting 1-shot AI strategy slop (*Matthew Wensing*).
- [**04 · \$500K+ Leadership Screen (`$500K–$950K+`)**](https://the-hot-seat-eight.vercel.app/rooms/leadership-screen) — Complexity altitude (*Satish Mummareddy*), `People / Process / Purpose` vs. IC heroics (*Julie Zhuo*), `30-60-90` + title authority (*Collin Lernell*).

---

### Honest engineering trade-offs

- **Zero-key static architecture:** Runs 100% client-side (`Next.js` static export + `localStorage` + Web Speech API) so anyone can open a room in 1 click without OpenAI keys or LLM sycophancy—at the cost of deterministic keyword/choice rubrics instead of free-form LLM essay grading.
- **Curated depth over scraped volume:** 4 bespoke rooms / 12 rounds rather than auto-generating thin multiple-choice quizzes across all 166 episodes.
- **Archive metadata transparency:** Grounded directly in `episodes/*.md` and `index.json` (explicitly noting where `2024-12-07-how-to-get-a-product-leadership-job.md` carries `speaker_names: "inferred"` in the source repo).

---

**Challenge:** Try **Room 01 (AI Evals)** or **Room 03 (Stakeholder Pushback)** timed, hit **Copy Calibration Receipt**, and paste your scorecard + the pushback that tripped you up in the replies below.
