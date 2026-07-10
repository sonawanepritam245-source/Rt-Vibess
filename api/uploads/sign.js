// Returns a short-lived signed URL the admin panel can PUT/upload a file to directly,
// so large audio files never pass through the serverless function body (avoids the
// ~4.5MB request-size limit on Vercel/Netlify functions).
const crypto = require("crypto");
const { supabaseAdmin } = require("../../lib/supabaseClient");
const { requireAuth } = require("../_auth");

const BUCKETS = { audio: "audio", cover: "covers" };

module.exports = async (req, res) => {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed." });
  }

  const user = await requireAuth(req, res);
  if (!user) return;

  const { kind, filename } = req.body || {};
  const bucket = BUCKETS[kind];
  if (!bucket) return res.status(400).json({ error: "kind must be 'audio' or 'cover'." });

  const ext = (filename || "").split(".").pop().toLowerCase().replace(/[^a-z0-9]/g, "") || "bin";
  const path = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}.${ext}`;

  const { data, error } = await supabaseAdmin.storage.from(bucket).createSignedUploadUrl(path);
  if (error) return res.status(500).json({ error: error.message });

  const { data: publicUrlData } = supabaseAdmin.storage.from(bucket).getPublicUrl(path);

  return res.status(200).json({
    signedUrl: data.signedUrl,
    token: data.token,
    path,
    bucket,
    publicUrl: publicUrlData.publicUrl,
  });
};
