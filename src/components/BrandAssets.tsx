import React from "react";

interface LogoProps {
  size?: number;
  className?: string;
}

export function HotSeatLogo({ size = 34, className }: LogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* Outer studio frame */}
      <rect
        x="2"
        y="2"
        width="36"
        height="36"
        rx="10"
        fill="var(--surface-2)"
        stroke="var(--line-hi)"
        strokeWidth="1.25"
      />
      {/* Warm overhead spotlight cone */}
      <path
        d="M20 7L9 31H31L20 7Z"
        fill="var(--room-accent)"
        fillOpacity="0.18"
      />
      {/* Spotlight lamp filament */}
      <circle cx="20" cy="8.5" r="2.2" fill="var(--brass)" />
      {/* Mid-century interview chair silhouette */}
      <path
        d="M13.5 19.5C13.5 17.6 15 16.5 20 16.5C25 16.5 26.5 17.6 26.5 19.5V25H13.5V19.5Z"
        fill="var(--room-accent)"
      />
      <path
        d="M11.5 24.5H28.5"
        stroke="var(--ink)"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <path
        d="M15 25V31M25 25V31"
        stroke="var(--ink)"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      {/* Broadcast accent ring */}
      <circle
        cx="20"
        cy="20"
        r="15.5"
        stroke="var(--brass)"
        strokeOpacity="0.28"
        strokeDasharray="3 3"
      />
    </svg>
  );
}

export function SpotlightReticle({ className }: { className?: string }) {
  return (
    <svg
      width="120"
      height="120"
      viewBox="0 0 120 120"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <circle cx="60" cy="60" r="54" stroke="currentColor" strokeOpacity="0.12" strokeDasharray="4 4" />
      <circle cx="60" cy="60" r="36" stroke="currentColor" strokeOpacity="0.16" />
      <path d="M60 2V16M60 104V118M2 60H16M104 60H118" stroke="currentColor" strokeOpacity="0.25" />
    </svg>
  );
}
