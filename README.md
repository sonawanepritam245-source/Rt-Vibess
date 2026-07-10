# RT VIBES

A music streaming site — public listener site + an admin dashboard for managing
songs, playlists, and site branding.

## Stack

- **Frontend**: `public/index.html` (listener site) and `admin/index.html`
  (admin dashboard) — single-file React apps loaded via CDN, no build step.
- **Backend**: Vercel serverless functions under `/api`.
- **Database**: Supabase (Postgres).
- **File storage**: Supabase Storage — two buckets, `audio` and `covers`
  (the `covers` bucket also holds the site logo).
- **Auth**: Supabase Auth — a single admin user you create in the Supabase
  dashboard signs in through `/api/auth/login`.

## One-time Supabase setup

1. Create a project at supabase.com.
2. Open **SQL Editor** and run `supabase/schema.sql`.
3. Open **Storage** and create two buckets: `audio` and `covers`, both **Public**.
4. Open **Authentication → Users** and add one user (email + password) —
   this is your `/admin` login.
5. Open **Project Settings → API Keys** and copy:
   - Project URL
   - anon / publishable key
   - service_role / secret key (keep this one private)

## Environment variables

Set these in your Vercel project (**Settings → Environment Variables**),
and also in a local `.env.local` if you want to run `vercel dev` locally:

```
SUPABASE_URL=https://your-project-ref.supabase.co
SUPABASE_ANON_KEY=your-anon-public-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-secret-key
```

Never commit real values for these — `.env.example` is a template only.

## Deploying

This repo is ready to deploy to Vercel as-is:

1. Push this folder to a GitHub repo (or run `vercel` from inside it).
2. Import the repo in Vercel.
3. Add the three environment variables above.
4. Deploy. Vercel automatically turns everything under `/api` into serverless
   functions, and serves `public/` and `admin/` as static files.

## Using it

- Visit `/admin`, log in with the Supabase user you created, and start adding
  songs, tagging each with a language (Hindi / Marathi / Telugu — Telugu songs
  show up in the "Tanu's Fav" section automatically) and building playlists.
- Visit `/` for the public listener site.
- You can keep adding songs any time after publishing — nothing about the
  database or file storage resets on redeploy, since both live in Supabase
  rather than on Vercel's disk.
