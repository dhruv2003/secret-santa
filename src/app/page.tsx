'use client';

import { useState, useRef, useCallback } from 'react';
import Snowfall from '@/components/Snowfall';
import TwinklingLights from '@/components/TwinklingLights';
import HeroSection from '@/components/HeroSection';
import CountdownTimer from '@/components/CountdownTimer';
import SecretSantaForm from '@/components/SecretSantaForm';
import SuccessState from '@/components/SuccessState';
import EasterEggs from '@/components/EasterEggs';
import Footer from '@/components/Footer';

/* ========================================
   🎄 SECRET SANTA - Main Page
   A delightful Christmas experience!
   ======================================== */

// Set the deadline - Change this to your desired deadline
// This should match your Supabase config.submission_deadline
const SUBMISSION_DEADLINE = new Date('2025-12-20T23:59:59');

interface FormData {
  name: string;
  email: string;
  wishes: Array<{ wish: string; link: string }>;
}

export default function Home() {
  const [isDeadlinePassed, setIsDeadlinePassed] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submittedName, setSubmittedName] = useState('');
  const [submitError, setSubmitError] = useState<string | null>(null);
  const formRef = useRef<HTMLDivElement>(null);

  // Scroll to form section
  const scrollToForm = () => {
    formRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Handle deadline reached
  const handleDeadlineReached = useCallback(() => {
    setIsDeadlinePassed(true);
  }, []);

  // Handle form submission - calls the real API
  const handleFormSubmit = async (data: FormData): Promise<{ success: boolean; error?: string }> => {
    setSubmitError(null);
    
    try {
      // Transform wishes to match API format
      const apiWishes = data.wishes.map(w => ({
        text: w.wish,
        ...(w.link ? { link: w.link } : {}),
      }));

      const response = await fetch('/api/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: data.name,
          email: data.email,
          wishes: apiWishes,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        const errorMessage = result.error || 'Something went wrong. Please try again.';
        setSubmitError(errorMessage);
        return { success: false, error: errorMessage };
      }

      // Success!
      setSubmittedName(data.name.split(' ')[0]); // Use first name
      setIsSubmitted(true);
      return { success: true };

    } catch (error) {
      const errorMessage = 'Network error. Please check your connection and try again.';
      setSubmitError(errorMessage);
      console.error('Submission error:', error);
      return { success: false, error: errorMessage };
    }
  };

  return (
    <main className="relative min-h-screen">
      {/* Background Effects */}
      <Snowfall />
      <TwinklingLights />

      {/* Main Content */}
      <div className="content-layer">
        {/* Hero Section */}
        <HeroSection onJoinClick={scrollToForm} />

        {/* Form Section */}
        <section
          ref={formRef}
          className="min-h-screen py-16 px-4 flex flex-col items-center justify-center"
          id="join"
        >
          {/* Countdown Timer */}
          <div className="mb-12 w-full max-w-2xl">
            <CountdownTimer
              deadline={SUBMISSION_DEADLINE}
              onDeadlineReached={handleDeadlineReached}
            />
          </div>

          {/* Form or Success State */}
          {isSubmitted ? (
            <SuccessState name={submittedName} />
          ) : (
            <SecretSantaForm
              onSubmit={handleFormSubmit}
              isDisabled={isDeadlinePassed}
              serverError={submitError}
            />
          )}
        </section>

        {/* Footer */}
        <Footer />
      </div>

      {/* Easter Eggs */}
      <EasterEggs />
    </main>
  );
}
