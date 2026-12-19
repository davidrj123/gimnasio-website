import React from "react";

interface BrandLogoProps {
  compact?: boolean;
}

export function BrandLogo({ compact = false }: BrandLogoProps) {
  return (
    <span className="inline-flex items-center gap-3 select-none">
      {/* Geometric H / Dumbbell Monogram inspired by Figma Fitness Club logo */}
      <svg
        width="34"
        height="34"
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <defs>
          <linearGradient
            id="fc-brand-gradient"
            x1="0"
            y1="0"
            x2="40"
            y2="40"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#E5A900" />
            <stop offset="55%" stopColor="#8FD16A" />
            <stop offset="100%" stopColor="#00B4D8" />
          </linearGradient>
        </defs>
        <rect
          x="3"
          y="4"
          width="10"
          height="32"
          rx="3"
          stroke="url(#fc-brand-gradient)"
          strokeWidth="2.4"
        />
        <rect
          x="27"
          y="4"
          width="10"
          height="32"
          rx="3"
          stroke="url(#fc-brand-gradient)"
          strokeWidth="2.4"
        />
        <path
          d="M13 16H27M13 24H27"
          stroke="url(#fc-brand-gradient)"
          strokeWidth="2.4"
          strokeLinecap="square"
        />
        <circle cx="8" cy="11" r="1.5" fill="#E5A900" />
        <circle cx="32" cy="29" r="1.5" fill="#00B4D8" />
      </svg>

      {!compact && (
        <span className="font-display text-xl sm:text-2xl font-extrabold tracking-[0.14em] uppercase bg-gradient-to-r from-[#E5A900] via-[#A9D16B] to-[#00B4D8] bg-clip-text text-transparent">
          FITNESS CLUB
        </span>
      )}
    </span>
  );
}
