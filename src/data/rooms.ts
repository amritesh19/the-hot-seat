export type ChoiceQuality = "strong" | "mixed" | "red_flag";

export interface DecisionOption {
  id: string;
  key: "A" | "B" | "C";
  title: string;
  detail: string;
  quality: ChoiceQuality;
  redFlag?: string;
  whyBetterAlternative: string;
}

export interface CounterOption {
  id: string;
  key: "1" | "2" | "3";
  title: string;
  detail: string;
  quality: ChoiceQuality;
  redFlag?: string;
  whyBetterAlternative: string;
}

export interface RubricCriterion {
  id: string;
  label: string;
  guest: string;
  timestamp: string;
  keywords: string[];
}

export interface DefenseSignal {
  id: string;
  label: string;
  keywords: string[];
}

export interface ClipReceipt {
  guest: string;
  role: string;
  episodeTitle: string;
  episodeDate: string;
  youtubeUrl: string;
  startTs: string;
  endTs: string;
  quote: string;
  whatTopCandidatesSay: string;
}

export interface ContextNote {
  term: string;
  meaning: string;
}

export interface RoundData {
  id: string;
  roundNumber: 1 | 2 | 3;
  stageLabel: string;
  interviewerName: string;
  interviewerRole: string;
  interviewerInitials: string;
  promptTitle: string;
  scenario: string;
  contextNotes: ContextNote[];
  telemetry: { label: string; value: string }[];
  options: DecisionOption[];
  defensePrompt: string;
  defensePlaceholder: string;
  defenseSignals: DefenseSignal[];
  pushbackSpeaker: string;
  pushbackLine: string;
  pushbackContext: string;
  counterOptions: CounterOption[];
  rubric: RubricCriterion[];
  hiringSignal: string;
  masteryTakeaway: string;
  receipt: ClipReceipt;
}

export interface RoomData {
  id: string;
  num: string;
  title: string;
  subtitle: string;
  track: string;
  targetComp: string;
  difficulty: string;
  timerSeconds: number;
  coverImage: string;
  coverAlt: string;
  panelists: string[];
  recommendedEpisodes: {
    title: string;
    guest: string;
    youtubeUrl: string;
    whyWatch: string;
  }[];
  rounds: RoundData[];
}

export const ROOMS: RoomData[] = [
  {
    id: "faang-ai-evals",
    num: "ROOM 01",
    title: "FAANG AI Evals Loop",
    subtitle:
      "Survive an L6/L7 AI Product Sense & Evals loop: kill vanity 1–5 Likert scales, choose between RAG and fine-tuning, and step into raw model traces without flinching.",
    track: "AI PM & Evals",
    targetComp: "$350K–$750K+ Staff AI PM",
    difficulty: "Brutal · 3 Rounds",
    timerSeconds: 60,
    coverImage: "/assets/room-ai-evals.jpg",
    coverAlt: "Editorial illustration of an AI engineering war room with warm amber trace waveforms and evaluation grids",
    panelists: [
      "Hamel Husain & Shreya Shankar",
      "Aman Khan (Arize)",
      "Marily Nika (Google / Meta)",
      "Mahesh Yadav (FAANG AI PM)",
    ],
    recommendedEpisodes: [
      {
        title: "The PM's Role in AI Evals: Step-by-Step",
        guest: "Hamel Husain & Shreya Shankar",
        youtubeUrl: "https://www.youtube.com/watch?v=g_3LJ2QBOQE",
        whyWatch: "Master error analysis and why binary Pass/Fail evals beat 1–5 scales.",
      },
      {
        title: "AI PM Crash Course 2026: Prototyping → Observability → Evals",
        guest: "Aman Khan",
        youtubeUrl: "https://www.youtube.com/watch?v=Ej4pBDaHspk",
        whyWatch: "Learn when to pull Prompt Engineering vs. RAG vs. Fine-tuning.",
      },
    ],
    rounds: [
      {
        id: "ai-evals-r1",
        roundNumber: 1,
        stageLabel: "Round 1 · Error Analysis & Rubric Design",
        interviewerName: "Staff AI PM Panelist",
        interviewerRole: "Evals & Quality Bar Calibration",
        interviewerInitials: "AI",
        promptTitle: "Your AI support agent is ready for beta. How do you score quality?",
        scenario:
          "Your company built an AI customer-support chatbot and is 48 hours away from opening it to real customers in beta. Over the past two weeks, your own employees tested the bot internally on real support scenarios—a practice called 'dogfooding'—producing 400 full conversation logs ('traces'). To measure quality before launch, your engineering lead proposes using another AI model as an automated grader ('LLM-as-a-Judge') to score every reply from 1 to 5 so leadership gets a single 3.8/5 weekly KPI.",
        contextNotes: [
          {
            term: "Dogfooding",
            meaning:
              "Internal team members testing your own product on real tasks before external customers see it ('eating your own dog food').",
          },
          {
            term: "Conversation traces",
            meaning:
              "Complete step-by-step logs showing what the user asked, what data the AI retrieved, and the exact reply it generated.",
          },
          {
            term: "LLM-as-a-Judge (1–5)",
            meaning:
              "Using a separate AI model to automatically grade your chatbot's replies on a 1-to-5 rating scale (like star ratings) instead of Pass/Fail.",
          },
        ],
        telemetry: [
          { label: "Internal Test Logs (Dogfooding)", value: "400 real traces" },
          { label: "Proposed Grader", value: "1–5 AI Judge Score" },
          { label: "Failure Visibility", value: "Unclassified" },
        ],
        options: [
          {
            id: "ai-r1-a",
            key: "A",
            title: "Ship the 1-to-5 LLM Judge dashboard immediately",
            detail: "Track average quality (e.g., 3.7 vs 3.2) across weekly releases to keep exec reporting clean.",
            quality: "red_flag",
            redFlag: "1-to-5 Scale Trap: Averaging 3.2 vs. 3.7 hides concrete failure modes and cannot be calibrated.",
            whyBetterAlternative:
              "Replace 1–5 scales with error analysis on real traces first, then define binary Pass/Fail criteria with concrete examples.",
          },
          {
            id: "ai-r1-b",
            key: "B",
            title: "Skip formal evals and run daily PM 'vibe checks' with founders",
            detail: "Manually test 15 tricky prompts before each deploy—fast and zero engineering overhead.",
            quality: "red_flag",
            redFlag: "Unscaled Vibe-Check Trap: Human vibe checks cannot scale or align a team across releases.",
            whyBetterAlternative:
              "Codify your vibe checks into a concrete binary rubric so engineers and LLM judges share the exact ship/no-ship bar.",
          },
          {
            id: "ai-r1-c",
            key: "C",
            title: "Run error analysis on the 400 traces, then lock a Binary Pass/Fail rubric",
            detail: "Cluster real failure modes first; write sharp Pass/Fail definitions with labeled Pass and Fail examples.",
            quality: "strong",
            whyBetterAlternative:
              "Strong call: Error analysis turns raw traces into a continuous flywheel, and binary Pass/Fail maps directly to shipping.",
          },
        ],
        defensePrompt: "60s Defense: Tell the panel *why* your eval setup actually drives ship decisions.",
        defensePlaceholder:
          "e.g., First we run error analysis on the 400 traces to surface failure modes, then codify vibe checks into binary pass/fail rubrics...",
        defenseSignals: [
          { id: "error-analysis", label: "Error analysis on traces", keywords: ["error analysis", "trace", "traces", "failure mode"] },
          { id: "binary", label: "Binary Pass/Fail over 1–5", keywords: ["binary", "pass/fail", "pass fail", "ship"] },
          { id: "examples", label: "Concrete pass/fail examples", keywords: ["example", "examples", "rubric", "calibrate"] },
        ],
        pushbackSpeaker: "VP of AI Product interrupts:",
        pushbackLine:
          "\"Wait—engineering says Pass/Fail is too reductive, and the SVP wants a single 1-to-5 score on the weekly scorecard. Why shouldn't we give them 1-to-5?\"",
        pushbackContext: "The room goes quiet. Do you bend to the executive dashboard request or hold the technical line?",
        counterOptions: [
          {
            id: "ai-r1-c1",
            key: "1",
            title: "Hold the line: 'A 3.7 vs 3.2 means nothing—Pass rate % gives execs a clear ship bar'",
            detail: "Show that binary criteria eliminate pairwise ambiguity and aggregate cleanly into % Passing traces.",
            quality: "strong",
            whyBetterAlternative:
              "Top candidates never sacrifice eval clarity for vanity averages; % of traces passing binary checks gives execs a real number.",
          },
          {
            id: "ai-r1-c2",
            key: "2",
            title: "Compromise: 'Fine, let's ship both 1-to-5 and a subjective vibes score'",
            detail: "Keep the SVP happy with 1–5 scores and calibrate the differences between 3 and 4 next quarter.",
            quality: "red_flag",
            redFlag: "Calibration Collapse: Maintaining 1–5 ratings forces teams to argue over 3 vs. 4 instead of fixing failures.",
            whyBetterAlternative:
              "Exploding rating complexity kills eval adoption. Give leadership pass-rate % over binary rubrics instead.",
          },
          {
            id: "ai-r1-c3",
            key: "3",
            title: "Defer to Eng: 'Let ML engineering pick whatever metric compiles fastest'",
            detail: "Avoid friction in the review by handing eval ownership completely to engineering.",
            quality: "mixed",
            redFlag: "PM Abdication: Evals are how a PM injects product taste into the critical path.",
            whyBetterAlternative:
              "Hamel Husain emphasizes that evals are the PM's primary lever to inject taste and judgment into AI development.",
          },
        ],
        rubric: [
          {
            id: "rub-ea",
            label: "Starts with Error Analysis on real traces before building judges",
            guest: "Shreya Shankar",
            timestamp: "00:00:57",
            keywords: ["error analysis", "trace", "traces", "failure"],
          },
          {
            id: "rub-bin",
            label: "Uses Binary Pass/Fail + concrete examples instead of 1–5 Likert scales",
            guest: "Hamel Husain & Shreya Shankar",
            timestamp: "00:09:00",
            keywords: ["binary", "pass", "fail", "1 to 5", "1-5"],
          },
          {
            id: "rub-vibe",
            label: "Codifies PM 'vibe checks' into a scalable team rubric",
            guest: "Shreya Shankar",
            timestamp: "00:07:47",
            keywords: ["vibe", "rubric", "codify", "align"],
          },
        ],
        hiringSignal: "Treats evals as the PM's taste-injection flywheel—not a vanity dashboard.",
        masteryTakeaway:
          "Run error analysis on raw traces first, then codify vibe checks into binary Pass/Fail rubrics with concrete examples.",
        receipt: {
          guest: "Hamel Husain & Shreya Shankar",
          role: "AI Evals Researchers & Course Creators",
          episodeTitle: "The PM's Role in AI Evals: Step-by-Step",
          episodeDate: "2025-07-11",
          youtubeUrl: "https://www.youtube.com/watch?v=g_3LJ2QBOQE",
          startTs: "00:09:00",
          endTs: "00:09:54",
          quote:
            "A lot of people try to assign scores on a rating scale, one to five—that's usually a really bad idea because no one knows what that means. If you have an average score of 3.2 versus 3.7, what does that really mean? Binary judgments force you to make a pass-fail decision, and that correlates with shipping.",
          whatTopCandidatesSay:
            "\"We start with error analysis on real production traces, then replace 1–5 scores with binary Pass/Fail criteria backed by Pass and Fail examples—giving execs a true Pass Rate % tied directly to our ship bar.\"",
        },
      },
      {
        id: "ai-evals-r2",
        roundNumber: 2,
        stageLabel: "Round 2 · Stack Diagnosis (Prompt vs. RAG vs. Fine-Tune)",
        interviewerName: "Principal AI Architect",
        interviewerRole: "System Design & Latency/Cost Review",
        interviewerInitials: "AR",
        promptTitle: "The agent hallucinates refund policies and sounds robotic. What lever do you pull?",
        scenario:
          "Monitoring logs ('observability') show two distinct problems in live testing: (1) the AI bot makes up outdated 2023 refund rules ('hallucinations') because it doesn't have your latest policy docs, and (2) replies are 2,000-character walls of stiff corporate prose. Your ML engineer suggests immediately retraining the AI model's weights ('fine-tuning' Llama) on 50,000 old support tickets.",
        contextNotes: [
          {
            term: "Hallucination",
            meaning:
              "When an AI confidently invents false or outdated facts (like old refund rules) instead of sticking to real policy.",
          },
          {
            term: "RAG (Retrieval-Augmented Generation)",
            meaning:
              "Looking up the exact current document page at question time and handing it to the AI as live reference context.",
          },
          {
            term: "Fine-tuning",
            meaning:
              "Retraining the underlying AI model's weights on thousands of examples—great for style, latency, and cost, but slow for changing facts.",
          },
        ],
        telemetry: [
          { label: "Defect 1", value: "Stale policy hallucinations" },
          { label: "Defect 2", value: "Robotic / verbose tone" },
          { label: "Eng Proposal", value: "Fine-tune immediately" },
        ],
        options: [
          {
            id: "ai-r2-a",
            key: "A",
            title: "Greenlight fine-tuning on 50k historical tickets right away",
            detail: "Specialize the model weights so it memorizes company policies and tone in one pass.",
            quality: "red_flag",
            redFlag: "Premature Fine-Tuning Trap: Fine-tuning bakes in stale 50k-ticket policies and wastes weeks before fixing context.",
            whyBetterAlternative:
              "Use RAG for dynamic factual context (pulling the right policy page) and prompt engineering to sculpt length and tone.",
          },
          {
            id: "ai-r2-b",
            key: "B",
            title: "Separate the defects: RAG for live policy context + Prompt Engineering for tone/length",
            detail: "Keep fine-tuning in reserve only for style consistency, latency, or inference cost at scale.",
            quality: "strong",
            whyBetterAlternative:
              "Clean stack diagnosis: RAG injects live knowledge, prompt engineering shapes tone/constraints, fine-tuning optimizes scale.",
          },
          {
            id: "ai-r2-c",
            key: "C",
            title: "Swap to a 10x larger frontier model and remove system prompt constraints",
            detail: "Hope raw model intelligence eliminates policy errors without touching retrieval.",
            quality: "mixed",
            redFlag: "Model-Swap Fallacy: Bigger base models still hallucinate private company refund rules without RAG.",
            whyBetterAlternative:
              "Without retrieving the right page of your policy dataset, even the smartest frontier model will guess.",
          },
        ],
        defensePrompt: "60s Defense: Explain precisely what each layer (Prompt, RAG, Fine-tuning) solves.",
        defensePlaceholder:
          "e.g., Prompt engineering fixes tone and max length; RAG pulls the exact current policy page as context; fine-tuning is for cost/latency...",
        defenseSignals: [
          { id: "rag-context", label: "RAG = live context retrieval", keywords: ["rag", "retrieval", "context", "policy", "page"] },
          { id: "prompt-tone", label: "Prompt = tone & constraints", keywords: ["prompt", "tone", "length", "instruction"] },
          { id: "ft-cost", label: "Fine-tuning = style/cost/latency", keywords: ["fine-tun", "cost", "latency", "scale", "weights"] },
        ],
        pushbackSpeaker: "ML Tech Lead pushes back:",
        pushbackLine:
          "\"Fine-tuning feels like real AI engineering, though. Isn't RAG + prompt engineering basically a band-aid when our competitors claim custom-trained models?\"",
        pushbackContext: "They're testing whether you understand model economics vs. resume-driven engineering.",
        counterOptions: [
          {
            id: "ai-r2-c1",
            key: "1",
            title: "Counter with physics: 'Policies change weekly—RAG updates instantly; fine-tuning freezes stale facts'",
            detail: "Explain you only fine-tune once prompts + RAG hit a latency, cost-at-scale, or strict formatting ceiling.",
            quality: "strong",
            whyBetterAlternative:
              "Exact Aman Khan framing: RAG handles dynamic context; fine-tuning targets reliability, cost, and latency at scale.",
          },
          {
            id: "ai-r2-c2",
            key: "2",
            title: "Cave for optics: 'Good point—let's fine-tune anyway so we can market a proprietary model'",
            detail: "Prioritize AI hype over retrieval accuracy.",
            quality: "red_flag",
            redFlag: "Hype-Over-Product Trap: Shipping stale fine-tuned weights just to claim a custom model creates user-facing errors.",
            whyBetterAlternative:
              "Users punish wrong refund answers, not RAG architectures.",
          },
          {
            id: "ai-r2-c3",
            key: "3",
            title: "Suggest collecting 500k more labeled examples for 3 months before shipping anything",
            detail: "Pause product iteration until a massive fine-tuning corpus is curated.",
            quality: "mixed",
            whyBetterAlternative:
              "Prompt + RAG ships in days and produces real traces you can actually observe and iterate on.",
          },
        ],
        rubric: [
          {
            id: "rub-rag",
            label: "Uses RAG to inject dynamic, accurate knowledge context",
            guest: "Aman Khan",
            timestamp: "01:05:06",
            keywords: ["rag", "context", "retrieval", "data"],
          },
          {
            id: "rub-prompt",
            label: "Uses Prompt Engineering to sculpt tone, brevity, and instructions",
            guest: "Aman Khan",
            timestamp: "01:08:13",
            keywords: ["prompt", "tone", "character", "instruction"],
          },
          {
            id: "rub-ft",
            label: "Reserves Fine-tuning for specialization, cost savings, or latency at scale",
            guest: "Aman Khan",
            timestamp: "01:40:55",
            keywords: ["fine-tun", "cost", "latency", "scale"],
          },
        ],
        hiringSignal: "Separates knowledge retrieval (RAG) from behavior sculpting (Prompts) and scale optimization (Fine-tuning).",
        masteryTakeaway:
          "Prompt engineering sculpts tone and instructions; RAG pulls the right live context; fine-tuning targets style consistency, cost, and latency at scale.",
        receipt: {
          guest: "Aman Khan",
          role: "AI PM at Arize, ex-Spotify & Cruise",
          episodeTitle: "AI PM Crash Course 2026: Prototyping → Observability → Evals",
          episodeDate: "2025-06-15",
          youtubeUrl: "https://www.youtube.com/watch?v=Ej4pBDaHspk",
          startTs: "01:39:10",
          endTs: "01:40:55",
          quote:
            "Prompt engineering is huge. RAG is another really high impact way to improve on your system—just adding better context. And fine-tuning depends on what you're trying to do: fine-tuning is really helpful for saving cost, which might be a serious concern as you scale up, or reducing latency.",
          whatTopCandidatesSay:
            "\"We never fine-tune for mutable facts like refund policies. We fix retrieval context with RAG, sculpt tone and length in the prompt, and only fine-tune once we need lower latency or token cost at scale.\"",
        },
      },
      {
        id: "ai-evals-r3",
        roundNumber: 3,
        stageLabel: "Round 3 · Hands-On Credibility & AI Taste",
        interviewerName: "Google / Meta Hiring Manager",
        interviewerRole: "Final Bar-Raiser Screen",
        interviewerInitials: "BR",
        promptTitle: "The Research Scientist shares a Google Colab notebook of model failure logs. Your move?",
        scenario:
          "In the final round, an AI Research Scientist opens a browser-based coding notebook (Google Colab) displaying raw input-and-output failure logs. They ask you to diagnose why the agent breaks on multi-turn follow-up questions and prove you can actually build and iterate AI products—rather than just reciting interview frameworks.",
        contextNotes: [
          {
            term: "Google Colab notebook",
            meaning:
              "An interactive browser document mixing Python code, tables, and AI test logs used by engineers and researchers.",
          },
          {
            term: "Probabilistic behavior",
            meaning:
              "Unlike traditional code, AI models can give slightly different answers to the same prompt—requiring ongoing testing and evals.",
          },
          {
            term: "CIRCLES framework",
            meaning:
              "A memorized PM interview checklist (Comprehend, Identify, Report, Cut, List, Evaluate, Summarize) that sounds robotic when overused.",
          },
        ],
        telemetry: [
          { label: "Artifact", value: "Live Colab Notebook" },
          { label: "Signal Tested", value: "Technical grit + AI Taste" },
          { label: "Bar", value: "Senior IC / Staff AI PM" },
        ],
        options: [
          {
            id: "ai-r3-a",
            key: "A",
            title: "Deflect: 'I'm a strategic PM—let's have Eng summarize the Colab into slides for me'",
            detail: "Focus the conversation on GTM and high-level roadmap slides instead of raw notebook traces.",
            quality: "red_flag",
            redFlag: "Colab Rejection Red Flag: Hiring managers immediately reject PMs who freeze or deflect when shown raw technical notebooks.",
            whyBetterAlternative:
              "You don't need to be a PhD researcher, but you must not be afraid to get technical and read input-output traces.",
          },
          {
            id: "ai-r3-b",
            key: "B",
            title: "Jump into the Colab traces: map Input → Process → Output & walk through 3 user iterations",
            detail: "Inspect failing inputs/outputs, explain probabilistic failure modes, and show how real-user feedback shaped iterations 1 → 2 → 3.",
            quality: "strong",
            whyBetterAlternative:
              "Demonstrates both technical fearlessness (Marily Nika) and builder taste through concrete iterations (Mahesh Yadav).",
          },
          {
            id: "ai-r3-c",
            key: "C",
            title: "Recite a generic CIRCLES product-sense template for 10 minutes",
            detail: "Walk through personas and TAM before acknowledging the probabilistic failure in front of you.",
            quality: "mixed",
            redFlag: "Framework-Robot Trap: Top FAANG AI interviewers screen out candidates who know frameworks but haven't built and iterated.",
            whyBetterAlternative:
              "Show how you actually built, put it in front of 10–20 real users, evaluated outputs, and iterated.",
          },
        ],
        defensePrompt: "60s Defense: Show the panel your concrete Input → Output & 3-iteration mindset.",
        defensePlaceholder:
          "e.g., Inspect the input-output pairs in Colab, account for probabilistic outputs, and show iteration 1 prompt, iteration 2 user insights, iteration 3 feedback loops...",
        defenseSignals: [
          { id: "io", label: "Input-Output framing", keywords: ["input", "output", "trace", "colab"] },
          { id: "prob", label: "Probabilistic AI nature", keywords: ["probabilistic", "non-deterministic", "hallucinat", "edge case"] },
          { id: "iter", label: "User iterations & taste", keywords: ["iteration", "iterations", "taste", "feedback loop", "users"] },
        ],
        pushbackSpeaker: "Bar-Raiser leans in:",
        pushbackLine:
          "\"Honest question: you didn't train the weights. How do I know you actually have AI product taste and didn't just vibe-code a demo once?\"",
        pushbackContext: "Final boss question. What separates a hype-demo PM from a $750K FAANG AI builder?",
        counterOptions: [
          {
            id: "ai-r3-c1",
            key: "1",
            title: "Show the 3-iteration receipts: prompt thinking → 10–20 real-user insights → automated feedback loop",
            detail: "Walk through specific failures you uncovered after real users touched it and how each eval loop tightened quality.",
            quality: "strong",
            whyBetterAlternative:
              "Exact Mahesh Yadav bar: Taste is revealed in how you iterate from v1 prompt → user insight → feedback loop.",
          },
          {
            id: "ai-r3-c2",
            key: "2",
            title: "Name-drop the newest model benchmark and promise to learn Python after joining",
            detail: "Emphasize passion and willingness to learn once hired.",
            quality: "red_flag",
            redFlag: "Future-Tense Builder Trap: Saying 'I'm excited to learn once hired' signals you haven't built yet.",
            whyBetterAlternative:
              "Marily Nika & Mahesh Yadav both warn: interviewers want to see you already rolling up your sleeves before the interview.",
          },
          {
            id: "ai-r3-c3",
            key: "3",
            title: "Show how cool the UI animations look in your prototype",
            detail: "Focus on surface polish rather than eval loops or failure handling.",
            quality: "mixed",
            whyBetterAlternative:
              "Visual polish alone doesn't prove AI taste; iteration under failing traces does.",
          },
        ],
        rubric: [
          {
            id: "rub-tech",
            label: "Not afraid to get technical inside a Colab / trace log",
            guest: "Marily Nika",
            timestamp: "00:27:23",
            keywords: ["colab", "technical", "notebook", "trace"],
          },
          {
            id: "rub-prob",
            label: "Understands probabilistic nature & model instruction limits",
            guest: "Marily Nika & Mahesh Yadav",
            timestamp: "00:22:33",
            keywords: ["probabilistic", "limitation", "input", "output"],
          },
          {
            id: "rub-taste",
            label: "Proves taste through 3 concrete user-driven eval iterations",
            guest: "Mahesh Yadav",
            timestamp: "00:33:05",
            keywords: ["taste", "iteration", "feedback loop", "users"],
          },
        ],
        hiringSignal: "Combines zero technical fear with undeniable builder taste across real-user iterations.",
        masteryTakeaway:
          "Never recoil from a Colab or raw traces. Prove AI taste by walking through 3 iterations: prompt logic → real-user friction → automated feedback loops.",
        receipt: {
          guest: "Marily Nika & Mahesh Yadav",
          role: "AI PM Leaders (Google / Meta / FAANG)",
          episodeTitle: "FAANG PM Reveals How to Build AI Agents (and Get Paid $750K+)",
          episodeDate: "2025-09-13",
          youtubeUrl: "https://www.youtube.com/watch?v=cddB0JA5kAg",
          startTs: "00:33:05",
          endTs: "00:34:03",
          quote:
            "More than you just show me how cool this thing is, you show me these iterations. That tells me what is your taste. I'm looking for two things: taste, and can you improve with iterations? Show me how you think in your prompt, what user insights you bring in iteration two, and feedback loops in iteration three.",
          whatTopCandidatesSay:
            "\"Let's open the traces together. Here's how we framed inputs and outputs in v1, the exact edge cases 15 real users broke in v2, and the eval feedback loop we wired into v3.\"",
        },
      },
    ],
  },
  {
    id: "series-b-growth",
    num: "ROOM 02",
    title: "Series B Growth Review",
    subtitle:
      "Defend your growth engine in front of the CEO and Board: own metrics over surfaces, manage a 3-way marketplace crunch, and catch misleading A/B tests.",
    track: "Growth & Unit Economics",
    targetComp: "$250K–$450K Head of Growth / GPM",
    difficulty: "High Stakes · 3 Rounds",
    timerSeconds: 60,
    coverImage: "/assets/room-growth.jpg",
    coverAlt: "Editorial illustration of a Series B boardroom showing a glowing emerald delivery map and growth trajectories",
    panelists: [
      "Andre Nader (9+ yrs Meta Growth)",
      "Anuj Rathi (Fmr SVP Growth, Swiggy)",
    ],
    recommendedEpisodes: [
      {
        title: "How Meta Does Product Growth with Andre Nader",
        guest: "Andre Nader",
        youtubeUrl: "https://www.youtube.com/watch?v=Z_wiaxKOIXY",
        whyWatch: "Learn why a growth team's product is a metric—not a surface—and how to decompose funnels.",
      },
      {
        title: "How Swiggy Went From 30K to 1 Million Orders Per DAY",
        guest: "Anuj Rathi",
        youtubeUrl: "https://www.youtube.com/watch?v=uq68g8iROWk",
        whyWatch: "Master 3-sided marketplace crunch levers, radius vs. price, and A/B test traps.",
      },
    ],
    rounds: [
      {
        id: "growth-r1",
        roundNumber: 1,
        stageLabel: "Round 1 · Metric Charter vs. Surface Turf",
        interviewerName: "VP of Product (Ex-Meta)",
        interviewerRole: "Growth Org Design & Execution Review",
        interviewerInitials: "VP",
        promptTitle: "Active Business Accounts flattened at +2% MoM. How do you charter the Growth team?",
        scenario:
          "You're presenting your Q3 Growth Charter. New signups are growing fast (+18% month-over-month), yet the count of actively used Business Pages has stalled at +2%. Meanwhile, core product teams fiercely guard their screens ('UI surfaces') and resist outside teams editing them.",
        contextNotes: [
          {
            term: "UI Surface vs. Metric",
            meaning:
              "Owning a 'surface' means owning one screen (like Onboarding); owning a 'metric' means improving Active Pages wherever the funnel leaks.",
          },
          {
            term: "Resurrection",
            meaning:
              "Bringing back users or business accounts that signed up in the past, went quiet ('dormant'), and stopped using the product.",
          },
        ],
        telemetry: [
          { label: "Top-of-Funnel Signups", value: "+18% MoM" },
          { label: "Active Business Pages", value: "+2% MoM (Flat)" },
          { label: "Inactive Dormant Base", value: "4.2M pages" },
        ],
        options: [
          {
            id: "gr-r1-a",
            key: "A",
            title: "Demand exclusive ownership of Onboarding & Settings UI surfaces",
            detail: "Carve out dedicated screens so your engineers never have to coordinate with Core Product.",
            quality: "red_flag",
            redFlag: "Surface-Turf Trap: Defining a growth team by app surface instead of a metric limits impact to local UI polish.",
            whyBetterAlternative:
              "A growth team's product is a metric (Active Businesses), allowing it to unblock bottlenecks across acquisition, retention, and resurrection.",
          },
          {
            id: "gr-r1-b",
            key: "B",
            title: "Charter around the Metric ('Active Pages'): decompose active vs. inactive funnels + resurrection",
            detail: "Slice funnels by country and interface, diagnose why historical cohorts churned, and pair small overlooked wins with resurrection.",
            quality: "strong",
            whyBetterAlternative:
              "Exact Meta Growth playbook: own the metric, dissect historical spikes & inactive cohorts, and hunt overlooked optimizations.",
          },
          {
            id: "gr-r1-c",
            key: "C",
            title: "Launch a big flashy AI-generated storefront feature to double top-of-funnel signups",
            detail: "Focus on shiny new acquisition launches rather than debugging dormant pages.",
            quality: "red_flag",
            redFlag: "Shiny-Piece Trap: Pouring more signups into a leaky activation/retention bucket wastes acquisition spend.",
            whyBetterAlternative:
              "Investigate why existing pages went inactive and what drove higher-retaining historical cohorts first.",
          },
        ],
        defensePrompt: "60s Defense: Show the VP how you diagnose the gap between Total vs. Active pages.",
        defensePlaceholder:
          "e.g., Our product is the metric, not a screen. I'll slice active vs inactive funnels by country/interface and test retention + resurrection...",
        defenseSignals: [
          { id: "metric-prod", label: "Product is a metric", keywords: ["metric", "surface", "active"] },
          { id: "decompose", label: "Slice by country/interface/cohort", keywords: ["country", "interface", "funnel", "cohort", "spike"] },
          { id: "resurrect", label: "Retention & Resurrection", keywords: ["resurrect", "resurrection", "inactive", "retention"] },
        ],
        pushbackSpeaker: "Core Product Director jumps in:",
        pushbackLine:
          "\"Hold on—if your product is a metric instead of a surface, won't you step on my team's toes and waste senior engineers on tiny unsexy tweaks?\"",
        pushbackContext: "Classic cross-org turf clash in growth reviews.",
        counterOptions: [
          {
            id: "gr-r1-c1",
            key: "1",
            title: "Reframe as unblocking & compounding: 'We go where the funnel leaks—even tiny overlooked optimizations compound'",
            detail: "Cite how filling data/PRD gaps and stacking overlooked funnel fixes drives step-change metric lift.",
            quality: "strong",
            whyBetterAlternative:
              "Andre Nader notes Meta Growth won by wearing many hats to unblock experiments and valuing overlooked optimizations.",
          },
          {
            id: "gr-r1-c2",
            key: "2",
            title: "Retreat: 'Okay, we'll stick strictly to email campaigns and leave the product UI alone'",
            detail: "Cede product experimentation to avoid conflict.",
            quality: "red_flag",
            redFlag: "Siloed Marketing Trap: Isolating growth outside the product kills the feedback loop between acquisition and activation.",
            whyBetterAlternative:
              "Growth magic happens when marketing and product experimentation operate together on the same metric.",
          },
          {
            id: "gr-r1-c3",
            key: "3",
            title: "Escalate to the CEO to mandate a re-org transferring half of Core's engineers to Growth",
            detail: "Solve collaboration friction with an org-chart power grab.",
            quality: "mixed",
            whyBetterAlternative:
              "Lead through clear metric diagnostics and unblocking, not premature re-org warfare.",
          },
        ],
        rubric: [
          {
            id: "rub-met",
            label: "Defines the growth team's product as a metric, not an app surface",
            guest: "Andre Nader",
            timestamp: "00:00:00",
            keywords: ["metric", "surface", "part of the app"],
          },
          {
            id: "rub-slice",
            label: "Decomposes Active vs. Inactive funnels by country, interface & historical cohort",
            guest: "Andre Nader",
            timestamp: "00:32:17",
            keywords: ["country", "interface", "active", "inactive", "cohort"],
          },
          {
            id: "rub-res",
            label: "Balances retention of current users with resurrection of dormant base",
            guest: "Andre Nader",
            timestamp: "00:34:08",
            keywords: ["resurrect", "retention", "dormant", "inactive"],
          },
        ],
        hiringSignal: "Operates like Meta's FXU growth engine—metric-obsessed, diagnostic, and allergic to vanity launches.",
        masteryTakeaway:
          "A growth team's product is a metric. Slice active vs. inactive funnels by geography and surface, and pair small overlooked wins with resurrection.",
        receipt: {
          guest: "Andre Nader",
          role: "9+ Years at Meta Product Growth",
          episodeTitle: "How Meta Does Product Growth with Andre Nader",
          episodeDate: "2024-08-29",
          youtubeUrl: "https://www.youtube.com/watch?v=Z_wiaxKOIXY",
          startTs: "00:00:00",
          endTs: "00:00:44",
          quote:
            "The distinction I would make at a high level of what a growth team is versus a normal product team is: a growth team, their product is a metric as opposed to a part of the app or site that they have... My favorite things are like the small overlooked optimizations.",
          whatTopCandidatesSay:
            "\"Our product is Active Business Pages—not a screen. We're slicing the active vs. inactive funnel by country and interface to target both retention and the dormant 4.2M base.\"",
        },
      },
      {
        id: "growth-r2",
        roundNumber: 2,
        stageLabel: "Round 2 · 3-Way Marketplace Crunch",
        interviewerName: "Series B Board Observer",
        interviewerRole: "Marketplace Liquidity & Margin Audit",
        interviewerInitials: "BO",
        promptTitle: "8 PM dinner rush: 1,000 hungry customers, only 500 couriers. ETAs hit 55 mins. What lever?",
        scenario:
          "Your local food-delivery app (a three-sided marketplace connecting hungry eaters, restaurants, and delivery riders) is overwhelmed by Friday dinner orders. Only 500 couriers are on the road, delivery times ('ETAs') jumped to 55 minutes, support tickets are exploding, and you're losing money on every order.",
        contextNotes: [
          {
            term: "3-Sided Marketplace",
            meaning:
              "A platform balancing three distinct groups at once: consumers ordering food, restaurants cooking it, and couriers delivering it.",
          },
          {
            term: "Serviceability Radius",
            meaning:
              "The maximum distance (e.g., 7 km vs. 3 km) from a customer's home that restaurants are shown and deliverable.",
          },
          {
            term: "Contribution Margin",
            meaning:
              "How much profit or loss the company makes per order after paying courier fees, discounts, and support costs.",
          },
        ],
        telemetry: [
          { label: "Demand / Supply", value: "1,000 orders / 500 riders" },
          { label: "Avg Delivery Radius", value: "7.0 km" },
          { label: "P90 Delivery Time", value: "55 mins (Target: 30)" },
        ],
        options: [
          {
            id: "gr-r2-a",
            key: "A",
            title: "Keep 7km selection open and send ₹100 apology coupons to delayed users",
            detail: "Protect visible restaurant count on the home screen and subsidize bad ETAs with cash coupons.",
            quality: "red_flag",
            redFlag: "Margin-Burn Spiral: Coupons increase demand on an already-starved 500-rider fleet while wrecking unit economics.",
            whyBetterAlternative:
              "Constrained marketplaces require throttling distance or pricing across all 3 sides so each rider completes more orders per hour.",
          },
          {
            id: "gr-r2-b",
            key: "B",
            title: "Shrink delivery serviceability radius (7km → 3km) + tune surge/ranking across all 3 parties",
            detail: "Cut long-tail cross-city trips so 500 riders turn fast 30-min loops, protecting ETA, rider utilization, and margin.",
            quality: "strong",
            whyBetterAlternative:
              "Exact Swiggy crisis move: shrinking the serviceability disk turns rider bottlenecks into faster delivery cycles.",
          },
          {
            id: "gr-r2-c",
            key: "C",
            title: "Display an optimistic '30–35 min' ETA in checkout so conversion doesn't drop",
            detail: "Optimize top-of-funnel conversion even if actual arrival slips to 55 minutes.",
            quality: "red_flag",
            redFlag: "Trust-Destruction Trap: Lying about ETAs spikes post-order cancellations and permanent churn.",
            whyBetterAlternative:
              "Optimize conversion, retention, rider utilization, and restaurant fairness together.",
          },
        ],
        defensePrompt: "60s Defense: Explain how you balance Consumers, Restaurants, and Riders simultaneously.",
        defensePlaceholder:
          "e.g., In a 3-way marketplace with 500 riders, shrinking radius from 7km to 3km cuts trip time so riders do more orders/hour...",
        defenseSignals: [
          { id: "radius", label: "Shrink radius (7km → 3km)", keywords: ["radius", "distance", "3km", "3 km", "7km", "disk"] },
          { id: "three-way", label: "3-sided marketplace balance", keywords: ["three", "3-way", "rider", "restaurant", "supply"] },
          { id: "utilization", label: "Rider turn / ETA / margin", keywords: ["eta", "utilization", "margin", "surge", "time per order"] },
        ],
        pushbackSpeaker: "CEO challenges you:",
        pushbackLine:
          "\"Wait—if we shrink the radius from 7km to 3km during peak hour, visible restaurant selection drops 60%. Won't conversion tank?\"",
        pushbackContext: "They're testing whether you understand local liquidity vs. illusion of choice.",
        counterOptions: [
          {
            id: "gr-r2-c1",
            key: "1",
            title: "Defend with throughput math: '500 riders can't serve 1,000 long-haul orders anyway—3km doubles orders/rider and saves repeat retention'",
            detail: "Pair tighter radius with cutting discounts on far restaurants or pricing per-km surge transparently.",
            quality: "strong",
            whyBetterAlternative:
              "You don't lose real orders when fleet capacity is already 100% saturated—you trade failing 55-min orders for reliable 30-min ones.",
          },
          {
            id: "gr-r2-c2",
            key: "2",
            title: "Backpedal: 'You're right—let's keep 7km open and hire 500 riders by next Friday'",
            detail: "Hand-wave supply acquisition instead of managing real-time marketplace physics.",
            quality: "red_flag",
            redFlag: "Magic-Supply Fallacy: Assuming infinite instant rider supply ignores immediate peak-hour economics.",
            whyBetterAlternative:
              "Operators manage liquidity constraints today with radius, ranking, and fee levers.",
          },
          {
            id: "gr-r2-c3",
            key: "3",
            title: "Turn off the app completely whenever demand exceeds supply by 20%",
            detail: "Hard-shut checkout to avoid delays.",
            quality: "mixed",
            whyBetterAlternative:
              "Graceful radius contraction preserves healthy nearby fulfillment without zeroing revenue.",
          },
        ],
        rubric: [
          {
            id: "rub-3way",
            label: "Optimizes all 3 sides (Consumer, Restaurant, Rider) rather than consumer-only UX",
            guest: "Anuj Rathi",
            timestamp: "00:09:07",
            keywords: ["three", "rider", "restaurant", "marketplace"],
          },
          {
            id: "rub-rad",
            label: "Uses serviceability radius (7km → 3km) & per-km levers to protect ETA & utilization",
            guest: "Anuj Rathi",
            timestamp: "00:09:07",
            keywords: ["radius", "3", "7", "delivery fee", "eta"],
          },
        ],
        hiringSignal: "Thinks like a 3-sided marketplace operator—manages physical bottlenecks, not just pixels.",
        masteryTakeaway:
          "When supply is bottlenecked (1,000 demand / 500 riders), shrink the serviceability disk (7km → 3km) or adjust per-km pricing so riders clear orders faster.",
        receipt: {
          guest: "Anuj Rathi",
          role: "Former SVP Product & Growth, Swiggy",
          episodeTitle: "How Swiggy Went From 30K to 1 Million Orders Per DAY",
          episodeDate: "2025-01-14",
          youtubeUrl: "https://www.youtube.com/watch?v=uq68g8iROWk",
          startTs: "00:09:07",
          endTs: "00:09:57",
          quote:
            "Or you can actually create a disk of serviceability and discounts. So instead of seven kilometers serviceability, you reduce it to three. And then you've got this massive advantage that your delivery executors are not taking longer... In a consumer marketplace, you're solving for all three parties.",
          whatTopCandidatesSay:
            "\"At 1,000 orders and 500 riders, keeping 7km open only manufactures 55-minute failures. We shrink the serviceability radius to 3km and remove discounts on far restaurants so riders turn reliable 30-minute loops.\"",
        },
      },
      {
        id: "growth-r3",
        roundNumber: 3,
        stageLabel: "Round 3 · Incentive Psychology & A/B Trap",
        interviewerName: "Chief Financial Officer",
        interviewerRole: "Burn & Experiment Integrity Audit",
        interviewerInitials: "CF",
        promptTitle: "A 7-day user A/B test says ₹100 coupons win—yet 30-day cohort margin is bleeding. Call it.",
        scenario:
          "Growth Marketing ran a classic 50/50 split test ('A/B test') giving half of users a ₹100 flat discount coupon and half none. Short-term orders jumped +14% over 7 days, so Marketing wants $2M/quarter to scale coupons—even though 30-day repeat profit and payback time are getting worse.",
        contextNotes: [
          {
            term: "A/B Interference",
            meaning:
              "When Group A (coupon users) grabs limited delivery riders away from Group B (control), making the test look better than real-world results.",
          },
          {
            term: "CAC Payback",
            meaning:
              "How many months it takes for a customer's repeat orders to earn back the marketing/discount cost spent to win them.",
          },
        ],
        telemetry: [
          { label: "₹100 Coupon Cost", value: "2x Free Delivery cost" },
          { label: "User-Level A/B Lift", value: "+14% (7-day window)" },
          { label: "30-Day Retained Lift", value: "Flat / Negative Margin" },
        ],
        options: [
          {
            id: "gr-r3-a",
            key: "A",
            title: "Approve the $2M coupon budget—statistical significance in A/B tests doesn't lie",
            detail: "Trust the 7-day p<0.01 user split without questioning marketplace interference or framing.",
            quality: "red_flag",
            redFlag: "Naive A/B Fallacy: User-level A/B tests in shared-supply marketplaces cannibalize control users and miss long-term retention.",
            whyBetterAlternative:
              "Spot marketplace A/B interference and test fee framing (free delivery / membership) at half the unit cost.",
          },
          {
            id: "gr-r3-b",
            key: "B",
            title: "Reject blind coupon scaling: flag A/B interference and test Free Delivery at half the cost",
            detail: "Recognize that users hate explicit delivery fees more than food price; use switchback/geo tests to validate real retention.",
            quality: "strong",
            whyBetterAlternative:
              "Swiggy discovered Free Delivery (costing half or less than a ₹100 coupon) drove higher adoption AND retention.",
          },
          {
            id: "gr-r3-c",
            key: "C",
            title: "Slash all discounts to zero tomorrow to make Finance happy",
            detail: "Kill incentives cold without testing subscription or free-delivery thresholds.",
            quality: "mixed",
            whyBetterAlternative:
              "Replacing high-burn coupons with a membership / free-delivery threshold protects both retention and unit economics.",
          },
        ],
        defensePrompt: "60s Defense: Explain both the behavioral psychology AND the experiment flaw to the CFO.",
        defensePlaceholder:
          "e.g., Users hate delivery fees disproportionately—free delivery beats a 2x pricier coupon, and user-level A/B tests suffer network interference...",
        defenseSignals: [
          { id: "fee-psych", label: "Delivery fee psychology", keywords: ["free delivery", "delivery fee", "half", "subscription", "membership"] },
          { id: "ab-flaw", label: "Marketplace A/B interference", keywords: ["interference", "a/b", "network", "shared supply", "switchback", "geo"] },
          { id: "ret", label: "Long-term retention vs 7d bump", keywords: ["retention", "cohort", "margin", "payback"] },
        ],
        pushbackSpeaker: "CFO raises an eyebrow:",
        pushbackLine:
          "\"Why on earth would Free Delivery worth ₹40 beat a ₹100 cash coupon in adoption and retention? ₹100 is literally 2.5x more money!\"",
        pushbackContext: "Prove your customer insight beats naive spreadsheet arithmetic.",
        counterOptions: [
          {
            id: "gr-r3-c1",
            key: "1",
            title: "Explain fee aversion: 'Customers hate paying separately for delivery—removing the fee friction builds habit at <50% cost'",
            detail: "Tie this directly to building a recurring subscription/membership moat rather than one-off coupon hunters.",
            quality: "strong",
            whyBetterAlternative:
              "Exact Swiggy insight: users resist explicit delivery fees emotionally; free delivery converts & retains better at half the subsidy.",
          },
          {
            id: "gr-r3-c2",
            key: "2",
            title: "Concede the math: 'True, rational actors prefer ₹100—maybe our tracking pixel is broken'",
            detail: "Default to homo economicus logic instead of real customer psychology.",
            quality: "red_flag",
            redFlag: "Spreadsheet-Over-Human Trap: Assuming rational utility overlooks checkout fee friction that actually drives behavior.",
            whyBetterAlternative:
              "Behavioral friction (hating delivery fees) frequently beats larger nominal discounts.",
          },
          {
            id: "gr-r3-c3",
            key: "3",
            title: "Suggest hiding the delivery fee inside taxes at the final checkout screen",
            detail: "Play dark-pattern pricing tricks instead of transparent value.",
            quality: "red_flag",
            redFlag: "Dark-Pattern Churn Trap: Hidden checkout fees destroy trust and tank repeat orders.",
            whyBetterAlternative:
              "Use transparent free-delivery thresholds or membership perks.",
          },
        ],
        rubric: [
          {
            id: "rub-free",
            label: "Tests Free Delivery / subscription vs. 2x costlier coupons",
            guest: "Anuj Rathi",
            timestamp: "00:16:40",
            keywords: ["free delivery", "100", "half", "subscription", "fee"],
          },
          {
            id: "rub-ab",
            label: "Understands why standard A/B tests mislead in constrained marketplaces",
            guest: "Anuj Rathi",
            timestamp: "00:24:13",
            keywords: ["a/b", "interference", "network", "three-way"],
          },
        ],
        hiringSignal: "Pairs behavioral pricing insight with rigorous marketplace experimentation.",
        masteryTakeaway:
          "Users disproportionately hate delivery fees: Free Delivery can outperform a 2x larger coupon at half the cost—and standard user A/B tests often lie in constrained marketplaces.",
        receipt: {
          guest: "Anuj Rathi",
          role: "Former SVP Product & Growth, Swiggy",
          episodeTitle: "How Swiggy Went From 30K to 1 Million Orders Per DAY",
          episodeDate: "2025-01-14",
          youtubeUrl: "https://www.youtube.com/watch?v=uq68g8iROWk",
          startTs: "00:16:40",
          endTs: "00:17:30",
          quote:
            "People hate delivery fees... And we had run some experiments to understand: when we gave a 100 rupees discount coupon versus when we just had free delivery—which cost us basically half of that or less—there was more adoption and retention of those users.",
          whatTopCandidatesSay:
            "\"Standard user-level A/B tests miss marketplace interference, and ₹100 coupons attract deal-hunters. Removing the delivery-fee pain via free-delivery thresholds or membership costs half as much and retains better.\"",
        },
      },
    ],
  },
  {
    id: "hostile-stakeholder",
    num: "ROOM 03",
    title: "Hostile Stakeholder Pushback",
    subtitle:
      "Break through the Corporate Firewall: refuse to become a backlog waiter, force a demanding CEO to pick one bet, and stop AI strategy slop before exec review.",
    track: "Stakeholders & Strategy",
    targetComp: "$220K–$400K Principal PM / Head of Product",
    difficulty: "Confrontational · 3 Rounds",
    timerSeconds: 60,
    coverImage: "/assets/room-stakeholder.jpg",
    coverAlt: "Editorial illustration of two opposing silhouettes across a conference table under a warm amber spotlight",
    panelists: [
      "David Pereira (2x Head of Product)",
      "Matthew Wensing (VP Product, Customer.io)",
    ],
    recommendedEpisodes: [
      {
        title: "PMs Are Screwed (Here's Why)",
        guest: "David Pereira",
        youtubeUrl: "https://www.youtube.com/watch?v=0kHsnDxpETI",
        whyWatch: "Learn how to escape the 'Waiter' & 'Corporate Firewall' traps and disarm CEOs with evidence.",
      },
      {
        title: "How a VP of Product Uses Claude Without Producing Slop",
        guest: "Matthew Wensing",
        youtubeUrl: "https://www.youtube.com/watch?v=yDeFGKaSoX8",
        whyWatch: "See how executives spot AI-generated slop and why 'smiling and nodding' hides fatal misalignment.",
      },
    ],
    rounds: [
      {
        id: "stakeholder-r1",
        roundNumber: 1,
        stageLabel: "Round 1 · The 'Waiter' & Backlog Trap",
        interviewerName: "VP of Enterprise Sales",
        interviewerRole: "Urgent Monday Sprint Hijack",
        interviewerInitials: "VS",
        promptTitle: "\"Put this custom Salesforce export + 12 Jira fields at the top of the sprint!\"",
        scenario:
          "Sales storms into your Monday team check-in demanding a custom Salesforce export button and 12 tracking fields for one big sales prospect, adding 'just put it in the backlog so I know it's tracked.' Looking at your product data, 50% of features your team shipped over the last 12 months are barely touched by customers.",
        contextNotes: [
          {
            term: "'Waiter' PM Trap",
            meaning:
              "Acting like a restaurant waiter taking stakeholder feature orders straight to engineers without checking what customers actually need.",
          },
          {
            term: "Backlog",
            meaning:
              "A prioritized queue of upcoming engineering tasks—often abused as a dumping ground to appease noisy stakeholders.",
          },
        ],
        telemetry: [
          { label: "Unused Shipped Features (12m)", value: "50% zero/low adoption" },
          { label: "Your Time on Backlog", value: "12 hrs/week" },
          { label: "Deal Cited by Sales", value: "$250K ARR prospect" },
        ],
        options: [
          {
            id: "st-r1-a",
            key: "A",
            title: "Act as a polite waiter: 'Got it! I'll add it to Jira today—want CSV export with that too?'",
            detail: "Take the order smoothly and even suggest incremental extras ('add bacon and fries') so Sales feels heard.",
            quality: "red_flag",
            redFlag: "Waiter PM Trap: Taking stakeholder wants straight to engineering builds a bloated product nobody needs.",
            whyBetterAlternative:
              "Probe the underlying customer problem ('Tell me a story when they hit this') and use 12-month adoption data to break feature-factory habits.",
          },
          {
            id: "st-r1-b",
            key: "B",
            title: "Refuse the waiter role: probe the real customer need and show the 50% unused-feature cost",
            detail: "Ask for a direct 15-minute prospect call to hear the story behind the ask, and show Sales what shipping unvalidated wants costs velocity.",
            quality: "strong",
            whyBetterAlternative:
              "David Pereira's exact pivot from wants-over-needs: separate what stakeholders ask for from what customers actually need.",
          },
          {
            id: "st-r1-c",
            key: "C",
            title: "Hide behind process: 'Our sprint is locked—submit a formal Jira intake form for Q4'",
            detail: "Reject the request purely on agile ceremony rules without addressing the business problem.",
            quality: "red_flag",
            redFlag: "Bureaucratic Firewall Trap: Hiding behind Jira rules makes you look adversarial to revenue rather than outcome-driven.",
            whyBetterAlternative:
              "Partner with Sales on the revenue outcome by validating the real customer pain first.",
          },
        ],
        defensePrompt: "60s Defense: How do you say no to the feature order while winning over the Sales VP?",
        defensePlaceholder:
          "e.g., Don't take orders like a waiter—probe the underlying customer job/story and share that 50% of last year's shipped features go unused...",
        defenseSignals: [
          { id: "needs", label: "Needs over Wants", keywords: ["need", "wants", "waiter", "why", "story", "customer"] },
          { id: "data", label: "50% unused feature evidence", keywords: ["50%", "unused", "adoption", "12 months", "usage", "bloat"] },
          { id: "discovery", label: "Quick assumption test / prospect call", keywords: ["prospect", "interview", "assumption", "evidence"] },
        ],
        pushbackSpeaker: "VP of Sales snaps back:",
        pushbackLine:
          "\"I don't care about your discovery framework—this deal is $250K ARR and the CEO is CC'd on the thread. Are you telling me you're blocking revenue?\"",
        pushbackContext: "Classic intimidation escalation. Stand firm without sounding dogmatic.",
        counterOptions: [
          {
            id: "st-r1-c1",
            key: "1",
            title: "Disarm & partner: 'I want the $250K closed too—get me 15 min with their buyer today so we build what actually closes & retains them'",
            detail: "Use the high-value deal as your wedge into real customer discovery and clarify the goal + guardrails.",
            quality: "strong",
            whyBetterAlternative:
              "Turns an adversarial 'no' into a joint discovery step that checks whether the export is a real blocker or a red herring.",
          },
          {
            id: "st-r1-c2",
            key: "2",
            title: "Fold instantly: 'Sorry—I'll pull Eng off the core roadmap right now and put it in the sprint'",
            detail: "Dump unvalidated requests straight onto engineering whenever a VP invokes the CEO.",
            quality: "red_flag",
            redFlag: "Backlog-Manager Capitulation: Every VP learns that CC'ing the CEO overrides product strategy.",
            whyBetterAlternative:
              "Validate the riskiest assumption in 48 hours before burning an engineering sprint.",
          },
          {
            id: "st-r1-c3",
            key: "3",
            title: "Park it in a 'Future Ideas' backlog graveyard of 800 tickets just to close the thread",
            detail: "Pretend it's prioritized so Sales walks away quiet.",
            quality: "red_flag",
            redFlag: "Milk-Backlog Trap: Backlog items age like milk, not wine—fake parking breeds cynicism.",
            whyBetterAlternative:
              "Keep the backlog strictly tied to current outcomes; say clear yes/no based on evidence.",
          },
        ],
        rubric: [
          {
            id: "rub-waiter",
            label: "Refuses to act as a 'waiter' taking stakeholder wants without probing needs",
            guest: "David Pereira",
            timestamp: "00:14:52",
            keywords: ["waiter", "wants", "need", "order"],
          },
          {
            id: "rub-evid",
            label: "Uses adoption evidence (e.g., 50% unused features) & customer stories to break through",
            guest: "David Pereira",
            timestamp: "00:40:17",
            keywords: ["50%", "adoption", "story", "evidence", "interview"],
          },
        ],
        hiringSignal: "Partners with revenue without becoming a Jira waiter or hiding behind Agile bureaucracy.",
        masteryTakeaway:
          "Stakeholders order 'burgers with bacon'—your job is checking the customer's real cholesterol. Use adoption receipts and fast prospect stories to convert wants into needs.",
        receipt: {
          guest: "David Pereira",
          role: "2x Head of Product & Author",
          episodeTitle: "PMs Are Screwed (Here's Why)",
          episodeDate: "2025-04-08",
          youtubeUrl: "https://www.youtube.com/watch?v=0kHsnDxpETI",
          startTs: "00:14:52",
          endTs: "00:16:32",
          quote:
            "The waiter got exactly what you wanted. One thing the waiter couldn't care less about is what you needed... Initially as a PM, I would go to stakeholders, ask what they wanted, maybe add the bacon and fries, and hang the Jira ticket. What I missed is why that connected to the real customer's need.",
          whatTopCandidatesSay:
            "\"I'm as motivated as you are to close that $250K deal—let's get 15 minutes with their team today so we solve the real workflow bottleneck rather than adding another feature to the 50% of shipments nobody touches.\"",
        },
      },
      {
        id: "stakeholder-r2",
        roundNumber: 2,
        stageLabel: "Round 2 · The CEO Dual-Priority Squeeze",
        interviewerName: "Founder / CEO",
        interviewerRole: "Quarterly Board-Prep Tradeoff",
        interviewerInitials: "CE",
        promptTitle: "The CEO sends two unvalidated 'P0 Must-Haves' for this quarter and demands firm dates.",
        scenario:
          "Your data-driven CEO wants both (1) a brand-new AI copilot and (2) an enterprise permissions overhaul shipped in 8 weeks for the board meeting. Your quick customer checks showed weak demand for one and heavy engineering risk on the other—yet your team only has capacity for one major bet.",
        contextNotes: [
          {
            term: "Corporate Firewall",
            meaning:
              "Company pressure for rigid delivery dates and predictable Gantt charts that blocks teams from testing whether an idea actually works.",
          },
          {
            term: "P0 Must-Have",
            meaning:
              "Priority-Zero: leadership slang for 'drop everything else, this is non-negotiable.'",
          },
        ],
        telemetry: [
          { label: "Team Capacity", value: "1 major bet / quarter" },
          { label: "CEO Style", value: "Highly analytical" },
          { label: "Corporate Firewall Risk", value: "Deadline theater" },
        ],
        options: [
          {
            id: "st-r2-a",
            key: "A",
            title: "Promise both on an aggressive Gantt chart so the CEO sees predictability",
            detail: "Commit the team to crunch mode and hope scope cuts save you later.",
            quality: "red_flag",
            redFlag: "Corporate-Firewall Surrender: Committing to impossible output deadlines destroys trust when both slip.",
            whyBetterAlternative:
              "Skip the future fight by bringing clear evidence on both ideas now and forcing a single-choice prioritization.",
          },
          {
            id: "st-r2-b",
            key: "B",
            title: "Bring numbers/learnings on both and force the call: 'You can pick one, not two—which one?'",
            detail: "Do your homework tailored to an analytical CEO, present real evidence on Idea A vs. Idea B, and have the honest fight today.",
            quality: "strong",
            whyBetterAlternative:
              "David Pereira's exact CEO playbook: skip the medium-term blowup by bringing prepared evidence and forcing an explicit choice.",
          },
          {
            id: "st-r2-c",
            key: "C",
            title: "Quietly put both in the backlog and let sprint velocity decide which finishes",
            detail: "Avoid telling the CEO no directly; let delays speak for themselves at week 7.",
            quality: "red_flag",
            redFlag: "Conflict-Avoidance Trap: Surprising a CEO at week 7 is far worse than forcing the tradeoff on day 1.",
            whyBetterAlternative:
              "Have the hard priority conversation upfront with numbers.",
          },
        ],
        defensePrompt: "60s Defense: Frame the tradeoff cleanly for an analytical CEO.",
        defensePlaceholder:
          "e.g., Skip the fight later—show the numbers/evidence learned on Idea A vs Idea B, state the guardrail, and ask them to pick one, not two...",
        defenseSignals: [
          { id: "pick-one", label: "Explicit 'pick one, not two' tradeoff", keywords: ["pick one", "one, not two", "tradeoff", "trade-off", "choose"] },
          { id: "evidence", label: "Tailored evidence/numbers", keywords: ["evidence", "numbers", "learned", "data", "homework"] },
          { id: "early-fight", label: "Skip the fight later", keywords: ["now", "early", "medium term", "later"] },
        ],
        pushbackSpeaker: "CEO pushes back:",
        pushbackLine:
          "\"I'm the CEO—my job is to set ambitious targets. Why are you making me pick one instead of scaling your team's velocity?\"",
        pushbackContext: "How do you hold an executive trade-off without sounding defensive?",
        counterOptions: [
          {
            id: "st-r2-c1",
            key: "1",
            title: "Anchor to outcome over output: 'Shipping two half-baked bets hits zero board goals—one validated bet wins the quarter'",
            detail: "Show the exact opportunity cost and offer a 1-week assumption spike on the runner-up if needed.",
            quality: "strong",
            whyBetterAlternative:
              "Strategy is simplifying decisions—saying yes to one outcome means explicitly protecting it from dilution.",
          },
          {
            id: "st-r2-c2",
            key: "2",
            title: "Offer to double story-point velocity by removing QA and discovery",
            detail: "Trade away quality and customer validation to hit the Gantt date.",
            quality: "red_flag",
            redFlag: "Velocity-Theater Trap: Trading discovery for output guarantees building useless software faster.",
            whyBetterAlternative:
              "Keep strategy, discovery, and delivery aligned; never sacrifice outcomes for fake velocity.",
          },
          {
            id: "st-r2-c3",
            key: "3",
            title: "Ask HR for 6 more engineers by Monday",
            detail: "Deflect the prioritization question to headcount.",
            quality: "mixed",
            whyBetterAlternative:
              "Adding headcount mid-quarter slows velocity; crisp focus ships value faster.",
          },
        ],
        rubric: [
          {
            id: "rub-ceo",
            label: "Does homework for the exec's style & forces 'pick one, not two' upfront",
            guest: "David Pereira",
            timestamp: "00:49:44",
            keywords: ["pick one", "numbers", "learned", "choose", "homework"],
          },
          {
            id: "rub-strat",
            label: "Uses strategy to simplify yes/no decisions and protect guardrails",
            guest: "David Pereira",
            timestamp: "00:26:25",
            keywords: ["strategy", "tradeoff", "guardrail", "outcome"],
          },
        ],
        hiringSignal: "Turns executive pressure into crisp, evidence-backed strategic focus.",
        masteryTakeaway:
          "Learn how your CEO ticks, bring real numbers on both bets, and skip the blowup later: 'You can pick one, not two—which do you choose?'",
        receipt: {
          guest: "David Pereira",
          role: "2x Head of Product & Author",
          episodeTitle: "PMs Are Screwed (Here's Why)",
          episodeDate: "2025-04-08",
          youtubeUrl: "https://www.youtube.com/watch?v=0kHsnDxpETI",
          startTs: "00:48:46",
          endTs: "00:50:14",
          quote:
            "We cannot do everything you want, and I need you to tell me exactly what matters most—so I just want to skip the fight later and have the discussion now... I started showing numbers and said: here's what I learned on this idea, here's what I learned on the other. You can pick one, not two. So what do you choose?",
          whatTopCandidatesSay:
            "\"To skip a painful miss in Week 8, I pulled the customer evidence on both bets today. Our capacity supports one winning outcome this quarter—you can pick A or B, not both. Which one moves the board metric?\"",
        },
      },
      {
        id: "stakeholder-r3",
        roundNumber: 3,
        stageLabel: "Round 3 · Detecting AI Strategy Slop & Fake Alignment",
        interviewerName: "VP of Product (Customer.io)",
        interviewerRole: "Executive Strategy Review",
        interviewerInitials: "MW",
        promptTitle: "You have 2 hours before an exec review on a messy multi-org conflict. How do you prep with AI?",
        scenario:
          "Sales, Engineering, and Finance disagree on your 2027 pricing & packaging pivot. You have Claude open and 2 hours left. Last month, a peer generated a quick 1-prompt ('one-shot') AI strategy memo that got polite nods in the meeting—and then zero teams executed it.",
        contextNotes: [
          {
            term: "One-shot AI Slop",
            meaning:
              "Asking an AI for a complete strategy doc in a single prompt—producing smooth prose that glosses over real internal conflicts.",
          },
          {
            term: "Feigned Alignment",
            meaning:
              "Executives smiling and nodding on Zoom just to end a vague meeting, then quietly ignoring the plan afterward.",
          },
        ],
        telemetry: [
          { label: "Prep Window", value: "2 hours" },
          { label: "Prior Failure", value: "Silent non-execution" },
          { label: "Exec Tolerance for Slop", value: "Zero" },
        ],
        options: [
          {
            id: "st-r3-a",
            key: "A",
            title: "One-shot a polished 6-page Claude strategy doc so it looks executive-ready",
            detail: "Prompt Claude with a 3-line summary and circulate the clean narrative before the call.",
            quality: "red_flag",
            redFlag: "AI Slop / Flattened-Problem Trap: One-shotting flattens messy org tradeoffs into 'micro-hallucinations' about how your company actually operates.",
            whyBetterAlternative:
              "Decompose the nasty problem space manually first, ground Claude in ratified company operating docs, and iterate 50+ turns.",
          },
          {
            id: "st-r3-b",
            key: "B",
            title: "Decompose the conflict explicitly, ground AI against ratified operating docs, and name the exact disagreement",
            detail: "Refuse to flatten the problem; surface discrepancies and ask whether the room needs 'disagree & commit' or shared details.",
            quality: "strong",
            whyBetterAlternative:
              "Exact Matthew Wensing VP playbook: leaders win with AI by decomposing nasty problems—not by polishing fake consensus.",
          },
          {
            id: "st-r3-c",
            key: "C",
            title: "Replace the strategy discussion with a 40-row sprint velocity dashboard",
            detail: "Keep the meeting focused on output tracking instead of the pricing conflict.",
            quality: "red_flag",
            redFlag: "Output-Report Dodge: Reporting velocity while strategic misalignment festers guarantees wasted execution.",
            whyBetterAlternative:
              "Expose the hard tradeoff directly in the exec room.",
          },
        ],
        defensePrompt: "60s Defense: Explain how you prevent AI slop and test for *real* exec alignment.",
        defensePlaceholder:
          "e.g., Never one-shot—decompose the problem space against verified company docs, and probe whether nodding execs actually commit or will ignore it...",
        defenseSignals: [
          { id: "decomp", label: "Decompose problem vs one-shot", keywords: ["decompose", "flatten", "one-shot", "one shot", "iterate"] },
          { id: "slop", label: "Detect slop / micro-hallucinations", keywords: ["slop", "hallucinat", "verified", "operating", "discrepanc"] },
          { id: "align", label: "Test real vs feigned alignment", keywords: ["alignment", "feign", "nod", "disagree", "commit", "ignore"] },
        ],
        pushbackSpeaker: "VP of Product challenges you:",
        pushbackLine:
          "\"Wait—last time everyone on the Zoom smiled, nodded, and said 'Looks solid, we can work with this.' Isn't that alignment?\"",
        pushbackContext: "Prove you know how executive politics actually break down.",
        counterOptions: [
          {
            id: "st-r3-c1",
            key: "1",
            title: "Call out feigned alignment: 'Smiling and nodding is often polite dismissal—force explicit disagree-and-commit or dissent'",
            detail: "Name what kind of alignment the culture expects and ask directly who will block execution on Monday.",
            quality: "strong",
            whyBetterAlternative:
              "Matthew Wensing warns: executives filter slop instantly, and teams either smile-and-nod or silently ignore flat AI narratives.",
          },
          {
            id: "st-r3-c2",
            key: "2",
            title: "Agree: 'Yes—if nobody objected on Zoom, we're 100% aligned to ship'",
            detail: "Treat silence on a 12-person Zoom as binding execution commitment.",
            quality: "red_flag",
            redFlag: "Phantom-Alignment Trap: Politeness or low psychological safety produces silent eye-rolls and zero follow-through.",
            whyBetterAlternative:
              "Explicitly define the decision norm and test dissent before leaving the room.",
          },
          {
            id: "st-r3-c3",
            key: "3",
            title: "Generate a nicer infographic from the same 1-shot prompt",
            detail: "Upgrade visual formatting without decomposing the core conflict.",
            quality: "mixed",
            whyBetterAlternative:
              "Visual clarity helps once the problem is decomposed, never as a substitute for depth.",
          },
        ],
        rubric: [
          {
            id: "rub-decomp",
            label: "Decomposes nasty problem spaces instead of flattening with 1-shot AI",
            guest: "Matthew Wensing",
            timestamp: "00:36:26",
            keywords: ["decompose", "flatten", "one-shot", "iterate"],
          },
          {
            id: "rub-feign",
            label: "Spots feigned alignment ('smile & nod' / silent ignoring) and defines alignment type",
            guest: "Matthew Wensing",
            timestamp: "00:38:28",
            keywords: ["alignment", "nod", "ignore", "disagree", "slop"],
          },
        ],
        hiringSignal: "Uses AI to sharpen problem decomposition and catches polite fake alignment before launch.",
        masteryTakeaway:
          "Executives detect flat AI slop immediately. Decompose the problem against ratified operating truths and never mistake polite nodding for real commitment.",
        receipt: {
          guest: "Matthew Wensing",
          role: "VP of Product, Customer.io",
          episodeTitle: "How a VP of Product Uses Claude Without Producing Slop",
          episodeDate: "2026-06-09",
          youtubeUrl: "https://www.youtube.com/watch?v=yDeFGKaSoX8",
          startTs: "00:38:28",
          endTs: "00:40:34",
          quote:
            "People can feign alignment really easily... Executives are the best at filtering out noise and detecting BS and detecting slop. If you're more senior and you do that, people feel obligated to smile and nod—or if they don't feel safe, they're just going to roll their eyes or ignore you.",
          whatTopCandidatesSay:
            "\"We didn't one-shot a consensus memo. We decomposed the three org discrepancies against our operating model, and before we close this call I want explicit disagree-and-commit on who owns the risk—not polite nods.\"",
        },
      },
    ],
  },
  {
    id: "leadership-screen",
    num: "ROOM 04",
    title: "$500K+ Product Leadership Screen",
    subtitle:
      "Clear the L7 / Director / VP bar: prove complexity altitude, survive 25-minute speed-thinking pushback, and calibrate title + comp without burning bridges.",
    track: "Executive & Career ROI",
    targetComp: "$500K–$950K+ Director / VP / IC7+",
    difficulty: "Executive Bar · 3 Rounds",
    timerSeconds: 60,
    coverImage: "/assets/room-leadership.jpg",
    coverAlt: "Editorial illustration of a quiet executive corner office overlooking a twilight skyline with a brass desk lamp",
    panelists: [
      "Satish Mummareddy (Ex-Meta IC7, $750K+)",
      "Collin Lernell (3x Sr. Dir of Product)",
      "Julie Zhuo (Fmr VP Design, Meta)",
    ],
    recommendedEpisodes: [
      {
        title: "This PM Went From $50k to $750k/Year - Here's How",
        guest: "Satish Mummareddy",
        youtubeUrl: "https://www.youtube.com/watch?v=ODpFomsUb_s",
        whyWatch: "Learn the 3 complexity altitudes (Product, Execution, Leadership) & why senior PMs fail loops.",
      },
      {
        title: "How to Get a Product Leadership Job",
        guest: "Collin Lernell",
        youtubeUrl: "https://www.youtube.com/watch?v=nBrHS7kIVnY",
        whyWatch: "Master the 30-60-90 reverse-interview and the 4 pillars of $750K+ title/comp negotiation.",
      },
    ],
    rounds: [
      {
        id: "lead-r1",
        roundNumber: 1,
        stageLabel: "Round 1 · Altitude & System Leadership",
        interviewerName: "VP / Hiring Manager (Ex-Meta)",
        interviewerRole: "IC7 / Director Level Calibration",
        interviewerInitials: "L7",
        promptTitle: "\"Tell me what separates you at IC7 / Director from a strong Senior PM.\"",
        scenario:
          "You're interviewing for an L7 / Senior Director role ($550K–$750K+ total comp). Many candidates with 10+ years of experience get down-leveled to Senior PM because their stories sound like fast execution inside a single small team rather than org-wide leadership.",
        contextNotes: [
          {
            term: "IC7 / L7",
            meaning:
              "Big-tech 'Individual Contributor Level 7' (Principal/Staff PM)—paid like a Director (~$650K–$950K+) for company-wide scope without managing a large org.",
          },
          {
            term: "Problem Altitude",
            meaning:
              "How big and ambiguous the problem is: tweaking a button (low altitude) vs. resolving conflicting org goals across an entire company (high altitude).",
          },
        ],
        telemetry: [
          { label: "Target Band", value: "IC7 / Sr. Director ($550K–$750K)" },
          { label: "Top Down-Level Cause", value: "Low problem altitude" },
          { label: "Axes Graded", value: "Product · Execution · Leadership" },
        ],
        options: [
          {
            id: "ld-r1-a",
            key: "A",
            title: "Showcase tactical mastery: 'I lifted signup photo CTR 14% and personally rewrote all edge-case specs'",
            detail: "Emphasize being an unstoppable execution machine who jumps in to fix teammates' deliverables.",
            quality: "red_flag",
            redFlag: "IC-Hero Trap: Jumping in to fix individual specs signals IC5/6 execution, not L7/Director system leverage.",
            whyBetterAlternative:
              "Frame impact across Product, Execution, and Leadership complexity—and fix system/process gaps rather than doing IC heroics.",
          },
          {
            id: "ld-r1-b",
            key: "B",
            title: "Frame by Complexity Altitude: org-wide ambiguity, regulatory/revenue risk, and resolving cross-org conflicts",
            detail: "Highlight high-visibility exec reviews where your neck was on the line across conflicting teams—and how you fixed people/process/purpose systems.",
            quality: "strong",
            whyBetterAlternative:
              "Matches Satish Mummareddy's exact L7 altitude bar and Julie Zhuo's People/Process/Purpose system levers.",
          },
          {
            id: "ld-r1-c",
            key: "C",
            title: "Lead with headcount: 'I've had 6 PM direct reports and ran weekly roadmap syncs for 4 years'",
            detail: "Equate years of people management with leadership level.",
            quality: "mixed",
            redFlag: "Title-Over-Scope Trap: Headcount without cross-org complexity or accountability gets down-leveled in big tech.",
            whyBetterAlternative:
              "Focus on the altitude of problems you put your neck on the line to solve.",
          },
        ],
        defensePrompt: "60s Defense: Articulate *your* complexity altitude and system levers.",
        defensePlaceholder:
          "e.g., Level is the product, execution, and leadership complexity you put your neck on the line for—plus fixing People, Process, and Purpose systems...",
        defenseSignals: [
          { id: "alt", label: "3 Complexity Altitudes", keywords: ["complexity", "altitude", "cross-org", "cross-company", "neck on the line"] },
          { id: "inf", label: "Influence without authority / conflict", keywords: ["influence", "conflict", "agenda", "exec", "visibility"] },
          { id: "sys", label: "System levers (People/Process/Purpose)", keywords: ["system", "people", "process", "purpose", "scale"] },
        ],
        pushbackSpeaker: "Hiring Manager probes deeper:",
        pushbackLine:
          "\"Sounds polished—but when two senior teams under you kept shipping sloppy specs, didn't you just jump in and rewrite them yourself to hit the launch date?\"",
        pushbackContext: "They're baiting you into confessing IC heroics or micromanagement.",
        counterOptions: [
          {
            id: "ld-r1-c1",
            key: "1",
            title: "Diagnose the system: 'I intervened once to unblock launch, then fixed the review process & accountability bar so it scaled'",
            detail: "Explain you resist permanent IC heroics and instead use Julie Zhuo's People, Process, and Purpose levers.",
            quality: "strong",
            whyBetterAlternative:
              "Exact Julie Zhuo insight: fixing one bad artifact doesn't scale—leaders elevate to fix the system producing sloppy work.",
          },
          {
            id: "ld-r1-c2",
            key: "2",
            title: "Brag about heroics: 'Yes! I pulled two all-nighters and rewrote every spec personally'",
            detail: "Frame micromanagement as high ownership.",
            quality: "red_flag",
            redFlag: "Unscalable-Hero Red Flag: Rewriting specs yourself proves you can't scale through others (Satish's Yelp 'career chasm').",
            whyBetterAlternative:
              "Fix why reviewers weren't holding the bar or clarify decision norms and purpose.",
          },
          {
            id: "ld-r1-c3",
            key: "3",
            title: "Stay hands-off: 'Never—a leader should never read specs or code, I just delegate and wait'",
            detail: "Swing to total detachment from craft and quality.",
            quality: "mixed",
            whyBetterAlternative:
              "Inspect quality to diagnose the system, then hold reviewers accountable.",
          },
        ],
        rubric: [
          {
            id: "rub-alt",
            label: "Defines level by Product, Execution & Leadership complexity altitude",
            guest: "Satish Mummareddy",
            timestamp: "00:48:37",
            keywords: ["complexity", "altitude", "execution", "leadership", "neck"],
          },
          {
            id: "rub-sys",
            label: "Elevates from IC heroics to system fixes via People, Process & Purpose",
            guest: "Julie Zhuo",
            timestamp: "00:29:28",
            keywords: ["system", "people", "process", "purpose", "scale"],
          },
        ],
        hiringSignal: "Calibrated cleanly at L7 / Director: solves cross-org ambiguity and scales through systems.",
        masteryTakeaway:
          "True level equals the Product, Execution, and Leadership complexity you put your neck on the line for—and scaling teams via People, Process, and Purpose instead of IC heroics.",
        receipt: {
          guest: "Satish Mummareddy & Julie Zhuo",
          role: "Ex-Meta IC7 ($750K+) & Fmr VP Design, Meta",
          episodeTitle: "This PM Went From $50k to $750k/Year - Here's How",
          episodeDate: "2025-03-14",
          youtubeUrl: "https://www.youtube.com/watch?v=ODpFomsUb_s",
          startTs: "00:48:37",
          endTs: "00:52:24",
          quote:
            "What levels actually mean is your ability to take accountability for higher altitude and complexity of market, product, execution, and organizational problems... What level of problems can we put your neck on the line for? That is what determines what level you are at.",
          whatTopCandidatesSay:
            "\"At IC7/Director, my neck is on the line for cross-org conflicts and industry-level bets. When quality slipped, I didn't become the team's copy-editor—I fixed the review process, role boundaries, and shared purpose.\"",
        },
      },
      {
        id: "lead-r2",
        roundNumber: 2,
        stageLabel: "Round 2 · 25-Minute Speed Thinking & Coachability",
        interviewerName: "Senior Product Sense Loop Lead",
        interviewerRole: "Analytical & Live Collaboration Test",
        interviewerInitials: "PS",
        promptTitle: "Mid-interview, the interviewer attacks your core metric assumption under a 25-minute clock.",
        scenario:
          "You're 15 minutes into a fast 25-minute product & analytical case interview. The interviewer points out a blind spot where your new feature could steal users from an existing product ('cannibalization'). Ex-Meta IC7 Satish Mummareddy notes this exact moment is where experienced PMs crash and burn.",
        contextNotes: [
          {
            term: "Cannibalization",
            meaning:
              "When a new product or feature grows by stealing usage or revenue away from another part of your own business.",
          },
          {
            term: "Speed Thinking",
            meaning:
              "Synthesizing crisp product trade-offs live in a 25-minute interview rather than needing days to write a memo.",
          },
        ],
        telemetry: [
          { label: "Clock Remaining", value: "10 mins" },
          { label: "Failure Mode", value: "Senior-ego rigidity" },
          { label: "Signal Tested", value: "Speed thinking + Intellectual honesty" },
        ],
        options: [
          {
            id: "ld-r2-a",
            key: "A",
            title: "Hold your ground rigidly: 'In my 15 years as VP, that assumption always works—let's keep moving'",
            detail: "Treat interviewer feedback as an adversarial debate you must win.",
            quality: "red_flag",
            redFlag: "Un-coachable Ego Red Flag: Rejecting live interviewer nudges signals you'll fight peers in exec reviews.",
            whyBetterAlternative:
              "Top-tier loops explicitly test whether you collaborate and take feedback with intellectual honesty in real time.",
          },
          {
            id: "ld-r2-b",
            key: "B",
            title: "Pause 5 seconds, acknowledge the blind spot honestly, and recompute the metric trade-off live",
            detail: "Collaborate with the interviewer ('Great catch—that shifts my guardrail from X to Y') and synthesize crisply in the remaining 10 minutes.",
            quality: "strong",
            whyBetterAlternative:
              "Exact Satish Mummareddy bar: speed thinking + clarity of thought + intellectually honest collaboration.",
          },
          {
            id: "ld-r2-c",
            key: "C",
            title: "Offer to take it offline: 'Great point—I'll send a thorough 4-page memo tomorrow morning'",
            detail: "Ask for async time instead of solving live.",
            quality: "red_flag",
            redFlag: "Speed-Thinking Failure: Top-tier loops measure whether you can think clearly in 25 minutes—not 24 hours.",
            whyBetterAlternative:
              "Practice speed thinking so you can synthesize trade-offs live on the whiteboard.",
          },
        ],
        defensePrompt: "60s Defense: Show how you pivot live with clarity of thought—not fluff.",
        defensePlaceholder:
          "e.g., Acknowledge the blind spot with intellectual honesty, update the root-cause metric tradeoff live, and keep structure tight under the 25-min clock...",
        defenseSignals: [
          { id: "honest", label: "Intellectual honesty / coachability", keywords: ["honest", "honesty", "feedback", "collaborat", "catch"] },
          { id: "speed", label: "25-min speed thinking & clarity", keywords: ["25", "speed", "clarity", "concise", "live"] },
          { id: "trade", label: "Principled metric tradeoff", keywords: ["tradeoff", "trade-off", "root cause", "guardrail", "principled"] },
        ],
        pushbackSpeaker: "Interviewer tests your spine:",
        pushbackLine:
          "\"Hold on—if you pivot that fast when I push back, how will you hold the line against a room full of opinionated VPs?\"",
        pushbackContext: "They want balanced conviction: flexible on facts, firm on principles.",
        counterOptions: [
          {
            id: "ld-r2-c1",
            key: "1",
            title: "Separate truth-seeking from spine: 'I update instantly on new evidence, while holding firm on the core principle & guardrail'",
            detail: "Show that intellectual honesty about data makes your conviction *more* credible when you say no to VPs.",
            quality: "strong",
            whyBetterAlternative:
              "Strongest possible synthesis: principled decisions driven by data, zero ego when a new constraint surfaces.",
          },
          {
            id: "ld-r2-c2",
            key: "2",
            title: "Overcorrect: 'Fair point—actually I'm sticking with my original metric anyway!'",
            detail: "Flip-flop back to your flawed assumption just to look stubborn.",
            quality: "red_flag",
            redFlag: "Whipsaw Trap: Reversing yourself twice destroys clarity of thought.",
            whyBetterAlternative:
              "Own the updated tradeoff calmly and finish the loop strong.",
          },
          {
            id: "ld-r2-c3",
            key: "3",
            title: "Say 'I just mirror whatever the highest-paid exec in the room wants'",
            detail: "Signal pure compliance.",
            quality: "red_flag",
            redFlag: "Zero-Conviction Trap: VPs want a thought partner, not a yes-person.",
            whyBetterAlternative:
              "Anchor to data and customer outcomes.",
          },
        ],
        rubric: [
          {
            id: "rub-honest",
            label: "Collaborates and takes interviewer feedback with intellectual honesty",
            guest: "Satish Mummareddy",
            timestamp: "01:02:09",
            keywords: ["honest", "feedback", "collaborate"],
          },
          {
            id: "rub-speed",
            label: "Demonstrates 25-minute speed thinking & principled metric tradeoffs",
            guest: "Satish Mummareddy",
            timestamp: "01:02:09",
            keywords: ["25", "speed", "clarity", "tradeoff", "principled"],
          },
        ],
        hiringSignal: "Rare combination of senior altitude and ego-free 25-minute speed thinking.",
        masteryTakeaway:
          "Super-senior PMs crash in FAANG loops when they skip speed-thinking prep and treat interviewer nudges as combat instead of intellectually honest collaboration.",
        receipt: {
          guest: "Satish Mummareddy",
          role: "Ex-Meta IC7 ($750K+)",
          episodeTitle: "This PM Went From $50k to $750k/Year - Here's How",
          episodeDate: "2025-03-14",
          youtubeUrl: "https://www.youtube.com/watch?v=ODpFomsUb_s",
          startTs: "01:01:17",
          endTs: "01:02:54",
          quote:
            "Super senior PMs crash and burn in top tier interviews because they don't actually do enough preparation... You need speed thinking—if I give you a day, you might answer it, but can you answer in 25 minutes? And can you collaborate with the interviewer and intellectually, honestly take feedback from them?",
          whatTopCandidatesSay:
            "\"Great catch on that cannibalization constraint—that changes the guardrail. Let me recompute the tradeoff live: I hold firm on the user outcome, and update the experiment design like this.\"",
        },
      },
      {
        id: "lead-r3",
        roundNumber: 3,
        stageLabel: "Round 3 · 30-60-90 Reverse-Interview & Offer Calibration",
        interviewerName: "Chief Product Officer",
        interviewerRole: "Final Close & Title/Comp Screen",
        interviewerInitials: "CP",
        promptTitle: "Final stage: they offer 'Principal PM' instead of 'Director', claiming 'titles don't matter here.'",
        scenario:
          "You passed every interview round. Before finalizing your offer, the Chief Product Officer (CPO) tells you: 'We have a flat culture—Principal PM has the exact same scope as Director, and we're already offering the top of our pay band.'",
        contextNotes: [
          {
            term: "Top of Band",
            meaning:
              "The highest standard salary/equity range HR budgets for a given level—though strong candidates still often negotiate 15–40% higher total value.",
          },
          {
            term: "30-60-90 Plan",
            meaning:
              "A 1-page plan outlining your first 30, 60, and 90 days—used before signing to verify real expectations and get the hiring manager to voice your ROI.",
          },
        ],
        telemetry: [
          { label: "Offer Title", value: "Principal PM (vs. Director)" },
          { label: "Potential Upside", value: "+15% to 40% Total Offer Value" },
          { label: "4 Pillars", value: "Likable · Deserving · Justified · Winnable" },
        ],
        options: [
          {
            id: "ld-r3-a",
            key: "A",
            title: "Accept 'Principal PM' & first comp number immediately so you don't put a target on your back",
            detail: "Avoid negotiation to appear easy to work with.",
            quality: "red_flag",
            redFlag: "Under-Negotiation Trap: 80–90% of offers are expected to negotiate; accepting Principal undermines authority with partners.",
            whyBetterAlternative:
              "Use a written 30-60-90 plan to align on impact, justify Director title via org authority, and negotiate total offer value.",
          },
          {
            id: "ld-r3-b",
            key: "B",
            title: "Present a written 30-60-90 plan to lock impact assumptions, then justify Director via cross-org authority",
            detail: "Stay enthusiastic about the role, neutral on the offer—make yourself likable, deserving, objectively justified, and winnable.",
            quality: "strong",
            whyBetterAlternative:
              "Collin Lernell's exact $750K–$1M+ close: written 30-60-90 aligns expectations & builds skip-level sponsorship for title + comp.",
          },
          {
            id: "ld-r3-c",
            key: "C",
            title: "Drop a hard ultimatum: 'Director + 30% higher equity by 5 PM or I walk'",
            detail: "Use aggressive leverage without tying scope or showing enthusiasm.",
            quality: "red_flag",
            redFlag: "Unlikable / Unwinnable Trap: Hiring managers won't spend political capital with the comp committee if they think you'll reject anyway.",
            whyBetterAlternative:
              "Be firm and specific on paper while making them feel you're excited and winnable.",
          },
        ],
        defensePrompt: "60s Defense: Make the exact argument for the Director title + Total Offer Value.",
        defensePlaceholder:
          "e.g., Bring a 30-60-90 plan on paper to mirror strategic impact, explain partners go over a Principal's head without Director authority, and stay likable + winnable...",
        defenseSignals: [
          { id: "306090", label: "Written 30-60-90 plan", keywords: ["30", "60", "90", "paper", "assumptions"] },
          { id: "title-auth", label: "Title = org authority", keywords: ["above your head", "authority", "respect", "partners", "scope", "director"] },
          { id: "four-pillars", label: "Likable, Deserving, Justified, Winnable", keywords: ["likable", "deserving", "justified", "winnable", "excited"] },
        ],
        pushbackSpeaker: "CPO counters smoothly:",
        pushbackLine:
          "\"Really, we don't care about titles here—everyone respects good work. Why do you actually need Director instead of Principal?\"",
        pushbackContext: "How do you justify title without sounding status-obsessed?",
        counterOptions: [
          {
            id: "ld-r3-c1",
            key: "1",
            title: "Anchor on execution reality: 'To deliver the 30-60-90 impact across execs & partners, peers go above a Principal's head—I need the title to unblock decisions'",
            detail: "Frame title as tool for the *company's* execution speed, and reiterate excitement to sign once calibrated.",
            quality: "strong",
            whyBetterAlternative:
              "Collin Lernell's #1 up-level argument: frame title as organizational authority required to deliver the scope they want.",
          },
          {
            id: "ld-r3-c2",
            key: "2",
            title: "Say 'I just want Director on LinkedIn so my next job pays more'",
            detail: "Make the title request purely self-serving.",
            quality: "red_flag",
            redFlag: "Self-Serving Framing: Comp committees reject title bumps framed around your next resume.",
            whyBetterAlternative:
              "Tie the title strictly to winning internal/external alignment for this company's goals.",
          },
          {
            id: "ld-r3-c3",
            key: "3",
            title: "Drop the title request and only ask for an extra $15K signing bonus",
            detail: "Give up level—the hardest thing to recover later.",
            quality: "mixed",
            whyBetterAlternative:
              "Level compounds over years and unlocks authority; negotiate Total Offer Value (comp, level, scope, severance).",
          },
        ],
        rubric: [
          {
            id: "rub-3060",
            label: "Uses a written 30-60-90 plan to align role reality & get HM to voice impact",
            guest: "Collin Lernell",
            timestamp: "01:38:48",
            keywords: ["30", "60", "90", "paper", "impact"],
          },
          {
            id: "rub-auth",
            label: "Justifies title via org authority & hits Likable / Deserving / Justified / Winnable",
            guest: "Collin Lernell",
            timestamp: "01:41:28",
            keywords: ["above your head", "authority", "likable", "winnable", "justified"],
          },
        ],
        hiringSignal: "Closes at executive level: aligns scope on paper and advocates cleanly for Total Offer Value.",
        masteryTakeaway:
          "Put a 30-60-90 plan on paper so the hiring manager voices your ROI, justify title via cross-org decision authority, and be likable, deserving, justified, and winnable.",
        receipt: {
          guest: "Collin Lernell",
          role: "3x Sr. Director of Product (Udacity, Noom, Patreon)",
          episodeTitle: "How to Get a Product Leadership Job",
          episodeDate: "2024-12-07",
          youtubeUrl: "https://www.youtube.com/watch?v=nBrHS7kIVnY",
          startTs: "01:41:28",
          endTs: "01:43:16",
          quote:
            "In companies, titles matter a lot. You can't get things done as easily as a principal as a director—external partners or internal partners will go above your head and try to find decisions to be made. And that's the best argument by far for getting a title bump... Four ingredients have to be there: likable, deserving, justified, and winnable.",
          whatTopCandidatesSay:
            "\"I'm genuinely excited to build this with you. Looking at our 30-60-90 impact goals, cross-org partners tend to escalate past a Principal title—calibrating to Director gives me the authority to deliver that scope cleanly.\"",
        },
      },
    ],
  },
];
