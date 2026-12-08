import React from 'react';
import { ComponentId } from '../types/experiment';

interface MaterialIllustrationProps {
  component: ComponentId;
  className?: string;
  torchOn?: boolean;
}

export const MaterialIllustration: React.FC<MaterialIllustrationProps> = ({
  component,
  className = 'w-14 h-14',
  torchOn = true,
}) => {
  switch (component) {
    case 'plate':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <circle cx="40" cy="42" r="33" fill="#cbd5e1" opacity="0.45" />
          <circle cx="40" cy="40" r="33" fill="#ffffff" stroke="#94a3b8" strokeWidth="2" />
          {/* Fluted paper plate rim */}
          <circle
            cx="40"
            cy="40"
            r="29"
            fill="none"
            stroke="#cbd5e1"
            strokeWidth="2.5"
            strokeDasharray="3 3.5"
          />
          <circle cx="40" cy="40" r="22" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.5" />
          <circle cx="40" cy="40" r="3" fill="#e2e8f0" />
        </svg>
      );

    case 'clay':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <ellipse cx="40" cy="56" rx="26" ry="9" fill="#cbd5e1" opacity="0.45" />
          <path
            d="M16 54 C16 36, 26 24, 40 24 C54 24, 64 36, 64 54 C64 60, 53 63, 40 63 C27 63, 16 60, 16 54 Z"
            fill="#f97316"
            stroke="#c2410c"
            strokeWidth="2"
          />
          <path
            d="M25 39 C29 31, 37 29, 43 31"
            fill="none"
            stroke="#fdba74"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <ellipse cx="40" cy="54" rx="19" ry="4.5" fill="#ea580c" opacity="0.35" />
        </svg>
      );

    case 'pencil':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <g transform="rotate(-35 40 40)">
            {/* Eraser */}
            <rect x="33" y="8" width="14" height="9" rx="3" fill="#fb7185" stroke="#be123c" strokeWidth="1.5" />
            {/* Ferrule */}
            <rect x="33" y="16" width="14" height="6" fill="#cbd5e1" stroke="#64748b" strokeWidth="1.5" />
            {/* Yellow pencil shaft */}
            <rect x="33" y="22" width="14" height="36" fill="#facc15" stroke="#ca8a04" strokeWidth="1.5" />
            <line x1="38" y1="22" x2="38" y2="58" stroke="#eab308" strokeWidth="1.5" />
            <line x1="42" y1="22" x2="42" y2="58" stroke="#fef08a" strokeWidth="1.5" />
            {/* Sharpened wood tip */}
            <polygon points="33,58 47,58 40,72" fill="#fed7aa" stroke="#c2410c" strokeWidth="1.5" strokeLinejoin="round" />
            {/* Graphite point */}
            <polygon points="37.5,67 42.5,67 40,72" fill="#1e293b" />
          </g>
        </svg>
      );

    case 'torch':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <g transform="rotate(-25 40 40)">
            {torchOn && (
              <polygon
                points="28,17 52,17 62,2 18,2"
                fill="#fde047"
                opacity="0.55"
              />
            )}
            {/* Flashlight head */}
            <polygon
              points="26,18 54,18 48,30 32,30"
              fill="#f59e0b"
              stroke="#b45309"
              strokeWidth="1.75"
              strokeLinejoin="round"
            />
            <ellipse cx="40" cy="18" rx="14" ry="3.5" fill={torchOn ? '#fef08a' : '#e2e8f0'} stroke="#b45309" strokeWidth="1.5" />
            {/* Handle */}
            <rect x="32" y="30" width="16" height="36" rx="4" fill="#0284c7" stroke="#0369a1" strokeWidth="1.75" />
            {/* Power button */}
            <rect x="36.5" y="37" width="7" height="10" rx="2" fill={torchOn ? '#fde047' : '#e2e8f0'} stroke="#0f172a" strokeWidth="1.2" />
            {/* Grip stripes */}
            <line x1="35" y1="53" x2="45" y2="53" stroke="#7dd3fc" strokeWidth="2" strokeLinecap="round" />
            <line x1="35" y1="58" x2="45" y2="58" stroke="#7dd3fc" strokeWidth="2" strokeLinecap="round" />
          </g>
        </svg>
      );
  }
};
