import { createClient } from '@supabase/supabase-js';

/* ========================================
   🎄 SUPABASE CLIENT
   Server-side client with service role key
   for privileged database operations
   ======================================== */

// Validate environment variables
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl) {
  throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL environment variable');
}

if (!supabaseServiceKey) {
  throw new Error('Missing SUPABASE_SERVICE_ROLE_KEY environment variable');
}

// Create Supabase client with service role key
// This bypasses RLS and should ONLY be used in server-side code
export const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

/* ========================================
   TYPE DEFINITIONS
   ======================================== */

export interface Wish {
  text: string;
  link?: string;
}

export interface Participant {
  id: string;
  name: string;
  email: string;
  wishes: Wish[];
  created_at: string;
}

export interface Assignment {
  id: string;
  giver_id: string;
  receiver_id: string;
  assigned_at: string;
}

export interface Config {
  id: number;
  submission_deadline: string;
  is_locked: boolean;
  updated_at: string;
}

export interface AssignmentDetail {
  assignment_id: string;
  assigned_at: string;
  giver_id: string;
  giver_name: string;
  giver_email: string;
  receiver_id: string;
  receiver_name: string;
  receiver_email: string;
  receiver_wishes: Wish[];
}
