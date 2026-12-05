"use client";

import { useEffect, useMemo, useState } from "react";
import { ROOMS, type RoomData } from "@/data/rooms";
import { evaluateRound, type RoundEvaluation } from "@/lib/grading";
import { SourceTheater, type VideoClipTarget } from "./SourceTheater";
import { AudioBriefingButton } from "./AudioBriefingButton";

type RoundPhase = "decide" | "pushback" | "verdict";

interface RoomProgress {
  bestScore: number;
  lastScore: number;
  completed: boolean;
  redFlagsCount: number;
  signalsCount: number;
}

type ProgressMap = Record<string, RoomProgress>;

const STORAGE_KEY = "the-hot-seat-progress-v1";
const THEME_KEY = "the-hot-seat-theme-v1";

function formatClock(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function HotSeatApp() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [progress, setProgress] = useState<ProgressMap>({});
  const [activeRoomId, setActiveRoomId] = useState<string | null>(null);
  const [roundIndex, setRoundIndex] = useState(0);
  const [phase, setPhase] = useState<RoundPhase>("decide");

  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [defenseText, setDefenseText] = useState("");
  const [selectedCounterId, setSelectedCounterId] = useState<string | null>(null);

  const [timerOn, setTimerOn] = useState(true);
  const [secondsLeft, setSecondsLeft] = useState(60);

  const [roundEvals, setRoundEvals] = useState<RoundEvaluation[]>([]);
  const [showDebrief, setShowDebrief] = useState(false);
  const [clipTarget, setClipTarget] = useState<VideoClipTarget | null>(null);
  const [showContextNotes, setShowContextNotes] = useState(false);
  const [includeChoicesAudio, setIncludeChoicesAudio] = useState(false);
  const [showDefenseBox, setShowDefenseBox] = useState(false);

  // Hydrate theme & progress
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

  // 60-second pressure countdown during decide/pushback
  useEffect(() => {
    if (!activeRound || !timerOn || phase === "verdict") return;
    if (secondsLeft <= 0) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [activeRound, timerOn, phase, secondsLeft]);

  const enterRoom = (room: RoomData) => {
    setActiveRoomId(room.id);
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
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const exitToLobby = () => {
    setActiveRoomId(null);
    setShowDebrief(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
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

    const evaluation = evaluateRound(activeRound, opt, cnt, defenseText);
    const updatedEvals = [...roundEvals, evaluation];
    setRoundEvals(updatedEvals);
    setPhase("verdict");

    // If this was round 3, persist room progress
    if (roundIndex === activeRoom.rounds.length - 1) {
      const avg = Math.round(
        updatedEvals.reduce((sum, ev) => sum + ev.score, 0) / updatedEvals.length
      );
      const redFlagsCount = updatedEvals.filter((e) => e.redFlagTriggered).length;
      const signalsCount = updatedEvals.filter((e) => e.hiringSignalUnlocked).length;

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
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      setShowDebrief(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  // Global aggregate stats for Lobby Readiness card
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
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <button type="button" className="brand" onClick={exitToLobby}>
            <span className="brand-live-dot" />
            <span>
              <span className="brand-title">The Hot Seat</span>{" "}
              <span className="brand-sub">· PM &amp; AI PM Interview Gauntlet</span>
            </span>
          </button>

          <div className="nav-actions">
            {activeRoom && (
              <button type="button" className="ghost-pill" onClick={exitToLobby}>
                ← All Rooms
              </button>
            )}
            <button type="button" className="ghost-pill" onClick={toggleTheme}>
              {theme === "dark" ? "Light Mode" : "Dark Mode"}
            </button>
            {!activeRoom && roomsCleared > 0 && (
              <button type="button" className="ghost-pill" onClick={resetAllProgress}>
                Reset Score
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="shell">
        {/* ================= LOBBY VIEW ================= */}
        {!activeRoom && (
          <>
            <section className="hero-grid">
              <div className="hero-card">
                <div>
                  <div className="eyebrow">
                    <span>● LIVE INTERVIEW &amp; EXEC-REVIEW SIMULATOR</span>
                  </div>
                  <h1 className="hero-title">
                    Face the VP pushback.
                    <br />
                    <em>Beat the hiring rubric.</em>
                  </h1>
                  <p className="hero-lead">
                    Pick a high-stakes room, make the tactical call under a 60-second clock, survive
                    a real-time interruption from the interviewer or CEO, and get graded against
                    exact timestamped rubrics from hiring managers on{" "}
                    <strong>The Growth Podcast</strong>.
                  </p>
                </div>

                <div className="trust-strip">
                  <span className="trust-chip">
                    <strong>12</strong> Escalating Rounds
                  </span>
                  <span className="trust-chip">
                    <strong>9</strong> Operator Panelists
                  </span>
                  <span className="trust-chip">
                    <strong>100%</strong> Timestamped YouTube Receipts
                  </span>
                  <span className="trust-chip">
                    Target Roles: <strong>$220K–$950K+</strong>
                  </span>
                </div>
              </div>

              <aside className="readiness-card">
                <div>
                  <div className="readiness-head">
                    <div>
                      <div className="readiness-score-sub">Candidate Readiness</div>
                      <div className="readiness-score-big">
                        {overallReadiness}
                        <span style={{ fontSize: "1.4rem", color: "var(--ink-dim)" }}>/100</span>
                      </div>
                    </div>
                    <span className="room-badge">
                      {roomsCleared}/{ROOMS.length} Rooms Cleared
                    </span>
                  </div>
                </div>

                <div className="meter-list">
                  {ROOMS.map((room) => {
                    const p = progress[room.id];
                    const score = p?.bestScore ?? 0;
                    return (
                      <div key={room.id} className="meter-row">
                        <div className="meter-label-row">
                          <span>{room.track}</span>
                          <span>{p ? `${score}%` : "Unattempted"}</span>
                        </div>
                        <div className="meter-track">
                          <div className="meter-fill" style={{ width: `${score}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div
                  style={{
                    fontFamily: "var(--mono)",
                    fontSize: "0.72rem",
                    color: "var(--ink-dim)",
                    borderTop: "1px solid var(--line)",
                    paddingTop: 12,
                  }}
                >
                  Every red flag and ideal answer links directly to the exact YouTube second where
                  the hiring manager explained why.
                </div>
              </aside>
            </section>

            <div className="section-bar">
              <h2 className="section-title">Choose Your Room</h2>
              <span
                style={{
                  fontFamily: "var(--mono)",
                  fontSize: "0.75rem",
                  color: "var(--ink-dim)",
                }}
              >
                3 escalating rounds per room · ~4 mins each
              </span>
            </div>

            <section className="rooms-grid">
              {ROOMS.map((room) => {
                const p = progress[room.id];
                return (
                  <article key={room.id} className="room-card">
                    <div>
                      <div className="room-card-top">
                        <span className="room-badge">
                          {room.num} · {room.track}
                        </span>
                        <span className="room-comp">{room.targetComp}</span>
                      </div>
                      <h3 className="room-name">{room.title}</h3>
                      <p className="room-hook">{room.subtitle}</p>
                    </div>

                    <div>
                      <div className="room-meta-row" style={{ marginBottom: 10 }}>
                        <span>{room.difficulty}</span>
                        <span>·</span>
                        <span>{room.timerSeconds}s Clock</span>
                      </div>
                      <div className="room-panel-list">
                        {room.panelists.map((guest) => (
                          <span key={guest} className="panel-chip">
                            {guest}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="room-foot">
                      <span className={`room-status ${p?.completed ? "cleared" : ""}`}>
                        {p?.completed
                          ? `BEST: ${p.bestScore}/100 · ${p.signalsCount}/3 SIGNALS`
                          : "READY TO ENTER"}
                      </span>
                      <button
                        type="button"
                        className="primary-btn"
                        onClick={() => enterRoom(room)}
                      >
                        {p?.completed ? "Replay Room →" : "Enter Room →"}
                      </button>
                    </div>
                  </article>
                );
              })}
            </section>
          </>
        )}

        {/* ================= ACTIVE GAUNTLET VIEW ================= */}
        {activeRoom && activeRound && !showDebrief && (
          <div className="gauntlet-layout">
            <section className="stage-card">
              <div className="stage-header">
                <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                  <span className="eyebrow" style={{ marginBottom: 0 }}>
                    {activeRoom.num} · {activeRoom.title}
                  </span>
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
                          R{r.roundNumber}
                          {roundEvals[idx] ? ` (${roundEvals[idx].score})` : ""}
                        </span>
                      );
                    })}
                  </div>
                </div>

                {phase !== "verdict" && (
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <button
                      type="button"
                      className={`ghost-pill ${timerOn ? "active" : ""}`}
                      onClick={() => setTimerOn((v) => !v)}
                      title="Toggle pressure timer"
                    >
                      {timerOn ? "Timer: ON" : "Timer: PAUSED"}
                    </button>
                    <div className={`timer-pill ${secondsLeft <= 15 && secondsLeft > 0 && timerOn ? "urgent" : ""}`}>
                      <span>⏱</span>
                      <span>{secondsLeft === 0 ? "00:00 · Untimed" : formatClock(secondsLeft)}</span>
                    </div>
                  </div>
                )}
              </div>

              <div className="brief-meta-row">
                <div className="brief-who">
                  <div className="interviewer-avatar-sm">{activeRound.interviewerInitials}</div>
                  <div>
                    <div className="interviewer-role" style={{ color: "var(--ink-soft)" }}>
                      {activeRound.stageLabel} · {activeRound.interviewerName}
                    </div>
                  </div>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                  <AudioBriefingButton
                    text={caseAudioScript}
                    label="Listen"
                    resetKey={`${activeRound.id}-${phase}-${includeChoicesAudio}`}
                    compact
                  />
                  {phase === "decide" && (
                    <button
                      type="button"
                      className={`ghost-pill ${includeChoicesAudio ? "active" : ""}`}
                      onClick={() => setIncludeChoicesAudio((v) => !v)}
                      title="Also read options A, B, and C aloud"
                    >
                      {includeChoicesAudio ? "✓ +Options" : "+Options"}
                    </button>
                  )}
                </div>
              </div>

              <h2 className="prompt-title">{activeRound.promptTitle}</h2>
              <p className="prompt-context" style={{ marginBottom: 14 }}>
                {activeRound.scenario}
              </p>

              <div className="fact-strip">
                {activeRound.telemetry.map((t) => (
                  <span key={t.label} className="fact-pill">
                    {t.label}: <strong>{t.value}</strong>
                  </span>
                ))}
                {activeRound.contextNotes.length > 0 && (
                  <button
                    type="button"
                    className={`ghost-pill ${showContextNotes ? "active" : ""}`}
                    onClick={() => setShowContextNotes((v) => !v)}
                  >
                    {showContextNotes
                      ? "Hide Terms ×"
                      : `? Key Terms (${activeRound.contextNotes.length})`}
                  </button>
                )}
              </div>

              {showContextNotes && activeRound.contextNotes.length > 0 && (
                <div className="decoder-box">
                  <div className="decoder-grid" style={{ marginTop: 0 }}>
                    {activeRound.contextNotes.map((note) => (
                      <div key={note.term} className="decoder-item">
                        <div className="decoder-term">{note.term}</div>
                        <div className="decoder-meaning">{note.meaning}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* PHASE 1: DECIDE + PROGRESSIVE WRITTEN DEFENSE */}
              {phase === "decide" && (
                <>
                  <div className="step-kicker">
                    <span>Step 1 of 3 · Pick Your Initial Call</span>
                    <span style={{ color: "var(--ink-dim)", fontWeight: 400 }}>
                      Choose A, B, or C
                    </span>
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
                    <div style={{ marginBottom: 18 }}>
                      {!showDefenseBox ? (
                        <button
                          type="button"
                          className="ghost-pill"
                          onClick={() => setShowDefenseBox(true)}
                        >
                          + Add Optional 60s Written Defense (+15 pts bonus)
                        </button>
                      ) : (
                        <div className="defense-box" style={{ marginBottom: 0 }}>
                          <div className="defense-head">
                            <span
                              style={{
                                fontFamily: "var(--mono)",
                                fontSize: "0.74rem",
                                color: "var(--gold)",
                              }}
                            >
                              {activeRound.defensePrompt}
                            </span>
                            <button
                              type="button"
                              className="ghost-pill"
                              onClick={() => setShowDefenseBox(false)}
                            >
                              Collapse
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
                                  {hit ? "✓ " : "○ "}
                                  {sig.label}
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
                      {selectedOptionId
                        ? "Lock Call & Face Pushback →"
                        : "Select Option A, B, or C First"}
                    </button>
                  </div>
                </>
              )}

              {/* PHASE 2: REAL-TIME VP / INTERVIEWER PUSHBACK */}
              {phase === "pushback" && (
                <>
                  <div className="step-kicker">
                    <span>Step 2 of 3 · Survive the Interruption</span>
                    <span style={{ color: "var(--ink-dim)", fontWeight: 400 }}>
                      Respond to pushback
                    </span>
                  </div>
                  <div className="pushback-card">
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 10,
                        flexWrap: "wrap",
                        marginBottom: 8,
                      }}
                    >
                      <div className="pushback-tag" style={{ marginBottom: 0 }}>
                        ⚡ REAL-TIME PUSHBACK · {activeRound.pushbackSpeaker}
                      </div>
                      <AudioBriefingButton
                        text={`${activeRound.pushbackSpeaker} ${activeRound.pushbackLine} ${activeRound.pushbackContext}`}
                        label="Listen to Pushback"
                        resetKey={`${activeRound.id}-pushback`}
                        compact
                      />
                    </div>
                    <p className="pushback-quote">{activeRound.pushbackLine}</p>
                    <div style={{ fontSize: "0.88rem", color: "var(--ink-soft)" }}>
                      {activeRound.pushbackContext}
                    </div>
                  </div>

                  <div
                    style={{
                      fontFamily: "var(--mono)",
                      fontSize: "0.74rem",
                      color: "var(--ink-dim)",
                      marginBottom: 10,
                    }}
                  >
                    You locked: <strong>{selectedOptObj?.key}. {selectedOptObj?.title}</strong>. Now
                    respond to the pushback:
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
                      className="ghost-pill"
                      onClick={() => setPhase("decide")}
                    >
                      ← Edit Initial Call
                    </button>
                    <button
                      type="button"
                      className="primary-btn"
                      disabled={!selectedCounterId}
                      onClick={submitFinalDefense}
                    >
                      Submit Final Defense →
                    </button>
                  </div>
                </>
              )}

              {/* PHASE 3: GROUNDED GRADING + YOUTUBE RECEIPT */}
              {phase === "verdict" && currentEval && (
                <>
                  <div className="step-kicker">
                    <span>Step 3 of 3 · Grounded Grade &amp; Receipt</span>
                    <span style={{ color: "var(--ink-dim)", fontWeight: 400 }}>
                      Rubric unsealed
                    </span>
                  </div>
                  <div className={`verdict-banner ${currentEval.verdictTier}`}>
                    <div className="verdict-kicker">
                      ROUND {activeRound.roundNumber} GRADE · {currentEval.score}/100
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

                    {currentEval.redFlagTriggered && (
                      <div
                        style={{
                          padding: "10px 12px",
                          borderRadius: 10,
                          background: "rgba(0,0,0,0.22)",
                          color: "var(--neg)",
                          fontSize: "0.88rem",
                          marginTop: 8,
                        }}
                      >
                        <strong>Red Flag Triggered:</strong> {currentEval.redFlagTriggered}
                      </div>
                    )}

                    {currentEval.hiringSignalUnlocked && (
                      <div
                        style={{
                          padding: "10px 12px",
                          borderRadius: 10,
                          background: "rgba(0,0,0,0.2)",
                          color: "var(--pos)",
                          fontSize: "0.88rem",
                          marginTop: 8,
                        }}
                      >
                        <strong>Hiring Signal Unlocked:</strong> {currentEval.hiringSignalUnlocked}
                      </div>
                    )}

                    <p style={{ margin: "10px 0 0", fontSize: "0.9rem", color: "var(--ink-soft)" }}>
                      <strong>Move Up a Level:</strong> {currentEval.coachingFix}
                    </p>
                  </div>

                  <div className="rubric-card">
                    <div className="rail-title">Timestamped Hiring-Manager Rubric</div>
                    {currentEval.criteriaResults.map(({ criterion, status, reason }) => (
                      <div key={criterion.id} className="rubric-row">
                        <span className={`rubric-status-badge ${status}`}>{status}</span>
                        <div>
                          <div style={{ fontWeight: 600, fontSize: "0.92rem" }}>
                            {criterion.label}
                          </div>
                          <div style={{ fontSize: "0.84rem", color: "var(--ink-soft)", marginTop: 2 }}>
                            {reason}
                          </div>
                          <div
                            style={{
                              fontFamily: "var(--mono)",
                              fontSize: "0.7rem",
                              color: "var(--gold)",
                              marginTop: 4,
                            }}
                          >
                            Grounded in {criterion.guest} · [{criterion.timestamp}]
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
                        gap: 10,
                        flexWrap: "wrap",
                      }}
                    >
                      <div className="eyebrow" style={{ color: "var(--gold)" }}>
                        WHAT TOP CANDIDATES SAY INSTEAD · {activeRound.receipt.guest}
                      </div>
                      <AudioBriefingButton
                        text={`What top candidates say instead: ${activeRound.receipt.whatTopCandidatesSay}. ${activeRound.receipt.guest} explains: ${activeRound.receipt.quote}`}
                        label="Listen to Ideal Answer"
                        resetKey={`${activeRound.id}-verdict`}
                        compact
                      />
                    </div>
                    <p style={{ margin: "8px 0", fontSize: "0.94rem", fontWeight: 500 }}>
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
                        gap: 10,
                      }}
                    >
                      <span
                        style={{
                          fontFamily: "var(--mono)",
                          fontSize: "0.72rem",
                          color: "var(--ink-soft)",
                        }}
                      >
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
                        ▶ Watch Receipt Clip ({activeRound.receipt.startTs})
                      </button>
                    </div>
                  </div>

                  <div style={{ display: "flex", justifyContent: "flex-end" }}>
                    <button type="button" className="primary-btn" onClick={advanceRound}>
                      {roundIndex + 1 < activeRoom.rounds.length
                        ? `Escalate to Round ${roundIndex + 2} →`
                        : "View Final Calibration Read →"}
                    </button>
                  </div>
                </>
              )}
            </section>

            {/* RIGHT RAIL: CALM ROUND ROADMAP & SCOREBOARD (NO SPOILERS) */}
            <aside className="rail-card">
              <div className="rail-title">How This Round Works</div>
              <div className="rail-step-list">
                <div
                  className={`rail-step ${
                    phase === "decide" ? "active" : "done"
                  }`}
                >
                  <span className="rail-step-num">{phase === "decide" ? "1" : "✓"}</span>
                  <div>
                    <div style={{ fontSize: "0.84rem", fontWeight: 600 }}>1. Initial Call</div>
                    <div style={{ fontSize: "0.78rem", color: "var(--ink-soft)" }}>
                      Read or listen to the brief, then pick Option A, B, or C.
                    </div>
                  </div>
                </div>

                <div
                  className={`rail-step ${
                    phase === "pushback" ? "active" : phase === "verdict" ? "done" : ""
                  }`}
                >
                  <span className="rail-step-num">{phase === "verdict" ? "✓" : "2"}</span>
                  <div>
                    <div style={{ fontSize: "0.84rem", fontWeight: 600 }}>2. VP Pushback</div>
                    <div style={{ fontSize: "0.78rem", color: "var(--ink-soft)" }}>
                      Hold your ground when the interviewer challenges your call.
                    </div>
                  </div>
                </div>

                <div className={`rail-step ${phase === "verdict" ? "active" : ""}`}>
                  <span className="rail-step-num">3</span>
                  <div>
                    <div style={{ fontSize: "0.84rem", fontWeight: 600 }}>
                      3. Grade &amp; YouTube Receipt
                    </div>
                    <div style={{ fontSize: "0.78rem", color: "var(--ink-soft)" }}>
                      Unseal the hiring-manager rubric and watch the exact clip.
                    </div>
                  </div>
                </div>
              </div>

              <div className="rail-title" style={{ marginTop: 18 }}>
                Session Scoreboard · {activeRoom.targetComp}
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
                      fontFamily: "var(--mono)",
                      fontSize: "0.74rem",
                    }}
                  >
                    <span>
                      R{r.roundNumber}: {r.stageLabel.split("·")[1]?.trim() ?? r.stageLabel}
                    </span>
                    <span
                      style={{
                        color: ev
                          ? ev.score >= 80
                            ? "var(--pos)"
                            : ev.score >= 50
                            ? "var(--gold)"
                            : "var(--neg)"
                          : "var(--ink-dim)",
                        fontWeight: 700,
                      }}
                    >
                      {ev ? `${ev.score}/100` : idx === roundIndex ? "IN SEAT" : "LOCKED"}
                    </span>
                  </div>
                );
              })}

              {selectedOptObj && phase !== "verdict" && (
                <div
                  style={{
                    marginTop: 14,
                    padding: 12,
                    borderRadius: 10,
                    background: "var(--bg-3)",
                    border: "1px solid var(--line)",
                    fontSize: "0.8rem",
                    color: "var(--ink-soft)",
                  }}
                >
                  <div className="eyebrow" style={{ marginBottom: 4 }}>
                    Current Stance
                  </div>
                  {selectedOptObj.key}. {selectedOptObj.title}
                  {selectedCntObj ? ` → Counter ${selectedCntObj.key}` : ""}
                </div>
              )}
            </aside>
          </div>
        )}

        {/* ================= FINAL DEBRIEF REPORT ================= */}
        {activeRoom && showDebrief && (
          <section className="stage-card" style={{ maxWidth: 920, margin: "0 auto" }}>
            {(() => {
              const avg = Math.round(
                roundEvals.reduce((sum, ev) => sum + ev.score, 0) / Math.max(1, roundEvals.length)
              );
              const flags = roundEvals.map((e) => e.redFlagTriggered).filter(Boolean) as string[];
              const signals = roundEvals
                .map((e) => e.hiringSignalUnlocked)
                .filter(Boolean) as string[];
              const overallCall =
                avg >= 82 && flags.length === 0
                  ? "STRONG HIRE — Ready for Bar Calibration"
                  : avg >= 58
                  ? "MIXED / DOWN-LEVEL RISK — Sharpen Pushback Defense"
                  : "NO HIRE — Multiple Pod Red Flags Triggered";

              return (
                <>
                  <div className="eyebrow">
                    FINAL CALIBRATION DEBRIEF · {activeRoom.num} · {activeRoom.title}
                  </div>
                  <h2 className="hero-title" style={{ fontSize: "clamp(2rem, 3.6vw, 3rem)" }}>
                    {overallCall}
                  </h2>
                  <p className="hero-lead">
                    Calibration across all 3 escalating rounds for{" "}
                    <strong>{activeRoom.targetComp}</strong>.
                  </p>

                  <div className="debrief-grid">
                    <div className="debrief-stat">
                      <div className="telemetry-label">Composite Score</div>
                      <div className="readiness-score-big" style={{ fontSize: "2.5rem", marginTop: 6 }}>
                        {avg}
                        <span style={{ fontSize: "1.1rem", color: "var(--ink-dim)" }}>/100</span>
                      </div>
                    </div>
                    <div className="debrief-stat">
                      <div className="telemetry-label">Hiring Signals Unlocked</div>
                      <div
                        className="readiness-score-big"
                        style={{ fontSize: "2.5rem", marginTop: 6, color: "var(--pos)" }}
                      >
                        {signals.length}/3
                      </div>
                    </div>
                    <div className="debrief-stat">
                      <div className="telemetry-label">Red Flags Triggered</div>
                      <div
                        className="readiness-score-big"
                        style={{
                          fontSize: "2.5rem",
                          marginTop: 6,
                          color: flags.length > 0 ? "var(--neg)" : "var(--pos)",
                        }}
                      >
                        {flags.length}
                      </div>
                    </div>
                  </div>

                  {flags.length > 0 && (
                    <div className="verdict-banner fail">
                      <div className="verdict-kicker">Red Flags to Eliminate Before Your Real Loop</div>
                      <ul style={{ margin: "6px 0 0", paddingLeft: 18 }}>
                        {flags.map((f, i) => (
                          <li key={i} style={{ marginBottom: 4, fontSize: "0.92rem" }}>
                            {f}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {signals.length > 0 && (
                    <div className="verdict-banner pass">
                      <div className="verdict-kicker">Verified Hiring Signals Demonstrated</div>
                      <ul style={{ margin: "6px 0 0", paddingLeft: 18 }}>
                        {signals.map((s, i) => (
                          <li key={i} style={{ marginBottom: 4, fontSize: "0.92rem" }}>
                            {s}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="rubric-card">
                    <div className="rail-title">
                      Watch These 2 Episodes Before Your Real Loop
                    </div>
                    {activeRoom.recommendedEpisodes.map((ep) => (
                      <div
                        key={ep.youtubeUrl}
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          gap: 14,
                          padding: "10px 0",
                          borderBottom: "1px solid var(--line)",
                          flexWrap: "wrap",
                        }}
                      >
                        <div>
                          <div style={{ fontWeight: 600 }}>{ep.title}</div>
                          <div style={{ fontSize: "0.86rem", color: "var(--ink-soft)" }}>
                            {ep.guest} — {ep.whyWatch}
                          </div>
                        </div>
                        <a href={ep.youtubeUrl} target="_blank" rel="noopener noreferrer">
                          Watch Full Episode ↗
                        </a>
                      </div>
                    ))}
                  </div>

                  <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
                    <button type="button" className="secondary-btn" onClick={exitToLobby}>
                      ← Back to All Rooms
                    </button>
                    <button
                      type="button"
                      className="primary-btn"
                      onClick={() => enterRoom(activeRoom)}
                    >
                      Replay {activeRoom.title} →
                    </button>
                  </div>
                </>
              );
            })()}
          </section>
        )}
      </main>

      <SourceTheater target={clipTarget} onClose={() => setClipTarget(null)} />
    </>
  );
}
