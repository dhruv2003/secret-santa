'use client';

import { motion } from 'framer-motion';

/* ========================================
   🧑‍🎄 HERO SECTION COMPONENT
   The magical landing section that makes
   people smile the moment they open the page
   ======================================== */

interface HeroSectionProps {
  onJoinClick: () => void;
}

export default function HeroSection({ onJoinClick }: HeroSectionProps) {
  return (
    <section className="min-h-screen flex flex-col items-center justify-center px-4 py-16 relative">
      {/* Decorative elements */}
      <div className="absolute top-20 left-10 text-6xl opacity-20 animate-float">🎄</div>
      <div className="absolute top-40 right-10 text-4xl opacity-20 animate-float" style={{ animationDelay: '1s' }}>⭐</div>
      <div className="absolute bottom-40 left-20 text-5xl opacity-20 animate-float" style={{ animationDelay: '0.5s' }}>🎁</div>
      <div className="absolute bottom-20 right-20 text-4xl opacity-20 animate-float" style={{ animationDelay: '1.5s' }}>❄️</div>

      {/* Main content */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="text-center max-w-4xl mx-auto"
      >
        {/* Santa emoji with bounce */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: "spring", bounce: 0.5 }}
          className="mb-6"
        >
          <span className="text-7xl md:text-9xl inline-block animate-float">🎅</span>
        </motion.div>

        {/* Main headline */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="text-4xl md:text-6xl lg:text-7xl font-christmas text-white mb-6 leading-tight"
        >
          Secret Santa,
          <br />
          <span className="text-glow">but make it ✨iconic✨</span>
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="text-lg md:text-xl text-white/80 mb-8 max-w-2xl mx-auto leading-relaxed"
        >
          Submit your wishes, get matched with a Secret Santa, 
          and spread the holiday cheer! 🎄
          <br />
          <span className="text-white/60 text-base">
            (All assignments are sent after the deadline. It&apos;s a surprise!)
            
          </span>
        </motion.p>

        {/* How it works - Mini steps */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="flex flex-wrap justify-center gap-4 md:gap-8 mb-10 text-white/70"
        >
          <div className="flex items-center gap-2">
            <span className="text-2xl">1️⃣</span>
            <span className="text-sm md:text-base">Share your wishes</span>
          </div>
          <div className="hidden md:block text-white/30">→</div>
          <div className="flex items-center gap-2">
            <span className="text-2xl">2️⃣</span>
            <span className="text-sm md:text-base">Get matched randomly</span>
          </div>
          <div className="hidden md:block text-white/30">→</div>
          <div className="flex items-center gap-2">
            <span className="text-2xl">3️⃣</span>
            <span className="text-sm md:text-base">Be someone&apos;s Santa!</span>
          </div>
        </motion.div>

        {/* CTA Button */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.9, type: "spring", bounce: 0.4 }}
        >
          <button
            onClick={onJoinClick}
            className="btn-festive text-white text-xl md:text-2xl font-bold py-5 px-10 md:px-14 rounded-full inline-flex items-center gap-3 group"
          >
            Join the Secret Santa
            <motion.span
              animate={{ x: [0, 5, 0] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="text-2xl md:text-3xl"
            >
              🎁
            </motion.span>
          </button>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2 }}
          className="mt-16"
        >
          <motion.div
            animate={{ y: [0, 10, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="text-white/40 text-3xl cursor-pointer"
            onClick={onJoinClick}
          >
            ↓
          </motion.div>
        </motion.div>
      </motion.div>

      {/* Bottom decoration - pine trees silhouette */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#0f1419] to-transparent pointer-events-none" />
    </section>
  );
}
