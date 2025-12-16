import { MailerSend, EmailParams, Sender, Recipient } from "mailersend";
import type { Wish } from './supabase';

/* ========================================
   🎄 EMAIL SERVICE
   Sends Secret Santa assignment emails
   using MailerSend API
   ======================================== */

// Initialize MailerSend client
const mailerSendApiKey = process.env.MAILERSEND_API_KEY;

if (!mailerSendApiKey) {
  console.warn('Warning: MAILERSEND_API_KEY not set. Emails will not be sent.');
}

const mailerSend = mailerSendApiKey ? new MailerSend({ apiKey: mailerSendApiKey }) : null;

// Email sender configuration
const FROM_EMAIL = process.env.FROM_EMAIL || 'santa@yourdomain.com';
const FROM_NAME = process.env.FROM_NAME || 'Secret Santa';

/* ========================================
   EMAIL TEMPLATE
   Festive HTML email for assignments
   ======================================== */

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

/* ========================================
   SEND ASSIGNMENT EMAIL
   ======================================== */

export interface SendAssignmentEmailParams {
  giverEmail: string;
  giverName: string;
  receiverName: string;
  receiverWishes: Wish[];
}

export async function sendAssignmentEmail({
  giverEmail,
  giverName,
  receiverName,
  receiverWishes,
}: SendAssignmentEmailParams): Promise<{ success: boolean; error?: string }> {
  // If MailerSend is not configured, log and skip
  if (!mailerSend) {
    console.log(`[EMAIL SKIPPED] Would send to ${giverEmail}: You are ${receiverName}'s Secret Santa`);
    return { success: true };
  }

  try {
    const sentFrom = new Sender(FROM_EMAIL, FROM_NAME);
    const recipients = [new Recipient(giverEmail, giverName)];

    const emailParams = new EmailParams()
      .setFrom(sentFrom)
      .setTo(recipients)
      .setReplyTo(sentFrom)
      .setSubject(`🎅 You're ${receiverName}'s Secret Santa!`)
      .setHtml(generateEmailHTML(giverName, receiverName, receiverWishes))
      .setText(`Ho ho ho, ${giverName}! You've been assigned to be ${receiverName}'s Secret Santa!`);

    await mailerSend.email.send(emailParams);

    console.log(`[EMAIL SENT] Successfully sent to ${giverEmail}`);
    return { success: true };
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : 'Unknown error';
    console.error(`[EMAIL ERROR] Exception sending to ${giverEmail}:`, errorMessage);
    return { success: false, error: errorMessage };
  }
}

/* ========================================
   SEND BATCH EMAILS
   Sends emails to all participants
   with rate limiting to avoid issues
   ======================================== */

export interface BatchEmailResult {
  total: number;
  successful: number;
  failed: number;
  errors: Array<{ email: string; error: string }>;
}

export async function sendBatchAssignmentEmails(
  assignments: SendAssignmentEmailParams[]
): Promise<BatchEmailResult> {
  const result: BatchEmailResult = {
    total: assignments.length,
    successful: 0,
    failed: 0,
    errors: [],
  };

  // Send emails sequentially with delay to respect MailerSend rate limits
  for (const assignment of assignments) {
    const { success, error } = await sendAssignmentEmail(assignment);
    
    if (success) {
      result.successful++;
    } else {
      result.failed++;
      result.errors.push({ email: assignment.giverEmail, error: error || 'Unknown error' });
    }

    // 500ms delay between emails to stay under rate limits
    await new Promise(resolve => setTimeout(resolve, 500));
  }

  return result;
}
