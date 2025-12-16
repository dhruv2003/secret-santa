'use client';

import { useEffect, useState } from 'react';

/* ========================================
   ❄️ SNOWFALL COMPONENT
   Creates a magical snow effect in the background
   Completely non-blocking for user interactions
   ======================================== */

interface Snowflake {
  id: number;
  left: number;
  animationDuration: number;
  animationDelay: number;
  fontSize: number;
  opacity: number;
}

export default function Snowfall() {
  const [snowflakes, setSnowflakes] = useState<Snowflake[]>([]);

  useEffect(() => {
    // Generate random snowflakes
    const flakes: Snowflake[] = [];
    const numFlakes = 50; // Number of snowflakes

    for (let i = 0; i < numFlakes; i++) {
      flakes.push({
        id: i,
        left: Math.random() * 100, // Random horizontal position (%)
        animationDuration: 10 + Math.random() * 20, // 10-30 seconds to fall
        animationDelay: Math.random() * 10, // Random start delay
        fontSize: 8 + Math.random() * 16, // Size varies 8-24px
        opacity: 0.3 + Math.random() * 0.7, // Varied opacity
      });
    }

    setSnowflakes(flakes);
  }, []);

  return (
    <div className="fixed inset-0 snow-layer overflow-hidden">
      {snowflakes.map((flake) => (
        <div
          key={flake.id}
          className="absolute animate-snowfall text-white select-none"
          style={{
            left: `${flake.left}%`,
            animationDuration: `${flake.animationDuration}s`,
            animationDelay: `${flake.animationDelay}s`,
            fontSize: `${flake.fontSize}px`,
            opacity: flake.opacity,
          }}
        >
          ❄
        </div>
      ))}
    </div>
  );
}
