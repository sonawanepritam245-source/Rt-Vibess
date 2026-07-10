// Shared admin-auth check for serverless functions.
// Verifies a Supabase-issued JWT (from the admin login) sent as:
//   Authorization: Bearer <access_token>
const { supabaseAdmin } = require("../lib/supabaseClient");

async function requireAuth(req, res) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) {
    res.status(401).json({ error: "Missing Authorization header." });
    return null;
  }

  const { data, error } = await supabaseAdmin.auth.getUser(token);
  if (error || !data?.user) {
    res.status(401).json({ error: "Invalid or expired session. Please log in again." });
    return null;
  }
  return data.user;
}

module.exports = { requireAuth };
