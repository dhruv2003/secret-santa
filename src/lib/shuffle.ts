import { randomInt } from 'crypto';

/* ========================================
   🎲 CRYPTOGRAPHICALLY SECURE SHUFFLE
   Uses Node.js crypto for true randomness
   Fisher-Yates algorithm implementation
   ======================================== */

/**
 * Performs a cryptographically secure Fisher-Yates shuffle
 * Uses crypto.randomInt for unbiased random number generation
 * 
 * @param arr - Array to shuffle
 * @returns New shuffled array (original unchanged)
 */
export function secureShuffleArray<T>(arr: T[]): T[] {
  // Create a copy to avoid mutating the original
  const shuffled = [...arr];
  
  // Fisher-Yates shuffle with crypto-secure random
  for (let i = shuffled.length - 1; i > 0; i--) {
    // randomInt is inclusive of min, exclusive of max
    // So randomInt(0, i + 1) gives us 0 to i inclusive
    const j = randomInt(0, i + 1);
    
    // Swap elements
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  
  return shuffled;
}

/* ========================================
   CIRCULAR ASSIGNMENT GENERATOR
   Creates fair giver → receiver pairs
   ======================================== */

export interface AssignmentPair<T> {
  giver: T;
  receiver: T;
}

/**
 * Creates circular assignments from a shuffled array
 * Each person gives to the next, last gives to first
 * 
 * @param shuffledParticipants - Already shuffled array of participants
 * @returns Array of giver/receiver pairs
 */
export function createCircularAssignments<T>(
  shuffledParticipants: T[]
): AssignmentPair<T>[] {
  const assignments: AssignmentPair<T>[] = [];
  
  for (let i = 0; i < shuffledParticipants.length; i++) {
    const giver = shuffledParticipants[i];
    // Next person in array, wrapping around to first for the last person
    const receiver = shuffledParticipants[(i + 1) % shuffledParticipants.length];
    
    assignments.push({ giver, receiver });
  }
  
  return assignments;
}

/**
 * Generates Secret Santa assignments
 * Combines shuffling and circular assignment creation
 * 
 * @param participants - Array of participants
 * @returns Array of giver/receiver pairs
 */
export function generateSecretSantaAssignments<T>(
  participants: T[]
): AssignmentPair<T>[] {
  // Validate minimum participants
  if (participants.length < 2) {
    throw new Error('Need at least 2 participants for Secret Santa');
  }
  
  // Shuffle participants
  const shuffled = secureShuffleArray(participants);
  
  // Create circular assignments
  return createCircularAssignments(shuffled);
}
