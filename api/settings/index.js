const { supabaseAdmin } = require("../../lib/supabaseClient");
const { requireAuth } = require("../_auth");

async function readSettings() {
  const { data } = await supabaseAdmin.from("settings").select("*");
  const map = {};
  (data || []).forEach((r) => (map[r.key] = r.value));
  return {
    siteName: map.site_name || "RT VIBES",
    tagline: map.tagline || "Music Streaming",
    logoUrl: map.logo_path || null,
  };
}

module.exports = async (req, res) => {
  if (req.method === "GET") {
    const settings = await readSettings();
    return res.status(200).json(settings);
  }

  if (req.method === "PUT") {
    const user = await requireAuth(req, res);
    if (!user) return;

    const { siteName, tagline, logoUrl } = req.body || {};
    const rows = [];
    if (siteName !== undefined) rows.push({ key: "site_name", value: siteName });
    if (tagline !== undefined) rows.push({ key: "tagline", value: tagline });
    if (logoUrl !== undefined) rows.push({ key: "logo_path", value: logoUrl });

    if (rows.length) {
      const { error } = await supabaseAdmin.from("settings").upsert(rows);
      if (error) return res.status(500).json({ error: error.message });
    }
    const settings = await readSettings();
    return res.status(200).json(settings);
  }

  res.setHeader("Allow", "GET, PUT");
  return res.status(405).json({ error: "Method not allowed." });
};
