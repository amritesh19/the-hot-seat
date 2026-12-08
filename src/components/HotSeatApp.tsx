"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { ROOMS, type RoomData } from "@/data/rooms";
import { evaluateRound, type RoundEvaluation } from "@/lib/grading";
import { AudioBriefingButton } from "./AudioBriefingButton";
import { HotSeatLogo, SpotlightReticle } from "./BrandAssets";
import {
  AlertIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckIcon,
  ClockIcon,
  CopyIcon,
  DiagnosticIcon,
  ExternalLinkIcon,
  HelpIcon,
  HomeIcon,
  MoonIcon,
  PlayIcon,
  ResetIcon,
  SunIcon,
  XIcon,
} from "./Icons";
import { SourceTheater, type VideoClipTarget } from "./SourceTheater";
import { RoomEmblem } from "./RoomEmblems";

type RoundPhase = "decide" | "pushback" | "verdict";
type DiagnosticTab = "flags" | "signals" | "study";

interface RoundDiagnostic {
  roundId: string;
  roundNumber: number;
  promptTitle: string;
  score: number;
  redFlag: string | null;
  unlockedSignal: string | null;
  missedSignal: string | null;
  missedCriteria: string[];
  actionFix: string;
  whatToLearn: string;
  timedOut: boolean;
  guest: string;
  youtubeUrl: string;
  startTs: string;
  endTs: string;
  episodeTitle: string;
  quote: string;
}

interface RoomProgress {
  bestScore: number;
  lastScore: number;
  completed: boolean;
  redFlagsCount: number;
  signalsCount: number;
  diagnostics?: RoundDiagnostic[];
}

type ProgressMap = Record<string, RoomProgress>;

function extractRoomDiagnostics(
  room: RoomData,
  evals: RoundEvaluation[]
): RoundDiagnostic[] {
  const items: RoundDiagnostic[] = [];
  evals.forEach((ev, idx) => {
    const round = room.rounds[idx];
    if (!round) return;
    const missedCriteria = ev.criteriaResults
      .filter((c) => c.status !== "hit")
      .map((c) => c.criterion.label);

    const hasGap =
      missedCriteria.length > 0 ||
      Boolean(ev.redFlagTriggered) ||
      ev.timedOut ||
      ev.score < 80 ||
      !ev.hiringSignalUnlocked;

    const actionFix =
      missedCriteria.length > 0 || ev.redFlagTriggered || ev.score < 80
        ? ev.coachingFix
        : ev.timedOut
        ? "Practice delivering this decision cleanly inside the 90s / 45s window to eliminate hesitation."
        : round.masteryTakeaway;

    const whatToLearn = hasGap
      ? `${round.receipt.whatTopCandidatesSay} (${round.masteryTakeaway})`
      : round.masteryTakeaway;

    items.push({
      roundId: round.id,
      roundNumber: round.roundNumber,
      promptTitle: round.promptTitle,
      score: ev.score,
      redFlag: ev.redFlagTriggered,
      unlockedSignal: ev.hiringSignalUnlocked,
      missedSignal: ev.hiringSignalUnlocked ? null : round.hiringSignal,
      missedCriteria,
      actionFix,
      whatToLearn,
      timedOut: ev.timedOut,
      guest: round.receipt.guest,
      youtubeUrl: round.receipt.youtubeUrl,
      startTs: round.receipt.startTs,
      endTs: round.receipt.endTs,
      episodeTitle: round.receipt.episodeTitle,
      quote: round.receipt.quote,
    });
  });
  return items;
}

const STORAGE_KEY = "the-hot-seat-progress-v1";
const THEME_KEY = "the-hot-seat-theme-v1";
const SITE_URL = "https://the-hot-seat-eight.vercel.app";

function formatClock(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function HotSeatApp({ initialRoomId = null }: { initialRoomId?: string | null }) {
  const router = useRouter();
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [progress, setProgress] = useState<ProgressMap>({});
  const [activeRoomId, setActiveRoomId] = useState<string | null>(initialRoomId);
  const [roundIndex, setRoundIndex] = useState(0);
  const [phase, setPhase] = useState<RoundPhase>("decide");

  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [defenseText, setDefenseText] = useState("");
  const [selectedCounterId, setSelectedCounterId] = useState<string | null>(null);

  const [timerOn, setTimerOn] = useState(true);
  const [secondsLeft, setSecondsLeft] = useState(90);
  const [timedOutPhases, setTimedOutPhases] = useState<{ decide: boolean; pushback: boolean }>({
    decide: false,
    pushback: false,
  });
  const [copiedTarget, setCopiedTarget] = useState<"debrief" | "dossier" | null>(null);

  const [roundEvals, setRoundEvals] = useState<RoundEvaluation[]>([]);
  const [showDebrief, setShowDebrief] = useState(false);
  const [clipTarget, setClipTarget] = useState<VideoClipTarget | null>(null);
  const [showContextNotes, setShowContextNotes] = useState(false);
  const [includeChoicesAudio, setIncludeChoicesAudio] = useState(false);
  const [showDefenseBox, setShowDefenseBox] = useState(false);
  const [diagOpen, setDiagOpen] = useState(false);
  const [diagTab, setDiagTab] = useState<DiagnosticTab>("flags");
  const [diagRoomFilter, setDiagRoomFilter] = useState<string>("all");

  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem(THEME_KEY);
      if (savedTheme === "light" || savedTheme === "dark") {
        setTheme(savedTheme);
        document.documentElement.setAttribute("data-theme", savedTheme);
      }
      const savedProgress = localStorage.getItem(STORAGE_KEY);
      if (savedProgress) {
        setProgress(JSON.parse(savedProgress));
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    if (typeof document === "undefined") return;
    if (activeRoomId) {
      document.documentElement.setAttribute("data-room", activeRoomId);
    } else {
      document.documentElement.removeAttribute("data-room");
    }
  }, [activeRoomId]);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      // ignore
    }
  };

  const activeRoom: RoomData | null = useMemo(
    () => ROOMS.find((r) => r.id === activeRoomId) ?? null,
    [activeRoomId]
  );

  const activeRound = activeRoom && !showDebrief ? activeRoom.rounds[roundIndex] : null;

  useEffect(() => {
    if (!activeRound || !timerOn || phase === "verdict") return;
    if (secondsLeft <= 0) {
      setTimedOutPhases((prev) =>
        prev[phase] ? prev : { ...prev, [phase]: true }
      );
      return;
    }
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [activeRound, timerOn, phase, secondsLeft]);

  // Keyboard shortcuts: A/B/C in Step 1, 1/2/3 in Step 2 (ignored inside textarea/input)
  useEffect(() => {
    if (!activeRound || clipTarget) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "TEXTAREA" || tag === "INPUT") return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const key = e.key.toUpperCase();
      if (phase === "decide" && (key === "A" || key === "B" || key === "C")) {
        const match = activeRound.options.find((o) => o.key === key);
        if (match) setSelectedOptionId(match.id);
      } else if (phase === "pushback" && (key === "1" || key === "2" || key === "3")) {
        const match = activeRound.counterOptions.find((c) => c.key === key);
        if (match) setSelectedCounterId(match.id);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeRound, phase, clipTarget]);

  // Sync route param changes (browser Back/Forward or Link navigation)
  useEffect(() => {
    setActiveRoomId(initialRoomId);
    setRoundIndex(0);
    setPhase("decide");
    setSelectedOptionId(null);
    setDefenseText("");
    setSelectedCounterId(null);
    setShowDefenseBox(false);
    setShowContextNotes(false);
    setRoundEvals([]);
    setShowDebrief(false);
    setSecondsLeft(90);
    setTimedOutPhases({ decide: false, pushback: false });
  }, [initialRoomId]);

  const enterRoom = (room: RoomData) => {
    if (activeRoomId === room.id) {
      setRoundIndex(0);
      setPhase("decide");
      setSelectedOptionId(null);
      setDefenseText("");
      setSelectedCounterId(null);
      setShowDefenseBox(false);
      setShowContextNotes(false);
      setRoundEvals([]);
      setShowDebrief(false);
      setSecondsLeft(90);
      setTimedOutPhases({ decide: false, pushback: false });
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    router.push(`/rooms/${room.id}`);
  };

  const exitToLobby = () => {
    if (activeRoomId === null) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    router.push("/");
  };

  const resetAllProgress = () => {
    setProgress({});
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const startPushback = () => {
    if (!selectedOptionId) return;
    setPhase("pushback");
    setSecondsLeft(45);
  };

  const submitFinalDefense = () => {
    if (!activeRoom || !activeRound || !selectedOptionId || !selectedCounterId) return;
    const opt = activeRound.options.find((o) => o.id === selectedOptionId);
    const cnt = activeRound.counterOptions.find((c) => c.id === selectedCounterId);
    if (!opt || !cnt) return;

    const evaluation = evaluateRound(activeRound, opt, cnt, defenseText, {
      timedOut: timedOutPhases.decide || timedOutPhases.pushback,
    });
    const updatedEvals = [...roundEvals, evaluation];
    setRoundEvals(updatedEvals);
    setPhase("verdict");

    if (roundIndex === activeRoom.rounds.length - 1) {
      const avg = Math.round(
        updatedEvals.reduce((sum, ev) => sum + ev.score, 0) / updatedEvals.length
      );
      const redFlagsCount = updatedEvals.filter((e) => e.redFlagTriggered).length;
      const signalsCount = updatedEvals.filter((e) => e.hiringSignalUnlocked).length;
      const diagnostics = extractRoomDiagnostics(activeRoom, updatedEvals);

      setProgress((prev) => {
        const existing = prev[activeRoom.id];
        const nextMap: ProgressMap = {
          ...prev,
          [activeRoom.id]: {
            bestScore: Math.max(existing?.bestScore ?? 0, avg),
            lastScore: avg,
            completed: true,
            redFlagsCount,
            signalsCount,
            diagnostics,
          },
        };
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(nextMap));
        } catch {
          // ignore
        }
        return nextMap;
      });
    }
  };

  const advanceRound = () => {
    if (!activeRoom) return;
    if (roundIndex + 1 < activeRoom.rounds.length) {
      setRoundIndex((i) => i + 1);
      setPhase("decide");
      setSelectedOptionId(null);
      setDefenseText("");
      setSelectedCounterId(null);
      setShowDefenseBox(false);
      setShowContextNotes(false);
      setSecondsLeft(90);
      setTimedOutPhases({ decide: false, pushback: false });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      setShowDebrief(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const overallReadiness = useMemo(() => {
    const completedRooms = ROOMS.map((r) => progress[r.id]).filter(Boolean);
    if (completedRooms.length === 0) return 0;
    const total = completedRooms.reduce((sum, p) => sum + p.bestScore, 0);
    return Math.round(total / ROOMS.length);
  }, [progress]);

  const roomsCleared = useMemo(
    () => ROOMS.filter((r) => progress[r.id]?.completed).length,
    [progress]
  );

  const totalSignals = useMemo(
    () => ROOMS.reduce((sum, r) => sum + (progress[r.id]?.signalsCount ?? 0), 0),
    [progress]
  );

  const totalFlags = useMemo(
    () => ROOMS.reduce((sum, r) => sum + (progress[r.id]?.redFlagsCount ?? 0), 0),
    [progress]
  );

  const triggeredRedFlags = useMemo(
    () =>
      ROOMS.flatMap((room) =>
        (progress[room.id]?.diagnostics ?? [])
          .filter((d) => Boolean(d.redFlag))
          .map((d) => ({ room, diag: d }))
      ),
    [progress]
  );

  const missedSignalsList = useMemo(
    () =>
      ROOMS.flatMap((room) =>
        (progress[room.id]?.diagnostics ?? [])
          .filter((d) => Boolean(d.missedSignal))
          .map((d) => ({ room, diag: d }))
      ),
    [progress]
  );

  const unlockedSignalsList = useMemo(
    () =>
      ROOMS.flatMap((room) =>
        (progress[room.id]?.diagnostics ?? [])
          .filter((d) => Boolean(d.unlockedSignal))
          .map((d) => ({ room, diag: d }))
      ),
    [progress]
  );

  const studyItemsList = useMemo(
    () =>
      ROOMS.flatMap((room) =>
        (progress[room.id]?.diagnostics ?? [])
          .filter(
            (d) =>
              Boolean(d.redFlag) ||
              Boolean(d.missedSignal) ||
              d.missedCriteria.length > 0 ||
              d.timedOut ||
              d.score < 80
          )
          .map((d) => ({ room, diag: d }))
      ),
    [progress]
  );

  const legacyRoomsNeedingDetail = useMemo(
    () =>
      ROOMS.filter((room) => {
        const p = progress[room.id];
        return Boolean(
          p?.completed &&
            !p.diagnostics &&
            (p.redFlagsCount > 0 || p.signalsCount < 3)
        );
      }),
    [progress]
  );

  // Close diagnostic drawer on Escape when video modal is not active
  useEffect(() => {
    if (!diagOpen || clipTarget) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDiagOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [diagOpen, clipTarget]);

  const openDiagnostic = (tab: DiagnosticTab) => {
    setDiagTab(tab);
    setDiagRoomFilter("all");
    setDiagOpen(true);
  };

  const copyReceiptText = async (target: "debrief" | "dossier", text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const el = document.createElement("textarea");
      el.value = text;
      el.style.position = "fixed";
      el.style.opacity = "0";
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
    }
    setCopiedTarget(target);
    window.setTimeout(() => {
      setCopiedTarget((curr) => (curr === target ? null : curr));
    }, 2200);
  };

  const buildDossierReceipt = () => {
    const lines = ROOMS.map((r) => {
      const p = progress[r.id];
      return p?.completed
        ? `- ${r.title}: ${p.bestScore}/100 (${p.signalsCount}/3 signals, ${p.redFlagsCount} flags)`
        : `- ${r.title}: Not played`;
    });
    return [
      `The Hot Seat — Candidate Dossier`,
      `Readiness: ${overallReadiness}/100 · Rank: ${candidateRank}`,
      `Rooms cleared: ${roomsCleared}/${ROOMS.length} · Signals: ${totalSignals}/${ROOMS.length * 3} · Red flags: ${totalFlags}`,
      ...lines,
      ...(triggeredRedFlags.length > 0
        ? [
            `Red flags: ${triggeredRedFlags
              .map(({ room, diag }) => `${room.num} R${diag.roundNumber}: ${diag.redFlag}`)
              .join(" | ")}`,
          ]
        : []),
      ...(missedSignalsList.length > 0
        ? [
            `Missed signals: ${missedSignalsList
              .slice(0, 3)
              .map(({ diag }) => diag.missedSignal)
              .join(" | ")}`,
          ]
        : []),
      `Challenge it: ${SITE_URL}/`,
    ].join("\n");
  };

  const candidateRank = useMemo(() => {
    if (roomsCleared === 0) return "Unranked";
    if (overallReadiness >= 82 && roomsCleared >= 3) return "VP Bar-Raiser";
    if (overallReadiness >= 68) return "Staff / Director";
    return "Senior IC";
  }, [roomsCleared, overallReadiness]);

  const ROOM_COLOR_HEX: Record<string, string> = {
    "faang-ai-evals": "#eb5e38",
    "series-b-growth": "#32b996",
    "hostile-stakeholder": "#e0a33e",
    "leadership-screen": "#d4a656",
  };

  const nextUnfinishedRoom = useMemo(
    () => ROOMS.find((r) => !progress[r.id]?.completed) ?? ROOMS[0],
    [progress]
  );

  const currentEval = phase === "verdict" ? roundEvals[roundIndex] : null;
  const selectedOptObj = activeRound?.options.find((o) => o.id === selectedOptionId) ?? null;
  const selectedCntObj =
    activeRound?.counterOptions.find((c) => c.id === selectedCounterId) ?? null;

  const caseAudioScript = useMemo(() => {
    if (!activeRound) return "";
    const base = `${activeRound.stageLabel}. ${activeRound.interviewerName} asks: ${activeRound.promptTitle} Here is the context: ${activeRound.scenario}`;
    if (!includeChoicesAudio) return base;
    const opts = activeRound.options
      .map((o) => `Option ${o.key}: ${o.title}. ${o.detail}`)
      .join(" ");
    return `${base} Your options are: ${opts}`;
  }, [activeRound, includeChoicesAudio]);

  return (
    <div className="app-layout">
      {/* Desktop 64px Sticky Icon Rail */}
      <nav className="icon-rail" aria-label="Room navigation">
        <div className="rail-stack">
          <Link
            href="/"
            className="brand-mark-btn"
            style={{ background: "transparent", boxShadow: "none", textDecoration: "none" }}
            aria-label="The Hot Seat Lobby"
          >
            <HotSeatLogo size={38} />
            <span className="rail-tooltip">
              The Hot Seat
              <span className="rail-tooltip-sub">Lobby (/)</span>
            </span>
          </Link>

          <div className="rail-divider" aria-hidden="true" />

          <Link
            href="/"
            className={`rail-icon-btn ${!activeRoom ? "active" : ""}`}
            style={{ textDecoration: "none" }}
            aria-label="All Rooms"
          >
            <HomeIcon size={18} />
            <span className="rail-tooltip">
              All Rooms
              <span className="rail-tooltip-sub">
                {roomsCleared}/{ROOMS.length} cleared
              </span>
            </span>
          </Link>

          {ROOMS.map((room, idx) => {
            const isActive = activeRoom?.id === room.id;
            const p = progress[room.id];
            return (
              <Link
                key={room.id}
                href={`/rooms/${room.id}`}
                data-room={room.id}
                className={`rail-icon-btn ${isActive ? "active" : ""}`}
                style={{ textDecoration: "none" }}
                aria-label={room.title}
              >
                <RoomEmblem roomId={room.id} size={24} />
                {p?.completed && <span className="rail-done-dot" aria-hidden="true" />}
                <span className="rail-tooltip">
                  0{idx + 1} · {room.title}
                  <span className="rail-tooltip-sub">
                    {p?.completed ? `Best ${p.bestScore}/100` : room.track}
                  </span>
                </span>
              </Link>
            );
          })}
        </div>

        <div className="rail-stack">
          {roomsCleared > 0 && (
            <button
              type="button"
              className={`rail-icon-btn ${diagOpen ? "active" : ""}`}
              onClick={() =>
                openDiagnostic(
                  triggeredRedFlags.length > 0
                    ? "flags"
                    : missedSignalsList.length > 0
                    ? "signals"
                    : "study"
                )
              }
              aria-label="Open study diagnostic drawer"
            >
              <DiagnosticIcon size={17} />
              {(totalFlags > 0 || missedSignalsList.length > 0) && (
                <span
                  className="rail-done-dot"
                  style={{ background: totalFlags > 0 ? "var(--neg)" : "var(--warn)" }}
                  aria-hidden="true"
                />
              )}
              <span className="rail-tooltip">
                Study &amp; Flags
                <span className="rail-tooltip-sub">
                  {totalFlags} flags · {missedSignalsList.length} missed
                </span>
              </span>
            </button>
          )}
          {roomsCleared > 0 && (
            <button
              type="button"
              className="rail-icon-btn"
              onClick={resetAllProgress}
              aria-label="Reset progress"
            >
              <ResetIcon size={16} />
              <span className="rail-tooltip">Reset progress</span>
            </button>
          )}
          <button
            type="button"
            className="rail-icon-btn"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          >
            {theme === "dark" ? <SunIcon size={16} /> : <MoonIcon size={16} />}
            <span className="rail-tooltip">
              {theme === "dark" ? "Light mode" : "Dark mode"}
            </span>
          </button>
        </div>
      </nav>

      <div className="app-frame">
        {/* Studio Top Header (Desktop + Mobile) */}
        <header className="studio-topbar">
          <div className="studio-topbar-inner">
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <Link href="/" className="brand">
                <HotSeatLogo size={32} />
                <span className="brand-title">The Hot Seat</span>
              </Link>
              <div className="studio-breadcrumb">
                <span>/</span>
                {activeRoom ? (
                  <>
                    <Link href="/" style={{ color: "var(--ink-muted)", textDecoration: "none" }}>
                      Rooms
                    </Link>
                    <span>/</span>
                    <strong>{activeRoom.title}</strong>
                    {!showDebrief && activeRound && (
                      <>
                        <span>·</span>
                        <span>Round {activeRound.roundNumber} of 3</span>
                      </>
                    )}
                  </>
                ) : (
                  <strong>Interview &amp; Exec-Review Gauntlet</strong>
                )}
              </div>
            </div>

            <div className="nav-actions">
              {activeRoom ? (
                <>
                  <span className="rank-badge">{candidateRank}</span>
                  <Link href="/" className="ghost-btn" style={{ textDecoration: "none" }}>
                    <ArrowLeftIcon size={14} />
                    <span>All rooms</span>
                  </Link>
                </>
              ) : (
                <>
                  {roomsCleared > 0 && (
                    <button
                      type="button"
                      className="ghost-btn"
                      onClick={() =>
                        openDiagnostic(
                          triggeredRedFlags.length > 0
                            ? "flags"
                            : missedSignalsList.length > 0
                            ? "signals"
                            : "study"
                        )
                      }
                    >
                      <DiagnosticIcon size={14} />
                      <span>Study plan</span>
                    </button>
                  )}
                  <span className="kicker-label">
                    {roomsCleared} of {ROOMS.length} cleared
                  </span>
                </>
              )}
              <button
                type="button"
                className="ghost-btn"
                onClick={toggleTheme}
                aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              >
                {theme === "dark" ? <SunIcon size={14} /> : <MoonIcon size={14} />}
                <span>{theme === "dark" ? "Light" : "Dark"}</span>
              </button>
            </div>
          </div>
        </header>

        <main className="shell">
        {/* ================= LOBBY DESK ================= */}
        {!activeRoom && (
          <>
            <section className="lobby-header">
              <div className="lobby-intro anim-in">
                <div className="hero-art-banner">
                  <img
                    src="/assets/hero-stage.jpg"
                    alt="Warm tungsten-lit executive interview chair and studio microphone inside a dark glass boardroom"
                  />
                  <div className="hero-art-scrim">
                    <span className="kicker-label" style={{ color: "#f4efe6" }}>
                      4 Rooms · 12 Escalating Rounds
                    </span>
                  </div>
                  <SpotlightReticle className="hero-reticle" />
                </div>

                <div>
                  <span className="studio-tag" style={{ marginBottom: 10 }}>
                    166 Growth Podcast transcripts · Real hiring rubrics
                  </span>
                  <h1 className="hero-title" style={{ marginTop: 10 }}>
                    Step into the chair. <em>Survive the pushback.</em>
                  </h1>
                  <p className="hero-lead">
                    Pick a room below. You’ll make a product call under pressure, defend it when a
                    VP or Bar-Raiser interrupts you, and unlock the exact timestamped YouTube
                    receipt of what top operators say instead.
                  </p>
                </div>

                <div className="hero-quote-peek">
                  <strong>Tonight’s warm-up:</strong> “Why shouldn’t we give leadership a single
                  1-to-5 AI quality score on the weekly dashboard?” — <em>Room 01 · Round 1</em>
                </div>

                <div>
                  <Link
                    href={`/rooms/${nextUnfinishedRoom.id}`}
                    className="primary-btn"
                    style={{ textDecoration: "none" }}
                  >
                    <span>
                      {roomsCleared > 0
                        ? `Continue ${nextUnfinishedRoom.title}`
                        : `Take the chair: ${nextUnfinishedRoom.title}`}
                    </span>
                    <ArrowRightIcon size={15} />
                  </Link>
                </div>
              </div>

              <aside className="readiness-card anim-in" style={{ animationDelay: "60ms" }}>
                <div className="readiness-head">
                  <div>
                    <div className="kicker-label">Candidate dossier</div>
                    <div className="readiness-score-big">
                      {overallReadiness}
                      <span style={{ fontSize: "1.25rem", color: "var(--ink-muted)" }}>/100</span>
                    </div>
                  </div>
                  <span className="rank-badge">{candidateRank}</span>
                </div>

                {roomsCleared > 0 && (
                  <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 10 }}>
                    <button
                      type="button"
                      className="ghost-btn"
                      onClick={() => copyReceiptText("dossier", buildDossierReceipt())}
                    >
                      {copiedTarget === "dossier" ? <CheckIcon size={13} /> : <CopyIcon size={13} />}
                      <span>{copiedTarget === "dossier" ? "Copied dossier" : "Copy dossier"}</span>
                    </button>
                  </div>
                )}

                <div className="dossier-stats-row">
                  <div className="dossier-stat-chip">
                    <div className="kicker-label" style={{ fontSize: "0.68rem" }}>Rooms</div>
                    <div className="dossier-stat-val">{roomsCleared}/{ROOMS.length}</div>
                  </div>
                  <button
                    type="button"
                    className="dossier-stat-chip"
                    onClick={() => openDiagnostic("signals")}
                    title="Inspect unlocked and missed hiring signals"
                  >
                    <div className="kicker-label" style={{ fontSize: "0.68rem" }}>Signals</div>
                    <div className="dossier-stat-val" style={{ color: totalSignals > 0 ? "var(--pos)" : "var(--ink)" }}>
                      {totalSignals}/{ROOMS.length * 3}
                    </div>
                  </button>
                  <button
                    type="button"
                    className="dossier-stat-chip"
                    onClick={() => openDiagnostic("flags")}
                    title="Inspect triggered red flags and fixes"
                  >
                    <div className="kicker-label" style={{ fontSize: "0.68rem" }}>Red flags</div>
                    <div className="dossier-stat-val" style={{ color: totalFlags > 0 ? "var(--neg)" : "var(--ink)" }}>
                      {totalFlags}
                    </div>
                  </button>
                </div>

                <div className="dossier-track-list">
                  {ROOMS.map((room) => {
                    const p = progress[room.id];
                    const score = p?.bestScore ?? 0;
                    const barColor = ROOM_COLOR_HEX[room.id] ?? "var(--accent)";
                    return (
                      <Link
                        key={room.id}
                        href={`/rooms/${room.id}`}
                        data-room={room.id}
                        className="dossier-track-link"
                      >
                        <div className="meter-label-row">
                          <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                            <span className="room-emblem-wrap">
                              <RoomEmblem roomId={room.id} size={18} />
                            </span>
                            <span style={{ fontWeight: 500, color: "var(--ink)" }}>{room.track}</span>
                          </span>
                          <span style={{ display: "inline-flex", alignItems: "center", gap: 4, color: p ? "var(--ink)" : "var(--ink-muted)" }}>
                            <span>{p ? `${score}%` : "Enter"}</span>
                            <ArrowRightIcon size={12} />
                          </span>
                        </div>
                        <div className="meter-track">
                          <div
                            className="meter-fill"
                            style={{ width: `${score}%`, background: barColor }}
                          />
                        </div>
                      </Link>
                    );
                  })}
                </div>

                {roomsCleared === 0 ? (
                  <div className="dossier-protocol">
                    <div className="kicker-label" style={{ color: "var(--ink)", marginBottom: 2 }}>
                      Round protocol
                    </div>
                    <span>1. Pick A/B/C + optional 60s defense (+15 pts)</span>
                    <span>2. Survive live VP or Bar-Raiser pushback</span>
                    <span>3. Unseal rubric &amp; watch YouTube clip receipt</span>
                  </div>
                ) : (
                  <div className="action-queue-box">
                    <div className="action-queue-head">
                      <span
                        className="kicker-label"
                        style={{ color: totalFlags > 0 ? "var(--neg)" : studyItemsList.length > 0 ? "var(--warn)" : "var(--pos)" }}
                      >
                        {totalFlags > 0
                          ? `${totalFlags} Red flag${totalFlags === 1 ? "" : "s"} · ${Math.max(0, roomsCleared * 3 - totalSignals)} missed signal${roomsCleared * 3 - totalSignals === 1 ? "" : "s"}`
                          : studyItemsList.length > 0
                          ? `${studyItemsList.length} Gap${studyItemsList.length === 1 ? "" : "s"} to study`
                          : "All completed loops clean"}
                      </span>
                      <button
                        type="button"
                        className="ghost-btn"
                        style={{ padding: "2px 8px", fontSize: "0.72rem" }}
                        onClick={() =>
                          openDiagnostic(
                            triggeredRedFlags.length > 0
                              ? "flags"
                              : missedSignalsList.length > 0
                              ? "signals"
                              : "study"
                          )
                        }
                      >
                        <span>Open drawer →</span>
                      </button>
                    </div>
                    {triggeredRedFlags[0] ? (
                      <div className="action-queue-item" style={{ borderLeft: "2px solid var(--neg)" }}>
                        <div className="action-queue-meta">
                          <span>Top red flag · {triggeredRedFlags[0].room.num} R{triggeredRedFlags[0].diag.roundNumber}</span>
                        </div>
                        <div className="action-queue-fix" style={{ color: "var(--ink)" }}>
                          {triggeredRedFlags[0].diag.redFlag}
                        </div>
                      </div>
                    ) : missedSignalsList[0] ? (
                      <div className="action-queue-item" style={{ borderLeft: "2px solid var(--warn)" }}>
                        <div className="action-queue-meta">
                          <span>Missed signal · {missedSignalsList[0].room.num} R{missedSignalsList[0].diag.roundNumber}</span>
                        </div>
                        <div className="action-queue-fix" style={{ color: "var(--ink)" }}>
                          {missedSignalsList[0].diag.missedSignal}
                        </div>
                      </div>
                    ) : legacyRoomsNeedingDetail.length > 0 ? (
                      <div className="action-queue-item">
                        <div className="action-queue-fix">
                          Open the study drawer to inspect your flagged habits and missed competencies.
                        </div>
                      </div>
                    ) : null}
                  </div>
                )}
              </aside>
            </section>

            <div className="section-bar">
              <h2 className="section-title">Choose your room</h2>
              <span className="kicker-label">3 escalating rounds per room · ~4 mins</span>
            </div>

            <section className="rooms-grid">
              {ROOMS.map((room, idx) => {
                const p = progress[room.id];
                const teaser = room.rounds[0]?.pushbackLine;
                return (
                  <article
                    key={room.id}
                    className="room-card"
                    data-room={room.id}
                    style={{ animationDelay: `${idx * 65}ms` }}
                  >
                    <div className="room-cover-wrap">
                      <img src={room.coverImage} alt={room.coverAlt} />
                      <span className="room-cover-badge">{room.num}</span>
                    </div>

                    <div className="room-meta-bar">
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <span className="room-emblem-wrap">
                          <RoomEmblem roomId={room.id} size={26} />
                        </span>
                        <span className="room-track-pill">{room.track}</span>
                      </div>
                      <span className="room-comp-tag">{room.targetComp}</span>
                    </div>

                    <div>
                      <h3 className="room-name" style={{ marginTop: 0 }}>{room.title}</h3>
                      <p className="room-hook">{room.subtitle}</p>
                    </div>

                    {teaser && (
                      <div className="room-teaser">{teaser}</div>
                    )}

                    <div className="room-panel-line">
                      Panel: {room.panelists.join(" · ")}
                    </div>

                    <div className="room-foot">
                      <span className={`room-status ${p?.completed ? "cleared" : ""}`}>
                        {p?.completed
                          ? `Best ${p.bestScore}/100 · ${p.signalsCount}/3 signals`
                          : "3 rounds · Ready"}
                      </span>
                      <Link
                        href={`/rooms/${room.id}`}
                        className={p?.completed ? "secondary-btn" : "primary-btn"}
                        style={{ textDecoration: "none" }}
                      >
                        <span>{p?.completed ? "Replay room" : "Enter room"}</span>
                        <ArrowRightIcon size={14} />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </section>
          </>
        )}

        {/* ================= ACTIVE GAUNTLET ================= */}
        {activeRoom && activeRound && !showDebrief && (
          <div className="gauntlet-layout">
            <section className="stage-card anim-in" key={`${activeRound.id}-${phase}`}>
              {phase !== "verdict" && (
                <div className="heat-rail" aria-hidden="true">
                  <div
                    className={`heat-rail-fill ${
                      secondsLeft <= 15 && secondsLeft > 0 && timerOn ? "urgent" : ""
                    }`}
                    style={{
                      width: `${Math.min(
                        100,
                        Math.round((secondsLeft / (phase === "decide" ? 90 : 45)) * 100)
                      )}%`,
                    }}
                  />
                </div>
              )}
              <div className="stage-header">
                <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                  <span style={{ fontSize: "0.86rem", fontWeight: 600 }}>{activeRoom.title}</span>
                  <div className="round-pills">
                    {activeRoom.rounds.map((r, idx) => {
                      const cls =
                        idx < roundIndex
                          ? "round-pill done"
                          : idx === roundIndex
                          ? "round-pill current"
                          : "round-pill";
                      return (
                        <span key={r.id} className={cls}>
                          Round {r.roundNumber}
                          {roundEvals[idx] ? ` · ${roundEvals[idx].score}` : ""}
                        </span>
                      );
                    })}
                  </div>
                </div>

                {phase !== "verdict" && (
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <button
                      type="button"
                      className={`ghost-btn ${timerOn ? "active" : ""}`}
                      onClick={() => setTimerOn((v) => !v)}
                    >
                      {timerOn ? "Pause clock" : "Resume clock"}
                    </button>
                    <div
                      className={`timer-pill ${
                        timerOn && secondsLeft <= 15 ? "urgent" : ""
                      }`}
                    >
                      <ClockIcon size={14} />
                      <span>
                        {!timerOn
                          ? "Paused"
                          : secondsLeft === 0
                          ? "Time up (-8)"
                          : formatClock(secondsLeft)}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <div className="brief-meta-row">
                <div className="brief-who">
                  <div className="interviewer-avatar-sm">{activeRound.interviewerInitials}</div>
                  <div className="brief-role-text">
                    {activeRound.stageLabel} · {activeRound.interviewerName}
                  </div>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                  <AudioBriefingButton
                    text={caseAudioScript}
                    label="Listen"
                    resetKey={`${activeRound.id}-${phase}-${includeChoicesAudio}`}
                  />
                  {phase === "decide" && (
                    <button
                      type="button"
                      className={`ghost-btn ${includeChoicesAudio ? "active" : ""}`}
                      onClick={() => setIncludeChoicesAudio((v) => !v)}
                      title="Include options A, B, and C when listening"
                    >
                      {includeChoicesAudio ? "Reading options A–C" : "+ Options A–C"}
                    </button>
                  )}
                </div>
              </div>

              <h2 className="prompt-title">{activeRound.promptTitle}</h2>
              <p className="prompt-context">{activeRound.scenario}</p>

              <div className="fact-strip">
                {activeRound.telemetry.map((t) => (
                  <span key={t.label} className="fact-pill">
                    {t.label}: <strong>{t.value}</strong>
                  </span>
                ))}
                {activeRound.contextNotes.length > 0 && (
                  <button
                    type="button"
                    className={`ghost-btn ${showContextNotes ? "active" : ""}`}
                    onClick={() => setShowContextNotes((v) => !v)}
                  >
                    <HelpIcon size={14} />
                    <span>
                      {showContextNotes
                        ? "Hide key terms"
                        : `Explain ${activeRound.contextNotes.length} key terms`}
                    </span>
                  </button>
                )}
              </div>

              {showContextNotes && activeRound.contextNotes.length > 0 && (
                <div className="decoder-box">
                  <div className="decoder-grid">
                    {activeRound.contextNotes.map((note) => (
                      <div key={note.term} className="decoder-item">
                        <div className="decoder-term">{note.term}</div>
                        <div className="decoder-meaning">{note.meaning}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* STEP 1: INITIAL CALL */}
              {phase === "decide" && (
                <>
                  <div className="step-kicker">
                    <span>Step 1 of 3 · Pick your initial call</span>
                    <span className="step-hint">Press A, B, or C</span>
                  </div>

                  <div className="options-stack">
                    {activeRound.options.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        className={`option-btn ${selectedOptionId === opt.id ? "selected" : ""}`}
                        onClick={() => setSelectedOptionId(opt.id)}
                      >
                        <span className="option-key">{opt.key}</span>
                        <div>
                          <div className="option-label">{opt.title}</div>
                          <div className="option-sub">{opt.detail}</div>
                        </div>
                      </button>
                    ))}
                  </div>

                  {selectedOptionId && (
                    <div style={{ marginBottom: 16 }}>
                      {!showDefenseBox ? (
                        <button
                          type="button"
                          className="ghost-btn"
                          onClick={() => setShowDefenseBox(true)}
                        >
                          Add optional 60s written defense (+15 pts)
                        </button>
                      ) : (
                        <div className="defense-box" style={{ marginBottom: 0 }}>
                          <div className="defense-head">
                            <span style={{ fontSize: "0.84rem", fontWeight: 500 }}>
                              {activeRound.defensePrompt}
                            </span>
                            <button
                              type="button"
                              className="ghost-btn"
                              onClick={() => setShowDefenseBox(false)}
                            >
                              Hide
                            </button>
                          </div>
                          <textarea
                            className="defense-textarea"
                            value={defenseText}
                            onChange={(e) => setDefenseText(e.target.value)}
                            placeholder={activeRound.defensePlaceholder}
                          />
                          <div className="hint-chips">
                            {activeRound.defenseSignals.map((sig) => {
                              const hit = sig.keywords.some((kw) =>
                                defenseText.toLowerCase().includes(kw.toLowerCase())
                              );
                              return (
                                <span key={sig.id} className={`hint-chip ${hit ? "hit" : ""}`}>
                                  {hit && <CheckIcon size={12} />}
                                  <span>{sig.label}</span>
                                </span>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  <div style={{ display: "flex", justifyContent: "flex-end" }}>
                    <button
                      type="button"
                      className="primary-btn"
                      disabled={!selectedOptionId}
                      onClick={startPushback}
                    >
                      <span>
                        {selectedOptionId
                          ? "Lock call and face pushback"
                          : "Select Option A, B, or C"}
                      </span>
                      <ArrowRightIcon size={15} />
                    </button>
                  </div>
                </>
              )}

              {/* STEP 2: REAL-TIME PUSHBACK */}
              {phase === "pushback" && (
                <>
                  <div className="step-kicker">
                    <span>Step 2 of 3 · Survive the interruption</span>
                    <span className="step-hint">Press 1, 2, or 3</span>
                  </div>

                  <div className="pushback-card">
                    <div className="pushback-head">
                      <div className="pushback-tag">
                        <AlertIcon size={15} />
                        <span>{activeRound.pushbackSpeaker}</span>
                      </div>
                      <AudioBriefingButton
                        text={`${activeRound.pushbackSpeaker} ${activeRound.pushbackLine} ${activeRound.pushbackContext}`}
                        label="Listen to pushback"
                        resetKey={`${activeRound.id}-pushback`}
                      />
                    </div>
                    <p className="pushback-quote">{activeRound.pushbackLine}</p>
                    <div style={{ fontSize: "0.86rem", color: "var(--ink-soft)" }}>
                      {activeRound.pushbackContext}
                    </div>
                  </div>

                  <div
                    style={{
                      fontSize: "0.82rem",
                      color: "var(--ink-muted)",
                      marginBottom: 10,
                    }}
                  >
                    You picked{" "}
                    <strong style={{ color: "var(--ink)" }}>
                      {selectedOptObj?.key}. {selectedOptObj?.title}
                    </strong>
                    . Respond to the pushback:
                  </div>

                  <div className="options-stack">
                    {activeRound.counterOptions.map((cnt) => (
                      <button
                        key={cnt.id}
                        type="button"
                        className={`option-btn ${selectedCounterId === cnt.id ? "selected" : ""}`}
                        onClick={() => setSelectedCounterId(cnt.id)}
                      >
                        <span className="option-key">{cnt.key}</span>
                        <div>
                          <div className="option-label">{cnt.title}</div>
                          <div className="option-sub">{cnt.detail}</div>
                        </div>
                      </button>
                    ))}
                  </div>

                  <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                    <button
                      type="button"
                      className="ghost-btn"
                      onClick={() => setPhase("decide")}
                    >
                      <ArrowLeftIcon size={14} />
                      <span>Edit initial call</span>
                    </button>
                    <button
                      type="button"
                      className="primary-btn"
                      disabled={!selectedCounterId}
                      onClick={submitFinalDefense}
                    >
                      <span>Submit final defense</span>
                      <ArrowRightIcon size={15} />
                    </button>
                  </div>
                </>
              )}

              {/* STEP 3: RUBRIC VERDICT & RECEIPT */}
              {phase === "verdict" && currentEval && (
                <>
                  <div className="step-kicker">
                    <span>Step 3 of 3 · Grounded grade &amp; clip receipt</span>
                    <span className="step-hint">Rubric unsealed</span>
                  </div>

                  <div className={`verdict-banner ${currentEval.verdictTier}`}>
                    <div className="verdict-top-flex">
                      <div>
                        <div className="verdict-kicker">
                          Round {activeRound.roundNumber} calibration
                        </div>
                        <h3
                          style={{
                            fontFamily: "var(--serif)",
                            fontSize: "1.65rem",
                            fontWeight: 400,
                            margin: "0 0 8px",
                          }}
                        >
                          {currentEval.verdictHeadline}
                        </h3>
                      </div>
                      <div className="score-stamp">
                        {currentEval.score}
                        <span style={{ fontSize: "1rem", color: "var(--ink-muted)" }}>/100</span>
                      </div>
                    </div>

                    {currentEval.redFlagTriggered && (
                      <div className="verdict-callout" style={{ color: "var(--neg)" }}>
                        <strong>Red flag triggered:</strong> {currentEval.redFlagTriggered}
                      </div>
                    )}

                    {currentEval.hiringSignalUnlocked && (
                      <div className="verdict-callout" style={{ color: "var(--pos)" }}>
                        <strong>Hiring signal unlocked:</strong> {currentEval.hiringSignalUnlocked}
                      </div>
                    )}

                    {currentEval.timedOut && (
                      <div className="verdict-callout" style={{ color: "var(--warn)" }}>
                        <strong>Clock expired (-{currentEval.hesitationPenalty} pts):</strong>{" "}
                        Stalling past the beat costs executive presence under time pressure.
                      </div>
                    )}

                    <p style={{ margin: "10px 0 0", fontSize: "0.9rem", color: "var(--ink-soft)" }}>
                      <strong style={{ color: "var(--ink)" }}>Next level fix:</strong>{" "}
                      {currentEval.coachingFix}
                    </p>
                  </div>

                  <div className="rubric-card">
                    <div className="rail-title">Timestamped hiring-manager rubric</div>
                    {currentEval.criteriaResults.map(({ criterion, status, reason }) => (
                      <div key={criterion.id} className="rubric-row">
                        <span className={`rubric-status-badge ${status}`}>
                          {status === "hit" ? "Pass" : status === "partial" ? "Partial" : "Missed"}
                        </span>
                        <div>
                          <div style={{ fontWeight: 500, fontSize: "0.9rem" }}>
                            {criterion.label}
                          </div>
                          <div style={{ fontSize: "0.84rem", color: "var(--ink-soft)", marginTop: 2 }}>
                            {reason}
                          </div>
                          <div className="kicker-label" style={{ marginTop: 4 }}>
                            {criterion.guest} · {criterion.timestamp}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="receipt-box">
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 12,
                        flexWrap: "wrap",
                      }}
                    >
                      <div style={{ fontSize: "0.82rem", fontWeight: 600 }}>
                        What top candidates say instead · {activeRound.receipt.guest}
                      </div>
                      <AudioBriefingButton
                        text={`What top candidates say instead: ${activeRound.receipt.whatTopCandidatesSay}. ${activeRound.receipt.guest} explains: ${activeRound.receipt.quote}`}
                        label="Listen to ideal answer"
                        resetKey={`${activeRound.id}-verdict`}
                      />
                    </div>
                    <p style={{ margin: "10px 0 0", fontSize: "0.94rem", fontWeight: 500 }}>
                      {activeRound.receipt.whatTopCandidatesSay}
                    </p>
                    <blockquote className="receipt-quote">
                      “{activeRound.receipt.quote}”
                    </blockquote>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        flexWrap: "wrap",
                        gap: 12,
                      }}
                    >
                      <span className="kicker-label">
                        {activeRound.receipt.episodeTitle} ({activeRound.receipt.startTs}–
                        {activeRound.receipt.endTs})
                      </span>
                      <button
                        type="button"
                        className="secondary-btn"
                        onClick={() =>
                          setClipTarget({
                            youtubeUrl: activeRound.receipt.youtubeUrl,
                            startTs: activeRound.receipt.startTs,
                            endTs: activeRound.receipt.endTs,
                            title: activeRound.receipt.episodeTitle,
                            guest: activeRound.receipt.guest,
                            quote: activeRound.receipt.quote,
                          })
                        }
                      >
                        <PlayIcon size={14} />
                        <span>Watch receipt clip ({activeRound.receipt.startTs})</span>
                      </button>
                    </div>
                  </div>

                  <div style={{ display: "flex", justifyContent: "flex-end" }}>
                    <button type="button" className="primary-btn" onClick={advanceRound}>
                      <span>
                        {roundIndex + 1 < activeRoom.rounds.length
                          ? `Continue to Round ${roundIndex + 2}`
                          : "View final calibration debrief"}
                      </span>
                      <ArrowRightIcon size={15} />
                    </button>
                  </div>
                </>
              )}
            </section>

            {/* RIGHT RAIL: CALM ROADMAP & SCOREBOARD */}
            <aside className="rail-card">
              <div className="rail-scene-thumb">
                <img src={activeRoom.coverImage} alt={activeRoom.coverAlt} />
                <div className="rail-scene-label">
                  {activeRoom.num} · {activeRoom.track}
                </div>
              </div>

              <div className="rail-title">How this round works</div>
              <div className="rail-step-list">
                <div className={`rail-step ${phase === "decide" ? "active" : "done"}`}>
                  <span className="rail-step-num">
                    {phase === "decide" ? "1" : <CheckIcon size={12} />}
                  </span>
                  <div>
                    <div style={{ fontSize: "0.84rem", fontWeight: 500 }}>Initial call</div>
                    <div style={{ fontSize: "0.78rem", color: "var(--ink-soft)" }}>
                      Read or listen, then pick A, B, or C.
                    </div>
                  </div>
                </div>

                <div
                  className={`rail-step ${
                    phase === "pushback" ? "active" : phase === "verdict" ? "done" : ""
                  }`}
                >
                  <span className="rail-step-num">
                    {phase === "verdict" ? <CheckIcon size={12} /> : "2"}
                  </span>
                  <div>
                    <div style={{ fontSize: "0.84rem", fontWeight: 500 }}>VP pushback</div>
                    <div style={{ fontSize: "0.78rem", color: "var(--ink-soft)" }}>
                      Respond to the interviewer’s follow-up challenge.
                    </div>
                  </div>
                </div>

                <div className={`rail-step ${phase === "verdict" ? "active" : ""}`}>
                  <span className="rail-step-num">3</span>
                  <div>
                    <div style={{ fontSize: "0.84rem", fontWeight: 500 }}>Grade &amp; receipt</div>
                    <div style={{ fontSize: "0.78rem", color: "var(--ink-soft)" }}>
                      Unseal the hiring rubric and watch the clip.
                    </div>
                  </div>
                </div>
              </div>

              <div className="rail-title">Session scoreboard</div>
              <div style={{ fontSize: "0.78rem", color: "var(--ink-muted)", marginBottom: 8 }}>
                Target: {activeRoom.targetComp}
              </div>
              {activeRoom.rounds.map((r, idx) => {
                const ev = roundEvals[idx];
                return (
                  <div
                    key={r.id}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      padding: "8px 0",
                      borderBottom: "1px solid var(--line)",
                      fontSize: "0.78rem",
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    <span style={{ color: "var(--ink-soft)" }}>
                      R{r.roundNumber}: {r.stageLabel.split("·")[1]?.trim() ?? r.stageLabel}
                    </span>
                    <span
                      style={{
                        fontFamily: "var(--mono)",
                        color: ev
                          ? ev.score >= 80
                            ? "var(--pos)"
                            : ev.score >= 50
                            ? "var(--warn)"
                            : "var(--neg)"
                          : idx === roundIndex
                          ? "var(--ink)"
                          : "var(--ink-muted)",
                        fontWeight: 500,
                      }}
                    >
                      {ev ? `${ev.score}/100` : idx === roundIndex ? "Active" : "Locked"}
                    </span>
                  </div>
                );
              })}

              {selectedOptObj && phase !== "verdict" && (
                <div
                  style={{
                    marginTop: 14,
                    padding: 12,
                    borderRadius: "var(--r-sm)",
                    background: "var(--surface-2)",
                    border: "1px solid var(--line)",
                    fontSize: "0.8rem",
                    color: "var(--ink-soft)",
                  }}
                >
                  <div className="kicker-label" style={{ marginBottom: 4 }}>
                    Current stance
                  </div>
                  {selectedOptObj.key}. {selectedOptObj.title}
                  {selectedCntObj ? ` → Counter ${selectedCntObj.key}` : ""}
                </div>
              )}
            </aside>
          </div>
        )}

        {/* ================= FINAL DEBRIEF ================= */}
        {activeRoom && showDebrief && (
          <section className="stage-card" style={{ maxWidth: 880, margin: "0 auto" }}>
            {(() => {
              const avg = Math.round(
                roundEvals.reduce((sum, ev) => sum + ev.score, 0) / Math.max(1, roundEvals.length)
              );
              const flags = roundEvals.map((e) => e.redFlagTriggered).filter(Boolean) as string[];
              const signals = roundEvals
                .map((e) => e.hiringSignalUnlocked)
                .filter(Boolean) as string[];
              const debriefDiagnostics = extractRoomDiagnostics(activeRoom, roundEvals);
              const missedRoomSignals = debriefDiagnostics.filter((d) => Boolean(d.missedSignal));
              const debriefGaps = debriefDiagnostics.filter(
                (d) =>
                  Boolean(d.redFlag) ||
                  Boolean(d.missedSignal) ||
                  d.missedCriteria.length > 0 ||
                  d.timedOut ||
                  d.score < 80
              );
              const overallCall =
                avg >= 82 && flags.length === 0
                  ? "Strong Hire — Ready for bar calibration"
                  : avg >= 58
                  ? "Mixed — Sharpen pushback defense"
                  : "No Hire — Red flags triggered";

              return (
                <>
                  <div className="kicker-label">
                    Final debrief · {activeRoom.title}
                  </div>
                  <h2 className="hero-title" style={{ fontSize: "clamp(1.9rem, 3.2vw, 2.6rem)" }}>
                    {overallCall}
                  </h2>
                  <p className="hero-lead" style={{ marginBottom: 16 }}>
                    Composite read across 3 rounds for {activeRoom.targetComp}.
                  </p>

                  <div className="debrief-grid">
                    <div className="debrief-stat">
                      <div className="kicker-label">Composite score</div>
                      <div className="readiness-score-big" style={{ fontSize: "2.35rem" }}>
                        {avg}
                        <span style={{ fontSize: "1rem", color: "var(--ink-muted)" }}>/100</span>
                      </div>
                    </div>
                    <div className="debrief-stat">
                      <div className="kicker-label">Hiring signals</div>
                      <div
                        className="readiness-score-big"
                        style={{ fontSize: "2.35rem", color: "var(--pos)" }}
                      >
                        {signals.length}/3
                      </div>
                    </div>
                    <div className="debrief-stat">
                      <div className="kicker-label">Red flags</div>
                      <div
                        className="readiness-score-big"
                        style={{
                          fontSize: "2.35rem",
                          color: flags.length > 0 ? "var(--neg)" : "var(--pos)",
                        }}
                      >
                        {flags.length}
                      </div>
                    </div>
                  </div>

                  {flags.length > 0 && (
                    <div className="verdict-banner fail">
                      <div className="verdict-kicker">Red flags to fix before your loop</div>
                      <ul style={{ margin: "6px 0 0", paddingLeft: 18 }}>
                        {flags.map((f, i) => (
                          <li key={i} style={{ marginBottom: 4, fontSize: "0.9rem" }}>
                            {f}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {signals.length > 0 && (
                    <div className="verdict-banner pass">
                      <div className="verdict-kicker">Verified hiring signals ({signals.length}/3)</div>
                      <ul style={{ margin: "6px 0 0", paddingLeft: 18 }}>
                        {signals.map((s, i) => (
                          <li key={i} style={{ marginBottom: 4, fontSize: "0.9rem" }}>
                            {s}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {missedRoomSignals.length > 0 && (
                    <div className="verdict-banner warn">
                      <div className="verdict-kicker">
                        Hiring signals missed in this room ({missedRoomSignals.length}/3)
                      </div>
                      <ul style={{ margin: "6px 0 0", paddingLeft: 18 }}>
                        {missedRoomSignals.map((m) => (
                          <li key={m.roundId} style={{ marginBottom: 4, fontSize: "0.9rem" }}>
                            <strong>Round {m.roundNumber}:</strong> {m.missedSignal}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {debriefGaps.length > 0 ? (
                    <div className="debrief-actions-card">
                      <div className="action-queue-head">
                        <div className="verdict-kicker" style={{ color: "var(--warn)", margin: 0 }}>
                          What to learn &amp; fix before your real loop ({debriefGaps.length})
                        </div>
                        <span className="kicker-label">Saved to Home Diagnostic</span>
                      </div>
                      {debriefGaps.map((act) => (
                        <div key={act.roundId} className="debrief-action-row">
                          <div className="action-queue-meta">
                            <span>
                              Round {act.roundNumber} · {act.promptTitle}
                            </span>
                            <span>
                              {act.score}/100{act.timedOut ? " · Timed out (-8)" : ""}
                            </span>
                          </div>
                          {act.missedCriteria.length > 0 && (
                            <div style={{ fontSize: "0.8rem", color: "var(--neg)" }}>
                              <strong>Missed rubric:</strong> {act.missedCriteria.join(" · ")}
                            </div>
                          )}
                          <div style={{ fontSize: "0.88rem", color: "var(--ink-soft)" }}>
                            <strong style={{ color: "var(--ink)" }}>What to learn:</strong>{" "}
                            {act.whatToLearn}
                          </div>
                          <div style={{ fontSize: "0.86rem", color: "var(--ink-soft)" }}>
                            <strong style={{ color: "var(--ink)" }}>How to fix it:</strong>{" "}
                            {act.actionFix}
                          </div>
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                            <span className="kicker-label">{act.episodeTitle}</span>
                            <button
                              type="button"
                              className="ghost-btn"
                              onClick={() =>
                                setClipTarget({
                                  youtubeUrl: act.youtubeUrl,
                                  startTs: act.startTs,
                                  endTs: act.endTs,
                                  title: act.episodeTitle,
                                  guest: act.guest,
                                  quote: act.quote,
                                })
                              }
                            >
                              <PlayIcon size={13} />
                              <span>
                                Study {act.guest} ({act.startTs})
                              </span>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="verdict-banner pass">
                      <div className="verdict-kicker">Loop closed</div>
                      <p style={{ margin: "4px 0 0", fontSize: "0.9rem" }}>
                        Every rubric criterion and hiring signal in {activeRoom.title} passed cleanly under the clock.
                      </p>
                    </div>
                  )}

                  <div className="rubric-card">
                    <div className="rail-title">
                      Watch these 2 episodes before your real loop
                    </div>
                    {activeRoom.recommendedEpisodes.map((ep) => (
                      <div
                        key={ep.youtubeUrl}
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          gap: 12,
                          padding: "10px 0",
                          borderBottom: "1px solid var(--line)",
                          flexWrap: "wrap",
                        }}
                      >
                        <div>
                          <div style={{ fontWeight: 500 }}>{ep.title}</div>
                          <div style={{ fontSize: "0.84rem", color: "var(--ink-soft)" }}>
                            {ep.guest} — {ep.whyWatch}
                          </div>
                        </div>
                        <a
                          href={ep.youtubeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
                        >
                          <span>Watch episode</span>
                          <ExternalLinkIcon size={13} />
                        </a>
                      </div>
                    ))}
                  </div>

                  <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
                    <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                      <button type="button" className="secondary-btn" onClick={exitToLobby}>
                        <ArrowLeftIcon size={14} />
                        <span>All rooms</span>
                      </button>
                      <button
                        type="button"
                        className="secondary-btn"
                        onClick={() => {
                          const roundLine = roundEvals
                            .map((ev, i) => `R${i + 1} ${ev.score}`)
                            .join(" | ");
                          const text = [
                            `The Hot Seat — ${activeRoom.title}`,
                            `Verdict: ${overallCall}`,
                            `Score: ${avg}/100 · Signals: ${signals.length}/3 · Red flags: ${flags.length} · Rank: ${candidateRank}`,
                            `Rounds: ${roundLine}`,
                            ...(flags.length > 0
                              ? [`Red flags: ${flags.join(" | ")}`]
                              : []),
                            ...(missedRoomSignals.length > 0
                              ? [
                                  `Missed signals: ${missedRoomSignals
                                    .map((m) => `R${m.roundNumber}: ${m.missedSignal}`)
                                    .join(" | ")}`,
                                ]
                              : []),
                            `Try this room: ${SITE_URL}/rooms/${activeRoom.id}`,
                          ].join("\n");
                          copyReceiptText("debrief", text);
                        }}
                      >
                        {copiedTarget === "debrief" ? (
                          <CheckIcon size={14} />
                        ) : (
                          <CopyIcon size={14} />
                        )}
                        <span>
                          {copiedTarget === "debrief" ? "Copied receipt!" : "Copy Calibration Receipt"}
                        </span>
                      </button>
                    </div>
                    <button
                      type="button"
                      className="primary-btn"
                      onClick={() => enterRoom(activeRoom)}
                    >
                      <span>Replay {activeRoom.title}</span>
                      <ArrowRightIcon size={15} />
                    </button>
                  </div>
                </>
              );
            })()}
          </section>
        )}
      </main>
      </div>

      {diagOpen && (
        <div
          className="drawer-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Diagnostic and Study Plan"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDiagOpen(false);
          }}
        >
          <aside className="diag-drawer">
            <div className="diag-drawer-head">
              <div className="diag-drawer-title-row">
                <div>
                  <div className="kicker-label" style={{ marginBottom: 4 }}>
                    Candidate diagnostic · {overallReadiness}/100 ({candidateRank})
                  </div>
                  <h2 className="section-title" style={{ fontSize: "1.45rem" }}>
                    Red flags, missed signals &amp; study plan
                  </h2>
                </div>
                <button
                  type="button"
                  className="ghost-btn"
                  onClick={() => setDiagOpen(false)}
                  aria-label="Close diagnostic drawer"
                >
                  <XIcon size={14} />
                  <span>Close</span>
                </button>
              </div>

              <div className="diagnostic-tabs">
                <button
                  type="button"
                  className={`diag-tab-btn ${diagTab === "flags" ? "active" : ""}`}
                  onClick={() => setDiagTab("flags")}
                >
                  <span>Red flags ({totalFlags})</span>
                </button>
                <button
                  type="button"
                  className={`diag-tab-btn ${diagTab === "signals" ? "active" : ""}`}
                  onClick={() => setDiagTab("signals")}
                >
                  <span>Missed signals ({missedSignalsList.length})</span>
                </button>
                <button
                  type="button"
                  className={`diag-tab-btn ${diagTab === "study" ? "active" : ""}`}
                  onClick={() => setDiagTab("study")}
                >
                  <span>What to learn ({studyItemsList.length})</span>
                </button>
              </div>

              <div className="diag-room-filters" aria-label="Filter diagnostic by room">
                <button
                  type="button"
                  className={`diag-filter-pill ${diagRoomFilter === "all" ? "active" : ""}`}
                  onClick={() => setDiagRoomFilter("all")}
                >
                  All rooms
                </button>
                {ROOMS.filter((r) => progress[r.id]?.completed).map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    className={`diag-filter-pill ${diagRoomFilter === r.id ? "active" : ""}`}
                    onClick={() => setDiagRoomFilter(r.id)}
                  >
                    {r.num.replace("ROOM ", "")} · {r.track.split(" ")[0]}
                  </button>
                ))}
              </div>
            </div>

            <div className="diag-drawer-body">
              {legacyRoomsNeedingDetail.length > 0 && (
                <div className="verdict-banner warn" style={{ marginBottom: 14 }}>
                  <div className="verdict-kicker">Earlier session counts</div>
                  <p style={{ margin: "4px 0 0", fontSize: "0.84rem", color: "var(--ink-soft)" }}>
                    {legacyRoomsNeedingDetail.map((r) => r.title).join(", ")} logged totals before itemized tracking was enabled. Play a fresh session of those tracks to populate specific red-flag quotes here.
                  </p>
                </div>
              )}

              {diagTab === "flags" && (() => {
                const items =
                  diagRoomFilter === "all"
                    ? triggeredRedFlags
                    : triggeredRedFlags.filter((x) => x.room.id === diagRoomFilter);
                return items.length > 0 ? (
                  <div className="diagnostic-list">
                    {items.map(({ room, diag }) => (
                      <article key={`${room.id}-${diag.roundId}`} className="diag-card flag">
                        <div>
                          <div className="action-queue-meta" style={{ marginBottom: 6 }}>
                            <span>{room.num} · Round {diag.roundNumber} · {room.track}</span>
                            <span style={{ color: "var(--neg)" }}>{diag.score}/100</span>
                          </div>
                          <div className="diag-card-title">{diag.redFlag}</div>
                          <p className="diag-card-learn" style={{ margin: "8px 0 0" }}>
                            <strong style={{ color: "var(--ink)" }}>What to do instead:</strong>{" "}
                            {diag.actionFix}
                          </p>
                        </div>
                        <div className="diag-card-foot">
                          <button
                            type="button"
                            className="ghost-btn"
                            onClick={() =>
                              setClipTarget({
                                youtubeUrl: diag.youtubeUrl,
                                startTs: diag.startTs,
                                endTs: diag.endTs,
                                title: diag.episodeTitle,
                                guest: diag.guest,
                                quote: diag.quote,
                              })
                            }
                          >
                            <PlayIcon size={13} />
                            <span>Study {diag.guest} ({diag.startTs})</span>
                          </button>
                          <a
                            href={diag.youtubeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ fontSize: "0.78rem", display: "inline-flex", alignItems: "center", gap: 4 }}
                          >
                            <span>Full episode</span>
                            <ExternalLinkIcon size={12} />
                          </a>
                        </div>
                      </article>
                    ))}
                  </div>
                ) : (
                  <div className="verdict-banner pass" style={{ marginBottom: 0 }}>
                    <div className="verdict-kicker">No itemized red flags</div>
                    <p style={{ margin: "4px 0 0", fontSize: "0.86rem" }}>
                      {totalFlags > 0
                        ? "Earlier room counts predate itemized flag receipts; new sessions itemize every flag here."
                        : "Zero red flags triggered across your itemized rooms."}
                    </p>
                  </div>
                );
              })()}

              {diagTab === "signals" && (() => {
                const missed =
                  diagRoomFilter === "all"
                    ? missedSignalsList
                    : missedSignalsList.filter((x) => x.room.id === diagRoomFilter);
                const unlocked =
                  diagRoomFilter === "all"
                    ? unlockedSignalsList
                    : unlockedSignalsList.filter((x) => x.room.id === diagRoomFilter);
                return (
                  <>
                    {missed.length > 0 ? (
                      <div className="diagnostic-list">
                        {missed.map(({ room, diag }) => (
                          <article key={`${room.id}-${diag.roundId}`} className="diag-card signal-missed">
                            <div>
                              <div className="action-queue-meta" style={{ marginBottom: 6 }}>
                                <span>Missed signal · {room.num} Round {diag.roundNumber}</span>
                                <span>{diag.score}/100</span>
                              </div>
                              <div className="diag-card-title">{diag.missedSignal}</div>
                              {diag.missedCriteria.length > 0 && (
                                <p className="diag-card-learn" style={{ margin: "6px 0 0", color: "var(--warn)" }}>
                                  Missed criteria: {diag.missedCriteria.join(" · ")}
                                </p>
                              )}
                              <p className="diag-card-learn" style={{ margin: "6px 0 0" }}>
                                <strong style={{ color: "var(--ink)" }}>What to learn:</strong>{" "}
                                {diag.whatToLearn}
                              </p>
                            </div>
                            <div className="diag-card-foot">
                              <button
                                type="button"
                                className="ghost-btn"
                                onClick={() =>
                                  setClipTarget({
                                    youtubeUrl: diag.youtubeUrl,
                                    startTs: diag.startTs,
                                    endTs: diag.endTs,
                                    title: diag.episodeTitle,
                                    guest: diag.guest,
                                    quote: diag.quote,
                                  })
                                }
                              >
                                <PlayIcon size={13} />
                                <span>Study {diag.guest} ({diag.startTs})</span>
                              </button>
                              <a
                                href={diag.youtubeUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                style={{ fontSize: "0.78rem", display: "inline-flex", alignItems: "center", gap: 4 }}
                              >
                                <span>Full episode</span>
                                <ExternalLinkIcon size={12} />
                              </a>
                            </div>
                          </article>
                        ))}
                      </div>
                    ) : (
                      <div className="verdict-banner pass" style={{ marginBottom: 0 }}>
                        <div className="verdict-kicker">No missed signals in view</div>
                        <p style={{ margin: "4px 0 0", fontSize: "0.86rem" }}>
                          Every itemized round completed in this filter unlocked its hiring signal.
                        </p>
                      </div>
                    )}

                    {unlocked.length > 0 && (
                      <div className="diag-unlocked-strip">
                        <div className="kicker-label" style={{ color: "var(--pos)" }}>
                          Unlocked hiring signals ({unlocked.length})
                        </div>
                        <ul style={{ margin: 0, paddingLeft: 18, fontSize: "0.83rem", color: "var(--ink-soft)" }}>
                          {unlocked.map(({ room, diag }) => (
                            <li key={`${room.id}-${diag.roundId}`} style={{ marginBottom: 2 }}>
                              <strong style={{ color: "var(--ink)" }}>{room.num} R{diag.roundNumber}:</strong>{" "}
                              {diag.unlockedSignal}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </>
                );
              })()}

              {diagTab === "study" && (() => {
                const items =
                  diagRoomFilter === "all"
                    ? studyItemsList
                    : studyItemsList.filter((x) => x.room.id === diagRoomFilter);
                return items.length > 0 ? (
                  <div className="diagnostic-list">
                    {items.map(({ room, diag }) => (
                      <article
                        key={`${room.id}-${diag.roundId}`}
                        className="diag-card signal-unlocked"
                        style={{ borderLeftColor: "var(--brass)" }}
                      >
                        <div>
                          <div className="action-queue-meta" style={{ marginBottom: 6 }}>
                            <span>{room.track} · Round {diag.roundNumber}</span>
                            <span>{diag.episodeTitle}</span>
                          </div>
                          <div className="diag-card-title">{diag.promptTitle}</div>
                          <p className="diag-card-learn" style={{ margin: "8px 0 0" }}>
                            <strong style={{ color: "var(--ink)" }}>Concept &amp; habit to master:</strong>{" "}
                            {diag.whatToLearn}
                          </p>
                          <p className="diag-card-learn" style={{ margin: "6px 0 0" }}>
                            <strong style={{ color: "var(--ink)" }}>What to practice instead:</strong>{" "}
                            {diag.actionFix}
                          </p>
                        </div>
                        <div className="diag-card-foot">
                          <button
                            type="button"
                            className="secondary-btn"
                            style={{ padding: "6px 12px", fontSize: "0.8rem" }}
                            onClick={() =>
                              setClipTarget({
                                youtubeUrl: diag.youtubeUrl,
                                startTs: diag.startTs,
                                endTs: diag.endTs,
                                title: diag.episodeTitle,
                                guest: diag.guest,
                                quote: diag.quote,
                              })
                            }
                          >
                            <PlayIcon size={13} />
                            <span>Watch {diag.guest} ({diag.startTs}–{diag.endTs})</span>
                          </button>
                          <a
                            href={diag.youtubeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ fontSize: "0.78rem", display: "inline-flex", alignItems: "center", gap: 4 }}
                          >
                            <span>Full episode</span>
                            <ExternalLinkIcon size={12} />
                          </a>
                        </div>
                      </article>
                    ))}
                  </div>
                ) : (
                  <div className="verdict-banner pass" style={{ marginBottom: 0 }}>
                    <div className="verdict-kicker">Ready for the live panel</div>
                    <p style={{ margin: "4px 0 0", fontSize: "0.86rem" }}>
                      No open study gaps in this filter.
                    </p>
                  </div>
                );
              })()}
            </div>
          </aside>
        </div>
      )}

      <SourceTheater target={clipTarget} onClose={() => setClipTarget(null)} />
    </div>
  );
}
