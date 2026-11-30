"use client";

import { useMemo } from "react";

export function Confetti({ count = 36 }: { count?: number }) {
  const pieces = useMemo(() => {
    const colors = ["#d6f45f", "#ffb020", "#ff6fae", "#4f8dff", "#3ecf9a", "#ffffff"];
    return Array.from({ length: count }, (_, index) => ({
      id: index,
      left: `${Math.random() * 100}%`,
      dx: `${(Math.random() - 0.5) * 220}px`,
      delay: `${Math.random() * 0.7}s`,
      duration: `${2.1 + Math.random() * 1.8}s`,
      color: colors[index % colors.length],
      rotate: `${Math.random() * 360}deg`,
      width: `${5 + Math.random() * 6}px`,
      height: `${8 + Math.random() * 8}px`,
    }));
  }, [count]);

  return (
    <div className="pointer-events-none fixed inset-0 z-[70] overflow-hidden" aria-hidden="true">
      {pieces.map((piece) => (
        <span
          key={piece.id}
          className="confetti-piece"
          style={{
            left: piece.left,
            backgroundColor: piece.color,
            width: piece.width,
            height: piece.height,
            transform: `rotate(${piece.rotate})`,
            ["--dx" as string]: piece.dx,
            ["--delay" as string]: piece.delay,
            ["--dur" as string]: piece.duration,
          }}
        />
      ))}
    </div>
  );
}
