import React from 'react';

interface ConfettiBurstProps {
  active: boolean;
}

const PIECES = Array.from({ length: 28 }).map((_, i) => {
  const colors = ['#FACC15', '#4ADE80', '#60A5FA', '#F472B6', '#FB923C', '#A78BFA'];
  return {
    id: i,
    left: `${(i * 37) % 100}%`,
    delay: `${(i % 7) * 0.08}s`,
    duration: `${1.4 + (i % 5) * 0.25}s`,
    color: colors[i % colors.length],
    size: 8 + (i % 4) * 3,
    rot: (i * 45) % 360,
  };
});

export const ConfettiBurst: React.FC<ConfettiBurstProps> = ({ active }) => {
  if (!active) return null;

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden z-50">
      <style>{`
        @keyframes confetti-fall {
          0% { transform: translateY(-10vh) rotate(0deg); opacity: 1; }
          100% { transform: translateY(105vh) rotate(540deg); opacity: 0.2; }
        }
      `}</style>
      {PIECES.map((p) => (
        <div
          key={p.id}
          style={{
            position: 'absolute',
            top: 0,
            left: p.left,
            width: p.size,
            height: p.size * 0.65,
            backgroundColor: p.color,
            border: '2px solid #1E1B18',
            borderRadius: p.id % 2 === 0 ? '999px' : '2px',
            transform: `rotate(${p.rot}deg)`,
            animation: `confetti-fall ${p.duration} ease-in ${p.delay} forwards`,
          }}
        />
      ))}
    </div>
  );
};
