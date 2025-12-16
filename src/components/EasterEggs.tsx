'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/* ========================================
   🥚 EASTER EGG COMPONENT
   Fun hidden surprises for extra delight
   Bell sound toggle, Santa winks, and more!
   ======================================== */

export default function EasterEggs() {
  const [bellActive, setBellActive] = useState(false);
  const [clickCount, setClickCount] = useState(0);
  const [showSecret, setShowSecret] = useState(false);
  const [konamiProgress, setKonamiProgress] = useState(0);

  // Konami code detection (up up down down left right left right b a)
  const konamiCode = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'KeyB', 'KeyA'];

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === konamiCode[konamiProgress]) {
        const newProgress = konamiProgress + 1;
        setKonamiProgress(newProgress);
        
        if (newProgress === konamiCode.length) {
          // Konami code complete!
          setShowSecret(true);
          setKonamiProgress(0);
          setTimeout(() => setShowSecret(false), 5000);
        }
      } else {
        setKonamiProgress(0);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [konamiProgress]);

  const handleBellClick = () => {
    setBellActive(true);
    setClickCount(prev => prev + 1);

    // Play bell sound if available (optional)
    try {
      const audio = new Audio('/bell.mp3');
      audio.volume = 0.3;
      audio.play().catch(() => {
        // Ignore if audio fails (no audio file present)
      });
    } catch {
      // Audio not supported
    }

    setTimeout(() => setBellActive(false), 500);
  };

  // Secret message appears after 10 clicks
  const secretMessages = [
    "You found a secret! 🎉",
    "Santa sees you clicking... 👀",
    "Someone's on the nice list! ⭐",
    "10 more clicks for a surprise! 🎁",
    "You're full of holiday spirit! 🎄",
  ];

  return (
    <>
      {/* Fixed Bell Button */}
      <motion.button
        onClick={handleBellClick}
        animate={bellActive ? { rotate: [0, -20, 20, -20, 0] } : {}}
        transition={{ duration: 0.5 }}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-gradient-to-br from-yellow-400 to-yellow-600 shadow-lg flex items-center justify-center text-2xl hover:scale-110 transition-transform cursor-pointer"
        aria-label="Ring the bell"
        title="Ring me! 🔔"
      >
        🔔
      </motion.button>

      {/* Click counter message */}
      <AnimatePresence>
        {clickCount > 0 && clickCount % 5 === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 50, x: 50 }}
            animate={{ opacity: 1, y: 0, x: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed bottom-24 right-6 z-50 bg-white/90 backdrop-blur-sm rounded-xl px-4 py-2 shadow-lg text-sm text-gray-800"
          >
            {secretMessages[Math.floor(Math.random() * secretMessages.length)]}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Konami Code Secret */}
      <AnimatePresence>
        {showSecret && (
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.5 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm"
            onClick={() => setShowSecret(false)}
          >
            <div className="bg-gradient-to-br from-red-500 to-green-500 p-8 rounded-3xl shadow-2xl text-center max-w-md mx-4">
              <div className="text-6xl mb-4">🎮🎅</div>
              <h3 className="text-2xl font-bold text-white mb-2">
                Konami Code Activated!
              </h3>
              <p className="text-white/90">
                You&apos;re definitely on the Nice List now! 
                Have a wonderful holiday season! 🎄✨
              </p>
              <p className="text-white/60 text-sm mt-4">
                Click anywhere to close
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hidden hover messages on decorative elements */}
      <div className="fixed top-4 left-4 z-50 opacity-0 hover:opacity-100 transition-opacity text-xs text-white/50 pointer-events-auto">
        Made with 🎄 and hot cocoa
      </div>
    </>
  );
}
