'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/* ========================================
   🎁 GIFT WISH CARD COMPONENT
   A cute gift card-styled input for wishes
   With playful animations and hover effects
   ======================================== */

interface GiftWishCardProps {
  wishNumber: number;
  wish: string;
  link: string;
  onWishChange: (value: string) => void;
  onLinkChange: (value: string) => void;
  error?: string;
  disabled?: boolean;
}

const PLACEHOLDERS = [
  "A cozy sweater that makes me look like a burrito 🌯",
  "That thing I've been eyeing for months... 👀",
  "World peace (or a nice candle, either works) 🕯️",
];

const GIFT_EMOJIS = ['🎁', '🎀', '🎄'];

export default function GiftWishCard({
  wishNumber,
  wish,
  link,
  onWishChange,
  onLinkChange,
  error,
  disabled = false,
}: GiftWishCardProps) {
  const [isFocused, setIsFocused] = useState(false);
  const [showLinkInput, setShowLinkInput] = useState(!!link);

  const emoji = GIFT_EMOJIS[wishNumber - 1] || '🎁';
  const placeholder = PLACEHOLDERS[wishNumber - 1] || "Something wonderful...";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: wishNumber * 0.1 }}
      className={`
        gift-card rounded-2xl p-5 md:p-6 
        transition-all duration-300
        ${isFocused ? 'scale-[1.02] shadow-lg' : 'shadow-md'}
        ${error ? 'border-red-400 border-2' : ''}
        ${disabled ? 'opacity-60' : ''}
      `}
    >
      {/* Ribbon badge */}
      <div className="ribbon">
        <span>Wish {wishNumber}</span>
      </div>

      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <span className="text-3xl animate-float" style={{ animationDelay: `${wishNumber * 0.2}s` }}>
          {emoji}
        </span>
        <div>
          <h3 className="font-semibold text-gray-800 text-lg">
            Gift Wish #{wishNumber}
          </h3>
          <p className="text-gray-500 text-sm">
            What would make you happy?
          </p>
        </div>
      </div>

      {/* Wish Input */}
      <div className="space-y-3">
        <textarea
          value={wish}
          onChange={(e) => onWishChange(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          disabled={disabled}
          placeholder={placeholder}
          rows={2}
          className={`
            w-full px-4 py-3 rounded-xl
            bg-white/80 border-2 border-transparent
            text-gray-700 placeholder-gray-400
            focus:outline-none focus:border-green-500 focus:bg-white
            transition-all duration-200
            resize-none
            ${disabled ? 'cursor-not-allowed' : ''}
          `}
        />

        {/* Link toggle button */}
        {!showLinkInput && (
          <button
            type="button"
            onClick={() => setShowLinkInput(true)}
            disabled={disabled}
            className="text-sm text-green-600 hover:text-green-700 flex items-center gap-1 transition-colors"
          >
            <span>+ Add a link</span>
            <span className="text-xs opacity-60">(optional)</span>
          </button>
        )}

        {/* Link Input */}
        <AnimatePresence>
          {showLinkInput && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
            >
              <div className="flex items-center gap-2">
                <span className="text-gray-400">🔗</span>
                <input
                  type="url"
                  value={link}
                  onChange={(e) => onLinkChange(e.target.value)}
                  disabled={disabled}
                  placeholder="https://example.com/that-cool-thing"
                  className={`
                    flex-1 px-3 py-2 rounded-lg
                    bg-white/80 border border-gray-200
                    text-gray-600 text-sm placeholder-gray-400
                    focus:outline-none focus:border-green-500
                    transition-all duration-200
                    ${disabled ? 'cursor-not-allowed' : ''}
                  `}
                />
                <button
                  type="button"
                  onClick={() => {
                    setShowLinkInput(false);
                    onLinkChange('');
                  }}
                  disabled={disabled}
                  className="text-gray-400 hover:text-red-500 transition-colors p-1"
                  aria-label="Remove link"
                >
                  ✕
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Error message */}
        <AnimatePresence>
          {error && (
            <motion.p
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="text-red-500 text-sm flex items-center gap-1"
            >
              <span>🎅</span> {error}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
