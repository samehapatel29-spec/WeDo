import React from 'react';

const COLORS = ['#4DA67E', '#8D72EE', '#F07D58', '#56A0E6', '#E0AE1B', '#E86591'];

export function ConfettiBurst({ active }) {
  if (!active) return null;

  const particles = Array.from({ length: 10 }, (_, idx) => {
    const angle = (idx / 10) * Math.PI * 2 + (idx % 2 === 0 ? 0.15 : -0.1);
    const dist = 20 + (idx % 3) * 10;
    const tx = `${Math.round(Math.cos(angle) * dist)}px`;
    const ty = `${Math.round(Math.sin(angle) * dist) - 4}px`;
    const rot = `${(idx % 2 === 0 ? 1 : -1) * 140}deg`;
    return {
      key: idx,
      color: COLORS[idx % COLORS.length],
      style: { '--tx': tx, '--ty': ty, '--rot': rot },
    };
  });

  return (
    <span className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-visible">
      {particles.map((p) => (
        <span
          key={p.key}
          className="confetti-dot"
          style={{
            backgroundColor: p.color,
            ...p.style,
          }}
        />
      ))}
    </span>
  );
}
