// Shared Supabase client for all serverless functions.
// Requires these env vars to be set in your Vercel / Netlify project settings:
//   SUPABASE_URL              - your project URL
//   SUPABASE_SERVICE_ROLE_KEY - service_role secret key (server-side only, never expose to browser)
//   SUPABASE_ANON_KEY         - anon public key (safe for the browser, used by the admin panel for direct uploads)
const { createClient } = require("@supabase/supabase-js");

const SUPABASE_URL = process.env.SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  console.warn(
    "[supabaseClient] SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY is not set. " +
    "Set these in your Vercel/Netlify project environment variables before deploying."
  );
}

// Server-side client — uses the service_role key, bypasses Row Level Security.
// Only ever import/use this inside serverless functions, never send it to the browser.
const supabaseAdmin = createClient(SUPABASE_URL || "", SERVICE_ROLE_KEY || "", {
  auth: { persistSession: false },
});

module.exports = { supabaseAdmin };
