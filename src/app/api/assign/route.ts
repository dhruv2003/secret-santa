import { NextRequest, NextResponse } from 'next/server';
import { supabase, type Participant, type Config, type Assignment } from '@/lib/supabase';
import { generateSecretSantaAssignments } from '@/lib/shuffle';
import { sendBatchAssignmentEmails, type SendAssignmentEmailParams } from '@/lib/email';

/* ========================================
   🎄 POST /api/assign
   Cron job endpoint for Secret Santa assignment
   
   CRITICAL: This endpoint must be IDEMPOTENT
   - Safe to run multiple times
   - Will only create assignments ONCE
   - Will only send emails ONCE
   
   Called by Vercel Cron every minute
   ======================================== */

// Vercel Cron authorization header
const CRON_SECRET = process.env.CRON_SECRET;

/* ========================================
   MAIN HANDLER
   ======================================== */

export async function POST(request: NextRequest): Promise<NextResponse> {
  const startTime = Date.now();
  console.log('[ASSIGN] Cron job triggered at', new Date().toISOString());

  try {
    // ============================================
    // STEP 0: Verify cron authorization (optional but recommended)
    // ============================================
    if (CRON_SECRET) {
      const authHeader = request.headers.get('authorization');
      if (authHeader !== `Bearer ${CRON_SECRET}`) {
        console.log('[ASSIGN] Unauthorized request');
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }
    }

    // ============================================
    // STEP 1: Read config
    // ============================================
    const { data: config, error: configError } = await supabase
      .from('config')
      .select('*')
      .single<Config>();

    if (configError || !config) {
      console.error('[ASSIGN] Failed to read config:', configError);
      return NextResponse.json(
        { error: 'Failed to read configuration' },
        { status: 500 }
      );
    }

    // ============================================
    // STEP 2: Check if already locked (assignments done)
    // This is the primary idempotency check
    // ============================================
    if (config.is_locked) {
      console.log('[ASSIGN] System is already locked. Assignments were previously completed.');
      return NextResponse.json({
        status: 'skipped',
        reason: 'already_locked',
        message: 'Assignments have already been made',
      });
    }

    // ============================================
    // STEP 3: Check if deadline has passed
    // ============================================
    const deadline = new Date(config.submission_deadline);
    const now = new Date();
    
    // Allow bypass for testing with ?force=true
    const forceAssign = request.nextUrl.searchParams.get('force') === 'true';

    if (now < deadline && !forceAssign) {
      console.log('[ASSIGN] Deadline not yet reached. Current:', now.toISOString(), 'Deadline:', deadline.toISOString());
      return NextResponse.json({
        status: 'skipped',
        reason: 'deadline_not_reached',
        message: 'Submission deadline has not passed yet',
        deadline: config.submission_deadline,
        time_remaining_ms: deadline.getTime() - now.getTime(),
      });
    }
    
    if (forceAssign) {
      console.log('[ASSIGN] Force mode enabled - bypassing deadline check');
    }

    // ============================================
    // STEP 4: Fetch all participants
    // ============================================
    const { data: participants, error: participantsError } = await supabase
      .from('participants')
      .select('*')
      .order('created_at', { ascending: true });

    if (participantsError) {
      console.error('[ASSIGN] Failed to fetch participants:', participantsError);
      return NextResponse.json(
        { error: 'Failed to fetch participants' },
        { status: 500 }
      );
    }

    const typedParticipants = participants as Participant[];
    console.log(`[ASSIGN] Found ${typedParticipants.length} participants`);

    // ============================================
    // STEP 5: Validate minimum participants
    // ============================================
    if (typedParticipants.length < 3) {
      console.log('[ASSIGN] Not enough participants. Need at least 3, have:', typedParticipants.length);
      return NextResponse.json({
        status: 'skipped',
        reason: 'insufficient_participants',
        message: 'Need at least 3 participants for Secret Santa',
        participant_count: typedParticipants.length,
      });
    }

    // ============================================
    // STEP 6: Double-check no assignments exist
    // Secondary idempotency check
    // ============================================
    const { data: existingAssignments, error: assignmentsCheckError } = await supabase
      .from('assignments')
      .select('id')
      .limit(1);

    if (assignmentsCheckError) {
      console.error('[ASSIGN] Failed to check existing assignments:', assignmentsCheckError);
      return NextResponse.json(
        { error: 'Failed to verify assignment status' },
        { status: 500 }
      );
    }

    if (existingAssignments && existingAssignments.length > 0) {
      console.log('[ASSIGN] Assignments already exist. This is a duplicate run.');
      
      // Lock the system if it wasn't already
      await supabase.from('config').update({ is_locked: true }).eq('id', 1);
      
      return NextResponse.json({
        status: 'skipped',
        reason: 'assignments_exist',
        message: 'Assignments have already been created',
      });
    }

    // ============================================
    // STEP 7: Generate assignments using secure shuffle
    // ============================================
    console.log('[ASSIGN] Generating assignments with secure shuffle...');
    
    const assignmentPairs = generateSecretSantaAssignments(typedParticipants);
    
    console.log('[ASSIGN] Generated', assignmentPairs.length, 'assignment pairs');

    // ============================================
    // STEP 8: Prepare assignment records
    // ============================================
    const assignmentRecords: Omit<Assignment, 'id' | 'assigned_at'>[] = assignmentPairs.map(pair => ({
      giver_id: pair.giver.id,
      receiver_id: pair.receiver.id,
    }));

    // ============================================
    // STEP 9: Insert all assignments in a single transaction
    // ============================================
    console.log('[ASSIGN] Inserting assignments into database...');
    
    const { data: insertedAssignments, error: insertError } = await supabase
      .from('assignments')
      .insert(assignmentRecords)
      .select();

    if (insertError) {
      console.error('[ASSIGN] Failed to insert assignments:', insertError);
      
      // Check if it's a duplicate error (race condition with another cron run)
      if (insertError.code === '23505') {
        console.log('[ASSIGN] Duplicate key error - assignments were created by parallel run');
        return NextResponse.json({
          status: 'skipped',
          reason: 'race_condition',
          message: 'Assignments were created by another process',
        });
      }
      
      return NextResponse.json(
        { error: 'Failed to create assignments' },
        { status: 500 }
      );
    }

    console.log('[ASSIGN] Successfully inserted', insertedAssignments?.length, 'assignments');

    // ============================================
    // STEP 10: Lock the system IMMEDIATELY after insert
    // This prevents any race conditions
    // ============================================
    const { error: lockError } = await supabase
      .from('config')
      .update({ is_locked: true })
      .eq('id', 1);

    if (lockError) {
      console.error('[ASSIGN] Warning: Failed to lock system:', lockError);
      // Continue anyway - assignments are saved
    } else {
      console.log('[ASSIGN] System locked successfully');
    }

    // ============================================
    // STEP 11: Prepare and send emails
    // ============================================
    console.log('[ASSIGN] Preparing to send emails...');

    const emailParams: SendAssignmentEmailParams[] = assignmentPairs.map(pair => ({
      giverEmail: pair.giver.email,
      giverName: pair.giver.name,
      receiverName: pair.receiver.name,
      receiverWishes: pair.receiver.wishes,
    }));

    const emailResult = await sendBatchAssignmentEmails(emailParams);

    console.log('[ASSIGN] Email sending complete:', {
      total: emailResult.total,
      successful: emailResult.successful,
      failed: emailResult.failed,
    });

    // ============================================
    // STEP 12: Return success response
    // ============================================
    const duration = Date.now() - startTime;
    
    console.log(`[ASSIGN] ✅ Assignment process completed in ${duration}ms`);

    return NextResponse.json({
      status: 'success',
      message: 'Secret Santa assignments completed!',
      stats: {
        participants: typedParticipants.length,
        assignments_created: insertedAssignments?.length || 0,
        emails_sent: emailResult.successful,
        emails_failed: emailResult.failed,
        duration_ms: duration,
      },
      timestamp: new Date().toISOString(),
    });

  } catch (error) {
    console.error('[ASSIGN] Unexpected error:', error);
    return NextResponse.json(
      { 
        error: 'An unexpected error occurred during assignment',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

/* ========================================
   GET handler for status check
   ======================================== */

export async function GET(): Promise<NextResponse> {
  try {
    // Get config
    const { data: config } = await supabase
      .from('config')
      .select('*')
      .single<Config>();

    // Get participant count
    const { count: participantCount } = await supabase
      .from('participants')
      .select('*', { count: 'exact', head: true });

    // Get assignment count
    const { count: assignmentCount } = await supabase
      .from('assignments')
      .select('*', { count: 'exact', head: true });

    const deadline = config ? new Date(config.submission_deadline) : null;
    const now = new Date();

    return NextResponse.json({
      status: 'ok',
      config: {
        deadline: config?.submission_deadline,
        is_locked: config?.is_locked,
        deadline_passed: deadline ? now > deadline : null,
      },
      counts: {
        participants: participantCount || 0,
        assignments: assignmentCount || 0,
      },
      ready_to_assign: !config?.is_locked && 
                        deadline && now > deadline && 
                        (participantCount || 0) >= 3 &&
                        (assignmentCount || 0) === 0,
    });
  } catch (error) {
    return NextResponse.json(
      { status: 'error', error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
