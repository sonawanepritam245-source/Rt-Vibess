const { supabaseAdmin } = require("../../lib/supabaseClient");
const { requireAuth } = require("../_auth");

module.exports = async (req, res) => {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed." });
  }

  const user = await requireAuth(req, res);
  if (!user) return;

  const { bucket, path } = req.body || {};
  if (!bucket || !path) return res.status(400).json({ error: "bucket and path are required." });

  const { error } = await supabaseAdmin.storage.from(bucket).remove([path]);
  if (error) return res.status(500).json({ error: error.message });

  return res.status(200).json({ ok: true });
};
