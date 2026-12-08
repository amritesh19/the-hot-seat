# The Hot Seat: Face real-time VP & interviewer pushback graded against timestamped podcast rubrics

**Live app:** *[Paste your Vercel URL here]*  
**Code:** https://github.com/amritesh19/the-hot-seat

Most PM interview prep tools give generic framework templates (`CIRCLES`) or let an LLM praise a polite paragraph. **The Hot Seat** turns the hiring-manager standards, red flags, and executive war stories from this transcript archive into a 3-round interactive pressure test.

---

### What makes it different
1. **Two-step "Interruption" mechanic (not static Q&A):** You don't just pick an answer and read a moral. In every round, you lock your tactical call under a clock (with an optional 60s written defense), and then a VP, CFO, CEO, or Bar-Raiser **interrupts you in real time** with a tough follow-up objection—testing whether you hold your ground or cave into a classic trap.
2. **Built to be heard as well as read (and jargon-free):** Every round includes an embedded **Listen** button (browser audio narration for the case, pushback, and ideal answer) plus an inline **Key Terms** decoder explaining insider terms like *dogfooding*, *conversation traces*, *LLM-as-a-Judge*, *A/B interference*, and *IC7* in plain English.
3. **Every rubric line & "what top candidates say instead" links to the exact second:** Once you finish a round, the sealed rubric unseals line-by-line (`Pass` / `Partial` / `Missed`) and opens a bounded YouTube clip (`start` → `end` seconds) inside `SourceTheater`.

---

### 4 Rooms (`12` Rounds Total)
- **Room 01 · FAANG AI Evals Loop (`$350K–$750K+ Staff AI PM`):** Binary Pass/Fail vs. 1–5 Likert scales (*Hamel Husain & Shreya Shankar*, `00:09:00`), Prompt vs. RAG vs. Fine-tuning (*Aman Khan*, `01:39:10`), and Colab trace grit + 3-iteration AI taste (*Marily Nika*, `00:27:23`; *Mahesh Yadav*, `00:33:05`).
- **Room 02 · Series B Growth Review (`$250K–$450K Head of Growth / GPM`):** Owning a metric vs. an app surface (*Andre Nader*, `00:00:00`), shrinking delivery radius `7km → 3km` in a 3-sided crunch (*Anuj Rathi*, `00:09:07`), and Free Delivery beating 2× pricier coupons + A/B test interference (*Anuj Rathi*, `00:16:40`, `00:24:13`).
- **Room 03 · Hostile Stakeholder Pushback (`$220K–$400K Principal PM / Head of Product`):** Escaping the "Waiter PM" backlog trap (*David Pereira*, `00:14:52`), forcing a CEO to *"pick one, not two"* (`00:48:46`), and catching 1-shot AI strategy slop + feigned Zoom alignment (*Matthew Wensing*, `00:38:28`).
- **Room 04 · \$500K+ Product Leadership Screen (`$500K–$950K+ Director / VP / IC7+`):** Product/Execution/Leadership complexity altitude (*Satish Mummareddy*, `00:48:37`), fixing systems instead of IC heroics (*Julie Zhuo*, `00:29:28`), 25-minute speed thinking (`01:01:17`), and 30-60-90 + title/comp negotiation (*Collin Lernell*, `01:38:48`, `01:41:28`).

---

### Honest limits
- **No external API keys required:** Runs 100% statically (`Next.js` static export) with deterministic choice + keyword-signal grading on the optional written defense (not an open-ended LLM evaluator).
- **4 curated rooms / 12 rounds** right now—designed for depth, live pushback, and verified clip receipts rather than auto-generating shallow quizzes across all 166 episodes.

Would love feedback on which room felt closest to a real loop (and which guest pushback should become Room 05!).
