"use client";

import { useEffect, useRef, useState } from "react";

interface AudioBriefingButtonProps {
  text: string;
  label?: string;
  resetKey: string;
  compact?: boolean;
}

function splitIntoChunks(input: string): string[] {
  const cleaned = input.replace(/\s+/g, " ").trim();
  if (!cleaned) return [];
  const sentences = cleaned.match(/[^.!?]+[.!?]+|[^.!?]+$/g) ?? [cleaned];
  const chunks: string[] = [];
  let buffer = "";
  for (const s of sentences) {
    if ((buffer + " " + s).trim().length > 220 && buffer) {
      chunks.push(buffer.trim());
      buffer = s;
    } else {
      buffer = (buffer + " " + s).trim();
    }
  }
  if (buffer) chunks.push(buffer.trim());
  return chunks;
}

export function AudioBriefingButton({
  text,
  label = "Listen to Case & Question",
  resetKey,
  compact = false,
}: AudioBriefingButtonProps) {
  const [supported, setSupported] = useState(true);
  const [status, setStatus] = useState<"idle" | "playing" | "paused">("idle");
  const [rate, setRate] = useState<number>(1);
  const sessionRef = useRef(0);

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setSupported(false);
    }
  }, []);

  const stopSpeech = () => {
    sessionRef.current += 1;
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setStatus("idle");
  };

  // Stop narration when round/phase/text resets or on unmount
  useEffect(() => {
    return () => {
      sessionRef.current += 1;
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      setStatus("idle");
    };
  }, [resetKey]);

  const startSpeaking = (speechRate: number) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const synth = window.speechSynthesis;
    synth.cancel();

    const mySession = sessionRef.current + 1;
    sessionRef.current = mySession;

    const chunks = splitIntoChunks(text);
    if (chunks.length === 0) return;

    const voices = synth.getVoices();
    const preferredVoice =
      voices.find((v) => v.lang.startsWith("en") && /natural|google|samantha|daniel|aria|jenny/i.test(v.name)) ??
      voices.find((v) => v.lang.startsWith("en"));

    setStatus("playing");

    const speakIndex = (idx: number) => {
      if (sessionRef.current !== mySession) return;
      if (idx >= chunks.length) {
        setStatus("idle");
        return;
      }
      const utt = new SpeechSynthesisUtterance(chunks[idx]);
      if (preferredVoice) utt.voice = preferredVoice;
      utt.rate = speechRate;
      utt.pitch = 1;
      utt.onend = () => {
        if (sessionRef.current === mySession) {
          speakIndex(idx + 1);
        }
      };
      utt.onerror = () => {
        if (sessionRef.current === mySession) {
          setStatus("idle");
        }
      };
      synth.speak(utt);
    };

    speakIndex(0);
  };

  const handlePrimaryClick = () => {
    if (!supported) return;
    const synth = window.speechSynthesis;

    if (status === "idle") {
      startSpeaking(rate);
      return;
    }

    if (status === "playing") {
      synth.pause();
      setStatus("paused");
      return;
    }

    if (status === "paused") {
      synth.resume();
      setStatus("playing");
    }
  };

  const cycleRate = () => {
    const next = rate === 1 ? 1.15 : rate === 1.15 ? 0.9 : 1;
    setRate(next);
    if (status === "playing" || status === "paused") {
      startSpeaking(next);
    }
  };

  if (!supported) {
    return (
      <span className="audio-unsupported">
        Audio narration unavailable in this browser
      </span>
    );
  }

  return (
    <div className={`audio-control-group ${compact ? "compact" : ""}`}>
      <button
        type="button"
        className={`audio-btn ${status !== "idle" ? "active" : ""}`}
        onClick={handlePrimaryClick}
        aria-label={status === "playing" ? "Pause audio" : label}
      >
        <span className={`audio-bars ${status === "playing" ? "animating" : ""}`} aria-hidden="true">
          <span />
          <span />
          <span />
        </span>
        <span>
          {status === "idle"
            ? label
            : status === "playing"
            ? "Pause Audio"
            : "Resume Audio"}
        </span>
      </button>

      {status !== "idle" && (
        <button
          type="button"
          className="ghost-pill"
          onClick={stopSpeech}
          aria-label="Stop audio"
        >
          Stop
        </button>
      )}

      <button
        type="button"
        className="ghost-pill"
        onClick={cycleRate}
        title="Change playback speed"
      >
        {rate}×
      </button>
    </div>
  );
}
