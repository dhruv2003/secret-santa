'use client';

import { useEffect, useState } from 'react';

/* ========================================
   ✨ TWINKLING LIGHTS COMPONENT
   Adds magical sparkles near the header
   Creates cozy Christmas atmosphere
   ======================================== */

interface Light {
  id: number;
  left: number;
  top: number;
  color: string;
  size: number;
  delay: number;
}

const LIGHT_COLORS = [
  '#ffd700', // Gold
  '#c41e3a', // Christmas Red
  '#228b22', // Christmas Green
  '#87ceeb', // Sky Blue
  '#ff69b4', // Pink
  '#ffffff', // White
];

export default function TwinklingLights() {
  const [lights, setLights] = useState<Light[]>([]);

  useEffect(() => {
    const generatedLights: Light[] = [];
    const numLights = 20;

    for (let i = 0; i < numLights; i++) {
      generatedLights.push({
        id: i,
        left: Math.random() * 100,
        top: Math.random() * 30, // Only in the top 30% of the screen
        color: LIGHT_COLORS[Math.floor(Math.random() * LIGHT_COLORS.length)],
        size: 4 + Math.random() * 8,
        delay: Math.random() * 3,
      });
    }

    setLights(generatedLights);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {lights.map((light) => (
        <div
          key={light.id}
          className="absolute rounded-full animate-twinkle"
          style={{
            left: `${light.left}%`,
            top: `${light.top}%`,
            width: `${light.size}px`,
            height: `${light.size}px`,
            backgroundColor: light.color,
            boxShadow: `0 0 ${light.size * 2}px ${light.color}`,
            animationDelay: `${light.delay}s`,
          }}
        />
      ))}
    </div>
  );
}
