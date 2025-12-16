'use client';

import { useEffect, useState } from 'react';

/* ========================================
   ⏰ COUNTDOWN TIMER COMPONENT
   Shows time remaining until submissions close
   Displays festive message when deadline passes
   ======================================== */

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

interface CountdownTimerProps {
  deadline: Date;
  onDeadlineReached: () => void;
}

export default function CountdownTimer({ deadline, onDeadlineReached }: CountdownTimerProps) {
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null);
  const [isExpired, setIsExpired] = useState(false);

  useEffect(() => {
    const calculateTimeLeft = () => {
      const now = new Date().getTime();
      const target = deadline.getTime();
      const difference = target - now;

      if (difference <= 0) {
        setIsExpired(true);
        onDeadlineReached();
        return null;
      }

      return {
        days: Math.floor(difference / (1000 * 60 * 60 * 24)),
        hours: Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        minutes: Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((difference % (1000 * 60)) / 1000),
      };
    };

    // Initial calculation
    setTimeLeft(calculateTimeLeft());

    // Update every second
    const timer = setInterval(() => {
      const newTimeLeft = calculateTimeLeft();
      if (newTimeLeft === null) {
        clearInterval(timer);
      } else {
        setTimeLeft(newTimeLeft);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [deadline, onDeadlineReached]);

  if (isExpired) {
    return (
      <div className="text-center py-6">
        <div className="inline-flex items-center gap-3 bg-red-500/20 border border-red-500/30 rounded-2xl px-6 py-4">
          <span className="text-4xl animate-bounce">🎅</span>
          <div>
            <p className="text-red-300 font-semibold text-lg">
              Submissions are closed
            </p>
            <p className="text-red-200/80 text-sm">
              Santa has left the building!
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (!timeLeft) {
    return (
      <div className="flex justify-center gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="countdown-box rounded-xl p-4 w-20 animate-pulse">
            <div className="h-8 bg-white/20 rounded mb-2" />
            <div className="h-4 bg-white/10 rounded w-12 mx-auto" />
          </div>
        ))}
      </div>
    );
  }

  const timeUnits = [
    { value: timeLeft.days, label: 'Days' },
    { value: timeLeft.hours, label: 'Hours' },
    { value: timeLeft.minutes, label: 'Mins' },
    { value: timeLeft.seconds, label: 'Secs' },
  ];

  return (
    <div className="text-center">
      <p className="text-white/70 mb-4 text-sm font-medium uppercase tracking-wider">
        ⏰ Time left to join
      </p>
      <div className="flex justify-center gap-3 md:gap-4">
        {timeUnits.map((unit, index) => (
          <div
            key={unit.label}
            className="countdown-box rounded-xl p-3 md:p-4 min-w-[60px] md:min-w-[80px] transform hover:scale-105 transition-transform"
          >
            <div className="text-2xl md:text-4xl font-bold text-white font-christmas">
              {String(unit.value).padStart(2, '0')}
            </div>
            <div className="text-xs md:text-sm text-white/60 uppercase tracking-wide">
              {unit.label}
            </div>
            {/* Separator */}
            {index < timeUnits.length - 1 && (
              <span className="hidden md:inline absolute right-[-12px] top-1/2 -translate-y-1/2 text-white/40 text-2xl">
                :
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
