'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import GiftWishCard from './GiftWishCard';
import Toast from './Toast';

/* ========================================
   🧑‍🎄 SECRET SANTA FORM COMPONENT
   Main form for collecting participant info
   With playful validation and cute animations
   ======================================== */

interface FormData {
  name: string;
  email: string;
  wishes: Array<{ wish: string; link: string }>;
}

interface FormErrors {
  name?: string;
  email?: string;
  wishes?: string[];
  server?: string;
}

interface ToastState {
  message: string;
  type: 'error' | 'success' | 'warning';
  isVisible: boolean;
}

interface SecretSantaFormProps {
  onSubmit: (data: FormData) => Promise<{ success: boolean; error?: string }>;
  isDisabled: boolean;
  serverError?: string | null;
}

export default function SecretSantaForm({ onSubmit, isDisabled, serverError }: SecretSantaFormProps) {
  const [formData, setFormData] = useState<FormData>({
    name: '',
    email: '',
    wishes: [
      { wish: '', link: '' },
      { wish: '', link: '' },
      { wish: '', link: '' },
    ],
  });
  
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [santaWink, setSantaWink] = useState(false);
  const [toast, setToast] = useState<ToastState>({ message: '', type: 'error', isVisible: false });

  // Show toast helper
  const showToast = useCallback((message: string, type: 'error' | 'success' | 'warning' = 'error') => {
    setToast({ message, type, isVisible: true });
  }, []);

  // Hide toast helper
  const hideToast = useCallback(() => {
    setToast(prev => ({ ...prev, isVisible: false }));
  }, []);

  // Update server error when prop changes
  useEffect(() => {
    if (serverError) {
      setErrors(prev => ({ ...prev, server: serverError }));
      showToast(serverError, 'error');
    }
  }, [serverError, showToast]);

  // Playful error messages
  const getNameError = (name: string) => {
    if (!name.trim()) return "Santa needs to know who you are! 🎅";
    if (name.length < 2) return "That's a pretty short name... even for an elf!";
    return undefined;
  };

  const getEmailError = (email: string) => {
    if (!email.trim()) return "How will Santa's helpers reach you? 📧";
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) return "Hmm, that doesn't look like a valid email address 🤔";
    // Must be an Oracle email
    if (!email.toLowerCase().trim().endsWith('@oracle.com')) {
      return "Hey friend! 👋 Please use your Oracle email (@oracle.com) to join the fun!";
    }
    return undefined;
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};
    
    newErrors.name = getNameError(formData.name);
    newErrors.email = getEmailError(formData.email);
    
    // Check that ALL wishes are filled (API requires exactly 3)
    const wishErrors: string[] = [];
    formData.wishes.forEach((w, index) => {
      if (!w.wish.trim()) {
        wishErrors[index] = `Wish #${index + 1} is required! 🎁`;
      }
    });
    
    if (wishErrors.length > 0) {
      newErrors.wishes = wishErrors;
    }

    setErrors(newErrors);
    
    // Show toast for validation errors
    if (newErrors.email && newErrors.email.includes('@oracle.com')) {
      showToast(newErrors.email, 'warning');
    } else if (newErrors.name || newErrors.email || (newErrors.wishes && newErrors.wishes.some(e => e))) {
      showToast('Please fill in all required fields! 📝', 'error');
    }
    
    return !newErrors.name && !newErrors.email && (!newErrors.wishes || newErrors.wishes.every(e => !e));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (isDisabled || isSubmitting) return;
    
    // Clear previous server error
    setErrors(prev => ({ ...prev, server: undefined }));
    
    if (!validateForm()) {
      // Trigger Santa wink on error
      setSantaWink(true);
      setTimeout(() => setSantaWink(false), 500);
      return;
    }

    setIsSubmitting(true);
    
    try {
      const result = await onSubmit(formData);
      
      if (!result.success && result.error) {
        setErrors(prev => ({ ...prev, server: result.error }));
        showToast(result.error, 'error');
        setSantaWink(true);
        setTimeout(() => setSantaWink(false), 500);
      }
    } catch (error) {
      console.error('Form submission error:', error);
      const errorMsg = 'Something went wrong. Please try again.';
      setErrors(prev => ({ ...prev, server: errorMsg }));
      showToast(errorMsg, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const updateWish = (index: number, field: 'wish' | 'link', value: string) => {
    const newWishes = [...formData.wishes];
    newWishes[index] = { ...newWishes[index], [field]: value };
    setFormData({ ...formData, wishes: newWishes });
    
    // Clear wish errors when user types
    if (errors.wishes) {
      setErrors({ ...errors, wishes: undefined });
    }
  };

  return (
    <motion.form
      onSubmit={handleSubmit}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="w-full max-w-2xl mx-auto space-y-6"
    >
      {/* Form Header */}
      <div className="text-center mb-8">
        <motion.div
          animate={{ rotate: santaWink ? [0, -5, 5, 0] : 0 }}
          transition={{ duration: 0.3 }}
          className="text-6xl mb-4"
        >
          {santaWink ? '😉' : '🎅'}
        </motion.div>
        <h2 className="text-2xl md:text-3xl font-christmas text-white text-glow">
          Tell Santa About Yourself
        </h2>
        <p className="text-white/70 mt-2">
          Fill in your details and make your wishes! ✨
        </p>
      </div>

      {/* Server Error Banner */}
      {errors.server && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-red-500/20 border border-red-500/30 rounded-2xl p-4 flex items-center gap-3"
        >
          <span className="text-2xl">😅</span>
          <div>
            <p className="text-red-300 font-medium">{errors.server}</p>
          </div>
        </motion.div>
      )}

      {/* Basic Info Card */}
      <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
        <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
          <span>👤</span> Your Info
        </h3>
        
        <div className="space-y-4">
          {/* Name Input */}
          <div>
            <label htmlFor="name" className="block text-white/80 text-sm mb-2">
              Your Name
            </label>
            <input
              type="text"
              id="name"
              value={formData.name}
              onChange={(e) => {
                setFormData({ ...formData, name: e.target.value });
                if (errors.name) setErrors({ ...errors, name: undefined });
              }}
              disabled={isDisabled}
              placeholder="What should Santa call you?"
              className={`
                w-full px-4 py-3 rounded-xl
                bg-white/90 text-gray-800 placeholder-gray-400
                focus:outline-none focus:ring-2 focus:ring-green-500
                transition-all duration-200
                ${errors.name ? 'ring-2 ring-red-400' : ''}
                ${isDisabled ? 'opacity-60 cursor-not-allowed' : ''}
              `}
            />
            {errors.name && (
              <motion.p
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-red-300 text-sm mt-2 flex items-center gap-1"
              >
                {errors.name}
              </motion.p>
            )}
          </div>

          {/* Email Input */}
          <div>
            <label htmlFor="email" className="block text-white/80 text-sm mb-2">
              Email Address
            </label>
            <input
              type="email"
              id="email"
              value={formData.email}
              onChange={(e) => {
                setFormData({ ...formData, email: e.target.value });
                if (errors.email) setErrors({ ...errors, email: undefined });
              }}
              disabled={isDisabled}
              placeholder="where-santa-sends-surprises@email.com"
              className={`
                w-full px-4 py-3 rounded-xl
                bg-white/90 text-gray-800 placeholder-gray-400
                focus:outline-none focus:ring-2 focus:ring-green-500
                transition-all duration-200
                ${errors.email ? 'ring-2 ring-red-400' : ''}
                ${isDisabled ? 'opacity-60 cursor-not-allowed' : ''}
              `}
            />
            {errors.email && (
              <motion.p
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-red-300 text-sm mt-2 flex items-center gap-1"
              >
                {errors.email}
              </motion.p>
            )}
          </div>
        </div>
      </div>

      {/* Wishes Section */}
      <div className="space-y-4">
        <h3 className="text-white font-semibold flex items-center gap-2 text-lg">
          <span>🎁</span> Your Wish List
          <span className="text-white/50 text-sm font-normal">(at least 1 required)</span>
        </h3>
        
        {formData.wishes.map((wish, index) => (
          <GiftWishCard
            key={index}
            wishNumber={index + 1}
            wish={wish.wish}
            link={wish.link}
            onWishChange={(value) => updateWish(index, 'wish', value)}
            onLinkChange={(value) => updateWish(index, 'link', value)}
            error={errors.wishes?.[index]}
            disabled={isDisabled}
          />
        ))}
      </div>

      {/* Submit Button */}
      <motion.button
        type="submit"
        disabled={isDisabled || isSubmitting}
        whileHover={{ scale: isDisabled ? 1 : 1.02 }}
        whileTap={{ scale: isDisabled ? 1 : 0.98 }}
        className={`
          w-full py-4 px-8 rounded-2xl
          text-white font-bold text-lg
          transition-all duration-300
          flex items-center justify-center gap-3
          ${isDisabled 
            ? 'bg-gray-500 cursor-not-allowed' 
            : 'btn-festive hover:shadow-xl'
          }
        `}
      >
        {isSubmitting ? (
          <>
            <motion.span
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            >
              ❄️
            </motion.span>
            Sending to the North Pole...
          </>
        ) : isDisabled ? (
          <>🔒 Submissions Closed</>
        ) : (
          <>
            Send My Wishes to Santa 🎄
          </>
        )}
      </motion.button>

      {/* Fun footer text */}
      {!isDisabled && (
        <p className="text-center text-white/50 text-sm">
          🔐 Your wishes are safe with Santa (and encrypted, because even elves follow GDPR)
        </p>
      )}

      {/* Toast Notification */}
      <Toast
        message={toast.message}
        type={toast.type}
        isVisible={toast.isVisible}
        onClose={hideToast}
      />
    </motion.form>
  );
}
