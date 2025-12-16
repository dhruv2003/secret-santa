import { NextRequest, NextResponse } from 'next/server';
import { supabase, type Participant, type Config, type Wish } from '@/lib/supabase';

/* ========================================
   🎄 POST /api/submit
   Handles new Secret Santa participant submissions
   
   Security:
   - Validates all input
   - Checks deadline hasn't passed
   - Prevents duplicate emails
   - Only allows exactly 3 wishes
   ======================================== */

// Request body type
interface SubmitRequestBody {
  name: string;
  email: string;
  wishes: Array<{ text: string; link?: string }>;
}

// Response types
interface SuccessResponse {
  success: true;
  message: string;
  participant: {
    id: string;
    name: string;
  };
}

interface ErrorResponse {
  success: false;
  error: string;
  code: string;
}

type ApiResponse = SuccessResponse | ErrorResponse;

/* ========================================
   VALIDATION HELPERS
   ======================================== */

function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

function isOracleEmail(email: string): boolean {
  return email.toLowerCase().trim().endsWith('@oracle.com');
}

function isValidUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

function validateWishes(wishes: unknown): { valid: boolean; error?: string } {
  if (!Array.isArray(wishes)) {
    return { valid: false, error: 'Wishes must be an array' };
  }
  
  if (wishes.length !== 3) {
    return { valid: false, error: 'Exactly 3 wishes are required' };
  }
  
  for (let i = 0; i < wishes.length; i++) {
    const wish = wishes[i];
    
    if (typeof wish !== 'object' || wish === null) {
      return { valid: false, error: `Wish #${i + 1} is invalid` };
    }
    
    if (typeof wish.text !== 'string' || wish.text.trim().length === 0) {
      return { valid: false, error: `Wish #${i + 1} must have text` };
    }
    
    if (wish.text.length > 500) {
      return { valid: false, error: `Wish #${i + 1} is too long (max 500 characters)` };
    }
    
    if (wish.link !== undefined && wish.link !== '') {
      if (typeof wish.link !== 'string' || !isValidUrl(wish.link)) {
        return { valid: false, error: `Wish #${i + 1} has an invalid link` };
      }
    }
  }
  
  return { valid: true };
}

/* ========================================
   MAIN HANDLER
   ======================================== */

export async function POST(request: NextRequest): Promise<NextResponse<ApiResponse>> {
  try {
    // ============================================
    // STEP 1: Parse request body
    // ============================================
    let body: SubmitRequestBody;
    
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, error: 'Invalid JSON body', code: 'INVALID_JSON' },
        { status: 400 }
      );
    }

    const { name, email, wishes } = body;

    // ============================================
    // STEP 2: Validate required fields
    // ============================================
    if (!name || typeof name !== 'string' || name.trim().length < 2) {
      return NextResponse.json(
        { success: false, error: 'Name must be at least 2 characters', code: 'INVALID_NAME' },
        { status: 400 }
      );
    }

    if (!email || typeof email !== 'string' || !isValidEmail(email)) {
      return NextResponse.json(
        { success: false, error: 'Valid email is required', code: 'INVALID_EMAIL' },
        { status: 400 }
      );
    }

    if (!isOracleEmail(email)) {
      return NextResponse.json(
        { success: false, error: 'Hey friend! 👋 Please use your Oracle email (@oracle.com) to join the fun!', code: 'NON_ORACLE_EMAIL' },
        { status: 400 }
      );
    }

    const wishValidation = validateWishes(wishes);
    if (!wishValidation.valid) {
      return NextResponse.json(
        { success: false, error: wishValidation.error!, code: 'INVALID_WISHES' },
        { status: 400 }
      );
    }

    // ============================================
    // STEP 3: Read config and check system state
    // ============================================
    const { data: config, error: configError } = await supabase
      .from('config')
      .select('*')
      .single<Config>();

    if (configError || !config) {
      console.error('[SUBMIT] Failed to read config:', configError);
      return NextResponse.json(
        { success: false, error: 'System configuration error', code: 'CONFIG_ERROR' },
        { status: 500 }
      );
    }

    // ============================================
    // STEP 4: Check if submissions are locked
    // ============================================
    if (config.is_locked) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Submissions are closed. Santa has left the building! 🎅', 
          code: 'SUBMISSIONS_LOCKED' 
        },
        { status: 403 }
      );
    }

    // ============================================
    // STEP 5: Check if deadline has passed
    // ============================================
    const deadline = new Date(config.submission_deadline);
    const now = new Date();

    if (now > deadline) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'The submission deadline has passed', 
          code: 'DEADLINE_PASSED' 
        },
        { status: 403 }
      );
    }

    // ============================================
    // STEP 6: Check for duplicate email
    // ============================================
    const { data: existingParticipant } = await supabase
      .from('participants')
      .select('id')
      .eq('email', email.toLowerCase().trim())
      .single();

    if (existingParticipant) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'This email has already been registered', 
          code: 'DUPLICATE_EMAIL' 
        },
        { status: 409 }
      );
    }

    // ============================================
    // STEP 7: Sanitize and prepare data
    // ============================================
    const sanitizedWishes: Wish[] = wishes.map(wish => ({
      text: wish.text.trim(),
      ...(wish.link && wish.link.trim() ? { link: wish.link.trim() } : {}),
    }));

    // ============================================
    // STEP 8: Insert participant
    // ============================================
    const { data: newParticipant, error: insertError } = await supabase
      .from('participants')
      .insert({
        name: name.trim(),
        email: email.toLowerCase().trim(),
        wishes: sanitizedWishes,
      })
      .select()
      .single<Participant>();

    if (insertError) {
      console.error('[SUBMIT] Failed to insert participant:', insertError);
      
      // Handle unique constraint violation (race condition)
      if (insertError.code === '23505') {
        return NextResponse.json(
          { 
            success: false, 
            error: 'This email has already been registered', 
            code: 'DUPLICATE_EMAIL' 
          },
          { status: 409 }
        );
      }
      
      return NextResponse.json(
        { success: false, error: 'Failed to save your submission', code: 'INSERT_ERROR' },
        { status: 500 }
      );
    }

    // ============================================
    // STEP 9: Return success response
    // ============================================
    console.log(`[SUBMIT] New participant registered: ${newParticipant.name} (${newParticipant.email})`);

    return NextResponse.json(
      {
        success: true,
        message: 'Your wishes have been saved! 🎄',
        participant: {
          id: newParticipant.id,
          name: newParticipant.name,
        },
      },
      { status: 201 }
    );

  } catch (error) {
    console.error('[SUBMIT] Unexpected error:', error);
    return NextResponse.json(
      { success: false, error: 'An unexpected error occurred', code: 'INTERNAL_ERROR' },
      { status: 500 }
    );
  }
}

/* ========================================
   GET handler for health check
   ======================================== */

export async function GET(): Promise<NextResponse> {
  // Read current config status
  const { data: config } = await supabase
    .from('config')
    .select('submission_deadline, is_locked')
    .single<Config>();

  if (!config) {
    return NextResponse.json({ status: 'error', message: 'Config not found' }, { status: 500 });
  }

  const deadline = new Date(config.submission_deadline);
  const now = new Date();
  const isOpen = !config.is_locked && now < deadline;

  return NextResponse.json({
    status: 'ok',
    submissions_open: isOpen,
    deadline: config.submission_deadline,
    is_locked: config.is_locked,
  });
}
