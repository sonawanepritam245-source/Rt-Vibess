const { supabaseAdmin } = require("../../../lib/supabaseClient");
const { requireAuth } = require("../../_auth");

module.exports = async (req, res) => {
  const { id } = req.query;
  const user = await requireAuth(req, res);
  if (!user) return;

  if (req.method === "POST") {
    // body: { songId }
    const { songId } = req.body || {};
    if (!songId) return res.status(400).json({ error: "songId is required." });

    const { data: existingLinks } = await supabaseAdmin
      .from("playlist_songs")
      .select("position")
      .eq("playlist_id", id)
      .order("position", { ascending: false })
      .limit(1);
    const nextPosition = (existingLinks?.[0]?.position ?? -1) + 1;

    const { error } = await supabaseAdmin
      .from("playlist_songs")
      .upsert({ playlist_id: id, song_id: songId, position: nextPosition });
    if (error) return res.status(500).json({ error: error.message });
    return res.status(200).json({ ok: true });
  }

  if (req.method === "DELETE") {
    // body: { songId }
    const { songId } = req.body || {};
    if (!songId) return res.status(400).json({ error: "songId is required." });

    const { error } = await supabaseAdmin
      .from("playlist_songs")
      .delete()
      .eq("playlist_id", id)
      .eq("song_id", songId);
    if (error) return res.status(500).json({ error: error.message });
    return res.status(200).json({ ok: true });
  }

  if (req.method === "PUT") {
    // body: { order: [songId1, songId2, ...] } - reorder within playlist
    const { order } = req.body || {};
    if (!Array.isArray(order)) return res.status(400).json({ error: "order must be an array of song ids." });

    const updates = order.map((songId, index) =>
      supabaseAdmin
        .from("playlist_songs")
        .update({ position: index })
        .eq("playlist_id", id)
        .eq("song_id", songId)
    );
    const results = await Promise.all(updates);
    const failed = results.find((r) => r.error);
    if (failed) return res.status(500).json({ error: failed.error.message });
    return res.status(200).json({ ok: true });
  }

  res.setHeader("Allow", "POST, PUT, DELETE");
  return res.status(405).json({ error: "Method not allowed." });
};
