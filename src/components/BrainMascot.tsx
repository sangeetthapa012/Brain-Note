import React from 'react';

export type BrainMood = 'cool' | 'happy' | 'thinking' | 'oops' | 'cheering';

interface BrainMascotProps {
  mood?: BrainMood;
  size?: number;
  className?: string;
}

export const BrainMascot: React.FC<BrainMascotProps> = ({
  mood = 'cool',
  size = 156,
  className = '',
}) => {
  return (
    <div
      className={`inline-flex items-center justify-center select-none ${
        mood === 'cheering' ? 'animate-bounce' : 'animate-float-bob'
      } ${className}`}
      style={{ width: size, height: size }}
    >
      <svg
        viewBox="0 0 200 190"
        className="w-full h-full drop-shadow-[0_4px_0_rgba(30,27,24,0.2)]"
        aria-label="Brain Mascot"
      >
        {/* Little arms */}
        {mood === 'cheering' ? (
          <>
            <path d="M 38 112 Q 16 78 24 58" fill="none" stroke="#1E1B18" strokeWidth="6" strokeLinecap="round" />
            <circle cx="24" cy="56" r="7" fill="#FDA4AF" stroke="#1E1B18" strokeWidth="3.5" />
            <path d="M 162 112 Q 184 78 176 58" fill="none" stroke="#1E1B18" strokeWidth="6" strokeLinecap="round" />
            <circle cx="176" cy="56" r="7" fill="#FDA4AF" stroke="#1E1B18" strokeWidth="3.5" />
          </>
        ) : mood === 'thinking' ? (
          <>
            <path d="M 38 118 Q 20 132 32 146" fill="none" stroke="#1E1B18" strokeWidth="6" strokeLinecap="round" />
            <path d="M 162 118 Q 180 100 154 88" fill="none" stroke="#1E1B18" strokeWidth="6" strokeLinecap="round" />
            <circle cx="152" cy="88" r="6.5" fill="#FDA4AF" stroke="#1E1B18" strokeWidth="3.5" />
          </>
        ) : (
          <>
            <path d="M 36 116 Q 16 124 22 138" fill="none" stroke="#1E1B18" strokeWidth="6" strokeLinecap="round" />
            <circle cx="23" cy="140" r="6.5" fill="#FDA4AF" stroke="#1E1B18" strokeWidth="3.5" />
            <path d="M 164 116 Q 184 124 178 138" fill="none" stroke="#1E1B18" strokeWidth="6" strokeLinecap="round" />
            <circle cx="177" cy="140" r="6.5" fill="#FDA4AF" stroke="#1E1B18" strokeWidth="3.5" />
          </>
        )}

        {/* Little legs */}
        <path d="M 76 154 L 74 176" stroke="#1E1B18" strokeWidth="6" strokeLinecap="round" />
        <ellipse cx="68" cy="178" rx="12" ry="6" fill="#FB923C" stroke="#1E1B18" strokeWidth="3.5" />
        <path d="M 124 154 L 126 176" stroke="#1E1B18" strokeWidth="6" strokeLinecap="round" />
        <ellipse cx="132" cy="178" rx="12" ry="6" fill="#FB923C" stroke="#1E1B18" strokeWidth="3.5" />

        {/* Brain body blob */}
        <path
          d="M 54 148
             C 30 146, 22 124, 30 104
             C 22 88, 32 62, 52 56
             C 56 32, 82 22, 100 30
             C 118 22, 144 32, 148 56
             C 168 62, 178 88, 170 104
             C 178 124, 170 146, 146 148
             C 132 158, 114 158, 100 152
             C 86 158, 68 158, 54 148 Z"
          fill="#F9A8D4"
          stroke="#1E1B18"
          strokeWidth="5"
          strokeLinejoin="round"
        />

        {/* Brain folds / squiggles */}
        <path
          d="M 100 32 C 98 46, 104 54, 100 66"
          fill="none"
          stroke="#1E1B18"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <path
          d="M 58 54 C 70 50, 76 62, 68 70"
          fill="none"
          stroke="#DB2777"
          strokeWidth="3.5"
          strokeLinecap="round"
          opacity="0.55"
        />
        <path
          d="M 142 54 C 130 50, 124 62, 132 70"
          fill="none"
          stroke="#DB2777"
          strokeWidth="3.5"
          strokeLinecap="round"
          opacity="0.55"
        />
        <path
          d="M 42 96 C 50 90, 58 98, 50 108"
          fill="none"
          stroke="#DB2777"
          strokeWidth="3.5"
          strokeLinecap="round"
          opacity="0.55"
        />
        <path
          d="M 158 96 C 150 90, 142 98, 150 108"
          fill="none"
          stroke="#DB2777"
          strokeWidth="3.5"
          strokeLinecap="round"
          opacity="0.55"
        />

        {/* Cheeks */}
        <ellipse cx="52" cy="116" rx="9" ry="5" fill="#F472B6" opacity="0.65" />
        <ellipse cx="148" cy="116" rx="9" ry="5" fill="#F472B6" opacity="0.65" />

        {/* Cool Sunglasses (always cool on home/happy/cheering, slightly raised on oops) */}
        <g transform={mood === 'oops' ? 'translate(0, -14) rotate(-5 100 88)' : ''}>
          {/* Temple arms */}
          <line x1="40" y1="86" x2="56" y2="86" stroke="#1E1B18" strokeWidth="4.5" strokeLinecap="round" />
          <line x1="144" y1="86" x2="160" y2="86" stroke="#1E1B18" strokeWidth="4.5" strokeLinecap="round" />
          {/* Left lens */}
          <path
            d="M 52 78 L 92 78 L 88 104 Q 72 110 56 102 Z"
            fill="#1E1B18"
            stroke="#1E1B18"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          {/* Right lens */}
          <path
            d="M 108 78 L 148 78 L 144 102 Q 128 110 112 104 Z"
            fill="#1E1B18"
            stroke="#1E1B18"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          {/* Bridge */}
          <path d="M 92 82 Q 100 77 108 82" fill="none" stroke="#1E1B18" strokeWidth="4.5" strokeLinecap="round" />
          {/* Gloss reflection */}
          <line x1="60" y1="84" x2="72" y2="98" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" opacity="0.7" />
          <line x1="116" y1="84" x2="128" y2="98" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" opacity="0.7" />
        </g>

        {/* Eyes peeking under glasses when oops */}
        {mood === 'oops' && (
          <>
            <circle cx="74" cy="96" r="5" fill="#1E1B18" />
            <circle cx="126" cy="96" r="5" fill="#1E1B18" />
          </>
        )}

        {/* Mouth expressions */}
        {mood === 'oops' ? (
          <ellipse cx="100" cy="128" rx="9" ry="11" fill="#991B1B" stroke="#1E1B18" strokeWidth="3.5" />
        ) : mood === 'thinking' ? (
          <path d="M 88 128 Q 100 124 112 130" fill="none" stroke="#1E1B18" strokeWidth="4.5" strokeLinecap="round" />
        ) : mood === 'cheering' || mood === 'happy' ? (
          <>
            <path
              d="M 78 120 Q 100 144 122 120 Z"
              fill="#DC2626"
              stroke="#1E1B18"
              strokeWidth="4"
              strokeLinejoin="round"
            />
            <path d="M 90 132 Q 100 126 110 132" fill="#FDA4AF" />
          </>
        ) : (
          <path
            d="M 82 122 Q 100 138 118 122"
            fill="none"
            stroke="#1E1B18"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
        )}

        {/* Sparkle above brain when cheering */}
        {mood === 'cheering' && (
          <g fill="#FACC15" stroke="#1E1B18" strokeWidth="2">
            <polygon points="36,34 40,44 50,46 40,50 36,60 32,50 22,46 32,44" />
            <polygon points="164,34 167,42 175,44 167,47 164,55 161,47 153,44 161,42" />
          </g>
        )}
      </svg>
    </div>
  );
};
