import React from "react";

export function RoomEmblem({ roomId, size = 36 }: { roomId: string; size?: number }) {
  const shared = {
    width: size,
    height: size,
    viewBox: "0 0 36 36",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.6,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
  };

  if (roomId === "faang-ai-evals") {
    return (
      <svg {...shared}>
        <rect x="4" y="4" width="28" height="28" rx="6" strokeOpacity="0.35" />
        <path d="M11 14h14M11 22h14M18 9v18" strokeOpacity="0.25" />
        <circle cx="13" cy="14" r="2.2" fill="currentColor" />
        <circle cx="23" cy="22" r="2.2" fill="currentColor" />
        <path d="M13 22l3.5-3.5L23 14" />
      </svg>
    );
  }

  if (roomId === "series-b-growth") {
    return (
      <svg {...shared}>
        <rect x="4" y="4" width="28" height="28" rx="6" strokeOpacity="0.35" />
        <path d="M9 24l6-6 4 3 8-10" />
        <polyline points="22 11 27 11 27 16" />
        <circle cx="15" cy="18" r="1.8" fill="currentColor" />
      </svg>
    );
  }

  if (roomId === "hostile-stakeholder") {
    return (
      <svg {...shared}>
        <rect x="4" y="4" width="28" height="28" rx="6" strokeOpacity="0.35" />
        <path d="M10 13h9l3 3-3 3h-9z" />
        <path d="M26 23h-9l-3-3 3-3h9z" strokeOpacity="0.55" />
      </svg>
    );
  }

  // leadership-screen
  return (
    <svg {...shared}>
      <rect x="4" y="4" width="28" height="28" rx="6" strokeOpacity="0.35" />
      <path d="M10 25h16" strokeOpacity="0.4" />
      <path d="M12 21h12M14 16h8M16 11h4" />
      <circle cx="18" cy="11" r="1.8" fill="currentColor" />
    </svg>
  );
}
