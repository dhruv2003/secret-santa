# 🎅 Secret Santa

A delightful, festive Secret Santa web application with magical animations and a production-ready backend.

![Secret Santa](https://img.shields.io/badge/Made%20with-❤️%20and%20Hot%20Cocoa-red)

## ✨ Features

- 🎄 **Beautiful Christmas UI** - Snowfall, twinkling lights, festive animations
- 📝 **Gift Wish Form** - Submit 3 wishes with optional product links
- ⏰ **Countdown Timer** - Live countdown to submission deadline
- 🎲 **Fair Assignment** - Cryptographically secure random matching
- 📧 **Email Notifications** - Beautiful HTML emails via Resend
- 🔒 **Secure & Idempotent** - Production-ready backend
- 🥚 **Easter Eggs** - Hidden surprises for extra joy!

## 🛠️ Tech Stack

- **Frontend**: Next.js 15, React 19, Tailwind CSS, Framer Motion
- **Backend**: Next.js API Routes
- **Database**: Supabase (PostgreSQL)
- **Email**: Resend
- **Deployment**: Vercel
- **Cron**: Vercel Cron Jobs

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- Supabase account
- Resend account
- Vercel account (for deployment)

### 1. Clone and Install

```bash
git clone <your-repo>
cd secret-santa
npm install
```

### 2. Set Up Supabase

1. Create a new Supabase project
2. Go to SQL Editor and run the schema:

```bash
# Copy contents from supabase/schema.sql and run in Supabase SQL Editor
```

3. Get your credentials from Project Settings → API

### 3. Set Up Resend

1. Create account at [resend.com](https://resend.com)
2. Verify your domain or use the sandbox
3. Get your API key

### 4. Configure Environment

```bash
cp .env.example .env.local
```

Fill in your credentials:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Resend
RESEND_API_KEY=re_xxxxxxxxxxxx
FROM_EMAIL=Secret Santa <santa@yourdomain.com>

# Optional
CRON_SECRET=random-secret-for-cron-auth
NEXT_PUBLIC_URL=https://your-domain.com
```

### 5. Update Deadline

Edit the deadline in two places:

1. **Frontend** - `src/app/page.tsx`:
```typescript
const SUBMISSION_DEADLINE = new Date('2025-12-20T23:59:59');
```

2. **Database** - Run in Supabase SQL Editor:
```sql
UPDATE config SET submission_deadline = '2025-12-20T23:59:59Z';
```

### 6. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## 📁 Project Structure

```
secret-santa/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── submit/route.ts    # POST - Handle submissions
│   │   │   ├── assign/route.ts    # POST - Cron job for assignments
│   │   │   └── config/route.ts    # GET - System status
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/
│   │   ├── Snowfall.tsx
│   │   ├── TwinklingLights.tsx
│   │   ├── HeroSection.tsx
│   │   ├── CountdownTimer.tsx
│   │   ├── SecretSantaForm.tsx
│   │   ├── GiftWishCard.tsx
│   │   ├── SuccessState.tsx
│   │   ├── EasterEggs.tsx
│   │   └── Footer.tsx
│   └── lib/
│       ├── supabase.ts            # Database client
│       ├── email.ts               # Email service
│       ├── shuffle.ts             # Secure randomization
│       └── types.ts               # Shared types
├── supabase/
│   └── schema.sql                 # Database schema
├── vercel.json                    # Cron configuration
└── .env.example
```

## 🔄 How It Works

### Submission Flow
1. User fills out form with name, email, and 3 wishes
2. Frontend validates and sends to `/api/submit`
3. Backend validates, checks deadline, inserts to database
4. Success state shown with confetti! 🎉

### Assignment Flow (Cron)
1. Vercel Cron triggers `/api/assign` every minute
2. Checks if deadline passed and system not locked
3. If ready: shuffles participants, creates circular assignments
4. Locks system and sends emails to all participants
5. Each person gets their assigned recipient's wishes

### Security Features
- **Idempotent**: Safe to run cron multiple times
- **Race-condition safe**: Database constraints prevent duplicates
- **Secure shuffle**: Uses `crypto.randomInt()` for true randomness
- **No self-assignment**: Database constraint ensures fairness

## 🚢 Deployment

### Deploy to Vercel

1. Push to GitHub
2. Import to Vercel
3. Add environment variables
4. Deploy!

The cron job in `vercel.json` will automatically start running.

### Verify Deployment

Check the assignment endpoint status:
```bash
curl https://your-domain.com/api/assign
```

## 📧 Email Preview

The assignment email includes:
- Festive HTML design
- Assigned person's name
- All 3 wishes with links
- Reminder to stay anonymous

## 🧪 Testing

### Test Submission
```bash
curl -X POST http://localhost:3000/api/submit \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "wishes": [
      {"text": "A nice sweater"},
      {"text": "A good book", "link": "https://amazon.com/book"},
      {"text": "Chocolate"}
    ]
  }'
```

### Test Assignment Status
```bash
curl http://localhost:3000/api/assign
```

## 🐛 Troubleshooting

### "Config not found" error
Run the schema SQL in Supabase to create the config table.

### Emails not sending
1. Check `RESEND_API_KEY` is set
2. Verify your domain in Resend
3. Check Resend dashboard for logs

### Assignments not running
1. Check deadline has passed
2. Verify at least 3 participants
3. Check `is_locked` is false in config table

## 📄 License

MIT - Made with ❤️ and hot cocoa 🎄
