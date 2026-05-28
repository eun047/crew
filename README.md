<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# CREW frontend

Vite + React frontend for the CREW platform. Data is loaded from Supabase, and AI features call Supabase Edge Functions.

## Environment

Create `.env.local`:

```env
VITE_SUPABASE_URL="https://YOUR_PROJECT_REF.supabase.co"
VITE_SUPABASE_ANON_KEY="YOUR_SUPABASE_ANON_KEY"
```

Keep `GEMINI_API_KEY` only in Supabase Edge Function secrets.

## Run locally

**Prerequisites:** Node.js

1. Install dependencies:
   `npm install`
2. Set the Supabase environment variables in `.env.local`
3. Run the app:
   `npm run dev`

## Deploy

Deploy the frontend to Vercel with:

- Build command: `npm run build`
- Output directory: `dist`
- Environment variables: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`
