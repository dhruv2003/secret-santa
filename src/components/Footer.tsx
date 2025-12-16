'use client';

/* ========================================
   🎄 FOOTER COMPONENT
   A cozy footer with holiday spirit
   ======================================== */

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="relative z-10 py-8 px-4 text-center">
      <div className="max-w-4xl mx-auto">
        {/* Decorative divider */}
        <div className="flex items-center justify-center gap-4 mb-6">
          <div className="h-px w-16 bg-gradient-to-r from-transparent to-white/20" />
          <span className="text-2xl">🎄</span>
          <div className="h-px w-16 bg-gradient-to-l from-transparent to-white/20" />
        </div>

        {/* Main footer text */}
        <p className="text-white/60 text-sm mb-2">
          Made with ❤️ and lots of hot cocoa
        </p>
        
        <p className="text-white/40 text-xs">
          © {currentYear} Secret Santa • Spreading holiday joy, one gift at a time
        </p>

        {/* Fun footer note */}
        <p className="text-white/30 text-xs mt-4">
          🎅 Santa-approved • No reindeer were harmed in the making of this website
        </p>
      </div>
    </footer>
  );
}
