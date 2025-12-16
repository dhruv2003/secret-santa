import { NextResponse } from 'next/server';
import { supabase, type Config } from '@/lib/supabase';

/* ========================================
   🎄 GET /api/config
   Returns current system configuration
   Used by frontend to check deadline status
   ======================================== */

export async function GET(): Promise<NextResponse> {
  try {
    const { data: config, error } = await supabase
      .from('config')
      .select('submission_deadline, is_locked')
      .single<Pick<Config, 'submission_deadline' | 'is_locked'>>();

    if (error || !config) {
      console.error('[CONFIG] Failed to read config:', error);
      return NextResponse.json(
        { error: 'Failed to fetch configuration' },
        { status: 500 }
      );
    }

    const deadline = new Date(config.submission_deadline);
    const now = new Date();
    const isOpen = !config.is_locked && now < deadline;

    return NextResponse.json({
      submissions_open: isOpen,
      deadline: config.submission_deadline,
      is_locked: config.is_locked,
      server_time: now.toISOString(),
    });

  } catch (error) {
    console.error('[CONFIG] Unexpected error:', error);
    return NextResponse.json(
      { error: 'An unexpected error occurred' },
      { status: 500 }
    );
  }
}
