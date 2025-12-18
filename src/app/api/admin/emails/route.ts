import { NextRequest, NextResponse } from 'next/server';
import { supabase, type Assignment, type Participant, type Wish } from '@/lib/supabase';

interface EmailData {
  to: string;
  name: string;
  subject: string;
  content: string;
}

function generateEmailHTML(
  giverName: string,
  receiverName: string,
  wishes: Wish[]
): string {
  const wishListHTML = wishes
    .map((wish, index) => {
      const linkHTML = wish.link 
        ? `<br><a href="${wish.link}" style="color: #228b22; font-size: 14px;">🔗 View item</a>`
        : '';
      return `
        <div style="background: #fef9e7; border-left: 4px solid #c41e3a; padding: 12px 16px; margin: 12px 0; border-radius: 0 8px 8px 0;">
          <span style="font-weight: 600; color: #c41e3a;">Wish #${index + 1}:</span>
          <p style="margin: 8px 0 4px 0; color: #333;">${wish.text}</p>
          ${linkHTML}
        </div>
      `;
    })
    .join('');

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
    </head>
    <body style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background: #0f1419; margin: 0; padding: 20px;">
      <div style="max-width: 600px; margin: 0 auto; background: linear-gradient(180deg, #1a252f 0%, #0f1419 100%); border-radius: 16px; overflow: hidden; box-shadow: 0 4px 24px rgba(0,0,0,0.3);">
        
        <!-- Header -->
        <div style="background: linear-gradient(135deg, #c41e3a 0%, #a31830 100%); padding: 32px; text-align: center;">
          <div style="font-size: 64px; margin-bottom: 16px;">🎅</div>
          <h1 style="color: white; margin: 0; font-size: 28px; font-weight: 700;">
            You're Someone's Secret Santa!
          </h1>
        </div>
        
        <!-- Content -->
        <div style="padding: 32px;">
          <p style="color: #fff; font-size: 18px; line-height: 1.6; margin: 0 0 24px 0;">
            Ho ho ho, <strong>${giverName}</strong>! 🎄
          </p>
          
          <p style="color: rgba(255,255,255,0.8); font-size: 16px; line-height: 1.6; margin: 0 0 24px 0;">
            The Secret Santa lottery has been drawn, and you've been assigned to bring joy to:
          </p>
          
          <!-- Recipient Card -->
          <div style="background: rgba(255,255,255,0.1); border: 2px solid rgba(255,215,0,0.3); border-radius: 12px; padding: 24px; text-align: center; margin: 24px 0;">
            <div style="font-size: 48px; margin-bottom: 12px;">🎁</div>
            <h2 style="color: #ffd700; margin: 0; font-size: 32px; font-weight: 700;">
              ${receiverName}
            </h2>
          </div>
          
          <p style="color: rgba(255,255,255,0.8); font-size: 16px; line-height: 1.6; margin: 24px 0 16px 0;">
            <strong style="color: #fff;">Their wish list:</strong>
          </p>
          
          <!-- Wishes -->
          ${wishListHTML}
          
          <!-- Reminder -->
          <div style="background: rgba(34, 139, 34, 0.2); border: 1px solid rgba(34, 139, 34, 0.3); border-radius: 12px; padding: 20px; margin: 32px 0;">
            <p style="color: #90EE90; margin: 0; font-size: 14px; line-height: 1.6;">
              🤫 <strong>Remember:</strong> Keep it a secret! The fun is in the surprise. 
              Don't reveal that you're their Secret Santa until the gift exchange!
            </p>
          </div>
          
          <p style="color: rgba(255,255,255,0.6); font-size: 14px; text-align: center; margin: 32px 0 0 0;">
            Happy gifting! May your holidays be merry and bright! ✨
          </p>
        </div>
        
        <!-- Footer -->
        <div style="background: rgba(0,0,0,0.2); padding: 20px; text-align: center;">
          <p style="color: rgba(255,255,255,0.4); font-size: 12px; margin: 0;">
            🎄 Secret Santa ${new Date().getFullYear()} • Made with ❤️ and hot cocoa
          </p>
        </div>
      </div>
    </body>
    </html>
  `;
}

export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    // Fetch all assignments with participant and receiver data
    const { data: assignments, error: assignmentsError } = await supabase
      .from('assignments')
      .select('*');

    if (assignmentsError) {
      console.error('[ADMIN EMAILS] Failed to fetch assignments:', assignmentsError);
      return NextResponse.json(
        { error: 'Failed to fetch assignments' },
        { status: 500 }
      );
    }

    if (!assignments || assignments.length === 0) {
      return NextResponse.json({ emails: [] });
    }

    const typedAssignments = assignments as Assignment[];

    // Fetch all participants
    const { data: participants, error: participantsError } = await supabase
      .from('participants')
      .select('*');

    if (participantsError) {
      console.error('[ADMIN EMAILS] Failed to fetch participants:', participantsError);
      return NextResponse.json(
        { error: 'Failed to fetch participants' },
        { status: 500 }
      );
    }

    const typedParticipants = participants as Participant[];

    // Build email data
    const emails: EmailData[] = typedAssignments.map(assignment => {
      const giver = typedParticipants.find(p => p.id === assignment.giver_id);
      const receiver = typedParticipants.find(p => p.id === assignment.receiver_id);

      if (!giver || !receiver) {
        return null;
      }

      const wishes: Wish[] = receiver.wishes || [];
      const content = generateEmailHTML(giver.name, receiver.name, wishes);

      return {
        to: giver.email,
        name: giver.name,
        subject: `🎅 You're ${receiver.name}'s Secret Santa!`,
        content,
      };
    }).filter((email): email is EmailData => email !== null);

    return NextResponse.json({ emails });
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : 'Unknown error';
    console.error('[ADMIN EMAILS] Exception:', errorMessage);
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}
