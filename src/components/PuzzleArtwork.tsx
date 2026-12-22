import React from 'react';
import { ArtKind } from '../types/game';

interface PuzzleArtworkProps {
  art: ArtKind;
  variant?: string;
  color?: string;
  text?: string;
  size?: number;
}

export const PuzzleArtwork: React.FC<PuzzleArtworkProps> = ({
  art,
  variant,
  color,
  text,
  size = 76,
}) => {
  const s = size;

  switch (art) {
    case 'elephant':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          {/* Body */}
          <ellipse cx="52" cy="58" rx="28" ry="22" fill="#93C5FD" stroke="#1E1B18" strokeWidth="3.5" />
          {/* Legs */}
          <rect x="30" y="72" width="10" height="18" rx="3" fill="#93C5FD" stroke="#1E1B18" strokeWidth="3.5" />
          <rect x="62" y="72" width="10" height="18" rx="3" fill="#93C5FD" stroke="#1E1B18" strokeWidth="3.5" />
          {/* Head & Trunk */}
          <circle cx="32" cy="46" r="17" fill="#93C5FD" stroke="#1E1B18" strokeWidth="3.5" />
          <path d="M 18 48 Q 8 54 12 72 Q 16 78 21 72 Q 18 58 24 54" fill="#93C5FD" stroke="#1E1B18" strokeWidth="3.5" strokeLinecap="round" />
          {/* Ear */}
          <ellipse cx="44" cy="44" rx="11" ry="15" fill="#60A5FA" stroke="#1E1B18" strokeWidth="3" />
          {/* Eye & Tusk */}
          <circle cx="27" cy="42" r="3" fill="#1E1B18" />
          <path d="M 20 53 Q 14 58 19 61" fill="#FFFDF7" stroke="#1E1B18" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 'lion':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          {/* Mane */}
          <circle cx="50" cy="48" r="30" fill="#EA580C" stroke="#1E1B18" strokeWidth="3.5" />
          {/* Ears */}
          <circle cx="29" cy="28" r="8" fill="#FACC15" stroke="#1E1B18" strokeWidth="3" />
          <circle cx="71" cy="28" r="8" fill="#FACC15" stroke="#1E1B18" strokeWidth="3" />
          {/* Face */}
          <circle cx="50" cy="50" r="20" fill="#FACC15" stroke="#1E1B18" strokeWidth="3.5" />
          <circle cx="42" cy="45" r="3.2" fill="#1E1B18" />
          <circle cx="58" cy="45" r="3.2" fill="#1E1B18" />
          <polygon points="46,53 54,53 50,59" fill="#9A3412" stroke="#1E1B18" strokeWidth="2" />
          <path d="M 42 63 Q 50 69 58 63" fill="none" stroke="#1E1B18" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case 'mouse':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <path d="M 74 64 Q 92 58 88 42" fill="none" stroke="#F472B6" strokeWidth="3.5" strokeLinecap="round" />
          <ellipse cx="52" cy="60" rx="24" ry="17" fill="#CBD5E1" stroke="#1E1B18" strokeWidth="3.5" />
          <circle cx="34" cy="40" r="10" fill="#CBD5E1" stroke="#1E1B18" strokeWidth="3" />
          <circle cx="34" cy="40" r="5" fill="#FDA4AF" />
          <circle cx="50" cy="39" r="10" fill="#CBD5E1" stroke="#1E1B18" strokeWidth="3" />
          <circle cx="50" cy="39" r="5" fill="#FDA4AF" />
          <circle cx="36" cy="56" r="3" fill="#1E1B18" />
          <circle cx="28" cy="60" r="3.5" fill="#F472B6" stroke="#1E1B18" strokeWidth="2" />
        </svg>
      );

    case 'zebra':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <ellipse cx="55" cy="58" rx="24" ry="17" fill="#FFFFFF" stroke="#1E1B18" strokeWidth="3.5" />
          <rect x="36" y="70" width="7" height="18" fill="#FFFFFF" stroke="#1E1B18" strokeWidth="3" />
          <rect x="66" y="70" width="7" height="18" fill="#FFFFFF" stroke="#1E1B18" strokeWidth="3" />
          <path d="M 46 43 L 49 74 M 56 41 L 59 74 M 66 44 L 69 72" stroke="#1E1B18" strokeWidth="4" />
          <circle cx="32" cy="40" r="13" fill="#FFFFFF" stroke="#1E1B18" strokeWidth="3.5" />
          <path d="M 28 24 L 32 32 M 36 24 L 38 32" stroke="#1E1B18" strokeWidth="4" strokeLinecap="round" />
          <circle cx="28" cy="39" r="2.8" fill="#1E1B18" />
        </svg>
      );

    case 'sloth':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <line x1="12" y1="26" x2="88" y2="26" stroke="#92400E" strokeWidth="7" strokeLinecap="round" />
          <ellipse cx="50" cy="56" rx="22" ry="20" fill="#D6D3D1" stroke="#1E1B18" strokeWidth="3.5" />
          <circle cx="50" cy="48" r="16" fill="#F5F5F4" stroke="#1E1B18" strokeWidth="3.5" />
          <ellipse cx="42" cy="47" rx="5" ry="4" fill="#78716C" />
          <ellipse cx="58" cy="47" rx="5" ry="4" fill="#78716C" />
          <circle cx="42" cy="47" r="2" fill="#1E1B18" />
          <circle cx="58" cy="47" r="2" fill="#1E1B18" />
          <path d="M 45 56 Q 50 60 55 56" fill="none" stroke="#1E1B18" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 'ant':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <ellipse cx="68" cy="58" rx="13" ry="10" fill="#7F1D1D" stroke="#1E1B18" strokeWidth="3" />
          <circle cx="48" cy="54" r="9" fill="#991B1B" stroke="#1E1B18" strokeWidth="3" />
          <circle cx="32" cy="48" r="10" fill="#B91C1C" stroke="#1E1B18" strokeWidth="3" />
          <path d="M 28 38 L 20 26 M 34 38 L 36 25" stroke="#1E1B18" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M 45 62 L 40 78 M 52 62 L 54 78 M 62 64 L 66 78" stroke="#1E1B18" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="29" cy="46" r="2.2" fill="#FFFFFF" />
        </svg>
      );

    case 'cat':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <polygon points="26,38 24,14 44,28" fill="#FDBA74" stroke="#1E1B18" strokeWidth="3.5" strokeLinejoin="round" />
          <polygon points="74,38 76,14 56,28" fill="#FDBA74" stroke="#1E1B18" strokeWidth="3.5" strokeLinejoin="round" />
          <circle cx="50" cy="54" r="26" fill="#FED7AA" stroke="#1E1B18" strokeWidth="3.5" />
          <circle cx="40" cy="50" r="3.5" fill="#1E1B18" />
          <circle cx="60" cy="50" r="3.5" fill="#1E1B18" />
          <polygon points="47,57 53,57 50,62" fill="#FB7185" stroke="#1E1B18" strokeWidth="2" />
          <path d="M 42 66 Q 50 71 58 66" fill="none" stroke="#1E1B18" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="18" y1="54" x2="32" y2="56" stroke="#1E1B18" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="68" y1="56" x2="82" y2="54" stroke="#1E1B18" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 'dog':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <ellipse cx="22" cy="52" rx="10" ry="18" fill="#92400E" stroke="#1E1B18" strokeWidth="3.5" />
          <ellipse cx="78" cy="52" rx="10" ry="18" fill="#92400E" stroke="#1E1B18" strokeWidth="3.5" />
          <circle cx="50" cy="52" r="25" fill="#FDE68A" stroke="#1E1B18" strokeWidth="3.5" />
          <circle cx="40" cy="46" r="3.5" fill="#1E1B18" />
          <circle cx="60" cy="46" r="3.5" fill="#1E1B18" />
          <ellipse cx="50" cy="56" rx="6" ry="4.5" fill="#1E1B18" />
          <path d="M 43 65 Q 50 72 57 65" fill="none" stroke="#1E1B18" strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="50" cy="70" rx="4" ry="5" fill="#FB7185" stroke="#1E1B18" strokeWidth="2" />
        </svg>
      );

    case 'rabbit':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <ellipse cx="38" cy="26" rx="8" ry="20" fill="#FFFDF7" stroke="#1E1B18" strokeWidth="3.5" />
          <ellipse cx="62" cy="26" rx="8" ry="20" fill="#FFFDF7" stroke="#1E1B18" strokeWidth="3.5" />
          <ellipse cx="38" cy="26" rx="3.5" ry="13" fill="#FDA4AF" />
          <ellipse cx="62" cy="26" rx="3.5" ry="13" fill="#FDA4AF" />
          <circle cx="50" cy="60" r="23" fill="#FFFDF7" stroke="#1E1B18" strokeWidth="3.5" />
          <circle cx="42" cy="56" r="3" fill="#1E1B18" />
          <circle cx="58" cy="56" r="3" fill="#1E1B18" />
          <polygon points="47,63 53,63 50,67" fill="#F472B6" />
        </svg>
      );

    case 'turtle':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <path d="M 22 64 C 22 36, 72 36, 72 64 Z" fill="#22C55E" stroke="#1E1B18" strokeWidth="3.5" />
          <circle cx="80" cy="56" r="10" fill="#86EFAC" stroke="#1E1B18" strokeWidth="3" />
          <circle cx="83" cy="54" r="2.5" fill="#1E1B18" />
          <rect x="28" y="64" width="10" height="12" rx="3" fill="#86EFAC" stroke="#1E1B18" strokeWidth="3" />
          <rect x="56" y="64" width="10" height="12" rx="3" fill="#86EFAC" stroke="#1E1B18" strokeWidth="3" />
          <line x1="36" y1="45" x2="47" y2="63" stroke="#15803D" strokeWidth="3" />
          <line x1="56" y1="45" x2="47" y2="63" stroke="#15803D" strokeWidth="3" />
        </svg>
      );

    case 'bird':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <ellipse cx="48" cy="54" rx="22" ry="18" fill="#38BDF8" stroke="#1E1B18" strokeWidth="3.5" />
          <ellipse cx="46" cy="58" rx="12" ry="9" fill="#BAE6FD" stroke="#1E1B18" strokeWidth="2.5" />
          <polygon points="68,48 84,54 68,60" fill="#FACC15" stroke="#1E1B18" strokeWidth="3" strokeLinejoin="round" />
          <circle cx="58" cy="48" r="3" fill="#1E1B18" />
          <line x1="42" y1="72" x2="40" y2="84" stroke="#1E1B18" strokeWidth="3" strokeLinecap="round" />
          <line x1="54" y1="72" x2="56" y2="84" stroke="#1E1B18" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case 'fish':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <polygon points="70,50 90,32 90,68" fill="#FB923C" stroke="#1E1B18" strokeWidth="3.5" strokeLinejoin="round" />
          <ellipse cx="46" cy="50" rx="26" ry="18" fill="#FDBA74" stroke="#1E1B18" strokeWidth="3.5" />
          <circle cx="32" cy="46" r="3.5" fill="#1E1B18" />
          <path d="M 46 38 Q 52 50 46 62" fill="none" stroke="#1E1B18" strokeWidth="3" />
        </svg>
      );

    case 'owl':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <ellipse cx="50" cy="56" rx="26" ry="30" fill="#A16207" stroke="#1E1B18" strokeWidth="3.5" />
          <ellipse cx="50" cy="64" rx="16" ry="16" fill="#FDE68A" stroke="#1E1B18" strokeWidth="2.5" />
          <circle cx="39" cy="42" r="10" fill="#FFFFFF" stroke="#1E1B18" strokeWidth="3" />
          <circle cx="61" cy="42" r="10" fill="#FFFFFF" stroke="#1E1B18" strokeWidth="3" />
          {variant === 'sleeping' ? (
            <>
              <path d="M 33 43 Q 39 48 45 43" fill="none" stroke="#1E1B18" strokeWidth="3" strokeLinecap="round" />
              <path d="M 55 43 Q 61 48 67 43" fill="none" stroke="#1E1B18" strokeWidth="3" strokeLinecap="round" />
              <text x="74" y="24" fontSize="14" fontWeight="bold" fill="#1E1B18">Zzz</text>
            </>
          ) : (
            <>
              <circle cx="39" cy="42" r="4.5" fill="#1E1B18" />
              <circle cx="61" cy="42" r="4.5" fill="#1E1B18" />
            </>
          )}
          <polygon points="46,50 54,50 50,58" fill="#F97316" stroke="#1E1B18" strokeWidth="2.5" />
        </svg>
      );

    case 'frog':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <circle cx="35" cy="36" r="10" fill="#4ADE80" stroke="#1E1B18" strokeWidth="3.5" />
          <circle cx="65" cy="36" r="10" fill="#4ADE80" stroke="#1E1B18" strokeWidth="3.5" />
          <ellipse cx="50" cy="58" rx="28" ry="20" fill="#4ADE80" stroke="#1E1B18" strokeWidth="3.5" />
          <circle cx="35" cy="36" r="4" fill="#1E1B18" />
          <circle cx="65" cy="36" r="4" fill="#1E1B18" />
          <path d="M 36 60 Q 50 70 64 60" fill="none" stroke="#1E1B18" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case 'whale':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <path d="M 16 58 C 16 32, 74 32, 76 58 C 76 74, 24 76, 16 58 Z" fill="#3B82F6" stroke="#1E1B18" strokeWidth="3.5" />
          <path d="M 74 56 L 90 42 L 88 64 Z" fill="#3B82F6" stroke="#1E1B18" strokeWidth="3.5" strokeLinejoin="round" />
          <circle cx="32" cy="52" r="3.5" fill="#1E1B18" />
          <path d="M 42 32 Q 36 18 30 22 M 44 32 Q 50 18 56 22" fill="none" stroke="#60A5FA" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case 'flower_wilted':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <path d="M 50 92 Q 52 64 38 48" fill="none" stroke="#65A30D" strokeWidth="5" strokeLinecap="round" />
          <ellipse cx="56" cy="74" rx="10" ry="5" fill="#84CC16" stroke="#1E1B18" strokeWidth="2.5" />
          <ellipse cx="32" cy="54" rx="10" ry="7" fill="#F472B6" stroke="#1E1B18" strokeWidth="3" transform="rotate(-25 32 54)" />
          <circle cx="36" cy="48" r="8" fill="#FACC15" stroke="#1E1B18" strokeWidth="3" />
        </svg>
      );

    case 'flower_bloom':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <line x1="50" y1="48" x2="50" y2="92" stroke="#16A34A" strokeWidth="5" strokeLinecap="round" />
          <ellipse cx="38" cy="72" rx="11" ry="6" fill="#4ADE80" stroke="#1E1B18" strokeWidth="2.5" transform="rotate(-20 38 72)" />
          <ellipse cx="62" cy="72" rx="11" ry="6" fill="#4ADE80" stroke="#1E1B18" strokeWidth="2.5" transform="rotate(20 62 72)" />
          {[0, 60, 120, 180, 240, 300].map((deg) => (
            <ellipse
              key={deg}
              cx="50"
              cy="28"
              rx="10"
              ry="14"
              fill="#F472B6"
              stroke="#1E1B18"
              strokeWidth="3"
              transform={`rotate(${deg} 50 44)`}
            />
          ))}
          <circle cx="50" cy="44" r="12" fill="#FACC15" stroke="#1E1B18" strokeWidth="3.5" />
          <circle cx="46" cy="42" r="2" fill="#1E1B18" />
          <circle cx="54" cy="42" r="2" fill="#1E1B18" />
          <path d="M 46 47 Q 50 51 54 47" fill="none" stroke="#1E1B18" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'sun':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <line
              key={deg}
              x1="50"
              y1="10"
              x2="50"
              y2="20"
              stroke="#F59E0B"
              strokeWidth="5"
              strokeLinecap="round"
              transform={`rotate(${deg} 50 50)`}
            />
          ))}
          <circle cx="50" cy="50" r="22" fill="#FDE047" stroke="#1E1B18" strokeWidth="3.5" />
          <circle cx="43" cy="46" r="2.5" fill="#1E1B18" />
          <circle cx="57" cy="46" r="2.5" fill="#1E1B18" />
          <path d="M 43 55 Q 50 61 57 55" fill="none" stroke="#1E1B18" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 'cloud':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <path
            d="M 26 68 Q 14 68 14 55 Q 14 43 26 42 Q 30 26 48 26 Q 64 26 68 40 Q 84 40 84 55 Q 84 68 70 68 Z"
            fill="#E0F2FE"
            stroke="#1E1B18"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'rain_cloud':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <path
            d="M 24 58 Q 12 58 12 45 Q 12 33 25 32 Q 30 16 48 16 Q 65 16 69 30 Q 85 30 85 45 Q 85 58 70 58 Z"
            fill="#94A3B8"
            stroke="#1E1B18"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <line x1="32" y1="68" x2="28" y2="82" stroke="#3B82F6" strokeWidth="4" strokeLinecap="round" />
          <line x1="50" y1="68" x2="46" y2="82" stroke="#3B82F6" strokeWidth="4" strokeLinecap="round" />
          <line x1="68" y1="68" x2="64" y2="82" stroke="#3B82F6" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );

    case 'watering_can':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <path d="M 60 40 C 78 36 82 64 62 66" fill="none" stroke="#1E1B18" strokeWidth="4.5" />
          <rect x="30" y="40" width="34" height="34" rx="5" fill="#38BDF8" stroke="#1E1B18" strokeWidth="3.5" />
          <path d="M 30 56 L 10 40 L 14 34 L 30 48" fill="#38BDF8" stroke="#1E1B18" strokeWidth="3.5" strokeLinejoin="round" />
        </svg>
      );

    case 'fridge':
      return variant === 'open' ? (
        <svg width={s} height={s} viewBox="0 0 100 100">
          {/* Open fridge interior */}
          <rect x="20" y="10" width="44" height="80" rx="5" fill="#E0F2FE" stroke="#1E1B18" strokeWidth="3.5" />
          <line x1="20" y1="36" x2="64" y2="36" stroke="#1E1B18" strokeWidth="3" />
          <line x1="22" y1="60" x2="62" y2="60" stroke="#94A3B8" strokeWidth="2.5" />
          {/* Swung-open door */}
          <polygon points="64,10 88,18 88,84 64,90" fill="#F8FAFC" stroke="#1E1B18" strokeWidth="3.5" strokeLinejoin="round" />
          <line x1="82" y1="45" x2="82" y2="62" stroke="#1E1B18" strokeWidth="3" strokeLinecap="round" />
        </svg>
      ) : (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <rect x="24" y="10" width="52" height="80" rx="6" fill="#F1F5F9" stroke="#1E1B18" strokeWidth="3.5" />
          <line x1="24" y1="38" x2="76" y2="38" stroke="#1E1B18" strokeWidth="3.5" />
          <line x1="66" y1="20" x2="66" y2="30" stroke="#1E1B18" strokeWidth="4" strokeLinecap="round" />
          <line x1="66" y1="46" x2="66" y2="62" stroke="#1E1B18" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );

    case 'pizza_slice':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <path d="M 18 24 Q 50 10 82 24 L 50 86 Z" fill="#FDE047" stroke="#1E1B18" strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M 16 24 Q 50 8 84 24" fill="none" stroke="#EA580C" strokeWidth="10" strokeLinecap="round" />
          <path d="M 16 24 Q 50 8 84 24" fill="none" stroke="#1E1B18" strokeWidth="3" strokeLinecap="round" />
          <circle cx="44" cy="40" r="6" fill="#DC2626" stroke="#1E1B18" strokeWidth="2" />
          <circle cx="58" cy="48" r="5.5" fill="#DC2626" stroke="#1E1B18" strokeWidth="2" />
          <circle cx="48" cy="62" r="5" fill="#DC2626" stroke="#1E1B18" strokeWidth="2" />
        </svg>
      );

    case 'racer':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <circle cx="50" cy="24" r="11" fill="#FDE68A" stroke="#1E1B18" strokeWidth="3" />
          <rect x="38" y="36" width="24" height="28" rx="6" fill={color || '#60A5FA'} stroke="#1E1B18" strokeWidth="3.5" />
          <path d="M 38 42 L 22 52 M 62 42 L 78 36" stroke="#1E1B18" strokeWidth="4" strokeLinecap="round" />
          <path d="M 44 64 L 34 86 M 56 64 L 68 84" stroke="#1E1B18" strokeWidth="4.5" strokeLinecap="round" />
        </svg>
      );

    case 'trophy':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <path d="M 26 24 L 74 24 L 66 56 Q 50 68 34 56 Z" fill="#FACC15" stroke="#1E1B18" strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M 26 28 Q 14 30 18 44 Q 22 52 32 50" fill="none" stroke="#1E1B18" strokeWidth="3.5" />
          <path d="M 74 28 Q 86 30 82 44 Q 78 52 68 50" fill="none" stroke="#1E1B18" strokeWidth="3.5" />
          <rect x="45" y="60" width="10" height="16" fill="#FACC15" stroke="#1E1B18" strokeWidth="3" />
          <rect x="32" y="76" width="36" height="10" rx="3" fill="#92400E" stroke="#1E1B18" strokeWidth="3.5" />
        </svg>
      );

    case 'apple':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <path d="M 50 28 C 30 22 20 42 26 64 C 31 82 44 86 50 82 C 56 86 69 82 74 64 C 80 42 70 22 50 28 Z" fill="#EF4444" stroke="#1E1B18" strokeWidth="3.5" />
          <line x1="50" y1="28" x2="52" y2="14" stroke="#78350F" strokeWidth="4" strokeLinecap="round" />
          {variant !== 'odd' && (
            <ellipse cx="62" cy="18" rx="9" ry="5" fill="#4ADE80" stroke="#1E1B18" strokeWidth="2.5" transform="rotate(-20 62 18)" />
          )}
        </svg>
      );

    case 'banana':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <path d="M 22 72 Q 52 84 78 28 Q 82 22 74 20 Q 52 62 20 64 Z" fill="#FDE047" stroke="#1E1B18" strokeWidth="3.5" strokeLinejoin="round" />
        </svg>
      );

    case 'watermelon':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <path d="M 16 40 Q 50 92 84 40 Z" fill="#22C55E" stroke="#1E1B18" strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M 22 40 Q 50 82 78 40 Z" fill="#EF4444" stroke="#1E1B18" strokeWidth="2.5" strokeLinejoin="round" />
          {variant !== 'odd' && (
            <>
              <circle cx="40" cy="52" r="2.6" fill="#1E1B18" />
              <circle cx="50" cy="58" r="2.6" fill="#1E1B18" />
              <circle cx="60" cy="52" r="2.6" fill="#1E1B18" />
            </>
          )}
        </svg>
      );

    case 'strawberry':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <path d="M 28 34 Q 50 24 72 34 Q 72 72 50 84 Q 28 72 28 34 Z" fill="#EF4444" stroke="#1E1B18" strokeWidth="3.5" />
          <path d="M 34 30 L 50 18 L 66 30 L 50 36 Z" fill="#4ADE80" stroke="#1E1B18" strokeWidth="3" strokeLinejoin="round" />
          <circle cx="42" cy="48" r="2" fill="#FEF08A" />
          <circle cx="56" cy="48" r="2" fill="#FEF08A" />
          <circle cx="50" cy="64" r="2" fill="#FEF08A" />
        </svg>
      );

    case 'cherry':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <path d="M 32 58 Q 44 26 52 16 Q 60 32 68 58" fill="none" stroke="#16A34A" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="32" cy="66" r="14" fill="#DC2626" stroke="#1E1B18" strokeWidth="3.5" />
          <circle cx="68" cy="66" r="14" fill="#DC2626" stroke="#1E1B18" strokeWidth="3.5" />
          <circle cx="28" cy="61" r="3" fill="#FCA5A5" />
          <circle cx="64" cy="61" r="3" fill="#FCA5A5" />
        </svg>
      );

    case 'orange':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <circle cx="50" cy="54" r="26" fill="#FB923C" stroke="#1E1B18" strokeWidth="3.5" />
          <ellipse cx="58" cy="24" rx="8" ry="4" fill="#4ADE80" stroke="#1E1B18" strokeWidth="2.5" transform="rotate(-20 58 24)" />
        </svg>
      );

    case 'lemon':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <ellipse cx="50" cy="52" rx="28" ry="20" fill="#FDE047" stroke="#1E1B18" strokeWidth="3.5" />
        </svg>
      );

    case 'carrot':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <path d="M 60 22 L 76 12 M 64 26 L 84 22 M 62 30 L 80 34" stroke="#22C55E" strokeWidth="4" strokeLinecap="round" />
          <path d="M 66 30 L 22 80 L 48 48 Z" fill="#F97316" stroke="#1E1B18" strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M 52 24 Q 68 24 68 40 L 22 82 Z" fill="#F97316" stroke="#1E1B18" strokeWidth="3.5" strokeLinejoin="round" />
        </svg>
      );

    case 'bone':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <path
            d="M 26 42 A 8 8 0 1 1 26 58 L 74 58 A 8 8 0 1 1 74 42 Z"
            fill="#FEF3C7"
            stroke="#1E1B18"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <circle cx="22" cy="40" r="8" fill="#FEF3C7" stroke="#1E1B18" strokeWidth="3" />
          <circle cx="22" cy="60" r="8" fill="#FEF3C7" stroke="#1E1B18" strokeWidth="3" />
          <circle cx="78" cy="40" r="8" fill="#FEF3C7" stroke="#1E1B18" strokeWidth="3" />
          <circle cx="78" cy="60" r="8" fill="#FEF3C7" stroke="#1E1B18" strokeWidth="3" />
          <rect x="24" y="43" width="52" height="14" fill="#FEF3C7" />
        </svg>
      );

    case 'cheese':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <polygon points="18,68 82,68 74,30 18,48" fill="#FACC15" stroke="#1E1B18" strokeWidth="3.5" strokeLinejoin="round" />
          <circle cx="38" cy="56" r="5" fill="#CA8A04" />
          <circle cx="58" cy="50" r="4" fill="#CA8A04" />
          <circle cx="68" cy="60" r="3" fill="#CA8A04" />
        </svg>
      );

    case 'key':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <circle cx="30" cy="50" r="14" fill="#FACC15" stroke="#1E1B18" strokeWidth="3.5" />
          <circle cx="30" cy="50" r="5" fill="#FFFDF7" stroke="#1E1B18" strokeWidth="2.5" />
          <path d="M 44 47 L 84 47 L 84 60 L 76 60 L 76 53 L 68 53 L 68 60 L 60 60 L 60 53 L 44 53 Z" fill="#FACC15" stroke="#1E1B18" strokeWidth="3.5" strokeLinejoin="round" />
        </svg>
      );

    case 'chest':
      return variant === 'open' ? (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <rect x="18" y="46" width="64" height="38" rx="4" fill="#B45309" stroke="#1E1B18" strokeWidth="3.5" />
          <path d="M 18 46 L 24 20 L 76 20 L 82 46 Z" fill="#92400E" stroke="#1E1B18" strokeWidth="3.5" />
          <circle cx="40" cy="44" r="7" fill="#FACC15" stroke="#1E1B18" strokeWidth="2" />
          <circle cx="52" cy="42" r="8" fill="#FACC15" stroke="#1E1B18" strokeWidth="2" />
          <circle cx="62" cy="45" r="7" fill="#FACC15" stroke="#1E1B18" strokeWidth="2" />
        </svg>
      ) : (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <path d="M 18 42 Q 50 18 82 42 L 82 82 L 18 82 Z" fill="#B45309" stroke="#1E1B18" strokeWidth="3.5" strokeLinejoin="round" />
          <line x1="18" y1="46" x2="82" y2="46" stroke="#1E1B18" strokeWidth="3.5" />
          <rect x="44" y="42" width="12" height="14" rx="2" fill="#FACC15" stroke="#1E1B18" strokeWidth="3" />
        </svg>
      );

    case 'egg':
      return variant === 'hatched' ? (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <circle cx="50" cy="44" r="18" fill="#FDE047" stroke="#1E1B18" strokeWidth="3.5" />
          <circle cx="44" cy="41" r="2.5" fill="#1E1B18" />
          <circle cx="56" cy="41" r="2.5" fill="#1E1B18" />
          <polygon points="47,46 53,46 50,51" fill="#F97316" stroke="#1E1B18" strokeWidth="2" />
          <path d="M 26 58 L 36 52 L 46 60 L 56 52 L 66 60 L 74 56 Q 72 86 50 86 Q 28 86 26 58 Z" fill="#FFFDF7" stroke="#1E1B18" strokeWidth="3.5" strokeLinejoin="round" />
        </svg>
      ) : (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <path d="M 50 14 C 72 14 78 52 74 70 C 70 84 60 88 50 88 C 40 88 30 84 26 70 C 22 52 28 14 50 14 Z" fill="#FEF3C7" stroke="#1E1B18" strokeWidth="3.5" />
          {variant === 'cracked1' && (
            <polyline points="42,36 50,44 45,52 54,60" fill="none" stroke="#1E1B18" strokeWidth="3" strokeLinecap="round" />
          )}
          {variant === 'cracked2' && (
            <>
              <polyline points="40,34 50,44 43,54 55,64" fill="none" stroke="#1E1B18" strokeWidth="3.5" strokeLinecap="round" />
              <polyline points="50,44 62,48 58,56" fill="none" stroke="#1E1B18" strokeWidth="3" strokeLinecap="round" />
            </>
          )}
        </svg>
      );

    case 'candle':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <rect x="38" y="38" width="24" height="50" rx="3" fill="#FDA4AF" stroke="#1E1B18" strokeWidth="3.5" />
          <line x1="50" y1="38" x2="50" y2="28" stroke="#1E1B18" strokeWidth="3" />
          {variant === 'lit' && (
            <path d="M 50 8 Q 60 20 50 28 Q 40 20 50 8 Z" fill="#FACC15" stroke="#EA580C" strokeWidth="2.5" />
          )}
        </svg>
      );

    case 'bulb_on':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <circle cx="50" cy="42" r="24" fill="#FDE047" stroke="#1E1B18" strokeWidth="3.5" />
          <rect x="40" y="65" width="20" height="16" rx="3" fill="#94A3B8" stroke="#1E1B18" strokeWidth="3" />
          <line x1="16" y1="42" x2="22" y2="42" stroke="#F59E0B" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="78" y1="42" x2="84" y2="42" stroke="#F59E0B" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="50" y1="8" x2="50" y2="14" stroke="#F59E0B" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );

    case 'bulb_off':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <circle cx="50" cy="42" r="24" fill="#E2E8F0" stroke="#1E1B18" strokeWidth="3.5" />
          <rect x="40" y="65" width="20" height="16" rx="3" fill="#94A3B8" stroke="#1E1B18" strokeWidth="3" />
          <path d="M 44 46 L 50 38 L 56 46" fill="none" stroke="#64748B" strokeWidth="2.5" />
        </svg>
      );

    case 'ice_cube':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <rect x="20" y="20" width="60" height="60" rx="10" fill="#BAE6FD" stroke="#1E1B18" strokeWidth="3.5" />
          <path d="M 32 34 L 46 28 M 32 44 L 38 40" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );

    case 'snowman':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <circle cx="50" cy="68" r="20" fill="#FFFFFF" stroke="#1E1B18" strokeWidth="3.5" />
          <circle cx="50" cy="38" r="14" fill="#FFFFFF" stroke="#1E1B18" strokeWidth="3.5" />
          <circle cx="45" cy="35" r="2.2" fill="#1E1B18" />
          <circle cx="55" cy="35" r="2.2" fill="#1E1B18" />
          <polygon points="50,39 62,42 50,43" fill="#F97316" stroke="#1E1B18" strokeWidth="1.5" />
          <rect x="38" y="16" width="24" height="10" fill="#1E1B18" />
          <line x1="33" y1="26" x2="67" y2="26" stroke="#1E1B18" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );

    case 'fire':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <path d="M 50 14 Q 82 44 72 74 Q 60 88 50 88 Q 40 88 28 74 Q 18 44 50 14 Z" fill="#F97316" stroke="#1E1B18" strokeWidth="3.5" />
          <path d="M 50 40 Q 64 58 58 76 Q 50 84 42 76 Q 36 58 50 40 Z" fill="#FDE047" stroke="#1E1B18" strokeWidth="2.5" />
        </svg>
      );

    case 'umbrella':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <path d="M 14 52 C 16 20 84 20 86 52 Z" fill="#A855F7" stroke="#1E1B18" strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M 50 52 L 50 78 Q 50 88 60 86" fill="none" stroke="#1E1B18" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );

    case 'hat':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <rect x="28" y="24" width="44" height="42" rx="4" fill="#334155" stroke="#1E1B18" strokeWidth="3.5" />
          <rect x="28" y="54" width="44" height="10" fill="#EF4444" stroke="#1E1B18" strokeWidth="2.5" />
          <ellipse cx="50" cy="68" rx="36" ry="8" fill="#334155" stroke="#1E1B18" strokeWidth="3.5" />
        </svg>
      );

    case 'glasses':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <rect x="14" y="38" width="28" height="22" rx="6" fill="#1E1B18" stroke="#1E1B18" strokeWidth="3.5" />
          <rect x="58" y="38" width="28" height="22" rx="6" fill="#1E1B18" stroke="#1E1B18" strokeWidth="3.5" />
          <line x1="42" y1="46" x2="58" y2="46" stroke="#1E1B18" strokeWidth="4" />
          <line x1="20" y1="43" x2="28" y2="54" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
          <line x1="64" y1="43" x2="72" y2="54" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case 'book':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <rect x="22" y="18" width="56" height="66" rx="5" fill="#60A5FA" stroke="#1E1B18" strokeWidth="3.5" />
          <line x1="32" y1="18" x2="32" y2="84" stroke="#1E1B18" strokeWidth="3" />
          <rect x="42" y="30" width="26" height="12" rx="2" fill="#FFFDF7" stroke="#1E1B18" strokeWidth="2.5" />
        </svg>
      );

    case 'pencil':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <g transform="rotate(-35 50 50)">
            <rect x="22" y="42" width="52" height="16" fill="#FACC15" stroke="#1E1B18" strokeWidth="3.5" />
            <rect x="74" y="42" width="12" height="16" rx="3" fill="#FDA4AF" stroke="#1E1B18" strokeWidth="3.5" />
            <polygon points="22,42 8,50 22,58" fill="#FDE68A" stroke="#1E1B18" strokeWidth="3.5" />
          </g>
        </svg>
      );

    case 'scissors':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <line x1="34" y1="62" x2="76" y2="24" stroke="#94A3B8" strokeWidth="6" strokeLinecap="round" />
          <line x1="34" y1="38" x2="76" y2="76" stroke="#94A3B8" strokeWidth="6" strokeLinecap="round" />
          <circle cx="28" cy="34" r="10" fill="none" stroke="#EF4444" strokeWidth="5" />
          <circle cx="28" cy="66" r="10" fill="none" stroke="#EF4444" strokeWidth="5" />
        </svg>
      );

    case 'rock':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <path d="M 18 72 L 24 38 L 48 26 L 76 38 L 84 72 Z" fill="#94A3B8" stroke="#1E1B18" strokeWidth="3.5" strokeLinejoin="round" />
        </svg>
      );

    case 'tree':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <rect x="42" y="58" width="16" height="30" fill="#92400E" stroke="#1E1B18" strokeWidth="3.5" />
          <circle cx="50" cy="40" r="26" fill="#22C55E" stroke="#1E1B18" strokeWidth="3.5" />
          <circle cx="34" cy="48" r="16" fill="#4ADE80" stroke="#1E1B18" strokeWidth="3" />
          <circle cx="66" cy="48" r="16" fill="#4ADE80" stroke="#1E1B18" strokeWidth="3" />
        </svg>
      );

    case 'leaf':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <path d="M 24 72 Q 20 28 74 24 Q 76 74 24 72 Z" fill="#4ADE80" stroke="#1E1B18" strokeWidth="3.5" />
          <path d="M 18 78 Q 44 52 66 32" fill="none" stroke={variant === 'odd' ? '#FACC15' : '#1E1B18'} strokeWidth={variant === 'odd' ? '5' : '3'} strokeLinecap="round" />
        </svg>
      );

    case 'mushroom':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <rect x="40" y="54" width="20" height="30" rx="5" fill="#FEF3C7" stroke="#1E1B18" strokeWidth="3.5" />
          <path d="M 18 56 C 18 22, 82 22, 82 56 Z" fill="#EF4444" stroke="#1E1B18" strokeWidth="3.5" strokeLinejoin="round" />
          <circle cx="38" cy="42" r="5" fill="#FFFFFF" />
          <circle cx="56" cy="36" r="6" fill="#FFFFFF" />
          <circle cx="66" cy="46" r="4" fill="#FFFFFF" />
        </svg>
      );

    case 'star':
      if (variant === 'odd') {
        return (
          <svg width={s} height={s} viewBox="0 0 100 100">
            <polygon
              points="50,10 60,34 86,34 66,50 74,76 50,62 26,76 34,50 14,34 40,34"
              fill={color || '#FACC15'}
              stroke="#1E1B18"
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
            <polygon
              points="50,12 58,34 80,28 66,48 84,64 60,64 50,88 40,64 16,64 34,48 20,28 42,34"
              fill={color || '#FACC15'}
              stroke="#1E1B18"
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
          </svg>
        );
      }
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <polygon
            points="50,12 61,38 88,38 66,55 74,82 50,66 26,82 34,55 12,38 39,38"
            fill={color || '#FACC15'}
            stroke="#1E1B18"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'moon':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <path d="M 62 18 A 34 34 0 1 0 80 72 A 26 26 0 1 1 62 18 Z" fill="#FDE047" stroke="#1E1B18" strokeWidth="3.5" strokeLinejoin="round" />
        </svg>
      );

    case 'rocket':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <path d="M 50 12 Q 70 34 66 68 L 34 68 Q 30 34 50 12 Z" fill="#F1F5F9" stroke="#1E1B18" strokeWidth="3.5" />
          <circle cx="50" cy="44" r="9" fill="#38BDF8" stroke="#1E1B18" strokeWidth="3" />
          <polygon points="34,56 20,72 34,68" fill="#EF4444" stroke="#1E1B18" strokeWidth="3" />
          <polygon points="66,56 80,72 66,68" fill="#EF4444" stroke="#1E1B18" strokeWidth="3" />
          <polygon points="42,68 58,68 50,88" fill="#F97316" stroke="#1E1B18" strokeWidth="2.5" />
        </svg>
      );

    case 'car':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <path d="M 22 52 L 32 34 L 68 34 L 78 52 Z" fill="#93C5FD" stroke="#1E1B18" strokeWidth="3.5" strokeLinejoin="round" />
          <rect x="14" y="52" width="72" height="22" rx="6" fill="#EF4444" stroke="#1E1B18" strokeWidth="3.5" />
          <circle cx="30" cy="74" r="9" fill="#334155" stroke="#1E1B18" strokeWidth="3" />
          <circle cx="70" cy="74" r="9" fill="#334155" stroke="#1E1B18" strokeWidth="3" />
        </svg>
      );

    case 'bus':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <rect x="14" y="30" width="72" height="42" rx="6" fill="#FACC15" stroke="#1E1B18" strokeWidth="3.5" />
          <rect x="22" y="38" width="16" height="14" fill="#BAE6FD" stroke="#1E1B18" strokeWidth="2.5" />
          <rect x="44" y="38" width="16" height="14" fill="#BAE6FD" stroke="#1E1B18" strokeWidth="2.5" />
          <rect x="66" y="38" width="14" height="14" fill="#BAE6FD" stroke="#1E1B18" strokeWidth="2.5" />
          <circle cx="30" cy="74" r="8" fill="#1E1B18" />
          <circle cx="70" cy="74" r="8" fill="#1E1B18" />
        </svg>
      );

    case 'bike':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <circle cx="26" cy="66" r="14" fill="none" stroke="#1E1B18" strokeWidth="4" />
          <circle cx="74" cy="66" r="14" fill="none" stroke="#1E1B18" strokeWidth="4" />
          <polyline points="26,66 46,44 68,44 74,66 48,66 46,44" fill="none" stroke="#3B82F6" strokeWidth="4" strokeLinejoin="round" />
        </svg>
      );

    case 'boat':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <polygon points="48,18 48,58 76,58" fill="#F472B6" stroke="#1E1B18" strokeWidth="3" strokeLinejoin="round" />
          <polygon points="16,62 84,62 72,82 28,82" fill="#92400E" stroke="#1E1B18" strokeWidth="3.5" strokeLinejoin="round" />
        </svg>
      );

    case 'house':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <polygon points="16,48 50,18 84,48" fill="#EF4444" stroke="#1E1B18" strokeWidth="3.5" strokeLinejoin="round" />
          <rect x="24" y="48" width="52" height="38" fill="#FEF3C7" stroke="#1E1B18" strokeWidth="3.5" />
          <rect x="43" y="60" width="14" height="26" fill="#92400E" stroke="#1E1B18" strokeWidth="3" />
        </svg>
      );

    case 'box':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <rect x="20" y="30" width="60" height="50" rx="4" fill="#D97706" stroke="#1E1B18" strokeWidth="3.5" />
          <line x1="20" y1="46" x2="80" y2="46" stroke="#1E1B18" strokeWidth="3" />
          <rect x="44" y="30" width="12" height="16" fill="#FDE68A" stroke="#1E1B18" strokeWidth="2.5" />
        </svg>
      );

    case 'gift':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <rect x="22" y="36" width="56" height="48" rx="4" fill="#F472B6" stroke="#1E1B18" strokeWidth="3.5" />
          <rect x="44" y="36" width="12" height="48" fill="#FACC15" stroke="#1E1B18" strokeWidth="2.5" />
          <rect x="22" y="54" width="56" height="12" fill="#FACC15" stroke="#1E1B18" strokeWidth="2.5" />
          <circle cx="42" cy="28" r="8" fill="none" stroke="#FACC15" strokeWidth="5" />
          <circle cx="58" cy="28" r="8" fill="none" stroke="#FACC15" strokeWidth="5" />
        </svg>
      );

    case 'balloon':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <ellipse cx="50" cy="40" rx="22" ry="26" fill={color || '#EF4444'} stroke="#1E1B18" strokeWidth="3.5" />
          <path d="M 50 66 Q 44 78 52 90" fill="none" stroke="#1E1B18" strokeWidth="2.5" />
          <ellipse cx="42" cy="30" rx="4" ry="7" fill="#FFFFFF" opacity="0.55" />
        </svg>
      );

    case 'coin':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="28" fill="#FACC15" stroke="#1E1B18" strokeWidth="3.5" />
          <circle cx="50" cy="50" r="21" fill="none" stroke="#CA8A04" strokeWidth="2.5" />
          <text x="50" y="57" textAnchor="middle" fontSize="22" fontWeight="bold" fill="#1E1B18">
            {text || '$'}
          </text>
        </svg>
      );

    case 'diamond':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <polygon points="30,24 70,24 86,44 50,84 14,44" fill="#38BDF8" stroke="#1E1B18" strokeWidth="3.5" strokeLinejoin="round" />
          <line x1="14" y1="44" x2="86" y2="44" stroke="#1E1B18" strokeWidth="2.5" />
        </svg>
      );

    case 'crown':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <polygon points="16,70 16,32 36,50 50,24 64,50 84,32 84,70" fill="#FACC15" stroke="#1E1B18" strokeWidth="3.5" strokeLinejoin="round" />
          <circle cx="50" cy="54" r="5" fill="#EF4444" stroke="#1E1B18" strokeWidth="2" />
        </svg>
      );

    case 'shoe':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <path d="M 22 42 L 48 42 L 62 56 L 82 60 Q 86 76 72 76 L 20 76 Z" fill="#3B82F6" stroke="#1E1B18" strokeWidth="3.5" strokeLinejoin="round" />
          <rect x="20" y="70" width="64" height="8" rx="3" fill="#FFFFFF" stroke="#1E1B18" strokeWidth="2.5" />
        </svg>
      );

    case 'sock':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <path d="M 38 20 L 58 20 L 58 58 L 74 68 Q 78 82 62 82 L 38 70 Z" fill="#F472B6" stroke="#1E1B18" strokeWidth="3.5" strokeLinejoin="round" />
          <line x1="38" y1="32" x2="58" y2="32" stroke="#FFFFFF" strokeWidth="4" />
        </svg>
      );

    case 'cake':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <rect x="20" y="46" width="60" height="36" rx="5" fill="#FDE68A" stroke="#1E1B18" strokeWidth="3.5" />
          <path d="M 20 46 Q 35 60 50 48 Q 65 60 80 46 Z" fill="#F472B6" stroke="#1E1B18" strokeWidth="3" />
          <rect x="46" y="26" width="8" height="20" fill="#60A5FA" stroke="#1E1B18" strokeWidth="2.5" />
          <circle cx="50" cy="20" r="5" fill="#FACC15" stroke="#EA580C" strokeWidth="2" />
        </svg>
      );

    case 'cookie':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="28" fill="#D97706" stroke="#1E1B18" strokeWidth="3.5" />
          <circle cx="38" cy="40" r="4" fill="#451A03" />
          <circle cx="60" cy="42" r="4" fill="#451A03" />
          <circle cx="46" cy="60" r="4.5" fill="#451A03" />
          <circle cx="62" cy="60" r="3.5" fill="#451A03" />
        </svg>
      );

    case 'donut':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="28" fill="#FDBA74" stroke="#1E1B18" strokeWidth="3.5" />
          <circle cx="50" cy="50" r="24" fill={variant === 'odd' ? '#4ADE80' : '#F472B6'} stroke="#1E1B18" strokeWidth="2.5" />
          <circle cx="50" cy="50" r="10" fill="#FFFDF7" stroke="#1E1B18" strokeWidth="3" />
        </svg>
      );

    case 'milk':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <polygon points="32,34 50,16 68,34" fill="#FFFFFF" stroke="#1E1B18" strokeWidth="3.5" strokeLinejoin="round" />
          <rect x="32" y="34" width="36" height="52" fill="#E0F2FE" stroke="#1E1B18" strokeWidth="3.5" />
          <rect x="32" y="52" width="36" height="16" fill="#60A5FA" stroke="#1E1B18" strokeWidth="2.5" />
        </svg>
      );

    case 'coffee':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <path d="M 66 44 Q 82 44 82 58 Q 82 70 66 70" fill="none" stroke="#1E1B18" strokeWidth="4" />
          <path d="M 28 38 L 68 38 L 62 82 L 34 82 Z" fill="#92400E" stroke="#1E1B18" strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M 38 24 Q 44 16 38 10 M 54 24 Q 60 16 54 10" fill="none" stroke="#94A3B8" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case 'cup_empty':
    case 'cup_water':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <polygon points="28,32 72,32 64,82 36,82" fill={art === 'cup_water' ? '#BAE6FD' : '#FFFDF7'} stroke="#1E1B18" strokeWidth="3.5" strokeLinejoin="round" />
        </svg>
      );

    case 'shape_triangle':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <polygon points="50,18 82,78 18,78" fill="#4ADE80" stroke="#1E1B18" strokeWidth="3.5" strokeLinejoin="round" />
        </svg>
      );

    case 'shape_square':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <rect x="20" y="20" width="60" height="60" rx="4" fill="#60A5FA" stroke="#1E1B18" strokeWidth="3.5" />
        </svg>
      );

    case 'shape_pentagon':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <polygon points="50,16 82,40 70,78 30,78 18,40" fill="#FACC15" stroke="#1E1B18" strokeWidth="3.5" strokeLinejoin="round" />
        </svg>
      );

    case 'shape_hexagon':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <polygon points="50,16 80,34 80,66 50,84 20,66 20,34" fill="#A78BFA" stroke="#1E1B18" strokeWidth="3.5" strokeLinejoin="round" />
        </svg>
      );

    case 'seed':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <path d="M 50 26 Q 68 54 50 76 Q 32 54 50 26 Z" fill="#92400E" stroke="#1E1B18" strokeWidth="3.5" />
        </svg>
      );

    case 'sprout':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <line x1="50" y1="82" x2="50" y2="42" stroke="#16A34A" strokeWidth="4.5" strokeLinecap="round" />
          <ellipse cx="38" cy="42" rx="12" ry="7" fill="#4ADE80" stroke="#1E1B18" strokeWidth="3" transform="rotate(-25 38 42)" />
          <ellipse cx="62" cy="42" rx="12" ry="7" fill="#4ADE80" stroke="#1E1B18" strokeWidth="3" transform="rotate(25 62 42)" />
        </svg>
      );

    case 'bud':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <line x1="50" y1="84" x2="50" y2="46" stroke="#16A34A" strokeWidth="4.5" strokeLinecap="round" />
          <ellipse cx="50" cy="36" rx="13" ry="18" fill="#F472B6" stroke="#1E1B18" strokeWidth="3.5" />
        </svg>
      );

    case 'butterfly':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <ellipse cx="32" cy="40" rx="16" ry="14" fill="#A855F7" stroke="#1E1B18" strokeWidth="3" />
          <ellipse cx="68" cy="40" rx="16" ry="14" fill="#A855F7" stroke="#1E1B18" strokeWidth="3" />
          <ellipse cx="35" cy="60" rx="12" ry="10" fill="#F472B6" stroke="#1E1B18" strokeWidth="3" />
          <ellipse cx="65" cy="60" rx="12" ry="10" fill="#F472B6" stroke="#1E1B18" strokeWidth="3" />
          <rect x="46" y="28" width="8" height="44" rx="4" fill="#1E1B18" />
        </svg>
      );

    case 'spider':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <circle cx="50" cy="52" r="14" fill="#1E1B18" />
          <path d="M 36 46 L 16 32 M 36 52 L 14 52 M 36 58 L 16 70 M 40 62 L 24 82" stroke="#1E1B18" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M 64 46 L 84 32 M 64 52 L 86 52 M 64 58 L 84 70 M 60 62 L 76 82" stroke="#1E1B18" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="45" cy="48" r="2.2" fill="#FFFFFF" />
          <circle cx="55" cy="48" r="2.2" fill="#FFFFFF" />
        </svg>
      );

    case 'bee':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <ellipse cx="42" cy="32" rx="10" ry="14" fill="#E0F2FE" stroke="#1E1B18" strokeWidth="2.5" />
          <ellipse cx="58" cy="32" rx="10" ry="14" fill="#E0F2FE" stroke="#1E1B18" strokeWidth="2.5" />
          <ellipse cx="50" cy="56" rx="22" ry="16" fill="#FACC15" stroke="#1E1B18" strokeWidth="3.5" />
          <line x1="44" y1="41" x2="44" y2="71" stroke="#1E1B18" strokeWidth="4" />
          <line x1="56" y1="41" x2="56" y2="71" stroke="#1E1B18" strokeWidth="4" />
        </svg>
      );

    case 'feather':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <path d="M 24 76 Q 36 28 76 20 Q 68 64 24 76 Z" fill="#BAE6FD" stroke="#1E1B18" strokeWidth="3.5" />
          <line x1="20" y1="80" x2="74" y2="22" stroke="#1E1B18" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case 'hammer':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <rect x="44" y="42" width="12" height="44" rx="3" fill="#B45309" stroke="#1E1B18" strokeWidth="3.5" />
          <rect x="22" y="20" width="56" height="22" rx="4" fill="#94A3B8" stroke="#1E1B18" strokeWidth="3.5" />
        </svg>
      );

    case 'magnet':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <path d="M 28 24 L 28 56 A 22 22 0 0 0 72 56 L 72 24 L 58 24 L 58 56 A 8 8 0 0 1 42 56 L 42 24 Z" fill="#EF4444" stroke="#1E1B18" strokeWidth="3.5" strokeLinejoin="round" />
          <rect x="28" y="24" width="14" height="12" fill="#E2E8F0" stroke="#1E1B18" strokeWidth="2.5" />
          <rect x="58" y="24" width="14" height="12" fill="#E2E8F0" stroke="#1E1B18" strokeWidth="2.5" />
        </svg>
      );

    case 'battery':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <rect x="42" y="14" width="16" height="8" rx="2" fill="#94A3B8" stroke="#1E1B18" strokeWidth="2.5" />
          <rect x="30" y="22" width="40" height="62" rx="6" fill="#4ADE80" stroke="#1E1B18" strokeWidth="3.5" />
          <text x="50" y="58" textAnchor="middle" fontSize="22" fontWeight="bold" fill="#1E1B18">+</text>
        </svg>
      );

    case 'football':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="28" fill="#FFFFFF" stroke="#1E1B18" strokeWidth="3.5" />
          <polygon points="50,36 62,46 57,60 43,60 38,46" fill="#1E1B18" />
        </svg>
      );

    case 'basketball':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="28" fill="#F97316" stroke="#1E1B18" strokeWidth="3.5" />
          <line x1="22" y1="50" x2="78" y2="50" stroke="#1E1B18" strokeWidth="3" />
          <line x1="50" y1="22" x2="50" y2="78" stroke="#1E1B18" strokeWidth="3" />
        </svg>
      );

    case 'word_tile':
      return (
        <div
          className="px-4 py-2.5 rounded-xl bg-white border-[3px] border-[#1E1B18] shadow-[0_3px_0_#1E1B18] font-display font-bold text-lg whitespace-nowrap"
          style={{ color: color || '#1E1B18' }}
        >
          {text || 'WORD'}
        </div>
      );

    case 'number_tile':
      return (
        <div className="w-16 h-16 rounded-2xl bg-[#FEF08A] border-[3px] border-[#1E1B18] shadow-[0_3px_0_#1E1B18] flex items-center justify-center font-display font-bold text-2xl text-[#1E1B18]">
          {text || '?'}
        </div>
      );

    case 'door':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <rect x="24" y="10" width="52" height="82" rx="6" fill={color || '#B45309'} stroke="#1E1B18" strokeWidth="3.5" />
          <rect x="32" y="18" width="36" height="28" rx="3" fill={variant === 'open' ? '#FEF08A' : '#D97706'} stroke="#1E1B18" strokeWidth="2.5" />
          <rect x="32" y="54" width="36" height="28" rx="3" fill="#92400E" stroke="#1E1B18" strokeWidth="2.5" />
          <circle cx="64" cy="52" r="4.5" fill="#FDE047" stroke="#1E1B18" strokeWidth="2.2" />
          {variant === 'clue' && (
            <polygon points="50,24 55,34 45,34" fill="#4ADE80" stroke="#1E1B18" strokeWidth="2" />
          )}
        </svg>
      );

    case 'magnifying_glass':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <line x1="60" y1="60" x2="86" y2="86" stroke="#78350F" strokeWidth="10" strokeLinecap="round" />
          <line x1="60" y1="60" x2="86" y2="86" stroke="#1E1B18" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="42" cy="42" r="26" fill="#E0F2FE" fillOpacity="0.7" stroke="#1E1B18" strokeWidth="4" />
          <path d="M 28 32 Q 36 22 48 26" fill="none" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );

    case 'bottle':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <rect x="40" y="12" width="20" height="10" rx="2" fill="#2563EB" stroke="#1E1B18" strokeWidth="3" />
          <path d="M 38 22 L 30 38 L 30 82 Q 30 90 38 90 L 62 90 Q 70 90 70 82 L 70 38 L 62 22 Z" fill="#BAE6FD" stroke="#1E1B18" strokeWidth="3.5" strokeLinejoin="round" />
          <rect x="33" y="48" width="34" height="36" rx="4" fill="#38BDF8" fillOpacity="0.7" />
          <line x1="39" y1="40" x2="39" y2="74" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case 'pillow':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <path d="M 14 26 Q 50 18 86 26 Q 92 50 86 74 Q 50 82 14 74 Q 8 50 14 26 Z" fill={color || '#C4B5FD'} stroke="#1E1B18" strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M 28 38 Q 50 48 72 38" fill="none" stroke="#7C3AED" strokeWidth="2.5" strokeLinecap="round" opacity="0.5" />
          <path d="M 26 62 Q 50 56 74 62" fill="none" stroke="#7C3AED" strokeWidth="2.5" strokeLinecap="round" opacity="0.5" />
        </svg>
      );

    case 'alarm_clock':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <circle cx="24" cy="24" r="12" fill="#FDE047" stroke="#1E1B18" strokeWidth="3.2" />
          <circle cx="76" cy="24" r="12" fill="#FDE047" stroke="#1E1B18" strokeWidth="3.2" />
          <line x1="28" y1="80" x2="18" y2="92" stroke="#1E1B18" strokeWidth="5" strokeLinecap="round" />
          <line x1="72" y1="80" x2="82" y2="92" stroke="#1E1B18" strokeWidth="5" strokeLinecap="round" />
          <circle cx="50" cy="54" r="32" fill="#EF4444" stroke="#1E1B18" strokeWidth="3.5" />
          <circle cx="50" cy="54" r="24" fill="#FFFFFF" stroke="#1E1B18" strokeWidth="2.5" />
          <line x1="50" y1="54" x2="50" y2="38" stroke="#1E1B18" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="50" y1="54" x2="62" y2="54" stroke="#1E1B18" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="50" cy="54" r="3" fill="#EF4444" />
          {variant === 'ring' && (
            <g stroke="#FACC15" strokeWidth="3" strokeLinecap="round">
              <path d="M 8 18 Q 10 10 18 8" fill="none" />
              <path d="M 92 18 Q 90 10 82 8" fill="none" />
            </g>
          )}
        </svg>
      );

    case 'fireplace':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <rect x="10" y="18" width="80" height="72" rx="6" fill="#B91C1C" stroke="#1E1B18" strokeWidth="3.5" />
          <rect x="6" y="14" width="88" height="10" rx="3" fill="#78350F" stroke="#1E1B18" strokeWidth="3" />
          <path d="M 26 90 L 26 52 Q 50 32 74 52 L 74 90 Z" fill="#1E1B18" />
          {variant === 'lit' && (
            <path d="M 50 46 Q 68 62 60 86 Q 50 92 40 86 Q 32 62 50 46 Z" fill="#F97316" stroke="#FDE047" strokeWidth="2.5" />
          )}
          <rect x="30" y="76" width="40" height="10" rx="4" fill="#92400E" stroke="#1E1B18" strokeWidth="2.2" />
        </svg>
      );

    case 'log':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <rect x="14" y="38" width="70" height="24" rx="10" fill="#92400E" stroke="#1E1B18" strokeWidth="3.5" />
          <ellipse cx="80" cy="50" rx="9" ry="12" fill="#D97706" stroke="#1E1B18" strokeWidth="3" />
          <path d="M 26 48 Q 44 42 62 50" fill="none" stroke="#78350F" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 'match':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <line x1="20" y1="80" x2="66" y2="34" stroke="#D97706" strokeWidth="8" strokeLinecap="round" />
          <line x1="20" y1="80" x2="66" y2="34" stroke="#1E1B18" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="72" cy="28" r="10" fill="#EF4444" stroke="#1E1B18" strokeWidth="3" />
          <path d="M 72 10 Q 82 20 72 28 Q 62 20 72 10 Z" fill="#FDE047" stroke="#F97316" strokeWidth="2" />
        </svg>
      );

    case 'stool':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <line x1="30" y1="42" x2="22" y2="86" stroke="#78350F" strokeWidth="7" strokeLinecap="round" />
          <line x1="70" y1="42" x2="78" y2="86" stroke="#78350F" strokeWidth="7" strokeLinecap="round" />
          <line x1="50" y1="44" x2="50" y2="86" stroke="#92400E" strokeWidth="6" strokeLinecap="round" />
          <rect x="16" y="28" width="68" height="16" rx="6" fill="#D97706" stroke="#1E1B18" strokeWidth="3.5" />
        </svg>
      );

    case 'gate':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <rect x="14" y="24" width="72" height="60" rx="4" fill={variant === 'open' ? '#DCFCE7' : '#A16207'} fillOpacity={variant === 'open' ? 0.45 : 1} stroke="#1E1B18" strokeWidth="3.5" />
          {variant !== 'open' && (
            <g stroke="#1E1B18" strokeWidth="3">
              <line x1="32" y1="24" x2="32" y2="84" />
              <line x1="50" y1="24" x2="50" y2="84" />
              <line x1="68" y1="24" x2="68" y2="84" />
              <line x1="14" y1="54" x2="86" y2="54" />
              <circle cx="76" cy="54" r="5" fill="#FDE047" />
            </g>
          )}
        </svg>
      );

    case 'tap':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <path d="M 18 38 L 62 38 Q 76 38 76 52 L 76 60 L 62 60 L 62 50 L 18 50 Z" fill="#94A3B8" stroke="#1E1B18" strokeWidth="3.5" strokeLinejoin="round" />
          <rect x="34" y="22" width="12" height="16" fill="#64748B" stroke="#1E1B18" strokeWidth="3" />
          <rect x="24" y="16" width="32" height="8" rx="3" fill={variant === 'off' ? '#4ADE80' : '#EF4444'} stroke="#1E1B18" strokeWidth="3" />
          {variant !== 'off' && (
            <path d="M 69 62 Q 74 78 69 88 Q 64 78 69 62 Z" fill="#38BDF8" stroke="#0284C7" strokeWidth="2" />
          )}
        </svg>
      );

    case 'curtain':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <line x1="8" y1="14" x2="92" y2="14" stroke="#78350F" strokeWidth="6" strokeLinecap="round" />
          <rect x="14" y="16" width={variant === 'closed' ? 72 : 24} height="74" rx="4" fill={color || '#EC4899'} stroke="#1E1B18" strokeWidth="3.2" />
          {variant !== 'closed' && (
            <rect x="62" y="16" width="24" height="74" rx="4" fill={color || '#EC4899'} stroke="#1E1B18" strokeWidth="3.2" />
          )}
          <line x1="34" y1="18" x2="34" y2="88" stroke="#BE185D" strokeWidth="2" opacity="0.5" />
          <line x1="66" y1="18" x2="66" y2="88" stroke="#BE185D" strokeWidth="2" opacity="0.5" />
        </svg>
      );

    case 'bush':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <path d="M 16 74 Q 8 52 26 42 Q 36 20 58 30 Q 80 22 84 48 Q 96 62 82 76 Z" fill="#22C55E" stroke="#1E1B18" strokeWidth="3.5" strokeLinejoin="round" />
          <circle cx="36" cy="56" r="4" fill="#EF4444" />
          <circle cx="62" cy="48" r="4" fill="#EF4444" />
          <circle cx="70" cy="64" r="4" fill="#EF4444" />
        </svg>
      );

    case 'bridge_plank':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <rect x="10" y="34" width="80" height="32" rx="6" fill={color || '#D97706'} stroke="#1E1B18" strokeWidth="3.5" />
          <line x1="20" y1="45" x2="80" y2="45" stroke="#92400E" strokeWidth="2.5" />
          <line x1="20" y1="55" x2="80" y2="55" stroke="#92400E" strokeWidth="2.5" />
          <circle cx="18" cy="50" r="2.8" fill="#1E1B18" />
          <circle cx="82" cy="50" r="2.8" fill="#1E1B18" />
        </svg>
      );

    case 'diary':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <rect x="18" y="14" width="64" height="72" rx="7" fill={color || '#F472B6'} stroke="#1E1B18" strokeWidth="3.5" />
          <rect x="18" y="14" width="12" height="72" rx="3" fill="#DB2777" stroke="#1E1B18" strokeWidth="3" />
          <rect x="40" y="28" width="30" height="18" rx="3" fill="#FFFDF7" stroke="#1E1B18" strokeWidth="2.5" />
          <rect x="68" y="46" width="18" height="12" rx="3" fill="#FDE047" stroke="#1E1B18" strokeWidth="2.5" />
        </svg>
      );

    case 'photo':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <rect x="16" y="18" width="68" height="64" rx="5" fill="#FFFFFF" stroke="#1E1B18" strokeWidth="3.5" />
          <rect x="24" y="26" width="52" height="38" fill="#BAE6FD" stroke="#1E1B18" strokeWidth="2.2" />
          <circle cx="62" cy="36" r="6" fill="#FDE047" />
          <polygon points="24,64 42,44 58,64" fill="#4ADE80" />
          <polygon points="46,64 62,48 76,64" fill="#22C55E" />
        </svg>
      );

    case 'bag':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <path d="M 36 28 Q 50 10 64 28" fill="none" stroke="#1E1B18" strokeWidth="5" strokeLinecap="round" />
          <rect x="18" y="28" width="64" height="58" rx="14" fill={color || '#F97316'} stroke="#1E1B18" strokeWidth="3.5" />
          <rect x="28" y="54" width="44" height="22" rx="6" fill="#FB923C" stroke="#1E1B18" strokeWidth="2.5" />
          <rect x="44" y="42" width="12" height="8" rx="2" fill="#FDE047" stroke="#1E1B18" strokeWidth="2" />
        </svg>
      );

    case 'lid':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <circle cx="50" cy="28" r="8" fill="#CBD5E1" stroke="#1E1B18" strokeWidth="3" />
          <path d="M 10 64 Q 50 20 90 64 Z" fill="#E0F2FE" fillOpacity="0.8" stroke="#1E1B18" strokeWidth="3.5" strokeLinejoin="round" />
          <line x1="8" y1="64" x2="92" y2="64" stroke="#1E1B18" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );

    case 'fishing_line':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <line x1="14" y1="84" x2="72" y2="20" stroke="#78350F" strokeWidth="6" strokeLinecap="round" />
          <path d="M 72 20 Q 86 42 66 52 Q 48 60 66 74 Q 78 82 64 88" fill="none" stroke="#1E1B18" strokeWidth="3" strokeLinecap="round" strokeDasharray={variant === 'fixed' ? '0' : '4 3'} />
          <path d="M 64 82 Q 64 94 74 88" fill="none" stroke="#475569" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );

    case 'oxygen_tank':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <rect x="44" y="12" width="12" height="12" rx="2" fill="#64748B" stroke="#1E1B18" strokeWidth="3" />
          <rect x="30" y="24" width="40" height="62" rx="18" fill="#38BDF8" stroke="#1E1B18" strokeWidth="3.5" />
          <text x="50" y="62" textAnchor="middle" fontSize="20" fontWeight="bold" fill="#FFFFFF" stroke="#1E1B18" strokeWidth="1">O2</text>
        </svg>
      );

    case 'robot':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <line x1="50" y1="10" x2="50" y2="22" stroke="#1E1B18" strokeWidth="3.5" />
          <circle cx="50" cy="10" r="5" fill={variant === 'fixed' ? '#4ADE80' : '#EF4444'} stroke="#1E1B18" strokeWidth="2.5" />
          <rect x="24" y="22" width="52" height="34" rx="8" fill="#CBD5E1" stroke="#1E1B18" strokeWidth="3.5" />
          <circle cx="39" cy="37" r="6" fill={variant === 'fixed' ? '#4ADE80' : '#FFFFFF'} stroke="#1E1B18" strokeWidth="2.5" />
          <circle cx="61" cy="37" r="6" fill={variant === 'fixed' ? '#4ADE80' : '#FFFFFF'} stroke="#1E1B18" strokeWidth="2.5" />
          <rect x="38" y="48" width="24" height="4" rx="2" fill="#1E1B18" />
          <rect x="28" y="58" width="44" height="30" rx="6" fill="#94A3B8" stroke="#1E1B18" strokeWidth="3.5" />
          <rect x="42" y="66" width="16" height="14" rx="3" fill={variant === 'fixed' ? '#FDE047' : '#1E1B18'} stroke="#1E1B18" strokeWidth="2" />
        </svg>
      );

    case 'phone':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <rect x="22" y="34" width="56" height="46" rx="10" fill={color || '#EF4444'} stroke="#1E1B18" strokeWidth="3.5" />
          <path d="M 16 32 Q 50 10 84 32 L 76 42 Q 50 26 24 42 Z" fill="#B91C1C" stroke="#1E1B18" strokeWidth="3.5" strokeLinejoin="round" />
          <circle cx="50" cy="58" r="14" fill="#FFFDF7" stroke="#1E1B18" strokeWidth="2.5" />
          <circle cx="50" cy="58" r="5" fill="#1E1B18" />
        </svg>
      );

    case 'cable':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <path d="M 18 76 Q 36 30 56 62 Q 72 82 82 32" fill="none" stroke="#1E1B18" strokeWidth="6" strokeLinecap="round" />
          <rect x="74" y="16" width="16" height="16" rx="3" fill="#FDE047" stroke="#1E1B18" strokeWidth="3" />
          <rect x="10" y="72" width="16" height="14" rx="3" fill="#64748B" stroke="#1E1B18" strokeWidth="3" />
        </svg>
      );

    case 'ring':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <circle cx="50" cy="60" r="24" fill="none" stroke="#F59E0B" strokeWidth="9" />
          <circle cx="50" cy="60" r="24" fill="none" stroke="#1E1B18" strokeWidth="2.5" />
          <polygon points="50,14 66,28 50,42 34,28" fill="#38BDF8" stroke="#1E1B18" strokeWidth="3" strokeLinejoin="round" />
        </svg>
      );

    case 'penguin':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <ellipse cx="50" cy="56" rx="28" ry="34" fill="#1E293B" stroke="#1E1B18" strokeWidth="3.5" />
          <ellipse cx="50" cy="60" rx="18" ry="26" fill="#FFFFFF" />
          <circle cx="42" cy="40" r="4" fill="#1E1B18" />
          <circle cx="58" cy="40" r="4" fill="#1E1B18" />
          <polygon points="50,44 43,52 57,52" fill="#F97316" stroke="#1E1B18" strokeWidth="2" />
          <ellipse cx="38" cy="88" rx="9" ry="5" fill="#F97316" stroke="#1E1B18" strokeWidth="2.5" />
          <ellipse cx="62" cy="88" rx="9" ry="5" fill="#F97316" stroke="#1E1B18" strokeWidth="2.5" />
        </svg>
      );

    case 'tv':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <line x1="36" y1="12" x2="50" y2="28" stroke="#1E1B18" strokeWidth="3" strokeLinecap="round" />
          <line x1="64" y1="12" x2="50" y2="28" stroke="#1E1B18" strokeWidth="3" strokeLinecap="round" />
          <rect x="12" y="28" width="76" height="54" rx="8" fill="#475569" stroke="#1E1B18" strokeWidth="3.5" />
          <rect x="20" y="36" width="52" height="38" rx="4" fill={variant === 'on' ? '#38BDF8' : '#0F172A'} stroke="#1E1B18" strokeWidth="2.5" />
          <circle cx="79" cy="46" r="4" fill="#FDE047" />
          <circle cx="79" cy="60" r="4" fill="#94A3B8" />
        </svg>
      );

    case 'giant':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <circle cx="50" cy="48" r="34" fill="#FDE68A" stroke="#1E1B18" strokeWidth="3.5" />
          <path d="M 22 36 Q 50 10 78 36" fill="#92400E" stroke="#1E1B18" strokeWidth="3" />
          {variant === 'awake' ? (
            <>
              <circle cx="37" cy="46" r="4.5" fill="#1E1B18" />
              <circle cx="63" cy="46" r="4.5" fill="#1E1B18" />
              <path d="M 38 64 Q 50 74 62 64" fill="none" stroke="#1E1B18" strokeWidth="3.5" strokeLinecap="round" />
            </>
          ) : (
            <>
              <path d="M 30 48 Q 37 54 44 48" fill="none" stroke="#1E1B18" strokeWidth="3.5" strokeLinecap="round" />
              <path d="M 56 48 Q 63 54 70 48" fill="none" stroke="#1E1B18" strokeWidth="3.5" strokeLinecap="round" />
              <text x="68" y="24" fontSize="16" fontWeight="bold" fill="#1E1B18">Zzz</text>
            </>
          )}
        </svg>
      );

    case 'spaceship':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <path d="M 50 10 Q 72 34 72 68 L 28 68 Q 28 34 50 10 Z" fill="#E2E8F0" stroke="#1E1B18" strokeWidth="3.5" strokeLinejoin="round" />
          <polygon points="28,52 14,76 28,68" fill="#EF4444" stroke="#1E1B18" strokeWidth="3" strokeLinejoin="round" />
          <polygon points="72,52 86,76 72,68" fill="#EF4444" stroke="#1E1B18" strokeWidth="3" strokeLinejoin="round" />
          <circle cx="50" cy="42" r="10" fill={variant === 'fixed' ? '#4ADE80' : '#38BDF8'} stroke="#1E1B18" strokeWidth="3" />
          <path d="M 38 68 L 50 92 L 62 68 Z" fill="#F97316" stroke="#1E1B18" strokeWidth="2.5" />
        </svg>
      );

    case 'train':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <rect x="20" y="28" width="60" height="44" rx="8" fill="#2563EB" stroke="#1E1B18" strokeWidth="3.5" />
          <rect x="28" y="36" width="44" height="20" rx="3" fill="#BAE6FD" stroke="#1E1B18" strokeWidth="2.5" />
          <circle cx="34" cy="64" r="5" fill="#FDE047" stroke="#1E1B18" strokeWidth="2" />
          <circle cx="66" cy="64" r="5" fill="#FDE047" stroke="#1E1B18" strokeWidth="2" />
          <circle cx="32" cy="78" r="8" fill="#475569" stroke="#1E1B18" strokeWidth="3" />
          <circle cx="68" cy="78" r="8" fill="#475569" stroke="#1E1B18" strokeWidth="3" />
        </svg>
      );

    case 'brake_lever':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <rect x="24" y="68" width="52" height="16" rx="5" fill="#64748B" stroke="#1E1B18" strokeWidth="3.5" />
          <line x1="50" y1="68" x2={variant === 'pulled' ? 76 : 36} y2="26" stroke="#1E1B18" strokeWidth="7" strokeLinecap="round" />
          <circle cx={variant === 'pulled' ? 76 : 36} cy="24" r="12" fill="#EF4444" stroke="#1E1B18" strokeWidth="3.2" />
        </svg>
      );

    case 'vase_piece':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <polygon points="24,22 76,22 68,78 32,78" fill={color || '#93C5FD'} stroke="#1E1B18" strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M 38 44 Q 50 56 62 44" fill="none" stroke="#1D4ED8" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case 'rake':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <line x1="22" y1="84" x2="68" y2="28" stroke="#92400E" strokeWidth="7" strokeLinecap="round" />
          <path d="M 52 14 L 86 42" stroke="#475569" strokeWidth="6" strokeLinecap="round" />
          <line x1="58" y1="20" x2="50" y2="30" stroke="#1E1B18" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="68" y1="28" x2="60" y2="38" stroke="#1E1B18" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="78" y1="36" x2="70" y2="46" stroke="#1E1B18" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );

    case 'suitcase':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <path d="M 36 28 L 36 18 Q 50 14 64 18 L 64 28" fill="none" stroke="#1E1B18" strokeWidth="4.5" />
          <rect x="14" y="28" width="72" height="54" rx="10" fill={color || '#0EA5E9'} stroke="#1E1B18" strokeWidth="3.5" />
          <rect x="30" y="28" width="8" height="54" fill="#FDE047" stroke="#1E1B18" strokeWidth="2.5" />
          <rect x="62" y="28" width="8" height="54" fill="#FDE047" stroke="#1E1B18" strokeWidth="2.5" />
        </svg>
      );

    case 'passport':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <rect x="24" y="14" width="52" height="72" rx="6" fill="#1D4ED8" stroke="#1E1B18" strokeWidth="3.5" />
          <circle cx="50" cy="44" r="14" fill="none" stroke="#FDE047" strokeWidth="2.5" />
          <ellipse cx="50" cy="44" rx="7" ry="14" fill="none" stroke="#FDE047" strokeWidth="2" />
          <line x1="36" y1="44" x2="64" y2="44" stroke="#FDE047" strokeWidth="2" />
          <line x1="36" y1="68" x2="64" y2="68" stroke="#FDE047" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case 'bookshelf':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <rect x="14" y="10" width="72" height="80" rx="4" fill="#78350F" stroke="#1E1B18" strokeWidth="3.5" />
          <rect x="20" y="18" width="60" height="28" fill="#451A03" />
          <rect x="20" y="54" width="60" height="28" fill="#451A03" />
          <rect x="24" y="22" width="12" height="24" fill="#EF4444" stroke="#1E1B18" strokeWidth="2" />
          <rect x="38" y="24" width="12" height="22" fill="#3B82F6" stroke="#1E1B18" strokeWidth="2" />
          <rect x="52" y="20" width="12" height="26" fill="#22C55E" stroke="#1E1B18" strokeWidth="2" />
          <rect x="26" y="58" width="14" height="24" fill="#FDE047" stroke="#1E1B18" strokeWidth="2" />
          <rect x="44" y="56" width="14" height="26" fill="#A855F7" stroke="#1E1B18" strokeWidth="2" />
        </svg>
      );

    case 'shelter':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <polygon points="50,14 10,46 90,46" fill="#EF4444" stroke="#1E1B18" strokeWidth="3.5" strokeLinejoin="round" />
          <line x1="20" y1="46" x2="20" y2="88" stroke="#78350F" strokeWidth="7" />
          <line x1="80" y1="46" x2="80" y2="88" stroke="#78350F" strokeWidth="7" />
          <rect x="16" y="84" width="68" height="6" rx="2" fill="#92400E" />
        </svg>
      );

    case 'jewellery_box':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <rect x="16" y="42" width="68" height="42" rx="8" fill="#EC4899" stroke="#1E1B18" strokeWidth="3.5" />
          <path d="M 14 42 Q 50 20 86 42 Z" fill="#F472B6" stroke="#1E1B18" strokeWidth="3.5" />
          <rect x="44" y="38" width="12" height="12" rx="2" fill="#FDE047" stroke="#1E1B18" strokeWidth="2.5" />
        </svg>
      );

    case 'footprint':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <ellipse cx="50" cy="60" rx="18" ry="15" fill={color || '#78350F'} stroke="#1E1B18" strokeWidth="2.5" />
          <circle cx="30" cy="38" r="7" fill={color || '#78350F'} stroke="#1E1B18" strokeWidth="2" />
          <circle cx="44" cy="28" r="7" fill={color || '#78350F'} stroke="#1E1B18" strokeWidth="2" />
          <circle cx="58" cy="28" r="7" fill={color || '#78350F'} stroke="#1E1B18" strokeWidth="2" />
          <circle cx="70" cy="39" r="7" fill={color || '#78350F'} stroke="#1E1B18" strokeWidth="2" />
        </svg>
      );

    case 'boy':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <circle cx="50" cy="38" r="22" fill="#FDE68A" stroke="#1E1B18" strokeWidth="3.5" />
          <path d="M 28 32 Q 50 8 72 32" fill="#451A03" stroke="#1E1B18" strokeWidth="3" />
          <circle cx="42" cy="38" r="3" fill="#1E1B18" />
          <circle cx="58" cy="38" r="3" fill="#1E1B18" />
          <path d="M 42 49 Q 50 55 58 49" fill="none" stroke="#1E1B18" strokeWidth="2.5" strokeLinecap="round" />
          <rect x="30" y="60" width="40" height="28" rx="10" fill={color || '#3B82F6'} stroke="#1E1B18" strokeWidth="3.5" />
          {variant === 'icing' && <circle cx="64" cy="72" r="7" fill="#FFFFFF" stroke="#EC4899" strokeWidth="2.5" />}
        </svg>
      );

    case 'girl':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <circle cx="28" cy="34" r="10" fill="#78350F" stroke="#1E1B18" strokeWidth="2.5" />
          <circle cx="72" cy="34" r="10" fill="#78350F" stroke="#1E1B18" strokeWidth="2.5" />
          <circle cx="50" cy="38" r="22" fill="#FDE68A" stroke="#1E1B18" strokeWidth="3.5" />
          <path d="M 28 32 Q 50 10 72 32" fill="#78350F" stroke="#1E1B18" strokeWidth="3" />
          <circle cx="42" cy="38" r="3" fill="#1E1B18" />
          <circle cx="58" cy="38" r="3" fill="#1E1B18" />
          <path d="M 42 49 Q 50 55 58 49" fill="none" stroke="#1E1B18" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M 28 88 L 38 60 L 62 60 L 72 88 Z" fill={color || '#EC4899'} stroke="#1E1B18" strokeWidth="3.5" strokeLinejoin="round" />
          {variant === 'icing' && <circle cx="34" cy="74" r="7" fill="#FFFFFF" stroke="#EC4899" strokeWidth="2.5" />}
        </svg>
      );

    case 'chef':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <path d="M 28 34 Q 20 14 40 16 Q 50 4 60 16 Q 80 14 72 34 Z" fill="#FFFFFF" stroke="#1E1B18" strokeWidth="3" />
          <circle cx="50" cy="46" r="18" fill="#FDE68A" stroke="#1E1B18" strokeWidth="3" />
          <circle cx="43" cy="45" r="2.8" fill="#1E1B18" />
          <circle cx="57" cy="45" r="2.8" fill="#1E1B18" />
          <path d="M 42 54 Q 50 58 58 54" fill="none" stroke="#1E1B18" strokeWidth="2.5" strokeLinecap="round" />
          <rect x="30" y="64" width="40" height="24" rx="8" fill="#FFFFFF" stroke="#1E1B18" strokeWidth="3" />
        </svg>
      );

    case 'puzzle_piece':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <path d="M 20 28 H 42 Q 42 14 50 14 Q 58 14 58 28 H 80 V 48 Q 92 48 92 56 Q 92 64 80 64 V 84 H 20 Z" fill={color || '#FACC15'} stroke="#1E1B18" strokeWidth="3.5" strokeLinejoin="round" />
        </svg>
      );

    case 'picture_frame':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <rect x="14" y="14" width="72" height="72" rx="6" fill="#B45309" stroke="#1E1B18" strokeWidth="3.5" />
          <rect x="24" y="24" width="52" height="52" fill={variant === 'missing' ? '#E2E8F0' : '#BAE6FD'} stroke="#1E1B18" strokeWidth="2.5" />
          {variant === 'missing' && (
            <text x="50" y="57" textAnchor="middle" fontSize="26" fontWeight="bold" fill="#64748B">?</text>
          )}
        </svg>
      );

    case 'weight':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <circle cx="50" cy="24" r="10" fill="none" stroke="#1E1B18" strokeWidth="5" />
          <path d="M 24 34 H 76 L 84 82 H 16 Z" fill="#334155" stroke="#1E1B18" strokeWidth="3.5" strokeLinejoin="round" />
          <text x="50" y="66" textAnchor="middle" fontSize="18" fontWeight="bold" fill="#FFFFFF">10kg</text>
        </svg>
      );

    case 'map_scroll':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <rect x="16" y="22" width="68" height="56" rx="8" fill="#FEF3C7" stroke="#1E1B18" strokeWidth="3.5" />
          <path d="M 28 60 Q 46 36 68 48" fill="none" stroke="#92400E" strokeWidth="3" strokeDasharray="5 4" />
          <text x="68" y="54" textAnchor="middle" fontSize="20" fontWeight="bold" fill="#DC2626">X</text>
        </svg>
      );

    case 'painting':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <rect x="14" y="16" width="72" height="68" rx="4" fill="#FDE047" stroke="#1E1B18" strokeWidth="3.5" />
          <rect x="24" y="26" width="52" height="48" fill="#FFFDF7" stroke="#1E1B18" strokeWidth="2.5" />
          <circle cx={variant === 'real' ? 38 : 62} cy="40" r="7" fill="#F59E0B" />
          <polygon points="24,74 44,50 60,74" fill="#3B82F6" />
          {variant === 'fake' && (
            <line x1="26" y1="28" x2="74" y2="72" stroke="#EF4444" strokeWidth="2.5" strokeDasharray="3 3" />
          )}
        </svg>
      );

    case 'safe_box':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <rect x="16" y="18" width="68" height="64" rx="8" fill="#64748B" stroke="#1E1B18" strokeWidth="3.5" />
          <rect x="24" y="26" width="52" height="48" rx="4" fill="#94A3B8" stroke="#1E1B18" strokeWidth="2.5" />
          <circle cx="50" cy="50" r="14" fill="#E2E8F0" stroke="#1E1B18" strokeWidth="3" />
          <line x1="50" y1="36" x2="50" y2="50" stroke="#1E1B18" strokeWidth="3" />
        </svg>
      );

    case 'plank_gap':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <rect x="8" y="34" width="84" height="32" rx="6" fill="#E0F2FE" stroke="#0284C7" strokeWidth="3" strokeDasharray="6 4" />
          <text x="50" y="56" textAnchor="middle" fontSize="14" fontWeight="bold" fill="#0369A1">GAP</text>
        </svg>
      );

    case 'river':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <rect x="10" y="18" width="80" height="64" rx="14" fill="#38BDF8" stroke="#1E1B18" strokeWidth="3" />
          <path d="M 20 38 Q 36 30 50 38 T 80 38" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
          <path d="M 20 62 Q 36 54 50 62 T 80 62" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case 'bowl_water':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <path d="M 14 40 Q 14 84 50 84 Q 86 84 86 40 Z" fill="#BAE6FD" stroke="#1E1B18" strokeWidth="3.5" />
          <ellipse cx="50" cy="40" rx="36" ry="10" fill="#38BDF8" stroke="#1E1B18" strokeWidth="3" />
        </svg>
      );

    case 'icing_clue':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="22" fill="#FFFFFF" stroke="#EC4899" strokeWidth="3.5" />
        </svg>
      );

    case 'duck_toy':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <ellipse cx="50" cy="60" rx="28" ry="20" fill="#FDE047" stroke="#1E1B18" strokeWidth="3.5" />
          <circle cx="64" cy="36" r="14" fill="#FDE047" stroke="#1E1B18" strokeWidth="3.5" />
          <polygon points="76,34 90,38 76,42" fill="#F97316" stroke="#1E1B18" strokeWidth="2.5" />
          <circle cx="68" cy="33" r="2.8" fill="#1E1B18" />
        </svg>
      );

    case 'buoy':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="32" fill="#EF4444" stroke="#1E1B18" strokeWidth="3.5" />
          <circle cx="50" cy="50" r="15" fill="#FFFFFF" stroke="#1E1B18" strokeWidth="3" />
          <rect x="44" y="18" width="12" height="17" fill="#FFFFFF" />
          <rect x="44" y="65" width="12" height="17" fill="#FFFFFF" />
        </svg>
      );

    case 'clock':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="38" fill="#FFFDF7" stroke="#1E1B18" strokeWidth="4" />
          <circle cx="50" cy="50" r="32" fill="none" stroke="#CBD5E1" strokeWidth="2" />
          <line x1="50" y1="50" x2="50" y2="28" stroke="#1E1B18" strokeWidth="4" strokeLinecap="round" />
          <line x1="50" y1="50" x2="66" y2="56" stroke="#EF4444" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="50" cy="50" r="4" fill="#1E1B18" />
        </svg>
      );

    case 'shape_circle':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="36" fill={color || '#FACC15'} stroke="#1E1B18" strokeWidth="4" />
        </svg>
      );

    case 'arrow':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <path d="M 14 38 H 54 V 20 L 88 50 L 54 80 V 62 H 14 Z" fill={color || '#38BDF8'} stroke="#1E1B18" strokeWidth="3.5" strokeLinejoin="round" />
          {text && (
            <text x="44" y="57" textAnchor="middle" fontSize="22" fontWeight="bold" fill="#1E1B18">{text}</text>
          )}
        </svg>
      );

    case 'mirror':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <rect x="44" y="66" width="12" height="24" rx="4" fill="#B45309" stroke="#1E1B18" strokeWidth="3" />
          <ellipse cx="50" cy="40" rx="26" ry="30" fill="#FDE047" stroke="#1E1B18" strokeWidth="3.5" />
          <ellipse cx="50" cy="40" rx="19" ry="23" fill="#E0F2FE" stroke="#1E1B18" strokeWidth="2.5" />
          <line x1="39" y1="28" x2="49" y2="20" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="38" y1="38" x2="54" y2="25" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 'bell':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <circle cx="50" cy="18" r="6" fill="#F59E0B" stroke="#1E1B18" strokeWidth="3" />
          <path d="M 28 70 Q 28 24 50 24 Q 72 24 72 70 L 82 78 H 18 Z" fill={color || '#FACC15'} stroke="#1E1B18" strokeWidth="3.5" strokeLinejoin="round" />
          <circle cx="50" cy="82" r="8" fill="#B45309" stroke="#1E1B18" strokeWidth="3" />
        </svg>
      );

    default:
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="26" fill="#FDE047" stroke="#1E1B18" strokeWidth="3.5" />
          <text x="50" y="57" textAnchor="middle" fontSize="22" fontWeight="bold" fill="#1E1B18">?</text>
        </svg>
      );
  }
};
