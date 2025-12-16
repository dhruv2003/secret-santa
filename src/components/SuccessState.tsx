'use client';

import { useEffect, useCallback } from 'react';
import confetti from 'canvas-confetti';
import { motion } from 'framer-motion';

/* ========================================
   🎉 SUCCESS STATE COMPONENT
   Festive celebration after form submission
   With confetti, snow burst, and joy!
   ======================================== */

interface SuccessStateProps {
  name: string;
}

export default function SuccessState({ name }: SuccessStateProps) {
  const fireConfetti = useCallback(() => {
    // Christmas colors confetti
    const christmasColors = ['#c41e3a', '#228b22', '#ffd700', '#ffffff'];
    
    // Fire from left
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { x: 0.1, y: 0.6 },
      colors: christmasColors,
    });
    
    // Fire from right
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { x: 0.9, y: 0.6 },
      colors: christmasColors,
    });

    // Snow burst from top
    setTimeout(() => {
      confetti({
        particleCount: 50,
        spread: 100,
        origin: { x: 0.5, y: 0 },
        colors: ['#ffffff', '#e0f4ff', '#b0d4f1'],
        gravity: 0.5,
        scalar: 1.2,
      });
    }, 300);

    // Center celebration
    setTimeout(() => {
      confetti({
        particleCount: 150,
        spread: 180,
        origin: { x: 0.5, y: 0.5 },
        colors: christmasColors,
        startVelocity: 30,
      });
    }, 600);
  }, []);

  useEffect(() => {
    // Fire confetti on mount
    fireConfetti();
    
    // Fire again after a short delay for extra joy
    const timeout = setTimeout(fireConfetti, 2000);
    
    return () => clearTimeout(timeout);
  }, [fireConfetti]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, type: "spring", bounce: 0.4 }}
      className="w-full max-w-2xl mx-auto text-center"
    >
      {/* Success Icon */}
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.2, type: "spring", bounce: 0.6 }}
        className="mb-8"
      >
        <div className="inline-flex items-center justify-center w-32 h-32 rounded-full bg-gradient-to-br from-green-400 to-green-600 shadow-2xl">
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="text-6xl"
          >
            ✓
          </motion.span>
        </div>
      </motion.div>

      {/* Success Message */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="space-y-4"
      >
        <h2 className="text-3xl md:text-5xl font-christmas text-white text-glow">
          You&apos;re In, {name}! 🎉
        </h2>
        
        <p className="text-xl md:text-2xl text-white/90">
          Your wishes are locked in Santa&apos;s vault 🔐🎄
        </p>
      </motion.div>

      {/* Vault Animation */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="my-10"
      >
        <div className="inline-flex items-center gap-4 bg-white/10 backdrop-blur-md rounded-2xl px-8 py-6 border border-white/20">
          <motion.span
            animate={{ 
              rotate: [0, -10, 10, -10, 0],
            }}
            transition={{ 
              duration: 2, 
              repeat: Infinity, 
              repeatDelay: 3 
            }}
            className="text-5xl"
          >
            🎁
          </motion.span>
          <div className="text-left">
            <p className="text-white font-semibold">Gift wishes secured!</p>
            <p className="text-white/60 text-sm">The elves are on it</p>
          </div>
        </div>
      </motion.div>

      {/* What's Next Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.9 }}
        className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10"
      >
        <h3 className="text-white font-semibold mb-4 flex items-center justify-center gap-2">
          <span>📬</span> What Happens Next?
        </h3>
        
        <div className="space-y-3 text-left max-w-md mx-auto">
          <div className="flex items-start gap-3">
            <span className="text-green-400">✓</span>
            <p className="text-white/80 text-sm">
              You&apos;ll receive a confirmation email shortly
            </p>
          </div>
          <div className="flex items-start gap-3">
            <span className="text-green-400">✓</span>
            <p className="text-white/80 text-sm">
              After the deadline, you&apos;ll get your Secret Santa assignment
            </p>
          </div>
          <div className="flex items-start gap-3">
            <span className="text-green-400">✓</span>
            <p className="text-white/80 text-sm">
              The email will include your person&apos;s wishes — time to be Santa! 🎅
            </p>
          </div>
        </div>
      </motion.div>

      {/* Fun Closing */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2 }}
        className="mt-8 text-white/50 text-sm"
      >
        Now go enjoy some hot cocoa. You&apos;ve earned it! ☕🎄
      </motion.p>

      {/* Celebrate Again Button (Easter Egg) */}
      <motion.button
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5 }}
        onClick={fireConfetti}
        className="mt-6 text-white/40 hover:text-white/70 text-sm transition-colors"
      >
        🎊 Click for more joy
      </motion.button>
    </motion.div>
  );
}
