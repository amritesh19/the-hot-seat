"use client";

import { useEffect } from "react";
import { tsToSec, ytEmbedUrl, ytWatchUrl } from "@/lib/youtube";

export interface VideoClipTarget {
  youtubeUrl: string;
  startTs: string;
  endTs?: string;
  title: string;
  guest: string;
  quote?: string;
}

interface Props {
  target: VideoClipTarget | null;
  onClose: () => void;
}

export function SourceTheater({ target, onClose }: Props) {
  useEffect(() => {
    if (!target) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [target, onClose]);

  if (!target) return null;

  const startSec = tsToSec(target.startTs);
  const endSec = target.endTs ? tsToSec(target.endTs) : undefined;
  const dur = endSec && endSec > startSec ? endSec - startSec : undefined;
  const embedSrc = ytEmbedUrl(target.youtubeUrl, target.startTs, target.endTs);

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="theaterTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="theater-card">
        <div className="theater-head">
          <div>
            <div className="eyebrow" style={{ color: "var(--gold)", marginBottom: 4 }}>
              RECEIPT CLIP · {target.guest} · {target.startTs}
              {target.endTs ? ` – ${target.endTs}` : ""}
              {dur ? ` (${dur}s)` : ""}
            </div>
            <div
              id="theaterTitle"
              style={{ fontFamily: "var(--serif)", fontSize: "1.35rem", lineHeight: 1.15 }}
            >
              {target.title}
            </div>
          </div>
          <button type="button" className="ghost-pill" onClick={onClose}>
            Close ×
          </button>
        </div>

        {target.quote && (
          <div
            style={{
              padding: "12px 20px",
              borderBottom: "1px solid var(--line)",
              fontFamily: "var(--serif)",
              fontStyle: "italic",
              color: "var(--gold)",
              fontSize: "1.12rem",
              lineHeight: 1.35,
            }}
          >
            “{target.quote}”
          </div>
        )}

        <div className="theater-frame-wrap">
          <iframe
            src={embedSrc}
            title={`Episode clip ${target.startTs}${target.endTs ? ` to ${target.endTs}` : ""}`}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        </div>

        <div className="theater-foot">
          <span>
            Bounded playback starts at {target.startTs}
            {target.endTs ? ` and stops at ${target.endTs}` : ""}
          </span>
          <a
            href={ytWatchUrl(target.youtubeUrl, target.startTs)}
            target="_blank"
            rel="noopener noreferrer"
          >
            Open on YouTube at {target.startTs} ↗
          </a>
        </div>
      </div>
    </div>
  );
}
